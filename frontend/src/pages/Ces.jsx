import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Maximize, Pause, Play, QrCode, RotateCcw, Volume2, VolumeX, X, Captions, Presentation } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Logo } from "../components/Logo";
import SolutionExplorer, { SolutionButton } from "../components/showcase/SolutionExplorer";
import { clearSolutions, sceneSolutions } from "../data/solutions";
import Spotlight from "../components/showcase/Spotlight";
import AgentJourney from "../components/showcase/AgentJourney";
import Devices from "../components/showcase/Devices";
import Business from "../components/showcase/Business";
import { Architecture, Impact, Readiness, Audit } from "../components/showcase/Xray";
import { vehicles, scenes, money } from "../data/showcase";
import { act, bestFit, chapters, chapterPreview, done, merge, prepare, seed } from "../data/ces";
import { openEmail } from "../data/marketing";
import { img } from "../data/images";
import "./ces.css";

const views=["Customer","Business","Technology","Impact"];
const visitor="dcx.ces.v1";
export function clearCes() { sessionStorage.removeItem(visitor); clearSolutions(); }
function start(query) {
  const fresh={i:0,data:seed(),answers:{}};
  if (query.has("chapter")) {
    const i=chapters.findIndex(c=>c.label===query.get("chapter"));
    if (i>=0) return {...fresh,i,data:chapterPreview(i,query.get("view")==="business")};
  }
  if(query.has("play")) return fresh;
  try {return JSON.parse(sessionStorage.getItem(visitor))||fresh;} catch {return fresh;}
}
function actionName(i,data) {
  if(i===0 && data.optimized)return "Restore original results";
  if(i===5 && data.journey?.responded && !data.journey.handoff)return "Talk to Sales";
  if(done(i,data))return ["","See my build","Book a test drive","View the lead","See Journey Builder","View handoff","View case","AI readiness check"][i];
  return chapters[i].action;
}
function status(i,d) {
  return [
    d.optimized?"Aurora appears in this example. Open its source to verify the details.":d.faqTopics?"The published FAQ does not cover this query. Try another audience or edit the FAQ.":"",
    bestFit(d)<0?"No match. Adjust the filters before continuing.":d.selected?vehicles[d.model].name+" · "+money(vehicles[d.model].price)+" fits your budget.":"",
    d.extra?d.extra+" added · "+d.color:"",
    d.test?"Lead "+d.lead.id+" · "+d.lead.owner:"",
    d.journey?"Delivered · "+d.journey.subject:"",
    d.journey?.handoff?"Sales received the conversation.":d.journey?.responded?"Reply received. Ask for a sales advisor.":"",
    d.ticket?d.ticket.id+" · "+d.ticket.status:"",
    "",
  ][i];
}
function Tools({kind,close,chapter,changeChapter}) {
  const dialog=useRef();
  useEffect(()=>{const el=dialog.current;el.showModal();return ()=>el.close();},[]);
  const url=new URL("/ces",window.location.origin);
  url.searchParams.set("chapter",chapter.label);
  const local=["localhost","127.0.0.1","[::1]"].includes(url.hostname);
  return <dialog className="cx-tools" ref={dialog} onCancel={close} data-lenis-prevent>
    <button className="cx-close" aria-label="Close" onClick={close}><X/></button>
    {kind==="share"?<>
      <small>Personal experience</small><h2>Explore on your phone</h2>
      <p>Start at {chapter.label} with sample data. Your answers stay on this device.</p>
      {local?<p className="cx-warning">This computer is using localhost. Open the demo via a phone-accessible address to generate a working QR code.</p>:
        <QRCodeSVG value={url.href} size={215} marginSize={4} level="M"/>}
      <a href={url.href} target="_blank" rel="noreferrer">{url.href}</a>
    </>:<>
      <small>Presenter / {chapter.label}</small><h2>Talking points</h2>
      <p>{chapter.scene.source.businessImpact}</p><b>Ask the visitor</b><p>How do you measure {chapter.kpi.toLowerCase()} today?</p>
      <a className="block mb-5" href={window.location.hostname==="127.0.0.1"&&window.location.port==="3000"?"http://127.0.0.1:4100/booth":"/booth"}>Open local booth display →</a>
      <b>Jump to a scene</b><p>Missing bookings and emails use sample data.</p>
      <div className="cx-dimensions">{chapters.map((c,n)=><button key={c.label} aria-pressed={chapter===c} onClick={()=>{changeChapter(n);close();}}>{c.label}</button>)}</div>
    </>}
  </dialog>;
}

export default function Ces() {
  const [query]=useSearchParams();
  const navigate=useNavigate();
  const [state,setState]=useState(()=>start(query));
  const {i,data,answers}=state;
  const view=query.get("view");
  const [tab,setTab]=useState(i===7 ? (view==="readiness"?0:3) : (view==="business"?1:0));
  const [play,setPlay]=useState(query.has("play"));
  const [elapsed,setElapsed]=useState(0);
  const [voice,setVoice]=useState(false);
  const [cc,setCc]=useState(true);
  const [guided,setGuided]=useState(false);
  const [agent,setAgent]=useState(view==="agent" && i!==7);
  const [tools,setTools]=useState("");
  const c=chapters[i];
  const scene=c.scene;
  const solution=i===5?"agentforce":sceneSolutions[scene.id]||"optima";
  const viewing=tools==="explore";
  const car=vehicles[data.model];
  const total=car.price+(data.cost||0);
  const ticked=useRef(new Set());
  const main=useRef();
  const message=status(i,data);
  const caption=agent&&tab===0&&i<7?c.notes[1]:tab===2?c.notes[0]:tab===3?c.before+". "+c.after+".":tab===1?c.scene.implementation:c.guide;
  const segment=chapters.slice(0,i).reduce((n,s)=>n+s.seconds,0);
  const remaining=180-segment-elapsed;
  const action=actionName(i,data);
  const update=patch=>setState(s=>({...s,data:merge(s.data,{...patch,...("model" in patch?{selected:true}:{})})}));
  useEffect(()=>{
    if((i===4||i===5)&&tab===0&&!agent&&data.journey&&!data.journey.opened)
      setState(s=>({...s,data:merge(s.data,openEmail(s.data))}));
  },[i,tab,agent,data.journey]);
  useEffect(()=>{
    if(play)return;
    let timeout;
    function restart(){
      clearTimeout(timeout);
      timeout=setTimeout(()=>navigate("/?attract=1",{replace:true}),180000);
    }
    const events=["pointerdown","keydown","wheel","touchmove"];
    events.forEach(name=>window.addEventListener(name,restart));
    restart();
    return ()=>{clearTimeout(timeout);events.forEach(name=>window.removeEventListener(name,restart));};
  },[play,tools,navigate]);
  const jump=useCallback(n=>{
    if(n<0||n>=chapters.length)return;
    if(i===1 && n===2 && bestFit(data)<0){
      setElapsed(0);ticked.current.clear();
      setAgent(false);setTab(0);setPlay(false);setGuided(true);return;
    }
    setState(s=>({...s,i:n,data:prepare(n,s.i===1 && n>1 && !s.data.selected ? act(1,s.data) : s.data)}));
    setElapsed(0);ticked.current.clear();setTab(n===7?3:0);
    main.current?.scrollIntoView({block:"start"});
  },[i,data]);
  function reset(playing=false) {
    clearCes();setState({i:0,data:seed(),answers:{}});setPlay(playing);setVoice(false);setCc(true);setGuided(false);setAgent(false);
    setTab(0);setElapsed(0);ticked.current.clear();setTools("");
    navigate("/ces",{replace:true});main.current?.scrollIntoView();
  }
  function go(id) {
    const index=chapters.findIndex(ch=>ch.scene.id===id);
    if(index>=0)jump(index);
    else if(id==="site")jump(1);
    else {
      sessionStorage.setItem("dcx.visitor.v1",JSON.stringify(data));
      navigate(scenes.find(s=>s.id===id)?.path||"/");
    }
  }
  function perform() {
    if(i===7){setTab(0);return;}
    if(i && done(i,data)) {
      if(i<3 || tab===1)jump(i+1);
      else setTab(1);
      return;
    }
    setState(s=>({...s,data:act(s.i,s.data)}));
    if(i===5&&(!agent||data.journey.responded))setTab(1);
  }
  useEffect(()=>{sessionStorage.setItem(visitor,JSON.stringify(state));},[state]);
  useEffect(()=>{
    if(!play)return;
    const timer=setInterval(()=>setElapsed(x=>x+1),1000);
    return ()=>clearInterval(timer);
  },[play,i]);
  useEffect(()=>{
    if(!play||ticked.current.has(elapsed))return;
    ticked.current.add(elapsed);
    if(elapsed>=c.seconds){
      if(i===7){setPlay(false);setElapsed(c.seconds);return;}
      jump(i+1);return;
    }
    if(elapsed===6 && i!==7 && !done(i,data))setState(s=>({...s,data:act(i,s.data)}));
    if(elapsed===10)setTab(i===7?2:i===1||i===2?2:1);
    if(i===5 && elapsed===16 && !done(i,data))setState(s=>({...s,data:act(i,s.data)}));
    if(i===7 && elapsed===21)setTab(0);
  },[play,elapsed,i,data,c,jump]);
  useEffect(()=>{
    if(!voice||viewing||!window.speechSynthesis)return;
    const speech=window.speechSynthesis;
    const line=new SpeechSynthesisUtterance(caption);
    line.lang="en-US";
    speech.speak(line);
    return ()=>speech.cancel();
  },[voice,caption,viewing]);
  useEffect(()=>{
    function key(e){
      if(tools||e.target.closest("input,textarea,select,[contenteditable]")||e.altKey||e.metaKey||e.ctrlKey)return;
      if(e.key==="ArrowRight"||e.key==="ArrowLeft"){setPlay(false);jump(i+(e.key==="ArrowRight"?1:-1));}
    }
    window.addEventListener("keydown",key);
    return ()=>window.removeEventListener("keydown",key);
  },[i,tools,jump]);
  const props={scene,data,update,go,car,total,optimized:data.optimized,ces:true};
  const business=tab===1 && i!==0;
  return <main ref={main} className="showcase ces">
    <header>
      <Link to="/"><Logo/></Link>
      <div className="cx-buttons">
        <button aria-label={play?"Pause tour":"Play tour"} className="cx-watch" onClick={()=>{setGuided(false);if(remaining===0)reset(true);else setPlay(!play);}}>
          {play?<Pause/>:<Play/>}{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,"0")}
        </button>
        <button title="Subtitles" aria-label="Subtitles" aria-pressed={cc} onClick={()=>setCc(!cc)}><Captions/></button>
        {"speechSynthesis" in window && <button title="Audio guide" aria-label="Audio guide" aria-pressed={voice} onClick={()=>setVoice(!voice)}>{voice?<Volume2/>:<VolumeX/>}</button>}
        <button title="Presenter notes" aria-label="Presenter notes" onClick={()=>{setPlay(false);setTools("notes");}}><Presentation/></button>
        <button title="Share chapter" aria-label="Share chapter" onClick={()=>{setPlay(false);setTools("share");}}><QrCode/></button>
        <button title="Reset tour" aria-label="Reset tour" onClick={()=>reset()}><RotateCcw/></button>
        {document.fullscreenEnabled && <button className="cx-expand" aria-label="Fullscreen" onClick={()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}><Maximize/></button>}
      </div>
    </header>
    <div className={"drive-grid"+(business?" crm-mode":"")} onPointerDownCapture={()=>setPlay(false)}>
      <img className="stage-photo" key={"photo"+i} alt="" src={img(scene.source.id)}/>
      <section className="story" key={"story"+i}>
        <small>0{i+1} / {c.offering}</small>
        <h1 className="display-title">{c.title}</h1>
        <SolutionButton id={solution} open={()=>{setPlay(false);setTools("explore");}}>
          {i===7?"Explore all solutions":c.product}
        </SolutionButton>
        {i<7&&<div className="cx-toggle" aria-label="Journey type" role="group">{["Human","AI Agent"].map((name,n)=>
          <button key={name} aria-pressed={agent===!!n} onClick={()=>{setAgent(!!n);setTab(0);setPlay(false);}}>{name}</button>)}</div>}
        <div className="cx-caption">
          <button className="cx-guide-button" aria-pressed={guided} onClick={()=>{setPlay(false);setGuided(!guided);}}>
            <i className="cx-orb" aria-hidden="true"/>{guided?"Hide guide":"Show me"}
          </button>{cc && <div aria-live="polite">{caption}</div>}</div>
        {message && <div className="cx-status" role="status">{message}</div>}
        {!((agent||i===7)&&tab===0)&&<button className="cx-action" disabled={i===1&&bestFit(data)<0} onClick={perform}>
          {tab===1&&i>=3&&i<7&&done(i,data)?"Continue":action}<ArrowRight size={17}/>
        </button>}
        <nav className="channel-tabs" aria-label="Experience X-Ray">{views.map((view,n)=>
          <button key={n} aria-pressed={tab===n} onClick={()=>setTab(n)}>{n===0&&i===7?"Readiness":view}</button>)}</nav>
      </section>
      <div className="cx-stage" key={"stage"+i}>
        {agent&&tab===0&&i!==7&&<AgentJourney {...{i,data,perform,action}} chapter={c}/>}
        {i!==7 && <section className="device-area" hidden={tab!==0||agent}>
          <Devices {...props} previous={i?()=>jump(i-1):null} forward={()=>jump(i+1)}/>
        </section>}
        {tab===0&&i===7&&<Readiness answers={answers} setAnswers={a=>setState(s=>({...s,answers:a}))}/>}
        {tab===1&&i===0&&<Audit data={data} change={perform}/>}
        {business && <Business key={String(!!done(i,data)) + String(!!data.journey?.responded)} {...props} start={id=>{setTab(0);if(scene.id!==id)go(id);}}/>}
        {tab===2&&<Architecture chapter={c}/>}
        {tab===3&&<Impact chapter={c} data={data}/>}
        <div className="cx-label">FPT DCX　/　Interactive simulation　·　Aurora Motors</div>
      </div>
    </div>
    <footer>
      <button aria-label="Previous chapter" onClick={()=>{setPlay(false);i?jump(i-1):navigate("/");}}><ArrowLeft/></button>
      <div className="flex-1 min-w-0"><small>{play?"Auto play":"Guided tour"} · {i+1} / 8</small>
        <div className="cx-rail">{chapters.map((chapter,n)=><button key={n} aria-current={i===n?"step":undefined} aria-label={chapter.label}
          onClick={()=>{setPlay(false);jump(n);}}>{chapter.label}</button>)}</div>
      </div>
      <button className="advance" onClick={()=>{setPlay(false);if(i===7){clearCes();navigate("/");}else jump(i+1);}}>{i===7?"Finish":"Next"} <ArrowRight size={17}/></button>
    </footer>
    {guided&&!tools&&!play&&<Spotlight context={{i,tab,data,agent,complete:done(i,data),noMatch:bestFit(data)<0}} close={()=>setGuided(false)}/>}
    {viewing&&<SolutionExplorer initial={i===7?"all":solution} close={()=>setTools("")}
      context={{profile:data.profile,optimized:data.optimized,coverage:data.faqTopics,apply:i===0?faqTopics=>{
        update({faqTopics});setTab(0);setTools("");setAgent(false);
      }:null}}/>}
    {tools&&!viewing&&<Tools kind={tools} close={()=>setTools("")} chapter={c} changeChapter={jump}/>}
  </main>;
}
