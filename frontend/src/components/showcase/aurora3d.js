import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const tau = Math.PI * 2;
const finishes = {"Ocean blue":0x1379dc, "Pearl white":0xe5edf5, Graphite:0x434c5f};

// Aurora concept, in metres. Each cross section runs from the sill to the roof.
function concept() {
  const car = new T.Group();
  const material = (color,metalness=.42,roughness=.29) => new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
  const paint=material(finishes["Ocean blue"],.55,.22);
  const glass=material(0x112136,.63,.16), trim=material(0x0e1725,.24,.41);
  const silver=material(0xabbace,.77,.25), rubber=material(0x101320,0,.86);
  const bright=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide});
  const led=bright(0xe6fcff),red=bright(0xff412a);
  const mesh=(geo,mat,x=0,y=0,z=0,parent=car)=>{
    const obj=new T.Mesh(geo,mat);
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  };
  const box=(w,h,d,mat,x,y,z,r=.01,parent)=>mesh(new RoundedBoxGeometry(w,h,d,2,r),mat,x,y,z,parent);
  const line=(pts,r,mat)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),24,r,6,false),mat);
  function skin(rows,mat,closed=true) {
    const geometry=new T.BufferGeometry(), idx=[], n=rows[0].length;
    rows.forEach((_,i)=>{
      if(!i)return;
      for(let j=0;j<(closed?n:n-1);j++){
        const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;
        idx.push(a,b,a+n,b,b+n,a+n);
      }
    });
    if(closed){
      const k=(rows.length-1)*n;
      for(let j=1;j<n-1;j++) idx.push(0,j+1,j,k,k+j,k+j+1);
    }
    geometry.setAttribute("position",new T.Float32BufferAttribute(rows.flat(2),3));
    geometry.setIndex(idx);
    geometry.computeVertexNormals();
    mesh(geometry,mat);
  }
  // Rounded shoulders, undercut doors and a low bonnet.
  const hull=[[-2.33,.74,1.10],[-2.29,.86,1.14],[-2.15,.94,1.19],[-1.58,.98,1.18],
    [-1,.944,1.13],[.15,.934,1.065],[.94,.952,1.04],[1.51,.98,1.02],[2.05,.94,.946],[2.29,.858,.89],[2.35,.72,.84]];
  skin(hull.map(([x,w,h])=>{
    const half=[[x,.23,w*.85],[x,.29,w*.945],[x,.48,w*.97],[x,.69,w],[x,h-.115,w*1.006],
      [x,h-.055,w*.985],[x,h-.012,w*.93],[x,h,w*.76]];
    return [...half,...half.slice().reverse().map(([a,b,c])=>[a,b,-c])];
  }),paint);
  box(4.48,.21,1.8,trim,0,.245,0,.09);
  const cabin=[[-2.17,1.18,.84],[-1.72,1.59,.735],[-1.54,1.64,.72],[-.55,1.675,.708],[.16,1.616,.71],[.35,1.56,.727],[1.15,1.03,.845]];
  skin(cabin.map(([x,y,z])=>[[x,.93,.864],[x,y-.062,z],[x,y,z-.094],[x,y+.024,0],
    [x,y,-z+.094],[x,y-.062,-z],[x,.93,-.864]]),glass);
  box(1.94,.068,1.39,paint,-.69,1.643,0,.034);
  box(1.535,.026,1.21,glass,-.69,1.673,0);
  box(.35,.062,1.53,trim,-1.865,1.6,0,.025);
  for(const s of [-1,1]){
    const mirror=points=>points.map(([x,y,z])=>[x,y,z*s]);
    const rail=(pts,r,mat)=>line(mirror(pts),r,mat);
    rail(cabin.map(([x,y,z])=>[x,y-.012,z-.005]),.038,paint);
    rail([[-2.12,1.17,.86],[-1.3,1.152,.86],[.36,1.065,.862],[1.15,1.04,.86]],.017,silver);
    rail([[-.49,1.13,.837],[-.57,1.36,.79],[-.63,1.61,.72]],.051,trim);
    rail([[-1.63,1.18,.834],[-1.53,1.39,.776],[-1.42,1.598,.72]],.036,trim);
    for(const x of [-.94,.1]) box(.19,.028,.032,trim,x,.93,s*.955);
    box(.25,.105,.155,paint,.68,1.151,s*1.01,.052);
    box(.158,.043,.19,trim,.68,1.106,s*.932);
    box(2.12,.055,.08,silver,0,.296,s*.922,.024);
    rail([[-.48,1.059,.915],[-.48,.88,.949],[-.54,.67,.944],[-.53,.35,.916]],.006,trim);
    rail([[1.02,1.04,.76],[1.61,1.024,.685],[2.25,.897,.549]],.01,silver);
    for(const x of [-1.5,1.5]){
      const wheel=new T.Group();
      wheel.position.set(x,.429,s*.939);
      car.add(wheel);
      const ring=(radius,tube,mat,z)=>mesh(new T.TorusGeometry(radius,tube,14,56),mat,0,0,s*z,wheel);
      ring(.341,.092,rubber,.008);
      ring(.302,.016,silver,.09);
      ring(.319,.009,trim,.097);
      const disk=(radius,mat,z)=>mesh(new T.CylinderGeometry(radius,radius,.032,48),mat,0,0,s*z,wheel).rotation.x=Math.PI/2;
      disk(.288,trim,.055);disk(.206,silver,.07);disk(.15,trim,.085);
      for(let j=0;j<10;j++){
        const a=tau*j/10;
        const spoke=box(.044,.25,.018,silver,Math.cos(a)*.17,Math.sin(a)*.17,s*.102,.007,wheel);
        spoke.rotation.z=a-1.35;
      }
      disk(.086,trim,.108);disk(.043,silver,.125);
      mesh(new T.TorusGeometry(.459,.035,8,48,Math.PI+.37),trim,x,.429,s*.985).rotation.z=-.185;
    }
    rail([[2.367,.765,.02],[2.361,.765,.596],[2.285,.795,.83],[2.032,.825,.94]],.024,led);
    rail([[2.32,.728,.773],[2.34,.647,.754],[2.335,.527,.738]],.019,led);
    rail([[-2.347,.978,.005],[-2.348,.98,.611],[-2.3,1.012,.85],[-2.025,1.035,.963]],.026,red);
    box(.07,.168,.12,trim,2.336,.432,.712*s,.026);
  }
  box(.052,.17,1.09,trim,2.35,.413,0,.026);
  box(.045,.043,1.54,silver,2.296,.279,0);
  box(.034,.123,.53,trim,-2.346,.655,0);
  box(.039,.067,.067,led,2.363,.697,0).rotation.x=Math.PI/4;
  return {car,paint};
}

function texture(width,height,draw) {
  const c=document.createElement("canvas");
  c.width=width;c.height=height;
  draw(c.getContext("2d"));
  const tex=new T.CanvasTexture(c);
  tex.colorSpace=T.SRGBColorSpace;
  return tex;
}

export function mountStage(canvas) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(29,1,.1,100);
  const {car,paint}=concept();
  scene.add(car);
  const env=texture(512,256,ctx=>{
    const grad=ctx.createLinearGradient(0,0,0,256);
    ["#dfeaff","#8eaccc","#ffffff","#33405a","#56647c"].forEach((c,n)=>grad.addColorStop(n*.25,c));
    ctx.fillStyle=grad;ctx.fillRect(0,0,512,256);
    ctx.fillStyle="#ffffff";
    for(let i=0;i<4;i++)ctx.fillRect(124*i+14,33,88,52);
  });
  env.mapping=T.EquirectangularReflectionMapping;
  scene.environment=env;
  const key=new T.DirectionalLight(0xfffaff,2.5);
  key.position.set(4,7,4);
  const edge=new T.DirectionalLight(0x9acaff,2.85);
  edge.position.set(-4,3,-6);
  scene.add(key,edge,new T.HemisphereLight(0xfffaff,0x60708e,.78));
  const shadow=texture(256,256,ctx=>{
    const grad=ctx.createRadialGradient(128,128,12,128,128,128);
    grad.addColorStop(0,"#09142cf5");grad.addColorStop(.64,"#09142ca0");grad.addColorStop(1,"#09142c00");
    ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
  });
  const floor=new T.Mesh(new T.PlaneGeometry(6.6,3.7),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}));
  floor.rotation.x=-Math.PI/2;scene.add(floor);
  function draw({angle,color,model,elevation}) {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=renderer.getPixelRatio();
    if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    const d=Math.max(6.75,11.6/camera.aspect);
    camera.position.set(Math.sin(angle)*d,.83+elevation*d,Math.cos(angle)*d);
    camera.lookAt(0,.79,0);
    paint.color.setHex(finishes[color] ?? finishes["Ocean blue"]);
    car.scale.x=.957+model*.043;
    renderer.render(scene,camera);
  }
  return {draw,dispose(){
    scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
    env.dispose();shadow.dispose();renderer.dispose();
  }};
}
