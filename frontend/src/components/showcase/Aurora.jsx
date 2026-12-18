import {useState} from "react";
import {ArrowRight,ChevronLeft,ChevronRight,Check,MapPin,Menu,X,Bookmark,CalendarDays,Clock,CarFront,ShieldCheck,Wallet,Route,UserRound} from "lucide-react";
import {vehicles,profiles,money} from "../../data/showcase";
import {daysFor} from "../../data/care";
import {screenNumber} from "../../data/screens";
import {recordChange} from "../../data/crm";
import MapView from "./MapView";

const photos=["HERO_IMG","s2t3","s6t3"];
const mi=v=>Math.round(v.range/1.609344);
const photo=id=>"/drive/"+id+".jpg";
const models=["Everyday","Long Range","Grand Touring"];
const paths=["/experience/discovery/3","/experience/research/1","/experience/research/4","/experience/test-drive/1"];
function Brand({go}){
  const [open,toggle]=useState(false);
  return <div className="au-nav">
    <button className="au-logo" onClick={()=>go(paths[0])}><svg viewBox="0 0 36 24" width="30" aria-hidden="true"><path d="M1 22 14 2h6L7 22Zm12 0L24 5l11 17h-6l-5-8-5 8Z" fill="currentColor"/></svg>AURORA</button>
    <button aria-expanded={open} onClick={()=>toggle(!open)}>Menu {open?<X size={18}/>:<Menu size={18}/>}</button>
    {open&&<div className="au-links">{["All vehicles","Compare models","Build & price","Schedule a test drive"].map((label,i)=><button key={label} onClick={()=>{toggle(false);go(paths[i]);}}>{label}<ChevronRight size={16}/></button>)}</div>}
  </div>;
}
function Landing({data:d,car,update,go}){
  const [slide,jump]=useState(0);
  const m=d.model;
  const slides=[photos[m],"s2t2","s4t3"];
  const saved=d.savedModels||[];
  const active=saved.includes(m);
  return <>
    <div className="au-tabs" role="group" aria-label="Explore models">
      {vehicles.map((v,i)=><button key={v.name} aria-pressed={m===i} onClick={()=>{update({model:i});jump(0);}}>{v.name}</button>)}
    </div>
    <div className="au-stage">
      <img key={slides[slide]} src={photo(slides[slide])} alt={[car.name+" exterior","Passenger cabin","Rear cargo space"][slide]}/>
      <div className="au-copy"><span>{["All-electric SUV","Inside the cabin","Cargo space"][slide]}</span>
        <h2>{car.name}</h2><p>{models[m]} · From {money(car.price)}</p></div>
      <button className="au-save" aria-label={active?"Unsave model":"Save model"} aria-pressed={active} onClick={()=>update({savedModels:active?saved.filter(i=>i!==m):[...saved,m]})}><Bookmark fill={active?"currentColor":"none"} size={19}/>{active&&"Saved"}</button>
      <div className="au-gallery"><button aria-label="Previous photo" onClick={()=>jump((slide+2)%3)}><ChevronLeft size={17}/></button>{slide+1} / 3<button aria-label="Next photo" onClick={()=>jump((slide+1)%3)}><ChevronRight size={17}/></button></div>
    </div>
    <div className="au-facts"><div><b>{mi(car)} mi</b>Est. range</div><div><b>5 seats</b>Capacity</div>
      <button className="au-cta" onClick={()=>go("/experience/discovery/4")}>Ask an advisor <ArrowRight size={16}/></button>
    </div>
    <div className="au-more"><button onClick={()=>go(paths[1])}>Compare all models</button><button onClick={()=>go(paths[3])}>Book a test drive</button></div>
    <div className="au-story"><img src={photo("s2t2")} alt="Cabin seating"/><div><h3>{d.consent?profiles[d.profile][0]:"Room for the whole family"}</h3><p>{d.consent?profiles[d.profile][3]:"Two child-seat anchors and a flat cargo floor make it easy to pack for the weekend."}</p></div></div>
  </>;
}
function Compare({data:d,update,go}){
  const min=d.minimum||400;
  const fits=v=>v.price<=d.budget&&v.range>=min;
  return <div className="au-compare">
    <h2>Compare electric SUVs</h2>
    <div className="au-filters"><label>Up to <b>{money(d.budget)}</b><input type="range" min="34000" max="47000" step="500" value={d.budget} onChange={e=>update({budget:+e.target.value})}/></label>
    <label>Min. range<select value={min} onChange={e=>update({minimum:+e.target.value})}>{[400,450,500].map(k=><option key={k} value={k}>{Math.round(k/1.609344)} mi</option>)}</select></label></div>
    <div className="au-options">{vehicles.map((v,i)=><button key={v.name} aria-pressed={d.model===i} disabled={!fits(v)} onClick={()=>update({model:i})}>
      <img src={photo(photos[i])} alt=""/><span><b>{v.name}</b>{models[i]}</span><span>{money(v.price)}<br/>{mi(v)} mi</span>
      {fits(v)?<i>{d.model===i&&<Check size={14}/>}</i>:<em>{v.price>d.budget?"Over budget":"Below range"}</em>}
    </button>)}</div>
    {!vehicles.some(fits)?<button className="au-cta" onClick={()=>update({minimum:400,budget:45000})}>Show all models</button>:<button className="au-cta" disabled={!fits(vehicles[d.model])} onClick={()=>go("/experience/research/2")}>{fits(vehicles[d.model])?"Explore "+vehicles[d.model].name+" in 3D":"Select a matching model"} <ArrowRight size={16}/></button>}
  </div>;
}
const checkout=["Your offer","Payment","Your build","Checkout","Receipt"];
export function Store(props){
  const {scene,go,car,data:d,total,children}=props,n=screenNumber(scene);
  const shopping=n>=16&&n<=20;
  return <div className="au-store" data-view={n}>
    <Brand go={go}/>
    {n===3?<Landing {...props}/>:n===6?<Compare {...props}/>:<>
      {shopping&&<ol className="au-progress">{checkout.map((name,i)=><li key={name} aria-current={i===n-16?"step":undefined} className={i<=n-16?"passed":""}>{i<n-16?<Check size={14}/>:i+1} <span>{name}</span></li>)}</ol>}
      <div className="au-columns">
        <div className="au-product">
          <img src={photo(({5:"s2t2",8:"s2t3",22:"s5t2"})[n]||photos[d.model])} alt=""/>
          <div><b>{car.name}</b><p>{models[d.model]} · {mi(car)} mi</p></div>
          {shopping&&<dl><dt>Exterior</dt><dd>{d.color}</dd><dt>Retailer</dt><dd>Aurora {d.dealer}</dd><dt>Configured price</dt><dd>{money(total+(d.plan?350:0))}</dd></dl>}
        </div>
        <div className="controls">{children}</div>
      </div>
    </>}
  </div>;
}

export function TestVisit({scene,car,data:d,update,go}){
  const n=screenNumber(scene);
  const [site,choose]=useState(d.dealer);
  const [day,date]=useState(0);
  const [time,slot]=useState("");
  const [code,type]=useState("");
  const [error,say]=useState("");
  const days=daysFor(site);
  const selected=days[day];
  const appointment=[car.name,site,selected.label,time].join(" · ");
  const step=i=>go("/experience/test-drive/"+i);
  const ready=d.checkedIn||d.journey;
  return <div className="au-visit">
    <div className="visit-top"><CalendarDays size={17}/> Test drive <span>{car.name}</span></div>
    {n===11?<><MapView choice={site} pick={choose}/><h2>Choose a showroom</h2>
      {["Central","Westside"].map((s,i)=><button className="visit-site" key={s} aria-pressed={s===site} onClick={()=>choose(s)}>
        <img src={photo(i?"s2t5":"s3t3")} alt=""/><span><b>Aurora {s}</b>{i?"Summerlin · 8.4 mi":"Arts District · 2.1 mi"}<br/>9 AM – 6 PM</span><i>{site===s&&<Check size={14}/>}</i></button>)}
      <button className="au-cta" onClick={()=>{if(site!==d.dealer)update({dealer:site,test:null});step(2);}}>See available times <ArrowRight size={16}/></button>
    </>:n===12?<><h2>Pick a date & time</h2><button className="visit-where" onClick={()=>step(1)}><MapPin size={16}/>Aurora {site}<u>Change</u></button>
      <div className="visit-days">{days.map(({label},i)=><button key={label} aria-label={label} aria-pressed={i===day} onClick={()=>{date(i);slot("");}}>{label.slice(0,3)}<b>{label.split(" ")[2].replace(",","")}</b></button>)}</div>
      <p>{selected.label}</p>
      {selected.slots.length?selected.slots.map(t=><button className="visit-where" aria-pressed={t===time} key={t} onClick={()=>slot(t)}><i>{t===time&&<Check size={14}/>}</i>{t}<span>30 min</span></button>):<p>Closed Sunday. Choose another day.</p>}
      <p>All times are Pacific. Your showroom will receive your name, vehicle selection and time.</p>
      <button className="au-cta" disabled={!time||appointment===d.test} onClick={()=>{update({test:appointment});step(3);}}>{d.test?"Update appointment":"Confirm test drive"}</button>
      {d.test&&<button className="visit-where" onClick={()=>step(3)}>Keep appointment <ChevronRight size={16}/></button>}
    </>:!d.test?<><h2>No upcoming visits</h2><p>Reserve a 30-minute drive at Aurora {site}.</p><button className="au-cta" onClick={()=>step(2)}>Choose a time</button></>:<>
      <div className="visit-pass"><span>{ready?"Checked in":"Booking confirmed"} · {d.lead?.id||"TD-101"}</span><h2>Aurora {site}</h2>
        <p><Clock size={16}/>{d.test.split(" · ").slice(2).join(" · ")} PT</p><p><UserRound size={16}/>Mia Chen · Sales advisor</p>
        <div>Arrival code <b>0101</b></div>
      </div>
      {ready?<button className="au-cta" onClick={()=>step(4)}>Open drive details</button>:<>
        <label>Enter your code at the showroom<input inputMode="numeric" maxLength={4} placeholder="– – – –" value={code} onChange={e=>{type(e.target.value);say("");}}/></label>
        {error&&<p role="alert">{error}</p>}
        <button className="au-cta" disabled={code.length!==4} onClick={()=>code==="0101"?update({...recordChange("lead",d.lead,{},"Checked in at "+site),checkedIn:true}):say("Code not recognized. Check your booking pass.")}>Check in</button>
        <button className="visit-where" onClick={()=>step(2)}>Reschedule <ChevronRight size={16}/></button>
      </>}
    </>}
  </div>;
}
const tabs=[["Vehicle",CarFront,"drive/1"],["Trips",Route,"drive/2"],["Service",ShieldCheck,"service/1"],["Wallet",Wallet,"retain/2"]];
export function Garage({scene,car,data:d,go,children}){
  const n=screenNumber(scene),wallet=n===37;
  const active=n>=36?3:n>=31?2:n>=27?1:0;
  const cover=({23:"s5t3",24:"s2t2",26:photos[d.model],29:"s6t3",31:"s7t1",36:photos[d.model],39:"s8t4",40:photos[d.model]})[n];
  return <div className="garage" data-panel={n}>
    <div className="garage-top"><b>My Aurora</b><span>{car.name}</span><UserRound size={18}/></div>
    <div className="garage-scroll" data-lenis-prevent>
      {cover&&<div className="garage-hero"><img src={photo(cover)} alt=""/><span>{n===26||n===36?d.paired?"Connected":"Pairing required":car.name}</span></div>}
      {wallet&&<div className="garage-pass"><span>AURORA  /  REWARDS</span><b>{d.redeemed?"400":"1,400"} pts</b>Oliver · Member 4107</div>}
      <div className="controls">{children}</div>
    </div>
    <div className="garage-tabs">{tabs.map(([label,Icon,path],i)=><button key={path} aria-current={i===active?"page":undefined} onClick={()=>go("/experience/"+path)}><Icon size={19}/>{label}</button>)}</div>
  </div>;
}
