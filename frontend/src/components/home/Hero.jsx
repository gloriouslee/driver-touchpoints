import {useState} from "react";
import {Link} from "react-router-dom";
import {ArrowDown,ArrowUpRight,Play,SlidersHorizontal} from "lucide-react";
import {HERO_IMG,img} from "../../data/images";
import {scrollToTarget} from "../../lib/lenis";
import "./panorama.css";

const features=[
  {label:"Discovery",image:HERO_IMG,alt:"Aurora electric SUV lit from above",headline:["Your next customer","might be AI."],body:"Follow Oliver from his first EV search to a test drive, delivery and his first service appointment.",action:"Try the 3-minute tour",path:"/ces?chapter=Search"},
  {label:"Showroom",image:img("s2t2"),alt:"The vehicle interior viewed from the rear seats",headline:["Step inside","the Aurora."],body:"Choose a model, explore the cabin and see how your build changes the price.",action:"Open 3D showroom",path:"/experience/research/2"},
  {label:"Ownership",image:img("s6t3"),alt:"An electric SUV at a charging station",headline:["Plan the next","charging stop."],body:"Set a starting charge and trip distance. Compare nearby stations and save an available stop.",action:"Plan a trip",path:"/experience/drive/2"}
];
export const Hero=()=>{
 const [active,select]=useState(0);
 const feature=features[active];
 return <>
  <section className="dx-hero" data-testid="hero-section" data-photo={active}>
    <img key={feature.image} className="dx-photo" src={feature.image} alt={feature.alt} fetchPriority="high"/>
    <div className="dx-layout">
      <div className="dx-intro">
        <div className="dx-tag">FPT DCX <span/> Automotive showcase</div>
        <div aria-live="polite">
          <h1 data-testid="hero-title">{feature.headline[0]}<br/>{feature.headline[1]}</h1>
          <p>{feature.body}</p>
        </div>
        <div className="dx-buttons">
          <Link to={feature.path} data-testid="hero-start-walkthrough-btn">{active===0?<Play size={16} fill="currentColor"/>:<ArrowUpRight size={18}/>}{feature.action}</Link>
          <Link to="/ces?play=1">Watch demo <ArrowUpRight size={16}/></Link>
        </div>
      </div>
      <div className="dx-switch" aria-label="Featured experiences" role="group">
        {features.map((f,i)=><button key={f.label} onClick={()=>select(i)} aria-pressed={i===active}>
          <img src={f.image} alt=""/><span>0{i+1}</span>{f.label}
        </button>)}
        <button className="dx-jump" onClick={()=>scrollToTarget("#journey")} data-testid="hero-view-map-btn">Journey map <ArrowDown size={17}/></button>
      </div>
    </div>
  </section>
  <nav className="dx-shortcuts" aria-label="Demo shortcuts">
    <Link to="/?customize=1" aria-haspopup="dialog"><SlidersHorizontal size={16}/>Personalize tour</Link>
    {[["AI Agent Journey","/ces?chapter=Search&view=agent"],["Business View","/ces?chapter=Test+drive&view=business"],["3D showroom","/ces?chapter=Build"],["What If Simulator","/lab"],["Experience Studio","/studio"],["AI readiness","/ces?chapter=Impact&view=readiness"]].map(([label,path])=><Link key={path} to={path}>{label}<ArrowUpRight size={15}/></Link>)}
  </nav>
 </>;
};
