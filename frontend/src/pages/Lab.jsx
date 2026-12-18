import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Play, RotateCcw } from "lucide-react";
import { HERO_IMG } from "../data/images";
import { Logo } from "../components/Logo";
import { defaults, scenarios, simulate } from "../data/scenarios";
import { ControlRoom } from "../components/showcase/ControlRoom";
import "./lab.css";

const modes = ["Watch", "Try", "Build"];
export function Workflow({data}) {
  const [mode, setMode] = useState(() => window.location.hash === "#control" ? "Build" : "Watch");
  const [settings, setSettings] = useState(defaults);
  const [previous, setPrevious] = useState(null);
  const [index, setIndex] = useState(0);
  const [view, setView] = useState("Customer");
  const result = simulate(settings, data);
  const event = result.events[index] || result.events[0];
  const last = index === result.events.length - 1;
  function change(patch) {
    setPrevious({ ...result, scenario: settings.scenario });
    const next = {...settings, retries:0, ...patch};
    setSettings(next);
    setIndex(next.retries ? simulate(next, data).events.length - 1 : 0);
    if (next.retries) setView("Impact");
  }
  const views = { Customer: last?result.customer:event.name==="Availability checked"?"Your time is reserved. Waiting for confirmation.":event.outcome, Business: last?result.business:event.outcome, Technology: event.outcome, Impact: last?result.impact:"Run to the final event to see the outcome." };
  return <div className="workflow">
    <div className="wf-switch">{modes.map(label =>
      <button key={label} aria-pressed={mode===label} onClick={() => setMode(label)}>{label}</button>)}</div>
    <div className="wf-controls">
      {mode === "Watch" ? <p>Follow Oliver’s test drive through the dealership’s systems. Select a step or choose Try to change the outcome.</p> :
        <label>What if<select value={settings.scenario} onChange={e=>change({scenario:e.target.value})}>
          {Object.entries(scenarios).map(([id,name])=><option key={id} value={id}>{name}</option>)}
        </select></label>}
      {mode==="Build" && <>
        <label>Template<select value={settings.template} onChange={e=>change({template:e.target.value})}>
          <option>Compare options</option><option>Driver feedback</option>
        </select></label>
        <label>Check after<select value={settings.wait} onChange={e=>change({wait:Number(e.target.value)})}>
          {[2,24,48].map(n=><option key={n} value={n}>{n} hours</option>)}
        </select></label>
        <label><input type="checkbox" checked={settings.ai} onChange={e=>change({ai:e.target.checked})}/> AI replies</label>
        <label><input type="checkbox" checked={settings.reminder} onChange={e=>change({reminder:e.target.checked})}/> Remind if unopened</label>
      </>}
    </div>
    <div className="wf-board">
      <div className="wf-track">{result.events.map((item,n)=>
        <button key={item.name} aria-pressed={index===n} onClick={()=>{setIndex(n);setView("Technology");}}>
          <small>{item.hours ? "+" + item.hours + "h" : "Step " + (n+1)}</small>{item.name}
        </button>)}</div>
      <section aria-live="polite">
        <small>{scenarios[settings.scenario]} · {result.emails} marketing {result.emails === 1 ? "email" : "emails"}</small>
        <h2>{event.name}</h2><p>{event.outcome}</p>
        <div className="wf-switch">{Object.keys(views).map(name =>
          <button key={name} aria-pressed={name===view} onClick={()=>setView(name)}>{name}</button>
        )}</div>
        <p>{view==="Technology" ? result.events.slice(0,index+1).map(e=>e.name).join(" → ") : views[view]}</p>
        <div className="wf-switch">
          <button disabled={!index} onClick={()=>setIndex(index-1)}>Previous event</button>
          <button className="wf-run" onClick={()=>setIndex(last?0:index+1)}><Play size={15}/>{last?"Replay":"Next event"}</button>
          {settings.scenario==="offline" && <button onClick={()=>change({retries:(settings.retries||0)+1})}>{settings.retries ? "Replay same booking" : "Reconnect CRM & retry"}</button>}
          <button onClick={()=>{setSettings(defaults);setPrevious(null);setIndex(0);setView("Customer");}}><RotateCcw size={15}/> Reset</button>
        </div>
      </section>
    </div>
    {mode === "Build" && <ControlRoom result={result} retries={settings.retries}/>}
    {previous && <details open className="wf-compare">
      <summary>Compare with previous run</summary>
      {[previous,{ ...result, scenario:settings.scenario }].map((run,n) =>
        <div key={n}><b>{n?"Now":"Before"} · {scenarios[run.scenario]}</b><span>{run.emails} {run.emails===1?"email":"emails"} · {run.events.at(-1).hours}h</span><p>{run.events.at(-1).outcome}</p></div>)}
    </details>}
  </div>;
}

export default function Lab() {
  return <main className="wf-page" style={{"--lab-photo":"url(" + HERO_IMG + ")"}}>
    <header><Link to="/"><Logo/></Link><Link to="/ces?chapter=Email&view=business">Journey Builder <ArrowRight size={17}/></Link></header>
    <div className="wf-wrap"><small>Marketing Cloud · Interactive simulation</small>
      <h1 className="display-title">What if?</h1><Workflow/>
    </div>
  </main>;
}
