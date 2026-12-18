import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Maximize, Pause, Play, QrCode, RotateCcw, Volume2, VolumeX, X, Captions, Presentation } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { countVisit } from "../lib/studio";
import { Logo } from "../components/Logo";
import SolutionExplorer, { SolutionButton } from "../components/showcase/SolutionExplorer";
import { clearSolutions, sceneSolutions } from "../data/solutions";
import Spotlight from "../components/showcase/Spotlight";
import AgentJourney from "../components/showcase/AgentJourney";
import Devices from "../components/showcase/Devices";
import Business from "../components/showcase/Business";
import { Architecture, Impact, Readiness, Audit } from "../components/showcase/Xray";
import { vehicles, scenes, money } from "../data/showcase";
import { act, bestFit, chapters, chapterPreview, done, merge, prepare, waitingForCustomer } from "../data/ces";
import { tourFrom, tourData, tourParams } from "../data/tours";
import { actions, openEmail } from "../data/marketing";
import { img } from "../data/images";
import "./ces.css";

const views=["Customer","Business","Technology","Impact"];
const visitor="dcx.ces.v1";
export function clearCes() { sessionStorage.removeItem(visitor); clearSolutions(); }
function start(query, tour) {
  const fresh = { i: 0, data: tourData(tour), answers: {} };
  if (tour.audience) {
    const stop = tour.stops.find(({ index }) => chapters[index].label === query.get("chapter"));
    const i = stop?.index ?? 0;
    return { ...fresh, i, data: prepare(i, fresh.data) };
  }
  if (query.has("chapter")) {
    const i=chapters.findIndex(c=>c.label===query.get("chapter"));
    if (i>=0) return {...fresh,i,data:chapterPreview(i,query.get("view")==="business")};
  }
  if(query.has("play")) return fresh;
  try {return JSON.parse(sessionStorage.getItem(visitor))||fresh;} catch {return fresh;}
}
function actionName(i,data,next) {
  if(i===6 && !data.ticket)return data.reviewRequested?"Review in chat":"Review service charge";
  if(i===0 && data.optimized)return "Restore original results";
  if (i === 5 && waitingForCustomer(data)) return "View conversation";
  if(i===5 && data.journey?.responded && !data.journey.handoff)return "Talk to Sales";
  if (i > 0 && i < 3 && done(i, data) && next !== i + 1) return "Next · " + chapters[next].label;
  if(done(i,data))return ["","See my build","Book a test drive","View the lead","See Journey Builder","View handoff","View case","AI readiness check"][i];
  return chapters[i].action;
}
function status(i,d) {
  if (i === 5 && waitingForCustomer(d)) {
    return d.journey.intent === "Need more time" ? "Follow-up paused until Oliver replies." : "Waiting for the competing model and trim.";
  }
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
function Tools({kind,close,chapter,changeChapter,tour}) {
  const dialog=useRef();
  useEffect(()=>{const el=dialog.current;el.showModal();return ()=>el.close();},[]);
  const url=new URL("/ces",window.location.origin);
  url.search = tourParams(tour).toString();
  url.searchParams.set("chapter",chapter.label);
  const local=["localhost","127.0.0.1","[::1]"].includes(url.hostname);
  return <dialog className="cx-tools" ref={dialog} onCancel={close} data-lenis-prevent>
    <button className="cx-close" aria-label="Close" onClick={close}><X/></button>
    {kind==="share"?<>
      <small>Personal experience</small><h2>Explore on your phone</h2>
      {tour.audience && <p>{tour.audience.name} · {tour.driver.profile} · {tour.duration}s tour</p>}
      <p>Start at {chapter.label} with sample data. Your answers stay on this device.</p>
      {local?<p className="cx-warning">This computer is using localhost. Open the demo via a phone-accessible address to generate a working QR code.</p>:
        <QRCodeSVG value={url.href} size={215} marginSize={4} level="M"/>}
      <a href={url.href} target="_blank" rel="noreferrer">{url.href}</a>
    </>:<>
      <small>Presenter / {chapter.label}</small><h2>Talking points</h2>
      <p>{chapter.scene.source.businessImpact}</p><b>Ask the visitor</b><p>How do you measure {chapter.kpi.toLowerCase()} today?</p>
      <a className="block mb-5" href={window.location.hostname==="127.0.0.1"&&window.location.port==="3000"?"http://127.0.0.1:4101/booth":"/booth"}>Open local booth display →</a>
      <Link to={"/?customize=1&" + tourParams(tour)} className="block mb-5">Personalize tour →</Link>
      <b>Jump to a scene</b><p>Missing bookings and emails use sample data.</p>
      <div className="cx-dimensions">{tour.stops.map(({index}) =>
        <button key={index} aria-pressed={chapter === chapters[index]} onClick={() => {changeChapter(index);close();}}>
          {chapters[index].label}
        </button>)}
      </div>
    </>}
  </dialog>;
}

export default function Ces() {
  const [query]=useSearchParams();
  const navigate=useNavigate();
  const tour = useMemo(() => tourFrom(query), [query]);
  const [state,setState]=useState(()=>start(query, tour));
  const {i,data,answers}=state;
  const { stops, audience } = tour;
  const position = stops.findIndex(stop => stop.index === i);
  const previous = stops[position - 1]?.index;
  const next = stops[position + 1]?.index;
  const { seconds } = stops[position];
  const view=query.get("view");
  const [tab,setTab]=useState(i===7 ? (view==="readiness"?0:3) : (view==="business"?1:0));
  const [play,setPlay]=useState(query.has("play"));
  const [elapsed,setElapsed]=useState(0);
  const [voice,setVoice]=useState(false);
  const [cc,setCc]=useState(true);
  const [guided,setGuided]=useState(false);
  const [agent,setAgent]=useState(view==="agent" && i!==7);
  const [tools,setTools]=useState("");
  const [feedback, setFeedback] = useState("Too expensive");
  const c=chapters[i];
  const scene=i===6 && ["lookup","booking"].includes(data.serviceView) ? scenes.find(s=>s.id===data.serviceView) : c.scene;
  const counted=useRef({});
  useEffect(()=>{
    const last=counted.current;
    if(last.chapter!==i)countVisit("Chapter · "+chapters[i].label);
    const flags={
      "Showroom viewed":i===2 && tab===0 && !agent,
      "Share opened":tools==="share",
      "Booking confirmed":!!data.test,
      "Case opened":!!data.ticket,
      "Assessment complete":Object.keys(answers).length===12
    };
    for(const name of Object.keys(flags)) {
      if (name==="Booking confirmed" && (i!==3 || last.chapter!==3)) continue;
      if (name==="Case opened" && (i!==6 || last.chapter!==6)) continue;
      if (name==="Assessment complete" && last.chapter===undefined) continue;
      if (flags[name]&&!last[name])countVisit(name);
    }
    counted.current={chapter:i,...flags};
  },[i,tab,agent,tools,answers,data.test,data.ticket]);
  const solution=i===5?"agentforce":sceneSolutions[scene.id]||"optima";
  const viewing=tools==="explore";
  const car=vehicles[data.model];
  const total=car.price+(data.cost||0);
  const ticked=useRef(new Set());
  const main=useRef();
  const message=status(i,data);
  function guidance() {
    if (i === 5 && waitingForCustomer(data)) return actions[data.journey.intent]?.detail || "Marketing paused at Oliver’s request.";
    if (i === 0 && tab === 0 && audience && !agent) return "Can AI find Aurora for this driver? Compare the answers before and after publishing the FAQ.";
    if (i === 4 && tab === 1) return "Select an activity in Journey Builder to inspect the trigger, personalized email or decision split.";
    if (tab === 1) return c.scene.implementation;
    if (tab === 2) return c.notes[0];
    if (tab === 3) return c.before + ". " + c.after + ".";
    if (agent && i < 7) return c.notes[1];
    if (i === 5 && !data.journey.responded) {
      return "Oliver has driven the " + car.name + ". Choose his reply and see how the dealer responds.";
    }
    if (i === 5) return data.journey.handoff ? "Open Business to inspect the transcript and reply as Sales." : "Check the reply, then ask an advisor for a quote.";
    if (i === 4 && previous !== 3 && !data.journey) return "Oliver booked a test drive in the " + car.name + ". Complete the drive to send his personalized email.";
    return c.guide;
  }
  const caption = guidance();
  const remaining = stops.slice(position).reduce((sum, stop) => sum + stop.seconds, 0) - elapsed;
  const choosingReply = i === 5 && !data.journey?.responded && !agent && tab === 0;
  const replyTopic = data.journey?.intent || (choosingReply ? feedback : "Too expensive");
  const title = i === 5 && replyTopic !== "Too expensive" ? replyTopic : c.title;
  const action = choosingReply && feedback !== "Too expensive" ? "Send reply" : actionName(i, data, next);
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
    if (!stops.some(stop => stop.index === n)) return;
    if(i===1 && n>1 && bestFit(data)<0){
      setElapsed(0);ticked.current.clear();
      setAgent(false);setTab(0);setPlay(false);setGuided(true);return;
    }
    setState(s=>({...s,i:n,data:prepare(n,s.i===1 && n>1 && !s.data.selected ? act(1,s.data) : s.data)}));
    setElapsed(0);ticked.current.clear();setTab(n===7?3:0);
    main.current?.scrollIntoView({block:"start"});
  },[i,data,stops]);
  function reset(playing=false) {
    setFeedback("Too expensive");
    clearCes();setState({i:0,data:tourData(tour),answers:{}});setPlay(playing);setVoice(false);setCc(true);setGuided(false);setAgent(false);
    setTab(0);setElapsed(0);ticked.current.clear();setTools("");
    navigate({pathname:"/ces", search:tourParams(tour).toString()}, {replace:true});
    main.current?.scrollIntoView();
  }
  function go(id) {
    if(i===6 && ["lookup","booking","complaint"].includes(id)){update({serviceView:id});setTab(0);setPlay(false);return;}
    const target = id === "site" ? "advisor" : id;
    const index = chapters.findIndex(ch => ch.scene.id === target);
    if (stops.some(stop => stop.index === index)) jump(index);
    else if (id === "site") jump(next);
    else {
      sessionStorage.setItem("dcx.visitor.v1",JSON.stringify(data));
      navigate(scenes.find(s=>s.id===id)?.path||"/");
    }
  }
  function perform() {
    if(i===6&&!data.ticket&&!play&&!agent){update({serviceView:"complaint",reviewRequested:(data.reviewRequested||0)+1});setTab(0);return;}
    if(i===7){setTab(0);return;}
    if(i && done(i,data)) {
      if(i<3 || tab===1)jump(next);
      else setTab(1);
      return;
    }
    setState(s=>({...s,data:act(s.i,s.data, choosingReply ? feedback : undefined)}));
    if(i===5&&(!agent||data.journey.responded))setTab(1);
  }
  useEffect(() => {
    if (!audience) sessionStorage.setItem(visitor, JSON.stringify(state));
  }, [state, audience]);
  useEffect(()=>{
    if(!play)return;
    const timer=setInterval(()=>setElapsed(x=>x+1),1000);
    return ()=>clearInterval(timer);
  },[play,i]);
  useEffect(()=>{
    if(!play||ticked.current.has(elapsed))return;
    ticked.current.add(elapsed);
    if (elapsed >= seconds) {
      if (next === undefined) {
        setPlay(false);
        countVisit("Pitch complete");
        setElapsed(seconds);
      } else jump(next);
      return;
    }
    // Keep the original tour cues. Shorter tours scale the cues to each stop.
    const cue = (standard, fraction) => audience ? Math.round(seconds * fraction) : standard;
    if (elapsed === cue(6, 0.27) && i !== 7 && !done(i, data)) {
      setState(s => ({ ...s, data: act(i, s.data, choosingReply ? feedback : undefined) }));
    }
    if (elapsed === cue(10, 0.48)) {
      const defaultTab = i === 7 || i === 1 || i === 2 ? 2 : 1;
      setTab(i === 7 ? 2 : audience?.lens ?? defaultTab);
    }
    if (i === 5 && elapsed === cue(16, 0.7) && !done(i, data)) {
      setState(s => ({ ...s, data: act(i, s.data) }));
    }
    if (i === 7 && elapsed === cue(21, 0.74)) setTab(0);
  }, [play, elapsed, i, data, seconds, jump, next, audience, choosingReply, feedback]);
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
      if(e.key==="ArrowRight"||e.key==="ArrowLeft"){setPlay(false);jump(e.key==="ArrowRight" ? next : previous);}
    }
    window.addEventListener("keydown",key);
    return ()=>window.removeEventListener("keydown",key);
  },[next,previous,tools,jump]);
  const searchDestination = i === 0 && next !== 1 ? chapters[next].label : null;
  const props={scene,data,update,go,car,total,optimized:data.optimized,ces:true,searchDestination};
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
        <small>0{position+1} / {c.offering}</small>
        <h1 className="display-title">{title}</h1>
        <SolutionButton id={solution} open={()=>{setPlay(false);setTools("explore");}}>
          {i===7?"Explore all solutions":c.product}
        </SolutionButton>
        {i<7&&<div className="cx-toggle" aria-label="Journey type" role="group">{["Human","AI Agent"].map((name,n)=>
          <button key={name} aria-pressed={agent===!!n} onClick={()=>{setAgent(!!n);setTab(0);setPlay(false);}}>{name}</button>)}</div>}
        <div className="cx-caption">
          <button className="cx-guide-button" aria-pressed={guided} onClick={()=>{setPlay(false);setGuided(!guided);}}>
            <i className="cx-orb" aria-hidden="true"/>{guided?"Hide guide":"Show me"}
          </button>{cc && <div aria-live="polite">{caption}</div>}</div>
        {choosingReply && <label className="cx-response">
          Oliver’s reply
          <select value={feedback} onChange={event => setFeedback(event.target.value)}>
            {Object.keys(actions).map(label => <option key={label}>{label}</option>)}
          </select>
        </label>}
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
          <Devices key={scene.id} {...props} previous={position ? () => jump(previous) : null} forward={() => jump(next)}/>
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
      <button aria-label="Previous chapter" onClick={()=>{setPlay(false);position ? jump(previous) : navigate("/");}}><ArrowLeft/></button>
      <div className="flex-1 min-w-0"><small>{audience?.name || (play ? "Auto play" : "Guided tour")} · {position+1} / {stops.length}</small>
        <div className="cx-rail">{stops.map(({index}) =>
          <button key={index} aria-current={i === index ? "step" : undefined} aria-label={chapters[index].label}
            onClick={() => {setPlay(false);jump(index);}}>{chapters[index].label}</button>)}</div>
      </div>
      <button className="advance" onClick={()=>{setPlay(false);if(i===7){clearCes();navigate("/");}else jump(next);}}>{i===7?"Finish":"Next"} <ArrowRight size={17}/></button>
    </footer>
    {guided&&!tools&&!play&&<Spotlight context={{i,tab,data,agent,choosingReply,searchDestination,position,count:stops.length,complete:done(i,data),noMatch:bestFit(data)<0}} close={()=>setGuided(false)}/>}
    {viewing&&<SolutionExplorer initial={i===7?"all":solution} close={()=>setTools("")}
      context={{profile:data.profile,model:data.model,optimized:data.optimized,coverage:data.faqTopics,apply:i===0?faqTopics=>{
        update({faqTopics});setTab(0);setTools("");setAgent(false);
      }:null}}/>}
    {tools&&!viewing&&<Tools tour={tour} kind={tools} close={()=>setTools("")} chapter={c} changeChapter={jump}/>}
  </main>;
}
