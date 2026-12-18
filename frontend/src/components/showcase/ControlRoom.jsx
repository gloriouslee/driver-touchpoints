import { useState } from "react";
import { ArrowRight, CheckCircle2, CircleDashed } from "lucide-react";

const stacks = {
  Salesforce: ["Experience Cloud", "Sales Cloud", "Marketing Cloud"],
  Adobe: ["Adobe Experience Manager", "Dealer CRM", "Adobe Journey Optimizer"],
  Composable: ["Web storefront", "CRM adapter", "Messaging service"],
  Hybrid: ["Adobe Experience Manager", "Sales Cloud", "Marketing Cloud"],
  "AI-first": ["ON.X with user confirmation", "Dealer CRM", "Messaging service"]
};

function Fields({booking,lead}) {
  return <dl>{[
    ["reference", "Booking ID", booking.reference],
    ["vehicle", "Vehicle", booking.vehicle],
    ["appointment", "Appointment", booking.appointment],
    ["source", "Lead source", booking.source],
    ["marketingConsent", "Marketing consent", booking.marketingConsent ? "Granted" : "Withdrawn"]
  ].map(([field,label,value])=><div key={field}>
    <dt>{field} → {label}</dt><dd>{lead ? value : "Pending sync"}</dd>
  </div>)}</dl>;
}

export function ControlRoom({result, retries}) {
  const [stack,setStack] = useState("Salesforce");
  const [tab,setTab] = useState("Event");
  const {booking,lead,events,emails} = result;
  const states = [booking ? "Slot reserved" : "Blocked", lead ? lead.id : booking ? "Queued" : "No lead",
    emails ? emails + (emails===1 ? " email" : " emails") : booking?.marketingConsent===false ? "Suppressed" : "Waiting"];
  return <section className="wf-room" id="control">
    <div className="wf-controls">
      <div><small>REFERENCE ARCHITECTURE · SIMULATION</small><h2>Integration control room</h2></div>
      <label>Architecture sandbox<select value={stack} onChange={e=>setStack(e.target.value)}>
        {Object.keys(stacks).map(name=><option key={name}>{name}</option>)}
      </select></label>
    </div>
    <p>Explore a possible stack for the same booking. These examples illustrate responsibilities. Each connector needs project validation.</p>
    <div className="wf-systems">{stacks[stack].map((name,i)=>{
      const Status = [booking,lead,emails][i] ? CheckCircle2 : CircleDashed;
      return <button key={name} aria-pressed={tab===["Event","Field mapping","Audit trail"][i]}
        onClick={()=>setTab(["Event","Field mapping","Audit trail"][i])}>
        <small>{["01 / CUSTOMER","02 / CRM","03 / MARKETING"][i]} <ArrowRight size={15}/></small>
        <strong>{name}</strong><span><Status size={16}/>{states[i]}</span>
      </button>;
    })}</div>
    <div className="wf-switch">{["Event","Field mapping","Audit trail"].map(label=>
      <button key={label} aria-pressed={tab===label} onClick={()=>setTab(label)}>{label}</button>)}</div>
    <div className="wf-inspect" aria-live="polite">
      {tab==="Audit trail" ? <ol>{events.map((e,i)=><li key={e.name}>
        <b>{String(i+1).padStart(2,"0")} · {e.name}</b> {e.outcome}
      </li>)}{!!retries && <li>{retries} {retries===1?"retry":"retries"} · 1 lead</li>}</ol> :
      !booking ? <p>The inventory check failed. No booking was sent to CRM.</p> :
      tab==="Event" ? <pre>{JSON.stringify({event:"test_drive.reserved", ...booking},null,2)}</pre> :
      <Fields booking={booking} lead={lead}/>}
    </div>
  </section>;
}
