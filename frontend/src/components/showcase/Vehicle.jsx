import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Moon, Sun, X } from "lucide-react";
import { vehicles, money } from "../../data/showcase";
import "./vehicle.css";

const paint = {"Ocean blue":"#1465c5","Pearl white":"#f8f9f5",Graphite:"#384153"};

function Turntable({data,update,expanded,toggle,night,setNight}) {
  const canvas=useRef(null), stage=useRef(null), drag=useRef(null);
  const pose=useRef({model:data.model,color:data.color,night:false});
  const [status,setStatus]=useState("loading");
  const [view,setView]=useState("Exterior");
  const [attempt,setAttempt]=useState(0);
  const car=vehicles[data.model];
  const live=status==="live";
  const range=data.miles ? Math.round(car.range/1.609344)+" mi" : car.range+" km";
  const titles={
    Exterior:car.name+" · "+data.color,
    Profile:range+" estimated range · Demo specifications",
    Wheels:["Satin silver","Diamond cut","Champagne"][data.model]+" · Twin-spoke wheels",
    Lighting:"Daytime lights · LED front signature",
    Roof:"Panoramic glass · "+data.color+" surround",
    Rear:"Full-width tail light · Roof spoiler"
  };
  function draw(){stage.current?.draw(pose.current);}
  useEffect(()=>{
    const cancel=new AbortController();
    const el=canvas.current;
    const observer=new ResizeObserver(draw);
    function lost(){if(!cancel.signal.aborted)setStatus("fallback");}
    el.addEventListener("webglcontextlost",lost);
    import("./aurora3d").then(async({mountStage,getPose})=>{
      if(cancel.signal.aborted)return;
      const instance=await mountStage(el,cancel.signal);
      if(cancel.signal.aborted){instance.dispose();return;}
      stage.current={...instance,getPose};
      Object.assign(pose.current,getPose("Exterior"));
      observer.observe(el);draw();setView("Exterior");setStatus("live");
    }).catch(lost);
    return ()=>{
      cancel.abort();
      el.removeEventListener("webglcontextlost",lost);
      observer.disconnect();
      stage.current?.dispose();stage.current=null;
    };
  },[attempt]);
  useEffect(()=>{
    Object.assign(pose.current,{color:data.color,model:data.model,night});
    draw();
  },[data.color,data.model,night]);
  function select(name) {
    setView(name);
    Object.assign(pose.current,stage.current.getPose(name));
    draw();
  }
  function turn(delta,tilt=0) {
    const p=pose.current;
    if(!stage.current)return;
    if(p.view!=="Exterior"){p.view="Exterior";setView("Exterior");}
    p.angle+=delta;
    p.elevation=Math.min(1.08,Math.max(.035,p.elevation+tilt));
    draw();
  }
  return <section className={"ev-stage"+(night&&live?" ev-night":"")} aria-label="Aurora vehicle studio">
    <div className="ev-viewport">
      {!live && <img src="/drive/aurora-preview.webp" alt="Aurora crossover in Ocean blue"/>}
      <canvas key={attempt} ref={canvas} tabIndex={live?0:-1} hidden={!live && status==="fallback"}
        aria-label="3D concept car. Drag to orbit or use left and right arrows."
        onKeyDown={e=>{
          if(["ArrowLeft","ArrowRight"].includes(e.key)){
            e.stopPropagation();e.preventDefault();turn(e.key==="ArrowRight" ? .32 : -.32);
          }
        }}
        onPointerDown={e=>{
          if(!live||!e.isPrimary)return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current={x:e.clientX,y:e.clientY};pose.current.dragging=true;
        }}
        onLostPointerCapture={()=>{drag.current=null;pose.current.dragging=false;}}
        onPointerMove={e=>{
          if(!drag.current||!e.isPrimary)return;
          turn((drag.current.x-e.clientX)*.013,(e.clientY-drag.current.y)*.006);
          drag.current={x:e.clientX,y:e.clientY};
        }}/>
      <div className="ev-toolbar">
        <span>{live?"360°  /  DRAG TO ROTATE":status==="loading"?"LOADING 3D":"STUDIO PHOTO"}</span>
        <div>
          {live && <button title="Studio lighting" aria-label="Night lighting" aria-pressed={night}
            onClick={()=>setNight(!night)}>{night?<Sun size={17}/>:<Moon size={17}/>}</button>}
          <button title={expanded?"Close showroom":"Expand showroom"} aria-label={expanded?"Close showroom":"Expand showroom"}
            onClick={toggle}>{expanded?<X size={19}/>:<Expand size={17}/>}</button>
        </div>
      </div>
      {live ? [-1,1].map(n=><button key={n} className="ev-spin" aria-label={n<0?"Rotate left":"Rotate right"}
        onClick={()=>turn(n*.52)}>{n<0?<ChevronLeft size={18}/>:<ChevronRight size={18}/>}</button>):
        status==="fallback" && <button className="ev-retry" onClick={()=>{setStatus("loading");setAttempt(n=>n+1);}}>Retry 3D</button>}
      {expanded && <div className="ev-caption">A U R O R A　/　{car.name.slice(-2)}</div>}
    </div>
    <div className="ev-selection">
      <div className="ev-info" aria-live="polite">{live?titles[view]:car.name+" · "+data.color+" · "+range}</div>
      {live && <div className="ev-tabs">{Object.keys(titles).map(name=>
        <button key={name} aria-pressed={view===name} onClick={()=>select(name)}>{name}</button>)}</div>}
      <div className="ev-options">
        <div className="ev-models">{vehicles.map((v,i)=>
          <button key={v.name} aria-pressed={data.model===i} onClick={()=>{if(i!==data.model)update({model:i});}}>
            <b>{v.name}</b><span>{money(v.price)}</span></button>)}</div>
        <div className="ev-paint" role="group" aria-label="Paint finish">
          {Object.entries(paint).map(([name,hex])=><button key={name} title={name} aria-label={name}
            aria-pressed={data.color===name} onClick={()=>{update({color:name});if(live&&view!=="Exterior")select("Exterior");}}>
            <i style={{backgroundColor:hex}}/></button>)}
        </div>
      </div>
      {expanded && <button className="ev-done" onClick={toggle}>Continue with {car.name} · {money(car.price+(data.cost||0))}</button>}
    </div>
  </section>;
}

export default function Vehicle(props) {
  const dialog=useRef();
  const [night,setNight]=useState(false);
  const [expanded,setExpanded]=useState(false);
  useEffect(()=>{
    if(!expanded)return;
    const el=dialog.current;
    el.showModal();
    return ()=>el.close();
  },[expanded]);
  function toggle(){setExpanded(on=>!on);}
  return <>
    {!expanded && <Turntable {...props} night={night} setNight={setNight} toggle={toggle}/>}
    {expanded && <dialog className="ev-dialog" ref={dialog} aria-label="Aurora showroom" data-lenis-prevent
      onKeyDown={e=>e.stopPropagation()} onCancel={toggle}>
      <Turntable {...props} night={night} setNight={setNight} expanded toggle={toggle}/>
    </dialog>}
  </>;
}
