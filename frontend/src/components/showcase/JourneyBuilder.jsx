import { Link } from "react-router-dom";
import { useRef, useState } from "react";
import { CarFront, Mail, GitFork, Clock3, BadgeDollarSign, Scale, UserRound, PauseCircle, ClipboardList, Check, ArrowRight } from "lucide-react";
import { actions, completeDrive, previewEmail } from "../../data/marketing";
import "./journey-builder.css";

const steps = [
  ["entry", "Drive completed", CarFront],
  ["email", "Send email", Mail],
  ["wait", "Wait for reply", Clock3],
  ["split", "Decision split", GitFork],
];
const icons = [ClipboardList, BadgeDollarSign, Scale, UserRound, PauseCircle];
const time = stamp => new Date(stamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

export default function JourneyBuilder({ data, update, start, openLead, openConversation }) {
  const { journey, lead, reply } = data;
  const [selected, select] = useState(reply || (journey ? "email" : "entry"));
  const inspector = useRef(null);
  function inspect(id) {
    select(id);
    requestAnimationFrame(() => inspector.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  }
  const email = journey || (lead && previewEmail(lead, data.template));
  const phase = reply ? "Branch selected" : journey ? "Waiting for reply" : "Waiting for entry";
  const statuses = {
    entry: journey ? "Completed" : lead ? "Booked" : "Waiting",
    email: journey ? "Delivered" : "Ready",
    wait: reply ? "Completed" : journey ? "Listening" : "Pending",
    split: reply ? "Routed" : "Pending",
  };
  function node(id, title, Icon, done) {
    return <button key={id} className={"jb-node" + (done ? " executed" : "")} aria-pressed={selected === id}
      onClick={() => inspect(id)}>
      <span><Icon size={19} />{done && <Check size={12} />}</span>
      <b>{title}</b><em>{statuses[id] || id}</em>
    </button>;
  }
  return <div className="builder">
    <div className="jb-heading">
      <div><em>Marketing Cloud / Journey Builder</em><h2>Test drive follow-up</h2></div>
      {journey ? <button className="crm-action" onClick={() => start("follow")}>Open inbox <ArrowRight size={15} /></button> :
        lead ? <button className="crm-action" onClick={() => { update(completeDrive(data)); select("email"); }}>Complete test drive</button> :
          <button className="crm-action" onClick={() => start("test")}>Book a test drive</button>}
    </div>
    <div className="jb-metrics" aria-live="polite">
      <b>{phase}</b>
      <Link to="/lab" className="font-bold text-brand underline">What If Simulator →</Link>
      {Object.entries({ Entered: journey, Delivered: journey, Opened: journey?.opened, Replied: reply }).map(([name, value]) =>
        <span key={name}>{name} <b>{value ? 1 : 0}</b></span>)}
    </div>
    {journey?.responded && <button onClick={openConversation}>
      {journey.handoff ? "Sales handoff · " + time(journey.handoff.time) : "Agentforce 1:1 · View conversation"} →
    </button>}
    <div className="jb-canvas">
      <div className="jb-flow">
        {steps.map(([id, title, Icon], index) => node(id, title, Icon, index < 2 ? !!journey : !!reply))}
      </div>
      <div className="jb-branches">
        {Object.entries(actions).map(([id, action], i) => node(id, action.title, icons[i], reply === id))}
      </div>
    </div>
    <section className="jb-inspector" ref={inspector}>
      {selected === "entry" && <>
        <h3>Entry event · Test drive completed</h3>
        <p>{lead ? "Oliver · " + lead.appointment : "Book a test drive to create the lead."}</p>
        <p>Send one email when the dealer marks the drive complete.</p>
        {lead && <button onClick={openLead}>View lead {lead.id} →</button>}
      </>}
      {selected === "email" && <>
        <h3>{journey ? "Delivered at " + time(journey.sent) : "Personalized email preview"}</h3>
        {!journey && <label>Template <select value={data.template || "Driver feedback"} onChange={event => update({ template: event.target.value })}>
          <option>Driver feedback</option><option>Compare options</option>
        </select></label>}
        {email ? <div className="jb-letter">
          <em>{email.sender} → Oliver</em>
          <b>{email.subject}</b><p>Hi Oliver, {email.body}</p>
        </div> : <p>Book a drive to populate the model, finish, dealer, time and advisor.</p>}
      </>}
      {selected === "wait" && <>
        <h3>Email engagement</h3>
        <p>{journey?.opened ? "Opened at " + time(journey.opened) : "Waiting for Oliver to open the message."}</p>
        <p>{reply ? "Reply at " + time(journey.responded) + " · " + reply : "A reply in the inbox will trigger the decision split."}</p>
      </>}
      {selected === "split" && <>
        <h3>Route by customer reply</h3>
        {Object.entries(actions).map(([id, action]) => <button key={id} onClick={() => inspect(id)}>{id} → {action.title}</button>)}
      </>}
      {actions[selected] && <>
        <h3>{selected} → {actions[selected].title}</h3>
        <p>{actions[selected].detail}</p>
        {reply === selected && <button onClick={openLead}>{lead.followUpDone ? "Task completed ·" : "Assigned to"} {lead.owner} · Open {lead.id} →</button>}
      </>}
    </section>
  </div>;
}
