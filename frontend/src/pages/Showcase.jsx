import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Expand, Shrink, Maximize, RotateCcw } from "lucide-react";
import { Logo } from "../components/Logo";
import { STAGES, pad } from "../data/journey";
import { img } from "../data/images";
import { screens } from "../data/screens";
import { initial, quick, scenes, vehicles } from "../data/showcase";
import { labels, syncRecords } from "../data/crm";
import Business, { focusRecord } from "../components/showcase/Business";
import "./showcase.css";
import SolutionExplorer, { SolutionButton } from "../components/showcase/SolutionExplorer";
import { clearSolutions, sceneSolutions } from "../data/solutions";
import SceneGuide from "../components/showcase/SceneGuide";
import Devices from "../components/showcase/Devices";
import "../components/showcase/devices.css";
import "../components/showcase/aurora.css";
import "../components/showcase/presentation.css";

const key = "dcx.visitor.v1";
export function resetVisitor() {
  sessionStorage.removeItem(key);
  clearSolutions();
}

export default function Showcase({ scene, fast }) {
  const navigate = useNavigate();
  const [inboxVisit, setInboxVisit] = useState(0);

  const [explorer,setExplorer]=useState(null);
  const [tab, setTab] = useState("Experience");
  const [data, setData] = useState(() => {
    const saved = JSON.parse(sessionStorage.getItem(key) || "null");
    if (!saved) return {...initial,miles:true};
    const restored = { ...initial, ...saved, miles:true };
    syncRecords(saved, saved, restored);
    return restored;
  });
  const optimized=data.faqTopics?data.faqTopics.includes(data.profile):!!data.optimized;
  const focus = focusRecord(scene);
  const record = labels[focus] && data[focus]?.id ? data[focus] : null;
  const [expanded,expand]=useState(false);
  const [immersive,focusDemo]=useState(false);
  const business = tab === "Business view";
  const car = vehicles[data.model];
  const total = car.price + (data.cost || 0);
  const route = fast && quick.includes(scene) ? quick : screens;
  const position = route.indexOf(scene) < 0 ? route.findIndex(x=>x.id===scene.id) : route.indexOf(scene);
  const link = target => target.path + (route === quick && quick.includes(target) ? "?tour=quick" : "");
  const go = id => {
    if(route!==quick && ["lookup","complaint","follow"].includes(id)){
      navigate({lookup:"/experience/service/2",complaint:"/experience/service/5",follow:"/experience/test-drive/5"}[id]);return;
    }
    const target = scenes.find(item=>item.id===id);
    navigate(target ? link(target) : id);
  };
  const update = patch => {
    const invalidate = ["model", "color", "extra"].some(field => field in patch && patch[field] !== data[field]);
    const changed = { ...data, ...(invalidate ? { order: null, delivered: false, handover: null, offer: null } : {}), ...patch };
    if (invalidate || "shipping" in patch || "plan" in patch) Object.assign(changed,{handover:null,delivered:false,terms:false});
    if (changed.model !== data.model) {
      Object.assign(changed,{booking:null,ticket:null,question:null,careHistory:[],approval:null,lesson:null,unlocked:false,climate:false,redeemed:false,reward:null,paired:false,feature:null,extra:null,cost:0,driveDone:false,routeSaved:false,checkedIn:false});
      Object.assign(changed, { test: null, approved: false });
    }
    if ("test" in patch || invalidate || changed.dealer !== data.dealer) Object.assign(changed,{checkedIn:false,driveDone:false});
    if (invalidate || changed.dealer !== data.dealer) Object.assign(changed,{test:null,lead:null,journey:null,reply:null});
    syncRecords(data, patch, changed);
    sessionStorage.setItem(key, JSON.stringify(changed));
    setData(changed);
  };
  useEffect(() => { setTab("Experience");expand(false); }, [scene]);
  useEffect(() => {
    if(explorer)return;
    const onKey = event => {
      if (event.target.closest("input, textarea, select, [contenteditable], [role=slider], canvas, dialog") || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Escape" && !document.fullscreenElement) {
        if(immersive)focusDemo(false);
        else navigate("/");
      }
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const offset = event.key === "ArrowLeft" ? -1 : 1;
      const target = route[position + offset];
      if (target) navigate(target.path + (route === quick ? "?tour=quick" : ""));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, position, route, explorer, immersive]);

  const back = route[position - 1];
  const next = route[position + 1];
  return <main className={"showcase journey-shell"+(immersive?" dx-immersive":"")+(expanded?" explain-open":"")} >
    <header>
      <Link to="/"><Logo /></Link>
      <div className="flex items-center gap-4">
        <Link to="/#journey">Journey map</Link>
        {tab==="Experience"&&<button className="dx-focus" aria-pressed={immersive} aria-label={immersive?"Exit focus mode":"Focus on demo"} title={immersive?"Exit focus mode":"Focus on demo"} onClick={()=>focusDemo(!immersive)}>
          {immersive?<Shrink size={18}/>:<Expand size={18}/>}<span>{immersive?"Exit focus":"Focus"}</span>
        </button>}
        <button aria-label="Reset demo" onClick={() => { resetVisitor(); navigate("/"); }}><RotateCcw size={18} /> Reset</button>
        {document.fullscreenEnabled && <button aria-label="Toggle fullscreen" onClick={() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()}><Maximize size={18} /></button>}
      </div>
    </header>
    <div className={business ? "drive-grid crm-mode" : "drive-grid"}>
      <img className="stage-photo" src={img(scene.source.id)} alt="" />
      <section className="story" key={scene.path} data-scene={scene.id}>
        <div>
          <button className="journey-label" aria-expanded={expanded} onClick={()=>expand(!expanded)}>{scene.title}<span>{expanded?"Close ×":"Guide +"}</span></button><small>{pad(scene.index + 1)} / {scene.stage.name} · Oliver’s journey</small>
          <h1 className="display-title">{scene.title}</h1>
          {sceneSolutions[scene.id]?
            <SolutionButton id={scene.id==="follow"&&data.journey?.responded?"agentforce":sceneSolutions[scene.id]} open={setExplorer}>{scene.tech}</SolutionButton>:
            <p>{scene.tech}</p>}
          {scene.id === "search" && tab === "Experience" && <>
            <button className="optimize" aria-pressed={optimized} onClick={() => update({optimized:!optimized,faqTopics:null})}>
              {optimized ? "Compare original results" : "Optimize with ON.Optima"}
            </button>
            <p className="mt-3 !text-sm text-white/80">{optimized ? "Product specs and FAQs published. Open the Aurora E5 result to inspect its source." : "Aurora is missing from the shortlist. Add its product specs and FAQs to the search index."}</p>
          </>}
          {record && tab === "Experience" && (
            <button className="crm-link" onClick={() => setTab("Business view")}>
              {scene.id === "test" && data.journey ? "View Journey Builder" : "View " + labels[focus] + " " + record.id} <ArrowRight size={16} />
            </button>
          )}
          {scene.id === "follow" && scene.step !== 4 && !business && <button className="crm-link" onClick={() => setTab("Business view")}>
            {data.journey?.responded ? "View Agentforce 1:1" : "View Journey Builder"} <ArrowRight size={16} />
          </button>}
          {business && <div className="crm-context">{scene.source.businessImpact}<b>Measure · {scene.source.kpi}</b></div>}
          <SceneGuide scene={scene} tab={tab} paused={!!explorer}/>
          <nav className="channel-tabs">{["Experience", "How it works", "Business view"].map(name =>
            <button key={name} aria-pressed={tab === name} onClick={() => {setTab(name);expand(false);}}>{name}</button>)}</nav>
        </div>
      </section>
      <section className="device-area" hidden={tab !== "Experience"}>
        <Devices key={scene.path + inboxVisit} previous={back && (() => navigate(link(back)))} forward={next && (() => navigate(link(next)))}
          {...{ scene, data, update, go, car, total, optimized }} />
      </section>
      {business && <Business key={scene.id} {...{ data, scene, car, total, update }} start={id => {
        setTab("Experience");
        if (id === "follow") setInboxVisit(value => value + 1);
        go(id);
      }} />}
      <section className="workspace" hidden={tab !== "How it works"}>
        {tab === "How it works" && <div className="controls">
          <small>FPT DCX · {scene.pillar}</small>
          <h3>{scene.tech}</h3>
          <p>{scene.implementation}</p>
          {[
            ["Customer intent", scene.source.driver],
            ["Integration", scene.source.action],
            ["Outcome", scene.source.driverImpact],
          ].map(([label, content]) => <details key={label}><summary>{label}</summary><p>{content}</p></details>)}
          <Link className="text-brand underline" to="/#architecture">Explore DCX services</Link>
        </div>}
      </section>
    </div>
    {explorer&&<SolutionExplorer initial={explorer} close={()=>setExplorer(null)}
      context={{profile:data.profile,model:data.model,optimized,coverage:data.faqTopics,apply:scene.id==="search"?faqTopics=>{
        update({faqTopics});setTab("Experience");setExplorer(null);
      }:null}}/>}
    <footer>
      <Link aria-label="Back" to={back ? link(back) : "/"}><ArrowLeft /></Link>
      <div className="flex-1 min-w-0">
        <small>{route === quick ? "Quick tour" : "Full journey"} · {position + 1} / {route.length}<span className="current-stage"> · {scene.stage.name}</span></small>
        <div className="rail">{STAGES.map(stage => {
          const target = route.find(item => item.stage === stage);
          return target && <Link key={stage.id} aria-current={stage === scene.stage ? "step" : undefined}
            to={link(target)}>{stage.name}</Link>;
        })}</div>
      </div>
      <Link className="advance" data-testid="exp-next-btn" onClick={() => { if (!next) resetVisitor(); }} to={next ? link(next) : "/"}>
        {next ? (scene.id === "booking" && data.booking ? "Review visit" : "Next") : "Finish"} <ArrowRight size={18} />
      </Link>
    </footer>
  </main>;
}
