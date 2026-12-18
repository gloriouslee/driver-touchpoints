import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Rotate3D } from "lucide-react";
import { HERO_IMG } from "../../data/images";
import { vehicles, money } from "../../data/showcase";
import "./vehicle.css";

export default function Vehicle({data,update}) {
  const canvas=useRef(), stage=useRef(), drag=useRef(null), frame=useRef();
  const pose=useRef({angle:.74,elevation:.24,model:data.model,color:data.color});
  const [status,setStatus]=useState("loading");
  const [view,setView]=useState("Exterior");
  function render() {
    cancelAnimationFrame(frame.current);
    frame.current=requestAnimationFrame(()=>stage.current?.draw(pose.current));
  }
  useEffect(()=>{
    let alive=true;
    const el=canvas.current;
    const observer=new ResizeObserver(render);
    const lost=()=>setStatus("fallback");
    el.addEventListener("webglcontextlost",lost);
    import("./aurora3d").then(({mountStage})=>{
      if(!alive)return;
      stage.current=mountStage(el);
      stage.current.draw(pose.current);
      observer.observe(el);
      setStatus("live");
    }).catch(()=>{if(alive)lost();});
    return ()=>{
      alive=false;
      el.removeEventListener("webglcontextlost",lost);
      observer.disconnect();
      cancelAnimationFrame(frame.current);
      stage.current?.dispose();
      stage.current=null;
    };
  },[]);
  useEffect(()=>{
    Object.assign(pose.current,{color:data.color,model:data.model});
    render();
  },[data.color,data.model]);
  const turn=delta=>{pose.current.angle+=delta;render();};
  const car=vehicles[data.model];
  const range=data.miles ? Math.round(car.range/1.609344)+" mi" : car.range+" km";
  const focus={
    Exterior:[.74,.24,car.name+" · "+data.color],
    Range:[0,.17,range+" estimated range · Demo specifications"],
    Roof:[-.63,.68,"Panoramic glass · "+data.color+" surround"],
    Lighting:[1.42,.11,"Front light bar · Daytime running lights"]
  };
  const live=status==="live";
  return <section className="ev-stage" aria-label="Aurora vehicle studio">
    <div className="ev-viewport">
      {!live && <img src={HERO_IMG} alt="Aurora concept vehicle"/>}
      <canvas ref={canvas} tabIndex={live?0:-1} aria-label="3D concept car. Drag to orbit or use left and right arrows."
        onKeyDown={e=>{
          if(["ArrowLeft","ArrowRight"].includes(e.key)){
            e.stopPropagation();e.preventDefault();turn(e.key==="ArrowRight"?.32:-.32);
          }
        }}
        onPointerDown={e=>{
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current={x:e.clientX,y:e.clientY};
        }}
        onLostPointerCapture={()=>{drag.current=null;}}
        onPointerMove={e=>{
          if(!drag.current)return;
          pose.current.elevation=Math.min(.86,Math.max(.06,pose.current.elevation+(e.clientY-drag.current.y)*.006));
          turn((drag.current.x-e.clientX)*.013);
          drag.current={x:e.clientX,y:e.clientY};
        }}/>
      <span className="ev-hint"><Rotate3D size={15}/>{live?"360° · Drag to rotate":status==="loading"?"Loading 3D…":"Photo preview"}</span>
      {live && [-1,1].map(n=><button key={n} className="ev-spin" aria-label={n<0?"Rotate left":"Rotate right"} onClick={()=>turn(n*.48)}>
        {n<0?<ChevronLeft size={16}/>:<ChevronRight size={16}/>}</button>)}
    </div>
    <div className="ev-info" aria-live="polite">{live?focus[view][2]:car.name+" · "+data.color+" · "+range}</div>
    {live && <div className="ev-tabs">{Object.entries(focus).map(([name,[angle,elevation]])=>
      <button key={name} aria-pressed={view===name} onClick={()=>{
        setView(name);Object.assign(pose.current,{angle,elevation});render();
      }}>{name}</button>)}</div>}
    <div className="ev-models">{vehicles.map((v,i)=>
      <button key={v.name} aria-pressed={data.model===i} onClick={()=>{if(i!==data.model)update({model:i});}}>
        <b>{v.name}</b><span>{money(v.price)}</span></button>)}</div>
  </section>;
}
