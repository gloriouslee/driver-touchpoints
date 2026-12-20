import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import {ArrowUpRight,ChevronLeft,ChevronRight,Pause,Play} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { STAGE_COVER, img } from "../data/images";
import { STAGES } from "../data/journey";
import { parseIds } from "../data/solutions";
import SolutionExplorer from "../components/showcase/SolutionExplorer";
import TourPlanner from "../components/home/TourPlanner";
import { getStudio } from "../lib/studio";
import { Nav } from "../components/Nav";
import { Hero } from "../components/home/Hero";
import { Persona } from "../components/home/Persona";
import { JourneyMap } from "../components/home/JourneyMap";
import { Accelerators } from "../components/home/Accelerators";
import { Architecture } from "../components/home/Architecture";
import { ValueMatrix } from "../components/home/ValueMatrix";
import { FinalCta } from "../components/home/FinalCta";

function Attract() {
  const [welcome] = useState(() => {
    const studio = getStudio();
    return studio.events[studio.active].notes[0] || "FPT DCX · Driver Experience";
  });
  const [slide, setSlide] = useState(0);
  const [paused,pause]=useState(()=>window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const next=()=>setSlide(i=>(i+1)%STAGES.length);
  useEffect(()=>{
    if(paused)return;
    const timer=setTimeout(()=>setSlide(i=>(i+1)%STAGES.length),7500);
    return ()=>clearTimeout(timer);
  },[slide,paused]);
  const stage=STAGES[slide];
  const showQR=!["localhost","127.0.0.1","[::1]"].includes(window.location.hostname);
  return <main className="dx-hero dx-attract" data-photo={slide===0?0:1}>
    <img className="dx-photo" key={slide} alt="" src={slide===0?img("HERO_IMG"):img(STAGE_COVER[slide])}/>
    <div className="dx-layout">
      <nav aria-label="Showcase"><Link replace to="/"><img src="/fpt-2023.png" alt="FPT"/>Home</Link><Link replace to="/?solutions=all">Solutions</Link><Link replace to="/booth">Booth</Link></nav>
      <div className="dx-intro">
        <div className="dx-tag">{welcome}</div>
        <h1>{["Will AI find you?","Which EV fits?","Take a test drive.","Ready to order?","Meet your EV.","Time to charge?","Need a hand?","What comes next?"][slide]}</h1>
        <p>{stage.title}</p>
        <div className="dx-buttons"><Link replace to="/ces">Touch to explore <ArrowUpRight size={19}/></Link><Link replace to={"/experience/"+stage.id+"/1"}>Open {stage.name}</Link></div>
      </div>
      {showQR&&<div className="dx-qr"><QRCodeSVG size={138} marginSize={4} value={window.location.origin+"/ces"}/>Scan to explore on your phone</div>}
      <div className="dx-play"><b>0{slide+1} / 08</b><span>{stage.name}</span>
        <button aria-label="Previous stage" onClick={()=>setSlide(i=>(i+7)%8)}><ChevronLeft/></button>
        <button aria-label={paused?"Play slideshow":"Pause slideshow"} onClick={()=>pause(!paused)}>{paused?<Play size={18}/>:<Pause size={18}/>}</button>
        <button aria-label="Next stage" onClick={next}><ChevronRight/></button>
      </div>
    </div>
  </main>;
}

export default function Home() {
  const [query,setQuery] = useSearchParams();
  const requested=query.get("solutions");
  const ids=parseIds(requested);
  const catalog=requested==="all";
  const attract = query.has("attract");
  if (attract) return <Attract />;
  return (
    <main className="bg-abyss text-ink" data-testid="home-page">
      {(catalog || ids.length>0) && <SolutionExplorer key={requested} initial={requested} fromLink={!catalog} launch
        close={()=>setQuery(prev=>{prev.delete("solutions");return prev;}, {replace:true})}/>}
      {query.has("customize") && !catalog && !ids.length &&
        <TourPlanner query={query} close={() => setQuery({}, { replace: true })}/>}
      <Nav />
      <Hero />
      <Persona />
      <JourneyMap />
      <Accelerators />
      <Architecture />
      <ValueMatrix />
      <FinalCta />
    </main>
  );
}
