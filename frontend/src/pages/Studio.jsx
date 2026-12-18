import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check, Play, QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import ProductVideo from "../components/showcase/ProductVideo";
import { Logo } from "../components/Logo";
import { chapters } from "../data/ces";
import { media, solutions } from "../data/solutions";
import { getStudio, addEvent, saveStudio } from "../lib/studio";
import { img } from "../data/images";
import { audiences, drivers, durations, tourFrom, tourParams } from "../data/tours";
import "./studio.css";

const modules = ["Events","Content","Media library","Pitch builder","Demo leads","Analytics","Booth control","Roles"];
const metrics = ["Home","Tour","Solutions","Assessment","Full journey","Simulator","Booth","Pitch complete",
  "Assessment complete","Share opened","Showroom viewed","Booking confirmed","Case opened",...chapters.map(c=>"Chapter · "+c.label)];
function reportLink(progress,items=metrics) {
  const rows=items.map(label=>[label,Number(progress[label])||0].join(","));
  return "data:text/csv;charset=utf-8," + encodeURIComponent(["Metric,Count",...rows].join("\r\n"));
}
const statuses = ["New","Reviewed","Qualified","Contacted","Meeting","Closed"];
const roles = {
  Presenter: "Launch pitches, pair visitors and reset the display.",
  Editor: "Prepare a headline, review local media and preview the welcome screen.",
  Sales: "Rehearse the follow-up pipeline with fictional leads.",
  Analyst: "Review page views recorded on this device."
};
const platforms = ["Any stack","Salesforce","Adobe","Composable"];
const challenges = ["Show brand visibility","Improve lead follow-up","Resolve service issues","Personalize the offer"];
function Pitch({current,update}) {
  const [custom,setCustom]=useState("");
  const [title,setTitle]=useState("");
  const saved=current.pitches || [];
  const [role,setRole] = useState("marketing");
  const [driver,setDriver] = useState("family");
  const [duration,setDuration] = useState(60);
  const [platform,setPlatform] = useState(0);
  const [goal,setGoal] = useState(0);
  const plan = tourFrom(new URLSearchParams({tour:role, driver, duration, platform, goal, scenes:custom}));
  const url = "/ces?" + tourParams(plan);
  const middle = plan.stops.slice(1,-1).map(stop=>stop.index);
  function toggle(index) {
    const selection=middle.includes(index) ? middle.filter(n=>n!==index) : [...middle,index].sort();
    setCustom(selection.join(""));
  }
  return <>
    <p>Automotive · Set a sales brief and preview the recommended sequence.</p>
    <div className="es-grid" onChange={()=>setCustom("")}>
      <label>Visitor role<select value={role} onChange={e=>setRole(e.target.value)}>
        {audiences.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label>Driver<select value={driver} onChange={e=>setDriver(e.target.value)}>
        {drivers.map(item=><option key={item.id} value={item.id}>{item.profile}</option>)}</select></label>
      <label>Existing platform<select value={platform} onChange={e=>setPlatform(Number(e.target.value))}>
        {platforms.map((item,i)=><option key={item} value={i}>{item}</option>)}</select></label>
      <label>Business challenge<select value={goal} onChange={e=>setGoal(Number(e.target.value))}>
        {challenges.map((item,i)=><option key={item} value={i}>{item}</option>)}</select></label>
      <label>Length<select value={duration} onChange={e=>setDuration(Number(e.target.value))}>
        {durations.map(n=><option key={n} value={n}>{n} seconds</option>)}</select></label>
    </div>
    <details className="es-editor" open={!!plan.custom || undefined}>
      <summary>Choose individual scenes</summary>
      <p>Search opens every pitch and Impact closes it. Pick the stops between them. The demo fills in missing bookings and messages. Changing the brief restores recommendations.</p>
      {chapters.slice(1,-1).map(({label},i)=>{
        const on=middle.includes(i+1);
        return <button key={label} aria-pressed={on}
          disabled={on?middle.length===1:(middle.length+3)*8>duration} onClick={()=>toggle(i+1)}>
          {on && <Check size={14}/>}{label}</button>;
      })}
      <button disabled={!plan.custom} onClick={()=>setCustom("")}>Use recommendation</button>
    </details>
    <div className="es-sequence">{plan.stops.map(({index,seconds})=>
      <div key={index}><b>{chapters[index].label}</b><span>{seconds}s</span></div>)}</div>
    <Link className="es-primary" to={url+"&play=1"}><Play size={16}/> Play pitch</Link>
    <Link to={url}>Guided preview <ArrowUpRight size={15}/></Link>
    <label>Shareable pitch<input readOnly value={window.location.origin+url} onFocus={e=>e.target.select()}/></label>
    {!["localhost","127.0.0.1","[::1]"].includes(window.location.hostname) &&
      <QRCodeSVG size={170} marginSize={3} value={window.location.origin+url}/>}
    <form onSubmit={e=>{
      e.preventDefault();
      if(!title.trim() || saved.length>=12)return;
      update({pitches:[{title:title.trim(),query:tourParams(plan).toString()}, ...saved]});
      setTitle("");
    }}>
      <label>Pitch name<input placeholder="Dealer meeting" maxLength={48} value={title} onChange={e=>setTitle(e.target.value)}/></label>
      <button disabled={!title.trim()||saved.length>=12}>Save to event ({saved.length}/12)</button>
    </form>
    {saved.map(({title:label,query},i)=>{
      const preset=tourFrom(new URLSearchParams(query));
      if(!preset.audience)return null;
      return <div className="es-saved" key={i}>
        <b>{label}</b>
        <small>{preset.audience.name} · {preset.duration}s · {preset.stops.map(s=>chapters[s.index].label).join(" → ")}</small>
        <Link to={"/ces?"+tourParams(preset)+"&play=1"}>Play saved pitch</Link>
        <button onClick={()=>{
          setRole(preset.audience.id);setDriver(preset.driver.id);setDuration(preset.duration);
          setGoal(preset.goal);setPlatform(preset.platform);setCustom(preset.custom);
        }}>Load settings</button>
        <button onClick={()=>update({pitches:saved.filter((_,n)=>i!==n)})}>Remove</button>
      </div>;
    })}
  </>;
}

function LocalTrack({name,accept,change}) {
  const [file,setFile]=useState(null);
  useEffect(()=>{
    if(!file)return;
    const uri=URL.createObjectURL(file);
    change(uri);
    return ()=>URL.revokeObjectURL(uri);
  },[file,change]);
  return <label>{name}<input type="file" accept={accept} onChange={e=>{
    setFile(e.target.files[0]||null);
    change("");
  }}/></label>;
}

function Media() {
  const [src,setSrc]=useState("");
  const [captions,setCaptions]=useState("");
  const [chapters,setChapters]=useState("");
  const [start,setStart]=useState(0);
  return <>
    <p>Rehearse a teaser, highlight or full product film. These files stay in this tab and are never uploaded.</p>
    <div className="es-grid">
      <LocalTrack name="Preview video" accept="video/*" change={setSrc}/>
      <label>Excerpt start in seconds<input type="number" min="0" value={start} onChange={e=>setStart(Math.max(0,Number(e.target.value)))}/></label>
      <LocalTrack name="English captions" accept=".vtt" change={setCaptions}/>
      <LocalTrack name="Chapters" accept=".vtt" change={setChapters}/>
    </div>
    {src && <ProductVideo key={src+captions+chapters} video={{src,captions,chapters,start}}/>}
    <div className="es-grid">{solutions.map(item=>
      <Link key={item.id} to={"/?solutions="+item.id}><img src={img(item.photo)} alt=""/>
        <span>{item.name}<small>{media[item.id]?"Product video":"Simulation"}</small></span>
      </Link>)}</div>
  </>;
}

export default function Studio() {
  const [filter,filterBy]=useState("");
  const matching=metrics.filter(label=>label.toLowerCase().includes(filter.trim().toLowerCase()));
  const [state,setState] = useState(getStudio);
  const [tab,setTab] = useState(0);
  const [name,setName] = useState("");
  const [copy,setCopy] = useState("");
  const [error,setError] = useState("");
  const current = state.events[state.active];
  function save(next) {
    if (!saveStudio(next)) return setError("Device storage is full or unavailable.");
    setError(""); setState(next);
  }
  function update(patch) {
    const latest = getStudio();
    latest.events[state.active] = {...latest.events[state.active],...patch};
    save(latest);
  }
  return <main className="es-page">
    <header><Link to="/"><Logo/></Link><Link to="/booth"><QrCode size={17}/> Connected Booth</Link></header>
    <div className="es-wrap">
      <aside><small>FPT DCX · Device preview</small><h1 className="display-title">Experience Studio</h1>
        <nav>{modules.map((label,i)=><button key={label} aria-pressed={tab===i} onClick={()=>{setTab(i);setState(getStudio());}}>{label}</button>)}</nav>
      </aside>
      <section><small>{current.name} · Local simulation</small><h2>{modules[tab]}</h2>
        {error && <p role="alert">{error}</p>}
        {tab===0 && <>
          <p>Choose the event for this display. Drafts, practice leads and counts stay in this browser.</p>
          {state.events.map((event,i)=><button key={i} aria-pressed={state.active===i} onClick={()=>{save({...state,active:i});setCopy("");}}>
            {state.active===i && <Check size={16}/>}{event.name}</button>)}
          <form onSubmit={e=>{e.preventDefault();if(name.trim()){save(addEvent(name.trim()));setName("");setCopy("");}}}>
            <label>New event<input maxLength={64} value={name} onChange={e=>setName(e.target.value)} required/></label>
            <button className="es-primary">Create event</button>
          </form></>}
        {tab===1 && <>
          <p>Set the welcome line for Attract Mode on this device. Select an earlier version to restore it.</p>
          <label>Welcome line<input maxLength={72} value={copy} placeholder={current.notes[0] || "FPT DCX · Driver Experience"} onChange={e=>setCopy(e.target.value)}/></label>
          <div className="es-count" aria-live="polite">Preview · {copy||current.notes[0]||"FPT DCX · Driver Experience"}</div><button className="es-primary" disabled={!copy.trim()} onClick={()=>{update({notes:[copy.trim(),...current.notes].slice(0,10)});setCopy("");}}>Save version</button>
          <Link to="/?attract=1">Open Attract Mode <ArrowUpRight size={16}/></Link>
          {current.notes.map((note,i)=><button key={i} onClick={()=>setCopy(note)}>{i?"Previous":"Current"} · {note}</button>)}
        </>}
        {tab===2 && <Media/>}
        {tab===3 && <Pitch current={current} update={update}/>}
        {tab===4 && <>
          <p>Fictional contacts for staff rehearsal. Choose a status to practice a handoff.</p>
          {["Oliver · Sales Cloud","Morgan · Adobe","Taylor · ON.X"].map((lead,i)=>
            <label key={lead}>{lead}<select value={current.leads[i]||"New"} onChange={e=>update({leads:{...current.leads,[i]:e.target.value}})}>
              {statuses.map(value=><option key={value}>{value}</option>)}
            </select></label>)}
        </>}
        {tab===5 && <>
          <p>Page views and actions on this device for the selected event. Counts include repeat visits. The export contains totals only.</p>
          <label>Filter metrics<input value={filter} onChange={e=>filterBy(e.target.value)} placeholder="Chapter or event"/></label>
            <a download="event-counts.csv" href={reportLink(current.progress,matching)}>Export counts · CSV</a>
          {matching.map(label=>
            <div key={label} className="es-count">{label}<b>{current.progress[label]||0}</b></div>)}
          <button onClick={()=>{if(window.confirm("Reset counts for this event?"))update({progress:{}});}}>Reset demo counts</button>
        </>}
        {tab===6 && <>
          <p>Start a session, pause new joins, inspect a guest’s progress and end the session from the shared display.</p>
          <Link className="es-primary" to="/booth">Open presenter controls</Link><Link to="/?attract=1">Attract Mode</Link>
        </>}
        {tab===7 && <>
          <p>Role rehearsal · This preview uses fictional data and device settings. These roles illustrate staff responsibilities.</p>
          {Object.keys(roles).map(role=><button key={role} aria-pressed={role===current.roles} onClick={()=>update({roles:role})}>{role}</button>)}
          <p>{roles[current.roles]}</p>
          <button className="es-primary" onClick={()=>setTab({Presenter:6,Editor:1,Sales:4,Analyst:5}[current.roles])}>Open workspace</button>
        </>}
      </section>
    </div>
  </main>;
}
