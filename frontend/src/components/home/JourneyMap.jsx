import {useState} from "react";
import {Link} from "react-router-dom";
import {ArrowUpRight,ChevronRight} from "lucide-react";
import {STAGES,pad} from "../../data/journey";
import {screens} from "../../data/screens";
import {STAGE_COVER,img} from "../../data/images";

export const JourneyMap=()=>{
 const [index,choose]=useState(0);
 const [preview,show]=useState(0);
 const stage=STAGES[index];
 const steps=screens.filter(s=>s.index===index);
 const current=steps[preview];
 return <section id="journey" data-testid="journey-map-section" className="dx-journey">
   <div className="dx-tag">Oliver’s journey <span/> {screens.length} interactive steps</div>
   <h2>Explore the driver experience</h2>
   <div className="dx-stages" role="group" aria-label="Choose a stage">
    {STAGES.map((s,i)=><button key={s.id} aria-pressed={i===index} data-testid={"journey-stage-card-"+s.id}
      onClick={()=>{choose(i);show(0);}}><span>{pad(i+1)}</span>{s.name}</button>)}
   </div>
   <div className="dx-detail">
     <Link className="dx-feature" to={current.path}>
       <img src={img(preview===0?STAGE_COVER[index]:current.source.id)} alt=""/>
       <div><small>{stage.name} / {pad(preview+1)}</small><h3>{current.title}</h3><p>{current.guide}</p></div>
       <ArrowUpRight size={26}/>
     </Link>
     <div className="dx-list">
       <p>{stage.title}</p>
       {steps.map((step,i)=><Link key={step.path} to={step.path} onFocus={()=>show(i)} onMouseEnter={()=>show(i)} data-current={i===preview}>
         <span>{pad(i+1)}</span>{step.title}<ChevronRight size={18}/></Link>)}
       <div data-testid="continuity-layer">{current.tech}</div>
     </div>
   </div>
 </section>;
};
