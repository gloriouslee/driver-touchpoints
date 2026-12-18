import { useState } from "react";
import { Archive, ArrowLeft, Inbox, Search, Send, Star, Reply } from "lucide-react";
import { completeDrive, openEmail } from "../../data/marketing";
import { threadFor } from "../../data/conversation";
import { HERO_IMG } from "../../data/images";

export default function Mailbox({ data, car, scene, children, update, go, ces }) {
  const [folder, setFolder] = useState("Inbox");
  const [open, setOpen] = useState(ces ? 0 : null);
  const [term, setTerm] = useState("");
  const [starred, setStarred] = useState([]);
  const [read, setRead] = useState([]);
  const [archived, setArchived] = useState([]);
  const follow = scene.id === "follow";
  const journey = data.journey;
  if (follow && !journey) return <div className="mail-app">
    <div className="letters">
      <h2>Oliver’s inbox</h2>
      <p>{data.lead ? data.lead.appointment : "Book a drive to start the follow-up journey."}</p>
      <div className="controls">{data.lead ?
        <button className="primary" onClick={() => update(completeDrive(data))}>Complete test drive</button> :
        <button className="primary" onClick={() => go("test")}>Book a test drive</button>}
      </div>
    </div>
  </div>;
  const messages = [
    follow ? [journey.sender, journey.subject, new Date(journey.sent).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), journey.body] :
      ["Mia · Aurora Motors", "Your " + car.name + " is ready", "10:42",
        "Your " + data.color.toLowerCase() + " " + car.name + " is ready for handover. Please choose a time below."],
    ["Aurora Motors", follow ? "Test drive confirmed" : "Order confirmed", "09:20", follow ? journey.appointment : "AU-1024 · " + car.name],
    ["Aurora Connect", "Your saved configuration", "Yesterday", [car.name, data.color, data.extra].filter(Boolean).join(" · ")],
    ["EV Weekly", "Weekend routes for electric SUVs", "Mon", "For a day trip, compare the route length with your estimated range of " + (ces ? Math.round(car.range / 1.609344) + " miles." : car.range + " km.")],
  ];
  const thread = follow ? threadFor(data) : [];
  const last = thread[thread.length - 1];
  if (follow) {
    thread.filter(item => item.role === "customer").reverse().forEach(item => {
      messages.push(["Me", "Re: " + journey.subject, new Date(item.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), item.text]);
    });
  } else if (data.delivered) {
    messages.push(["Me", "Re: " + messages[0][1], "Now", data.handover]);
  }
  const isSent = index => messages[index][0] === "Me";
  const inFolder = index => {
    if (folder === "Starred") return starred.includes(index);
    if (folder === "Archive") return archived.includes(index);
    return !archived.includes(index) && (folder === "Sent") === isSent(index);
  };
  const toggle = (items, index) => items.includes(index) ? items.filter(i => i !== index) : [...items, index];
  const visible = messages.map((_, i) => i).filter(i => inFolder(i) && messages[i].join(" ").toLowerCase().includes(term.toLowerCase()));
  const message = messages[open];
  return <div className="mail-app">
    <div className="mail-head">
      <b><img src="/drive/gmail.ico" width="25" height="25" alt="" />Gmail</b>
      <label><Search size={16} /><input aria-label="Search mail" placeholder="Search mail" value={term} onChange={e => { setTerm(e.target.value); setOpen(null); }} /></label>
      <span>O</span>
    </div>
    <div className="mail-grid">
      <aside>{Object.entries({ Inbox, Starred: Star, Sent: Send, Archive }).map(([name, Icon]) =>
        <button key={name} aria-pressed={folder === name} onClick={() => { setOpen(null); setFolder(name); setTerm(""); }}>
          <Icon size={16} />{name}
        </button>)}</aside>
      <div className="letters">
        {message ? <>
          <div className="letter-tools">
            <button aria-label="Back to messages" onClick={() => setOpen(null)}><ArrowLeft size={19} /></button>
            <button aria-label="Toggle archive" onClick={() => { setArchived(toggle(archived, open)); setOpen(null); }}><Archive size={18} /></button>
          </div>
          <h2>{message[1]}</h2>
          <p className="sender"><b>{message[0]}</b> · {isSent(open) ? "to " + messages[0][0].split(" · ")[0] : "to me"} · {message[2]}</p>
          {open === 0 && <img src={HERO_IMG} alt="Aurora Motors" />}
          {open === 3 && <img src="/drive/road.jpg" alt="A winding road through the Columbia River Gorge" />}
          <p>{!isSent(open) && "Hi Oliver, "}{message[3]}</p>
          {open === 0 && <div className="controls mail-actions">
            <Reply size={18} />{children}
          </div>}
        </> : <>
          <h2>{folder}</h2>
          {!visible.length && <p>No messages here.</p>}
          {visible.map(i => <div className={"mail-row" + (i === 0 && !(follow && journey.opened) && !read.includes(i) ? " unread" : "")} key={i}>
            <button aria-label={"Star " + messages[i][1]} aria-pressed={starred.includes(i)} onClick={() => setStarred(toggle(starred, i))}>
              <Star size={17} fill={starred.includes(i) ? "#ffbd38" : "none"} />
            </button>
            <button onClick={() => {
              setOpen(i);
              setRead(items => [...items, i]);
              if (follow && i === 0 && !journey.opened) update(openEmail(data));
            }}>
              <span><b>{messages[i][0]}</b>{messages[i][1]}
                <span className="snippet">{i === 0 && last ? last.text : messages[i][3]}</span>
              </span>
              <time>{messages[i][2]}</time>
            </button>
          </div>)}
        </>}
      </div>
    </div>
  </div>;
}
