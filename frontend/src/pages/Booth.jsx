import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { ArrowRight, Check, Monitor, Radio, Send, Smartphone, WifiOff } from "lucide-react";
import { Logo } from "../components/Logo";
import Business from "../components/showcase/Business";
import { Architecture,Impact,Audit } from "../components/showcase/Xray";
import { act,chapters,merge } from "../data/ces";
import { events,replay,replies,shotIndex } from "../data/booth";
import { post, readSession, remember, useCommand, useRoom } from "../lib/boothSync";
import { vehicles } from "../data/showcase";
import { HERO_IMG } from "../data/images";
import "./booth.css";

const backdrop={"--booth-image":"url("+HERO_IMG+")"};
const key="booth.presenter";
const local=["127.0.0.1","localhost"].includes(window.location.hostname);

function Responses({guest,kind,send,locked}){
  const [choice,setChoice]=useState(0);
  if(guest[kind])return <div className="bx-delivered" role="status"><Check size={17}/> Sent to visitor {guest.number} · {replies[kind][guest[kind].choice][0]}</div>;
  return <div className="bx-reply">
    <div><strong>{kind==="sales"?"Mia · Sales":"Noah · Service"}</strong>
      <select aria-label="Message template" value={choice} onChange={e=>setChoice(Number(e.target.value))}>
        {replies[kind].map(([name],index)=><option key={name} value={index}>{name}</option>)}
      </select>
    </div>
    <p>{replies[kind][choice][1]}</p>
    <button disabled={locked} onClick={()=>send(kind,choice)}><Send size={15}/> Send to visitor {guest.number}</button>
  </div>;
}

function Feed({guest,send,locked}){
  const [view,setView]=useState("Business");
  const [data,setData]=useState(()=>replay(guest));
  const n=guest.steps.length;
  const c=chapters[shotIndex[n]];
  const car=vehicles[data.model];
  return <div className="cx-feed">
    <div className="bx-topline"><small>Visitor {guest.number}　/　{c.product}</small><span><Radio size={15}/>{events[n]}</span></div>
    <div className="bx-title">
      <h1 className="display-title">{c.title}</h1>
      <div className="cx-dimensions">{["Business","Technology","Impact"].map(name=><button key={name} aria-pressed={view===name} onClick={()=>setView(name)}>{name}</button>)}</div>
    </div>
    {n>=7&&<Responses guest={guest} kind={n===7?"sales":"service"} send={send} locked={locked}/>}
    {view==="Business"?(c===chapters[0]?<Audit data={data} change={()=>setData(act(0,data))}/>:
      <Business scene={c.scene} data={data} car={car} total={car.price+(data.cost||0)} connected
        update={patch=>setData(merge(data,patch))} start={()=>setView("Technology")}/>):
      view==="Impact"?<Impact chapter={c} data={data}/>:<Architecture chapter={c}/>}
    <p className="cx-label">Simulation · Only preset replies go to the phone. CRM edits preview locally.</p>
  </div>;
}

function LiveRoom({room,reset}){
  const {snapshot,expired,offline}=useRoom(room.id,room);
  const guests=snapshot?.guests||[];
  const [current,setCurrent]=useState(room.current);
  const active=guests.find(g=>g.number===current)||guests[0];
  const url=window.location.origin+"/join#"+room.id;
  const {busy,error,run}=useCommand();
  const locked=busy||offline;
  function command(action,extra={}){
    return post(room.id+"/"+action,{admin:room.admin,...extra});
  }
  useEffect(()=>{if(expired)remember(key,null);},[expired]);
  if(expired)return <Welcome message={expired} onClick={reset} label="Return to setup"/>;
  return <div className="cx-booth" style={backdrop}>
    <aside className="bx-sidebar">
      <small className="bx-connection">{offline?<WifiOff/>:<Radio/>}{offline?"Reconnecting…":snapshot?"Session live":"Connecting…"}</small>
      <h2>{local?"Visitor preview":"Scan to join"}</h2>
      {local?<p>Try the phone experience in a second tab. QR pairing needs a private LAN address.</p>:
        <QRCodeSVG aria-label="Join booth via QR code" value={url} size={184} marginSize={4}/>}
      <a className="bx-open" href={url} target="_blank" rel="noreferrer">Open visitor view <ArrowRight size={16}/></a>
      <button className="bx-end" disabled={locked || !snapshot} onClick={()=>run(()=>command("pause",{paused:!snapshot.paused}))}>
        {snapshot?.paused ? "Resume joining" : "Pause joining"}
      </button>
      <strong>Visitors · {guests.length}</strong>
      <div className="cx-guests" data-lenis-prevent>{guests.map(g=>
        <button key={g.number} aria-pressed={active===g} onClick={()=>{setCurrent(g.number);remember(key,{...room,current:g.number});}}>
          <span>Visitor {g.number} · {chapters[shotIndex[g.steps.length]].label}</span>
          <i style={{"--steps":g.steps.length*12.5+"%"}}/>
        </button>)}</div>
      {active&&<button className="bx-remove" disabled={locked} onClick={()=>run(()=>command("remove",{number:active.number}))}>Disconnect visitor {active.number}</button>}
      <button disabled={busy} className="bx-end" onClick={()=>run(async()=>{await command("close");reset();})}>End session</button>
      {error&&<p role="alert">{error}</p>}
    </aside>
    {active?<Feed key={active.number+"-"+active.version} guest={active} locked={locked}
      send={(kind,choice)=>run(()=>command("reply",{number:active.number,kind,choice}))}/>:
      <section className="bx-waiting"><i className="cx-orb"/><h1 className="display-title">Your phone.<br/><span className="display-outline">Your journey.</span></h1>
        <p>Choose an EV on your phone. See what happens inside the dealership, from the first search to the first service visit.</p></section>}
  </div>;
}

function Welcome({message,onClick,label,busy,children}){
  return <div className="bx-welcome" style={backdrop}>
    <section><small>FPT DCX　/　Connected experience</small>
      <h1 className="display-title">One drive.<br/><span className="display-outline">Two views.</span></h1>
      <p>Follow a visitor from AI search to aftercare. Answer their email as Sales and see the reply land on their phone.</p>
      {children}
      {label && <button className="cx-action" disabled={busy} onClick={onClick}>{label} <ArrowRight size={18}/></button>}
      {message&&<p role="alert">{message}</p>}
    </section>
    <div className="bx-devices">
      <div><Smartphone/>Visitor phone <span>Choose a car · Book a drive · Reply</span></div>
      <div><Monitor/>Booth display <span>Inspect the lead · Send a response</span></div>
    </div>
  </div>;
}

export default function Booth(){
  const [room,setRoom]=useState(()=>readSession(key));
  const {busy,error,run}=useCommand();
  const [server,setServer]=useState(null);
  const [code,setCode]=useState("");
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/room",{signal:controller.signal, cache:"no-store"})
      .then(response => response.json()).then(setServer)
      .catch(()=>{if(!controller.signal.aborted)setServer({enabled:false});});
    return ()=>controller.abort();
  },[]);
  function save(next){remember(key,next);setRoom(next);}
  return <main className="showcase ces">
    <header><Link to="/"><Logo/></Link><Link to="/studio">Experience Studio</Link><Link to="/ces">Independent tour →</Link></header>
    {room?<LiveRoom key={room.id} room={room} reset={()=>save(null)}/>:
      <Welcome busy={busy} message={error} label={server?.enabled ? "Start booth session" : ""}
        onClick={()=>run(async()=>{save(await post("create", {code}));setCode("");})}>
        {!server && <p>Checking display connection…</p>}
        {server?.enabled && server.presenterCode &&
          <label className="mb-4 block">Presenter code
            <input className="mt-1 block rounded-lg p-3 text-black" type="password" autoComplete="off" value={code} onChange={e=>setCode(e.target.value)}/>
          </label>}
        {server && !server.enabled && <div>
          <p>Shared display unavailable. Scan to run an independent tour on your phone.</p>
          {!local && <QRCodeSVG size={168} marginSize={4} value={window.location.origin+"/ces?chapter=Search"}/>}
          <Link className="cx-action" to="/ces?chapter=Search">Start independent tour →</Link>
        </div>}
      </Welcome>}
  </main>;
}
