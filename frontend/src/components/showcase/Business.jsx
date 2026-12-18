import { useState } from "react";
import { MessagesSquare, GitBranch, BriefcaseBusiness, CalendarCheck, Check, ChevronRight, CircleUserRound, Clock3, Headset, LayoutGrid, Search, UserRound } from "lucide-react";
import { labels, pipelines, recordChange } from "../../data/crm";
import { money } from "../../data/showcase";
import "./business.css";
import { AgentConsole } from "./Conversation";
import JourneyBuilder from "./JourneyBuilder";

const sections = {
  profile: ["Customer 360", CircleUserRound],
  lead: ["Leads", BriefcaseBusiness],
  ticket: ["Cases", Headset],
  booking: ["Appointments", CalendarCheck],
};

const empty = {
  lead: ["Confirm a test drive to create Oliver’s lead.", "Book a test drive", "test"],
  ticket: ["Submit a complaint to open a service case.", "File a complaint", "complaint"],
  booking: ["Confirm a service slot to create a workshop visit.", "Schedule service", "booking"],
};

export function focusRecord(scene) {
  if (scene.id === "follow") return "marketing";
  if (["test", "quote"].includes(scene.id)) return "lead";
  if (scene.id === "complaint") return "ticket";
  if (scene.id === "booking") return "booking";
  return "profile";
}

function Fields({ rows }) {
  return <dl className="crm-fields">
    {rows.filter(([, value]) => value).map(([name, value]) =>
      <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
  </dl>;
}

function recordTitle(type, record) {
  if (type === "ticket") return record.topic;
  if (type === "booking") return record.service;
  return "Oliver · " + record.vehicle;
}

function RecordList({ types, data, open, query = "" }) {
  const visible = types.filter(type => {
    const item = data[type];
    return item && ["Oliver", labels[type], item.id, item.owner, item.status, recordTitle(type, item), item.vehicle]
      .join(" ").toLowerCase().includes(query.trim().toLowerCase());
  });
  return <div className="crm-list">
    {visible.length ? visible.map(type => {
      const item = data[type];
      const Icon = sections[type][1];
      return <button key={type} onClick={() => open(type)}>
        <Icon size={18} /><span><b>{item.id} · {recordTitle(type, item)}</b><em>{item.owner}</em></span>
        <strong>{item.status}</strong><ChevronRight size={16} />
      </button>;
    }) : <p>{query ? "No matching records" : "No confirmed activity yet."}</p>}
  </div>;
}

function Details({ type, record, update, showProfile, openConversation, data }) {
  const [note, setNote] = useState("");
  const [resolution, setResolution] = useState("");
  const stages = pipelines[type];
  const current = stages.indexOf(record.status);
  const next = current < 0 ? null : stages[current + 1];
  const [reply,setReply]=useState("");
  const owners = type === "lead" ? ["Mia Chen", "Leo Park"] : ["Noah Tran", "Ava Patel"];
  const change = (patch, message) => update(recordChange(type, record, patch, message));
  const rows = {
    lead: [["Test drive", record.appointment], ["Lead source", record.source], ["Budget", money(record.budget || 0)],
      ["Paint", record.finish], ["Accessory",record.accessory], ["Configured price",record.configuredPrice && money(record.configuredPrice)], ["Feedback", data.reply], ["Opportunity", record.opportunity]],
    ticket: [["Channel", "ChatGPT Apps · Aurora Care"], ["Visit", record.visit],
      ["Feedback",record.rating],["Customer message", record.message || "Please contact me about this issue."], ["Resolution", record.resolution]],
    booking: [["Workshop", record.site], ["Scheduled time", record.slot], ["Service", record.service]],
  };
  function advance() {
    const patch = { status: next };
    if (next === "Advisor assigned") patch.owner = owners[0];
    if (next === "Resolved") patch.resolution = resolution.trim();
    if (next === "Converted") patch.opportunity = "OP-101 · " + record.vehicle;
    change(patch, [next, patch.owner, patch.resolution, patch.opportunity].filter(Boolean).join(" · "));
  }
  return <>
    <div className="crm-title">
      <div><em>{labels[type]} · {record.id}</em><h2>{recordTitle(type, record)}</h2></div>
      <button className="crm-person" onClick={showProfile}><UserRound size={15} /> Oliver</button>
    </div>
    <ol className="crm-path">{stages.map((stage, i) =>
      <li key={stage} aria-current={i === current ? "step" : undefined} className={i < current ? "done" : ""}>
        {i < current && <Check size={13} />}{stage}
      </li>)}</ol>
    <div className="crm-work">
        {type==="ticket" && <section className="case-reply">
          {record.invoice && <p>Estimate $120 · Invoice $165 · Battery check +$45</p>}
          {record.publicReplies?.map((r,i)=><p key={i}><b>{r.by}</b> · {r.body}</p>)}
          {record.status!=="Resolved" && <><textarea aria-label="Reply visible to Oliver" placeholder="Reply to Oliver…" maxLength={320} value={reply} onChange={e=>setReply(e.target.value)}/>
          <button className="crm-action" disabled={!reply.trim()} onClick={()=>{
            const by=record.owner==="Service queue"?owners[0]:record.owner;
            change({owner:by,status:"In progress",publicReplies:[...(record.publicReplies||[]),{by,body:reply.trim()}]},"Replied to Oliver");setReply("");
          }}>Send public reply</button></>}
        </section>}
        {next === "Resolved" && <textarea aria-label="Resolution for Oliver" placeholder="Resolution visible to Oliver" maxLength={240}
          value={resolution} onChange={event => setResolution(event.target.value)} />}
        {next && <button className="crm-action" onClick={advance} disabled={next === "Resolved" && !resolution.trim()}>
          {({ Contacted: "Mark contacted", Qualified: "Qualify lead", Converted: "Convert to opportunity",
            "Advisor assigned": "Assign advisor", "In progress": "Start work", Resolved: "Resolve case",
            "Checked in": "Check in", Completed: "Complete visit" })[next]} <ChevronRight size={16} />
        </button>}
        {record.status === "Resolved" && <button className="crm-action" onClick={() =>
          change({ status: "In progress", resolution: "" }, "Case reopened")}>Reopen case</button>}
    </div>
    <div className="crm-columns">
      <section>
        <h3>Record details</h3>
        {type === "lead" && record.followUp && <div className="crm-task">
          <b>{record.followUpDone ? "Completed" : "Next action"} · {record.followUp}</b>
          {!record.followUpDone && <button onClick={() => change({ followUpDone: true }, "Completed · " + record.followUp)}>Mark task complete</button>}
        </div>}
        <div className="crm-selects">
          <label>Owner<select value={record.owner} onChange={event => {
            const owner = event.target.value;
            const status = record.status === "Open" ? "Advisor assigned" : record.status;
            change({ owner, status }, "Assigned to " + owner);
          }}>
            {record.owner === "Service queue" && <option disabled>Service queue</option>}
            {owners.map(name => <option key={name}>{name}</option>)}
          </select></label>
          {type === "ticket" && <label>Priority<select value={record.priority} onChange={event =>
            change({ priority: event.target.value }, "Priority changed to " + event.target.value)}>
            {["Low", "Medium", "High", "Urgent"].map(level => <option key={level}>{level}</option>)}
          </select></label>}
        </div>
        <Fields rows={[["Vehicle", record.vehicle], ...rows[type]]} />
      </section>
      <section>
        <h3>Activity timeline</h3>
        {type === "lead" && data.journey && <button onClick={openConversation}>View email conversation →</button>}
        <form onSubmit={event => {
          event.preventDefault();
          if (!note.trim()) return;
          change({}, "Internal note · " + note.trim());
          setNote("");
        }}>
          <input aria-label="Internal note" placeholder="Add an internal note" maxLength={240} value={note} onChange={event => setNote(event.target.value)} />
          <button disabled={!note.trim()}>Save</button>
        </form>
        <ol className="crm-events" aria-live="polite">
          {record.events.map((event, i) => <li key={record.events.length - i}>
            <Clock3 size={15} /><div>{event.text}<em>{new Date(event.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</em></div>
          </li>)}
        </ol>
      </section>
    </div>
  </>;
}

export default function Business({ data, scene, car, total, update, start, connected }) {
  const conversation = scene.id === "follow" && data.journey?.responded;
  const focus = scene.id === "test" && data.journey ? "marketing" : focusRecord(scene);
  const [view, setView] = useState(conversation ? "conversation" : focus);
  const [detail, setDetail] = useState(Boolean(data[focus]));
  const [query, setQuery] = useState("");
  const open = (type, show = true) => {
    setQuery("");
    setView(type);
    setDetail(show);
  };
  const types = Object.keys(labels);
  const booking = data.booking;
  return <section className="crm" aria-label="Salesforce CRM simulation">
    <div className="crm-top">
      <LayoutGrid size={20} /><b>Aurora CRM</b><span>Salesforce · Simulation</span>
      <label><Search size={16} /><input type="search" aria-label="Search CRM" placeholder="Search records" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <i>MC</i>
    </div>
    <nav>{Object.entries(sections).map(([id, [name, Icon]]) =>
      <button key={id} aria-pressed={!query && id === view} onClick={() => open(id, false)}>
        <Icon size={16} />{name}{id !== "profile" && <span>{data[id] ? 1 : 0}</span>}
      </button>)}
      <button aria-pressed={!query && view === "marketing"} onClick={() => open("marketing")}>
        <GitBranch size={16} />Journey Builder
      </button>
      <button aria-pressed={!query && view === "conversation"} onClick={() => open("conversation")}>
        <MessagesSquare size={16} />Agentforce 1:1
      </button>
    </nav>
    <div className="crm-body" data-lenis-prevent key={view + detail + Boolean(query.trim())}>
      {query.trim() ? <><h2>Search results</h2><RecordList {...{ types, data, open, query }} /></> :
        view === "conversation" ? <AgentConsole {...{ data, update, start, connected }} openLead={() => open("lead")} /> :
        view === "marketing" ? <JourneyBuilder openConversation={() => open("conversation")} {...{ data, update, start }} openLead={() => open("lead")} /> :
        view === "profile" ? <>
          <div className="crm-title"><div><em>Customer 360 · Aurora Motors</em><h2>Oliver</h2></div><strong>{car.name}</strong></div>
          <div className="crm-columns">
            <section><h3>Customer profile</h3>
              <Fields rows={[
                ["Audience", data.consent ? data.profile : "Guest"], ["Configuration", [data.color, data.extra, money(total)].filter(Boolean).join(" · ")],
                ["Acquisition", data.source], ["Feedback", data.reply], ["Sales", data.offer],
                ["Order", data.order && "AU-1024 · " + data.shipping], ["Handover", data.handover],
                ["Contact preference",data.contact],["Pairing",data.paired&&"Connected"],["Trip feedback",data.tripFeedback?.choice],["Service estimate",data.approval],["Drive feedback",data.driveFeedback],["Owner app", data.feature], ["Workshop", booking && [booking.site, booking.slot].join(" · ")],
                ["Loyalty", data.redeemed && data.reward], ["Renewal", data.intent],
              ]} />
            </section>
            <section><h3>Related records</h3><RecordList {...{ types, data, open }} /></section>
          </div>
        </> : !data[view] ? <div className="crm-empty">
          <h2>{sections[view][0]}</h2><p>{empty[view][0]}</p>
          <button className="crm-action" onClick={() => start(empty[view][2])}>{empty[view][1]} <ChevronRight size={16} /></button>
        </div> : detail ? <Details type={view} record={data[view]} {...{ update, data }} showProfile={() => open("profile")} openConversation={() => open("conversation")} /> :
          <><h2>{sections[view][0]} · This session</h2><RecordList types={[view]} {...{ data, open }} /></>}
    </div>
  </section>;
}
