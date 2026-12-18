import { useEffect, useRef, useState } from "react";
import { ArrowRightLeft, Bot, Send, UserRound } from "lucide-react";
import { actions } from "../../data/marketing";
import { customerReply, salesReply, threadFor, transfer } from "../../data/conversation";
import { money } from "../../data/showcase";
import "./conversation.css";

const stamp = time => new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

function Transcript({ messages, business }) {
  const end = useRef(null);
  useEffect(() => {
    if (business) {
      const container = end.current.parentElement;
      container.scrollTop = container.scrollHeight;
    } else if (messages.length) {
      const inbox = end.current.closest(".desktop-scroll");
      if (inbox) inbox.scrollTop = inbox.scrollHeight;
    }
  }, [messages.length, business]);
  return <div className="af-log" aria-live="polite">
    {messages.map(({ name, role, text, time }, index) =>
      <div className={"af-message af-" + role} key={index}>
        <div className="af-who">
          {role === "agent" ? <Bot size={16} /> : role === "handoff" ? <ArrowRightLeft size={16} /> : <UserRound size={15} />}
          <b>{name}</b><time>{stamp(time)}</time>
        </div>
        <p>{text}</p>
      </div>)}
    <div ref={end} />
  </div>;
}

function Composer({ send, label }) {
  const [draft, setDraft] = useState("");
  return <form className="af-compose" onSubmit={event => {
    event.preventDefault();
    if (draft.trim()) {
      send(draft);
      setDraft("");
    }
  }}>
    <input aria-label={label} placeholder={label} value={draft} maxLength={350} onChange={event => setDraft(event.target.value)} />
    <button type="submit" className="primary" disabled={!draft.trim()} aria-label="Send reply"><Send size={16} /></button>
  </form>;
}

export function EmailConversation({ data, update }) {
  const messages = threadFor(data).slice(1);
  const send = text => update(customerReply(data, text));
  const suggested = messages.length ? ["Request a quote", "Talk to Sales"] : Object.keys(actions);
  return <div className="af-email-thread">
    <Transcript messages={messages} />
    {data.journey.suppressed && <p role="status">Marketing paused at your request.</p>}
    {!data.journey.suppressed && !data.journey.handoff && <div className="af-quick">
      {suggested.map(text => <button key={text} onClick={() => send(text)}>{text}</button>)}
    </div>}
    {!data.journey.suppressed&&<Composer send={send} label={data.journey.handoff ? "Reply to Sales" : "Reply to this email"} />}
  </div>;
}

export function AgentConsole({ data, update, start, openLead, connected }) {
  const { journey, lead } = data;
  if (!journey) return <div className="crm-empty">
    <h2>Agentforce Marketing 1:1</h2>
    <p>Complete a test drive to start a personalized email conversation.</p>
    <button className="crm-action" onClick={() => start(lead ? "follow" : "test")}>Go to test drive</button>
  </div>;
  const handoff = journey.handoff;
  return <>
    <div className="crm-title">
      <div><em>Marketing Cloud · Email</em><h2>Agentforce Marketing 1:1</h2></div>
      {!connected && <button className="crm-action" onClick={() => start("follow")}>Oliver’s inbox</button>}
    </div>
    <div className="af-console">
      <section className="af-thread">
        <div className="af-heading"><b>Oliver</b><strong>{handoff ? "Sales · " + lead.owner : journey.responded ? "Agentforce" : "Awaiting reply"}</strong></div>
        <Transcript business messages={threadFor(data)} />
        {handoff && !connected && <Composer label="Reply as Sales" send={text => update(salesReply(data, text))} />}
      </section>
      <section className="af-side">
        <h3>Conversation details</h3>
        <em>Vehicle</em><p>{lead.vehicle} · {lead.finish}</p>
        <em>Intent</em><p>{journey.intent || data.reply || "Awaiting feedback"}</p>
        <em>Budget</em><p>{money(lead.budget)}</p>
        {handoff ? <div className="af-receipt">
          <b>Transferred · {stamp(handoff.time)}</b>
          <p>{handoff.owner} · {handoff.reason}</p>
        </div> : connected ? <p>Waiting for Oliver to request a quote on his phone.</p> : <button disabled={!journey.responded} className="crm-action" onClick={() =>
          update(transfer(data, "Manual transfer from Marketing"))}>Transfer to Sales</button>}
        <button aria-label={"Open lead " + lead.id} onClick={openLead}>Open lead {lead.id} →</button>
      </section>
    </div>
  </>;
}
