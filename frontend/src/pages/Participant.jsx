import {useEffect, useMemo, useState} from "react";
import {MoveSession, PersonalGuide} from "../components/showcase/PhoneGuide";
import {Link, useLocation, useNavigate} from "react-router-dom";
import {ArrowRight, Check, ChevronRight, Mail, Radio, WifiOff} from "lucide-react";
import {Logo} from "../components/Logo";
import {post, readSession, remember, useCommand, useRoom, visitorSecret} from "../lib/boothSync";
import {events, options, prompts, replay, replies} from "../data/booth";
import {vehicles, money} from "../data/showcase";
import {threadFor} from "../data/conversation";
import {HERO_IMG} from "../data/images";

function AdvisorMessage({record,kind}) {
  if(!record)return null;
  return <div className="bp-incoming" role="status">
    <b><Mail size={16}/> {kind==="sales"?"Mia Chen · Sales":"Noah Tran · Service"}</b>
    <p>{replies[kind][record.choice][1]}</p>
  </div>;
}

function Story({guest,select,locked}){
  const d=useMemo(()=>replay(guest),[guest]);
  const n=guest.steps.length;
  const [review,setReview]=useState(null);
  const car=vehicles[d.model];
  const detail=[
    "Two SUVs made the shortlist. Can a clearer product FAQ help Aurora appear in the answer?",
    "The updated FAQ puts the E5 in our example answer. Compare it with two other Aurora models.",
    car.name+" · "+money(car.price)+" · "+Math.round(car.range/1.609344)+" miles of range",
    car.name+" · "+d.color+" · "+d.extra+". Select an appointment at Aurora Central.",
    d.test+" · Your booking is confirmed. Complete the drive to see your follow-up.",
    d.journey&&"Hi Oliver, "+d.journey.body,
    threadFor(d).at(-1)?.text,
    "Sales received your conversation. Fast forward to your first service visit and flag a charge on the invoice.",
    guest.service?"Noah has your inspection details.":"Case CS-2048 · We’ve shared your inspection details with the service desk."
  ][n];
  return <>
    <div className="bp-progress" role="progressbar" aria-label="Journey progress" aria-valuenow={n} aria-valuemin={0} aria-valuemax={8}>
      {options.map((_,index)=><i key={index} data-done={index<n}/>)}
    </div>
    <div className="bp-step">
      <small>{events[n]} · {n} / 8</small>
      <h1>{prompts[n]}</h1>
      {n===5 && <b className="bp-sender"><img src="/drive/gmail.ico" alt="Gmail" width="20"/>{d.journey.sender}</b>}
      {n===6 && <b className="bp-sender">Agentforce · Aurora Motors</b>}
      <p>{detail}</p>
      {n===7&&<article className="bp-receipt rounded-2xl border border-slate-300 p-4"><strong>Aurora Central · SV-1038</strong><p>Inspection　$120<br/>Battery check　$45</p><b>Total charged　$165</b></article>}
      {n===3&&<p>Aurora Central · {car.name} · {d.color} · Pacific time</p>}
      <PersonalGuide step={n} detail={detail}/>
      {n===7&&!guest.sales&&<p className="bp-wait"><Radio size={17}/> Watch for a reply from Mia on this screen.</p>}
      {n===8&&<AdvisorMessage kind="service" record={guest.service}/>}
      <AdvisorMessage kind="sales" record={guest.sales}/>
      {review?.step===n?<><p>{options[n][review.index]} · {n===7?"Share invoice SV-1038 with Aurora Care":"Share your selected vehicle and time with Aurora Central"}</p><button disabled={locked} className="bp-choice bp-primary" onClick={()=>select(review.index)}>Confirm</button><button disabled={locked} className="bp-choice" onClick={()=>setReview(null)}>Edit</button></>:options[n]?.map((label,index)=>
        <button className={"bp-choice"+(options[n].length===1?" bp-primary":"")} key={label} disabled={locked} onClick={()=>[3,7].includes(n)?setReview({step:n,index}):select(index)}>
          {n===2&&<i style={{background:["#124779","#f6f6ef","#434950"][index]}}/>}
          <span>{label}{n===1&&<em>{Math.round(vehicles[index].range/1.609344)} mi range</em>}</span>
          <ChevronRight size={18}/>
        </button>)}
      {n===8&&<Link to="/ces?chapter=Impact&view=readiness" className="bp-choice bp-primary">Check your AI readiness <ArrowRight size={18}/></Link>}
    </div>
  </>;
}

function Guest({id,auth,clear}) {
  const {snapshot,expired,offline,accept}=useRoom(id,auth);
  const {busy,error,run}=useCommand();
  useEffect(()=>{if(expired)remember("booth.guest."+id,null);},[expired,id]);
  if(expired)return <div role="status"><h1>Disconnected</h1><p>If you moved this session, continue on your new device. Otherwise scan the booth code to join again.</p></div>;
  return <>
    <small className="bp-chip">{offline?<WifiOff size={15}/>:<Radio size={15}/>} Visitor {auth.number} · {offline?"Reconnecting…":snapshot?"Connected":"Connecting…"}</small>
    {snapshot&&<Story guest={snapshot} locked={busy||offline} select={choice=>run(async()=>{
      accept(await post(id+"/choose",{...auth,choice,step:snapshot.steps.length}));
    })}/>}
    {error&&<p role="alert">{error}</p>}
    {snapshot&&<MoveSession id={id} auth={auth} locked={busy||offline}/>}
    <button className="bp-leave" disabled={busy} onClick={()=>run(async()=>{
      await post(id+"/leave",auth);
      clear();
    })}>Leave display</button>
  </>;
}

function Join({id,number,ticket}) {
  const navigate=useNavigate();
  const key="booth.guest."+id;
  const [auth,setAuth]=useState(()=>readSession(key));
  const [secret,setSecret]=useState(visitorSecret);
  const {busy,error,run}=useCommand();
  const valid=/^[0-9a-f]{36}$/.test(id) && (ticket===undefined && number===undefined ||
    /^[0-9a-f]{36}$/.test(ticket) && /^[1-9][0-9]*$/.test(number));
  function join(){
    run(async()=>{
      const next=ticket ? await post(id+"/redeem",{secret,number:Number(number),ticket}) :
        await post(id+"/join",{secret});
      if(!Number.isInteger(next.number))throw Error("Check the booth connection.");
      const session={number:next.number,secret};
      remember(key,session);
      setAuth(session);
      if(ticket)navigate("/join#"+id,{replace:true});
    });
  }
  return <main className="bp-page" style={{"--bp-photo":"url("+HERO_IMG+")"}}>
    <div className="bp-card">
      <div className="bp-brand"><Logo/><span>CES · Demo</span></div>
      <div className={"bp-cover"+(auth?" bp-short":"")}><i className="cx-orb"/><b>AURORA</b></div>
      <div className="bp-content">
        {auth?<Guest {...{id,auth}} clear={()=>{remember(key,null);setAuth(null);setSecret(visitorSecret());}}/>:
          <>
            <small>FPT DCX / Connected experience</small>
            <h1>{ticket?"Continue on this device":"Drive the booth demo"}</h1>
            {ticket && <p>Accept only your own transfer. This disconnects the previous device. If the code expires, request another from that device.</p>}
            <p>Your choices appear on the shared display under a visitor number. All vehicles, messages and bookings are simulated.</p>
            <p className="bp-sender"><Check size={17}/> No name or email needed</p>
            {valid?<button className="bp-choice bp-primary" onClick={join} disabled={busy}>{ticket?"Accept transfer":"Join display"} <ArrowRight size={18}/></button>:
              <p role="alert">Scan a current booth code to join.</p>}
            {error&&<p role="alert">{error}</p>}
          </>}
        <Link to="/ces" className="bp-solo">Explore independently →</Link>
      </div>
    </div>
  </main>;
}
export default function Participant(){
  const [id,number,ticket,...rest]=useLocation().hash.slice(1).split(".");
  return <Join key={id} id={rest.length?"":id} number={number} ticket={ticket}/>;
}
