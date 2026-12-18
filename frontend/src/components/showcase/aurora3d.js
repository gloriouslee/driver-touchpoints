import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const paint = { "Ocean blue": 0x1465c5, "Pearl white": 0xe3ebf7, Graphite: 0x384153 };
const shots = {
  Exterior: [.69,.193,.035,.71,0,1],
  Profile: [0,.106,0,.81,0,1],
  Roof: [-.55,.91,-.22,1.31,0,1.31],
  Lighting: [1.25,.142,1.72,.64,0,1.65],
  Wheels: [.19,.095,1.49,.465,.87,2.32],
  Rear: [-.91,.212,-.06,.725,0,1]
};

// Studio strips are generated once. No remote HDR or decoder is required at the booth.
function studioMap() {
  const w=512,h=256, pixels=new Uint16Array(w*h*4);
  const stops=[[0,.27],[.34,.065],[.445,.05],[.482,.29],[.505,.71],[.535,.95],[.557,.18],
    [.63,.115],[.705,.92],[.774,1.24],[.82,.65],[.9,.16],[1,.31]];
  for(let j=0;j<h;j++) {
    const v=j/h;
    const k=stops.findIndex(([p])=>p>v);
    const [v0,a]=stops[k-1], [v1,b]=stops[k];
    for(let i=0;i<w;i++) {
      const u=i/w;
      let c=T.MathUtils.lerp(a,b,(v-v0)/(v1-v0));
      if(v>.67&&v<.711&&u%.25<.19)c=4.2;
      if(v>.54&&v<.764&&(Math.abs(u-.39)<.009||Math.abs(u-.87)<.009))c=3.3;
      if(v>.815&&v<.855&&u%.5<.38)c=5;
      const n=(j*w+i)*4;
      pixels[n]=T.DataUtils.toHalfFloat(c*.84);
      pixels[n+1]=T.DataUtils.toHalfFloat(c*.93);
      pixels[n+2]=T.DataUtils.toHalfFloat(c*1.1);
      pixels[n+3]=T.DataUtils.toHalfFloat(1);
    }
  }
  const tex=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.HalfFloatType);
  tex.mapping=T.EquirectangularReflectionMapping;
  tex.needsUpdate=true;
  return tex;
}

function ground(scene) {
  const c=document.createElement("canvas");c.width=c.height=256;
  const ctx=c.getContext("2d");
  const grad=ctx.createRadialGradient(128,128,0,128,128,128);
  grad.addColorStop(0,"#fff");grad.addColorStop(.53,"#ffffffe8");grad.addColorStop(1,"#ffffff00");
  ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
  const map=new T.CanvasTexture(c);
  function contact(x,z,w,d,opacity){
    const surface=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
      color:0x050c19,map,transparent:true,opacity,depthWrite:false
    }));
    surface.rotation.x=-Math.PI/2;surface.position.set(x,0,z);scene.add(surface);
  }
  contact(0,0,6.9,3.47,.50);
  contact(0,0,5.31,2.42,.71);
  for (const x of [-1.484,1.49]) for (const z of [-.862,.862])contact(x,z,.99,.55,.96);
  return map;
}

export async function mountStage(canvas,signal) {
  const res=await fetch("/drive/aurora.glb",{signal});
  if(!res.ok)throw Error("Vehicle asset unavailable");
  const {scene:car}=await new GLTFLoader().parseAsync(await res.arrayBuffer(),"");
  const materials=new Map(), geometries=new Set();
  const scene=new T.Scene();
  scene.add(car);
  const floor=ground(scene);
  scene.traverse(o=>{
    if(!o.isMesh)return;
    geometries.add(o.geometry);
    materials.set(o.material.uuid,o.material);
  });
  function clear(){
    geometries.forEach(g=>g.dispose());
    materials.forEach(m=>m.dispose());
    floor.dispose();
  }
  if(signal.aborted){clear();throw new DOMException("Aborted","AbortError");}
  let renderer;
  try { renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"}); }
  catch(e){clear();throw e;}
  const env=studioMap();
  scene.environment=env;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const camera=new T.PerspectiveCamera(25,1,.05,60);
  const key=new T.DirectionalLight(0xfffaff,1.78);
  key.position.set(4,6,4);
  const edge=new T.DirectionalLight(0x9bc7ff,2.1);
  edge.position.set(-4,3,-6);
  const sky=new T.HemisphereLight(0xf9fbff,0x667799,.49);
  scene.add(key,edge,sky);
  const target=new T.Vector3();
  const orbit=new T.Vector3();
  let current=null,previous=0,raf=0;
  let pose={};
  const still=window.matchMedia("(prefers-reduced-motion: reduce)");
  function frame(time) {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=renderer.getPixelRatio();
    if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    const desired=[...shots[pose.view]];
    desired[0]=pose.angle;desired[1]=pose.elevation;
    if(!current||still.matches)current=desired;
    const dt=Math.min(55,Math.max(1,time-previous));previous=time;
    const ease=1-Math.exp(-dt/(pose.dragging?12:108));
    let moving=false;
    desired.forEach((n,i)=>{
      let delta=n-current[i];
      if(i===0)delta=Math.atan2(Math.sin(delta),Math.cos(delta));
      if(Math.abs(delta)>.0006)moving=true;
      current[i]+=Math.abs(delta)>.0006?delta*ease:delta;
    });
    const [az,el,x,y,z,zoom]=current;
    target.set(x,y,z);
    const distance=Math.max(7.08+Math.max(0,el-.24)*3.25,13.42/camera.aspect)/zoom;
    orbit.setFromSphericalCoords(distance,Math.PI/2-el,az);
    camera.position.copy(target).add(orbit);
    camera.lookAt(target);
    renderer.render(scene,camera);
    if(moving)raf=requestAnimationFrame(frame);
  }
  function draw(next) {
    pose={...next};
    const {model,color,night}=pose;
    for(const mat of materials.values()) {
      switch(mat.name){
        case "AuroraPaint":mat.color.setHex(paint[color]??paint["Ocean blue"]);mat.metalness=color==="Pearl white" ? .31 : .54;break;
        case "PolishedAlloy":mat.color.setHex([0x9baabc,0xe5eeff,0xf3d4ac][model]);break;
        case "Caliper":mat.color.setHex([0x475168,0xf2572b,0xd5221f][model]);break;
        case "Daylight":mat.emissiveIntensity=night?5:2;break;
        default:break;
      }
    }
    // Wheel centres and body retain the same physical proportions across finishes.
    scene.environmentIntensity=night ? .34 : .92;
    key.intensity=night ? .32 : 1.78;
    sky.intensity=night ? .12 : .52;
    edge.intensity=night?3.85:2;
    renderer.toneMappingExposure=night ? .95 : 1.13;
    cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
  }
  return {draw,dispose(){
    cancelAnimationFrame(raf);clear();env.dispose();renderer.dispose();renderer.forceContextLoss();
  }};
}
export const getPose=view=>({view,angle:shots[view][0],elevation:shots[view][1]});
