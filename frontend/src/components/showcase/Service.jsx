import { useState } from "react";
import { MessageSquareText, Send } from "lucide-react";
import { Choices, Result } from "./Controls";
import { recordChange } from "../../data/crm";
import { services } from "../../data/showcase";

const prompts = {
  lookup: "What does my next service include?",
  booking: "Can I book a workshop visit?",
  complaint: "I have a problem with my service.",
};

function Appointment({ data, update }) {
  const [site, setSite] = useState(data.booking?.site || data.dealer);
  const [slot, setSlot] = useState(data.booking?.slot || "");
  const [editing, setEditing] = useState(!data.booking || data.booking.service !== data.service);
  const booking = data.booking;
  if (!editing && booking && data.service === booking.service) return <>
    <Result>Visit SV-1042 · {booking.status}<br />{booking.service} · {booking.site} · {booking.slot}</Result>
    {booking.status === "Confirmed" && <button onClick={() => setEditing(true)}>Change appointment</button>}
  </>;
  return <>
    <Choices label="Workshop" value={site} options={["Central", "Westside"]} select={value => {
      setSite(value);
      setSlot("");
    }} />
    <Choices label="Available this week" value={slot} select={setSlot}
      options={site === "Central" ? ["Fri 09:00", "Sat 11:30"] : ["Thu 15:00", "Sat 14:00"]} />
    <p>{data.service} · {services[data.service].slice(0, 2).join(" · ")}</p>
    <button className="primary" disabled={!slot} onClick={() => {
      update({ booking: { site, slot, service: data.service } });
      setEditing(false);
    }}>Confirm appointment</button>
  </>;
}

function Complaint({ data, update }) {
  const [topic, setTopic] = useState("Unexpected charge");
  const [message, setMessage] = useState("");
  const [review, setReview] = useState(false);
  const visit = data.booking ? "SV-1042 · " + data.booking.site : "Previous visit · " + data.dealer;
  if (data.ticket) return <>
    <Result>Case CS-2048 · {data.ticket.status}<br />{data.ticket.topic} · {data.ticket.visit}</Result>
    <p>{data.ticket.message}</p>
    {data.ticket.status === "Open" ?
      <button className="primary" onClick={() => update(recordChange("ticket", data.ticket, { status: "Advisor assigned", owner: "Noah Tran" }, "Oliver requested a human advisor"))}>Request a human advisor</button> :
      <p>{data.ticket.owner} · {data.ticket.resolution || "Your advisor has the case notes and visit details."}</p>}
  </>;
  if (review) return <>
    <b>Review case · {visit}</b>
    <p>{topic} · {message.trim() || "Please contact me about this issue."}</p>
    <div className="flex gap-2">
      <button onClick={() => setReview(false)}>Edit</button>
      <button className="primary" onClick={() => update({ ticket: { topic, message: message.trim(), visit, status: "Open" } })}>Submit demo case</button>
    </div>
  </>;
  return <>
    <Choices label="What happened?" options={["Unexpected charge", "Long wait", "Issue unresolved"]} value={topic} select={setTopic} />
    <textarea aria-label="Case notes" maxLength={220} rows={2} value={message} onChange={e => setMessage(e.target.value)}
      placeholder="Add details (optional). Use fictional information." />
    <button className="primary" onClick={() => setReview(true)}>Review complaint</button>
  </>;
}

export default function Service({ id, data, update, car, go }) {
  const [query, setQuery] = useState("");
  const [hint, setHint] = useState("");
  function send(event) {
    event.preventDefault();
    const text = query.trim().toLowerCase();
    if (!text) return;
    let target;
    if (/complain|issue|refund|unhappy|delay|overcharg|problem/.test(text)) target = "complaint";
    else if (/book|schedule|appointment|slot|reschedule/.test(text)) target = "booking";
    else if (/service|cost|price|inspect|battery|tires?|tyres?|maintenance/.test(text)) target = "lookup";
    if (!target) {
      setHint("Try “check my battery”, “book a visit” or “file a complaint”.");
      return;
    }
    let service = data.service;
    if (/battery/.test(text)) service = "Battery check";
    else if (/tire|tyre/.test(text)) service = "Tire rotation";
    else if (/inspect/.test(text)) service = "Annual inspection";
    update({ service, question: { target, text: query.trim() } });
    setHint("");
    setQuery("");
    if (target !== id) go(target);
  }
  const [time, price, description] = services[data.service];
  return <>
    <p className="bubble">{data.question?.target === id ? data.question.text : prompts[id]}</p>
    <div className="care-card">
      <strong className="flex gap-2 items-center"><MessageSquareText size={17} /> Aurora Care</strong>
    {id === "lookup" && <>
      <Choices label={"Services for your " + car.name} options={Object.keys(services)} value={data.service}
        select={service => update({ service, question: null })} />
      <Result><b>{time} · {price}</b><br />{description}</Result>
      <button className="primary" onClick={() => { update({ question: null }); go("booking"); }}>Find a time</button>
    </>}
    {id === "booking" && <Appointment data={data} update={update} />}
    {id === "complaint" && <Complaint data={data} update={update} />}
    </div>
    <form onSubmit={send} className="flex gap-2">
      <input className="flex-1 min-w-0 rounded-xl border border-slate-300 px-3" aria-label="Ask Aurora Care" placeholder="Ask Aurora Care…" value={query} maxLength={160} onChange={e => setQuery(e.target.value)} />
      <button aria-label="Send question" className="primary" disabled={!query.trim()}><Send size={18} /></button>
    </form>
    {hint && <p role="status">{hint}</p>}
    {id === "booking" && data.booking && <button onClick={() => go("loyalty")}>Continue to owner rewards</button>}
    <div className="service-links">
      {Object.entries({ lookup: "Find services", booking: "Appointment", complaint: "File a complaint" })
        .filter(([key]) => key !== id).map(([key, label]) => <button key={key} onClick={() => { update({ question: null }); go(key); }}>{label}</button>)}
    </div>
  </>;
}
