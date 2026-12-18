import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { STAGE_COVER, img } from "../data/images";
import { STAGES } from "../data/journey";
import { parseIds } from "../data/solutions";
import SolutionExplorer from "../components/showcase/SolutionExplorer";
import TourPlanner from "../components/home/TourPlanner";
import { getStudio } from "../lib/studio";
import { Nav } from "../components/Nav";
import { Hero } from "../components/home/Hero";
import { Marquee } from "../components/home/Marquee";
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
  const navigate = useNavigate();
  useEffect(() => {
    const timer = setInterval(() => setSlide(index => (index + 1) % STAGES.length), 5500);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
    <nav aria-label="Showcase" className="absolute inset-x-0 top-4 z-10 flex justify-center gap-2 text-sm font-semibold text-white">
      <Link replace to="/" className="rounded-full bg-black/50 px-5 py-3">Home</Link>
      <Link replace to="/?solutions=all" className="rounded-full bg-black/50 px-5 py-3">Solutions</Link>
      <Link replace to="/booth" className="rounded-full bg-black/50 px-5 py-3">Booth</Link>
    </nav>
    <button onClick={() => navigate("/ces", { replace: true })} className="relative grid h-[100svh] w-full place-items-center overflow-hidden bg-violet text-white">
      <img src={img(STAGE_COVER[slide])} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
      <div className="relative px-6">
        <p className="text-lg font-semibold">{welcome}</p>
        <h1 className="display-title my-10 text-[min(11vw,13vh,9rem)]">{["Will AI find you?", "Which EV fits?", "One tap. One lead.", "Ready to order?", "Meet your EV.", "Time to charge?", "Need a hand?", "What comes next?"][slide]}</h1>
        {!["localhost","127.0.0.1","[::1]"].includes(window.location.hostname) &&
          <span className="mb-5 flex flex-col items-center gap-2"><QRCodeSVG size={148} marginSize={4} value={window.location.origin+"/ces"}/>Scan to explore independently</span>}
        <span className="inline-block rounded-full bg-fpt px-8 py-4 text-lg font-bold text-black">Touch to explore</span>
      </div>
    </button>
    </>
  );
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
      <Marquee />
      <Persona />
      <JourneyMap />
      <Accelerators />
      <Architecture />
      <ValueMatrix />
      <FinalCta />
    </main>
  );
}
