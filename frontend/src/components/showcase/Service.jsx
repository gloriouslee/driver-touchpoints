import { useState, useEffect, useRef } from "react";
import {ArrowUp,Plus,Square,SquarePen,Menu,Check,MapPin,ChevronRight} from "lucide-react";
import {recordChange} from "../../data/crm";
import {services} from "../../data/showcase";
import {requestFor,daysFor} from "../../data/care";
import "./care.css";

const prompts={lookup:"What does my next service include?",booking:"Can I book a workshop visit?",complaint:"Why was I charged $165 instead of $120?"};
function Appointment({data,update,car}) {
  const b=data.booking;
  const [editing,edit]=useState(false);
  const [site,setSite]=useState(b?.site||data.dealer);
  const [day,setDay]=useState(0),[time,setTime]=useState("");
  const [cancel,askCancel]=useState(false);
  const days=daysFor(site);
  const selected=days[day];
  const locked=b?.status==="Checked in";
  const active=b&&["Confirmed","Checked in"].includes(b.status);
  if(active&&(!editing||locked))return <>
    <h3>{b.service}</h3><p>SV-1042 · {b.status}</p><p>Aurora {b.site}<br/>{b.slot}</p>
    {!locked && (cancel?<><p>Release this time?</p><button onClick={()=>askCancel(false)}>Keep appointment</button>
      <button onClick={()=>{update(recordChange("booking",b,{status:"Canceled"},"Canceled by Oliver"));askCancel(false);}}>Yes, cancel visit</button></>:
      <><button className="solid" onClick={()=>edit(true)}>Change appointment</button><button onClick={()=>askCancel(true)}>Cancel visit</button></>)}
  </>;
  const service=editing?b.service:data.service;
  return <>
    {b&&!active&&<small>SV-1042 · {b.status}</small>}
    <h3>{service}</h3><p>{car.name} · {services[service][0]} · {services[service][1]}</p>
    <h4>Choose a workshop</h4>
    {["Central","Westside"].map((s,i)=><button className="workshop" aria-pressed={s===site} key={s} onClick={()=>{setSite(s);setTime("");}}>
      <MapPin size={17}/><span>Aurora {s}<small>{i?"Summerlin · 8.4 mi":"Arts District · 2.1 mi"}</small></span>{site===s&&<Check size={17}/>}</button>)}
    <h4>Available times · PT</h4>
    <div className="date-strip">{days.map(({label},i)=><button key={label} aria-label={label} aria-pressed={day===i} onClick={()=>{setDay(i);setTime("");}}>{label.slice(0,3)}<b>{label.split(" ")[2].replace(",","")}</b></button>)}</div>
    <small>{selected.label}</small>
    {selected.slots.length?<div className="time-strip">{selected.slots.map(t=><button key={t} onClick={()=>setTime(t)} aria-pressed={time===t}>{t}</button>)}</div>:<p>Closed Sunday. Choose another day.</p>}
    <button className="solid" disabled={!selected.slots.includes(time)} onClick={()=>{update({service,booking:{service,site,slot:selected.label+" · "+time+" PT"}});edit(false);setTime("");}}>{editing?"Save new time":"Confirm appointment"}</button>
    {editing&&<button onClick={()=>edit(false)}>Keep original time</button>}
  </>;
}
function Complaint({data,update,car}){
  const [topic,choose]=useState("Unexpected charge");
  const [notes,setNotes]=useState("Was the $45 battery check approved? Please check my estimate.");
  const [review,setReview]=useState(false);
  useEffect(()=>{if(data.reviewRequested)setReview(true);},[data.reviewRequested]);
  const t=data.ticket,invoice=topic==="Unexpected charge";
  const visit="SV-1038 · Aurora "+data.dealer;
  if(t)return <>
    <h3>{t.topic}</h3><small>{t.id} · {t.status}</small><p>{t.visit}</p><p>{t.message}</p>
    {t.publicReplies?.map((r,i)=><p key={i}><b>{r.by}</b><br/>{r.body}</p>)}
    {t.resolution&&<p>{t.resolution}</p>}
    {t.status==="Open"?<button className="solid" onClick={()=>update(recordChange("ticket",t,{status:"Advisor assigned",owner:"Noah Tran"},"Oliver requested a human advisor"))}>Request a human advisor</button>:<small>{t.owner} · {t.status}</small>}
    {t.status==="Resolved"&&<><div className="time-strip">{["Helpful","Needs work"].map(r=><button key={r} aria-pressed={t.rating===r} onClick={()=>update(recordChange("ticket",t,{rating:r},"Feedback · "+r))}>{r}</button>)}</div><button onClick={()=>update(recordChange("ticket",t,{status:"In progress",resolution:""},"Oliver reopened case"))}>Reopen case</button></>}
  </>;
  return <>
    <h3>{review?"Review your request":"Service invoice"}</h3><small>{car.name} · {visit}</small>
    {invoice&&<><div>Annual inspection <b>$120</b></div><div>Battery check <b>$45</b></div>
    <div className="sum">Total charged <b>$165</b></div><small>Original estimate · $120</small></>}
    {review?<><label>Share with Aurora {data.dealer}<textarea value={notes} rows={4} maxLength={320} onChange={e=>setNotes(e.target.value)}/></label>
      <button className="solid" disabled={!notes.trim()} onClick={()=>update({ticket:{status:"Open",topic,message:notes.trim(),visit,invoice}})}>Send request</button>
      <button onClick={()=>{setReview(false);update({reviewRequested:0});}}>Back</button></>:<>
      {invoice&&<p>The difference is a $45 battery check. The invoice doesn’t show whether you approved it.</p>}
      <button className="solid" onClick={()=>setReview(true)}>Ask an advisor</button>
      <select aria-label="Issue type" value={topic} onChange={e=>{choose(e.target.value);setNotes("Please review my visit. "+e.target.value);}}>
        {["Unexpected charge","Long wait","Issue unresolved"].map(o=><option key={o}>{o}</option>)}</select></>}
  </>;
}
export default function Service({id,data,update,car,go}){
  const [q,type]=useState(""),[menu,toggle]=useState(false),[pending,wait]=useState(""),[hint,say]=useState("");
  const [fresh,newChat]=useState(false);
  const [resetHistory,clearHistory]=useState(false);
  const feed=useRef(),timer=useRef();
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  const question=data.question?.target===id?data.question.text:prompts[id];
  useEffect(()=>{
    const node=feed.current;
    if(pending||menu||hint){node.scrollTop=node.scrollHeight;return;}
    const asks=node.querySelectorAll(".ask");
    const current=asks[asks.length-1];
    node.scrollTop=current?current.getBoundingClientRect().top-node.getBoundingClientRect().top+node.scrollTop-12:0;
  },[pending,menu,data.question,hint,id]);
  function send(text){
    if(pending){clearTimeout(timer.current);wait("");type(pending);say("Stopped. Edit your question or try again.");return;}
    if(!text.trim())return;
    toggle(false);type("");wait(text);say("");
    timer.current=setTimeout(()=>{
      wait("");const {target,service}=requestFor(text,data.service);
      if(!target){say("Do you mean a past invoice, a service price or an appointment?");type(text);toggle(true);return;}
      newChat(false);clearHistory(false);
      const history=fresh?[]:[...(data.careHistory||[]),{question,answer:id==="lookup"?data.service+" · "+services[data.service][1]:id==="booking"?data.booking?.slot||"Workshop availability":data.ticket?.id||"Service invoice · $165"}].slice(-8);
      update({service,careHistory:history,question:{target,text}});
      if(id!==target)go(target);
    },600);
  }
  return <div className="gpt">
    <div className="gpt-head"><button aria-label="Service suggestions" onClick={()=>toggle(!menu)}><Menu size={21}/></button><strong>ChatGPT <span>5</span></strong><ChevronRight size={16}/><button aria-label="New chat" onClick={()=>{clearTimeout(timer.current);wait("");newChat(true);clearHistory(true);type("");say("");toggle(true);}}><SquarePen size={20}/></button></div>
    <div ref={feed} className="gpt-feed" data-lenis-prevent aria-live="polite">
      {!fresh&&<>{!resetHistory&&data.careHistory?.map((h,i)=><div key={i}><p className="ask">{h.question}</p><p>{h.answer}</p></div>)}
      <p className="ask">{question}</p><small>Asked Aurora Care</small>
      <div className="care-brand"><i>A</i>Aurora Care</div>
      <div className="care-widget" inert={!!pending}>
      {id==="lookup"?<><h3>Services for your {car.name}</h3>
        {Object.entries(services).map(([name,[duration,price]])=><button key={name} className="workshop" aria-pressed={name===data.service} onClick={()=>update({service:name})}><img alt="" src={"/drive/"+({"Annual inspection":"s7t3","Battery check":"charge","Tire rotation":"s7t5"})[name]+".jpg"}/><span>{name}<small>{duration}</small></span><b>{price}</b></button>)}
        <p>{services[data.service][2]}</p><button className="solid" onClick={()=>send("Book a "+data.service.toLowerCase())}>Find a time</button></>:
        id==="booking"?<Appointment {...{data,update,car}}/>:<Complaint {...{data,update,car}}/>}
      </div></>}
      {pending&&<><p className="ask">{pending}</p><span role="status">●</span></>}
      {hint&&<p>{hint}</p>}
      {menu&&<div className="gpt-menu">{Object.values(prompts).map(t=><button key={t} disabled={!!pending} onClick={()=>send(t)}>{t}</button>)}</div>}
    </div>
    <form onSubmit={e=>{e.preventDefault();send(q);}}><button type="button" aria-label="Choose a question" onClick={()=>toggle(!menu)}><Plus/></button>
      <div><textarea rows={1} aria-label="Ask Aurora Care" placeholder="Ask anything" maxLength={220} value={q} disabled={!!pending} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send(q);}}} onChange={e=>type(e.target.value)}/>
      <button disabled={!pending&&!q.trim()} aria-label={pending?"Stop":"Send question"}>{pending?<Square size={15} fill="currentColor"/>:<ArrowUp size={21}/>}</button></div></form>
  </div>;
}
