import {useState} from "react";
import {BatteryCharging,Lock,MapPin,Thermometer,Unlock} from "lucide-react";
import {Choices,Result} from "./Controls";
import {screenNumber} from "../../data/screens";
import {money,vehicles,profiles} from "../../data/showcase";
import {completeDrive} from "../../data/marketing";
import {recordChange} from "../../data/crm";
import {tripPlan,payment} from "../../data/owner";
import "./owner.css";

export function MapView({choice,pick,trip=false}){
  const pins=trip?["Lakeside","Summit"]:["Central","Westside"];
  return <div className="road-map">
    <svg viewBox="0 0 320 158" preserveAspectRatio="none" aria-hidden="true">
      <defs><pattern id="streets" width="44" height="26" patternTransform="rotate(-15)" patternUnits="userSpaceOnUse"><path d="M0 0H44M0 0V26" stroke="white" strokeWidth="5"/></pattern></defs>
      <path fill="#cae5c9" d="M0 0h108L30 110H0Z"/><path fill="#a7daed" d="M280 0q-58 66 40 154V0Z"/>
      <rect width="320" height="158" fill="url(#streets)"/>
      <path d="M-10 120L330 29M100 -8L153 168" stroke="#ffd882" strokeWidth="6"/>
      <path d="M22 142L64 129L60 101L229 55L224 38L276 21" fill="none" stroke="#306ce3" strokeWidth="4" strokeLinejoin="round"/>
    </svg>
    {pins.map((p,i)=><button key={p} style={{left:i?"54%":"6%",top:i?"15%":"51%"}} aria-pressed={choice===p} onClick={()=>pick(p)}><MapPin size={15}/>{p}</button>)}
    <small>Illustrative route</small>
  </div>;
}

export default function Step({scene,data:d,car,go,update:u,total,children}){
  const n=screenNumber(scene);
  const [input,type]=useState("");
  const [feedback,tell]=useState("");
  const [show,set]=useState(false);
  const [choice,pick]=useState("");
  const [num,change]=useState(0);
  const [term,months]=useState(48);
  const [draft,edit]=useState(d.dealer);
  const next=()=>go("/experience/"+scene.stage.id+"/"+(scene.step+1));
  const link=(label,click=next,disabled=false)=><button className="primary" disabled={disabled} onClick={click}>{label}</button>;
  const select=(label,options,value,changeValue)=><Choices {...{label,options,value}} select={changeValue}/>;
  const selectKey=(label,options,key)=>select(label,options,d[key],v=>u({[key]:v}));
  const line=(a,b)=><div className="o-line"><span>{a}</span><strong>{b}</strong></div>;
  const note=feedback&&<p role="status">{feedback}</p>;
  const message=<textarea aria-label="Message" rows={2} value={input} maxLength={200} onChange={e=>type(e.target.value)} placeholder="Type a message…"/>;
  const invoice=<>{line(car.name, money(car.price))}{d.extra&&line(d.extra,money(d.cost))}{d.plan&&line("Care plan","$350")}{line("Total",money(total+(d.plan?350:0)))}</>;
  const paired=d.paired||false;
  const station=d.station||"Lakeside";
  const trip=tripPlan(d.distance,car.range,d.soc??80);
  const pending=d.ticket&&d.ticket.status!=="Resolved";
  const summary=<>{line("Oliver · "+car.name,d.color)}{line("Test drive",d.test||"Not booked")}</>;
  const ownerHeader=<div className="owner-status"><span><BatteryCharging size={20}/>{d.soc??80}%</span><strong>{Math.round(car.range*(d.soc??80)/100/1.609344)} mi</strong></div>;
  switch(n){
    case 2:return <>
      <p className="bubble">What should I consider when choosing an EV?</p>
      <p>Check rear seat space, your daily mileage and where you can charge overnight.</p>
      {show?<button onClick={()=>set(false)}>Undo hide</button>:<article className="o-ad"><small>Sponsored · Aurora Motors</small>
        <img src="/drive/aurora-preview.webp" alt="Aurora electric SUV"/>
        <h3>Explore the Aurora E5</h3><p>From $34,900 · 261 mi estimated range</p>
        {link("Visit showroom",()=>{u({source:"Sponsored visit",model:0});go("site");})}
        <details><summary>About this ad</summary>Shown for this EV topic. The sponsor has no influence on the answer.<button onClick={()=>set(true)}>Hide ad</button></details></article>}</>;
    case 3:return <><small>Models　 /　 Electric SUVs</small><h3>{car.name} · From {money(car.price)}</h3>
      {select("Explore models",vehicles.map(v=>v.name),car.name,name=>u({model:vehicles.findIndex(v=>v.name===name)}))}
      {line("Estimated range",Math.round(car.range/1.609344)+" mi")}
      <details><summary>What fits my routine?</summary>{d.consent?profiles[d.profile][3]:"Compare daily mileage with the available range. Allow for weather, speed and charging access."}</details>
      {link("Ask a vehicle advisor")}</>;
    case 4:return <><p className="bubble">Help me choose a family EV.</p><h3>What matters most?</h3>
      {select("Priority",["Lower price","Longer range","Maximum range"],choice,pick)}
      <label>Budget · {money(d.budget)}<input type="range" min="34000" max="47000" step="500" value={d.budget} onChange={e=>u({budget:+e.target.value})}/></label>
      {choice&&(()=>{const i=["Lower price","Longer range","Maximum range"].indexOf(choice),v=vehicles[i];return <><p>{v.name} · {money(v.price)} · {Math.round(v.range/1.609344)} mi</p>
        {v.price>d.budget?<p>Over budget by {money(v.price-d.budget)}. Try another model or adjust your limit.</p>:link("Use "+v.name,()=>{u({model:i});next();})}</>})()}</>;
    case 5:return <><h3>Your preferences</h3><p>Use your driving needs to suggest accessories. You can browse as a guest.</p>
      {select("Driving profile",Object.keys(profiles),d.profile,v=>u({profile:v,consent:false}))}
      <label><input type="checkbox" checked={!!d.consent} onChange={e=>u({consent:e.target.checked})}/> Personalize my showroom</label>
      <Result>{d.consent?profiles[d.profile][0]:"Guest · All compatible options"}</Result>
      {link("Compare models",()=>go("advisor"))}</>;
    case 6:return <>{children}{link("Explore in 3D",next,car.price>d.budget||car.range<(d.minimum||400))}</>;
    case 7:return <>{line("Selected paint",d.color)}{link("Estimate running costs")}</>;
    case 8:{
      const miles=num||900,rate=choice==="Public charging"?0.43:0.16;
      return <><h3>Monthly energy estimate</h3>
        <label>Driving · {miles} mi<input type="range" min="100" max="3000" step="100" value={miles} onChange={e=>change(+e.target.value)}/></label>
        {select("Charging",["At home","Public charging"],choice||"At home",pick)}
        {line("Illustrative efficiency","0.30 kWh/mi")}{line("Rate","$"+rate+"/kWh")}
        {line("Energy only","$"+(rate*miles*.3).toFixed(2)+"/mo")}
        {link("Save estimate and build",()=>{u({energy:{miles,rate}});next();})}</>;
    }
    case 9:return <>{children}<details><summary>Review build</summary>{line(car.name,money(car.price))}{line(d.extra||"No extras",money(d.cost||0))}</details>{link("Check local stock")}</>;
    case 10:return <><h3>Find {car.name} in {d.color}</h3>
      {!show?link("Search inventory",()=>set(true)):<><p>Dealer inventory · Sample availability</p>
        {["Central","Westside"].map((s,i)=><button key={s} aria-pressed={choice===s} onClick={()=>pick(s)}>{s} · {i?"8.4":"2.1"} mi · Stock #{d.model+4}0{i+1}</button>)}
        {link("Approve dealer",()=>{u({dealer:choice,approved:true});go("test");},!choice)}
        <button onClick={()=>{set(false);pick("");}}>Stop search</button></>}</>;
    case 11:return <><h3>Choose your showroom</h3><MapView choice={draft} pick={edit}/>{select("Las Vegas",["Central","Westside"],draft,edit)}
      <p>{draft==="Central"?"Arts District · 2.1 mi":"Summerlin · 8.4 mi"} · 9 AM – 6 PM</p>
      {link("See available times",()=>{if(draft!==d.dealer)u({dealer:draft,test:null});next();})}</>;
    case 12:return <><h3>Aurora {d.dealer}</h3>{summary}
      {select("Pacific time",["Fri 2:00 PM","Sat 10:00 AM","Sun 3:30 PM"],choice,pick)}
      {choice&&<p>Share Oliver’s selected vehicle and appointment with this showroom.</p>}
      {link(d.test?"Update appointment":"Confirm test drive",()=>{u({test:car.name+" · "+d.dealer+" · "+choice});next();},!choice||d.test?.endsWith(choice))}
      {d.test&&<button onClick={next}>Keep appointment</button>}</>;
    case 13:return <>{summary}{!d.test?link("Choose a time",()=>go("/experience/test-drive/2")):d.checkedIn||d.journey?<><Result>Mia Chen · Checked in</Result>{link("Open drive details")}</>:<>
      <label>Arrival code · Try 0101<input maxLength={4} inputMode="numeric" value={input} onChange={e=>type(e.target.value)}/></label>
      {link("Check in",()=>input==="0101"?u({...recordChange("lead",d.lead,{},"Checked in at "+d.dealer),checkedIn:true}):tell("Code not recognized. Try 0101."))}{note}</>}</>;
    case 14:return <>{summary}{d.journey?link("Open follow-up email"):!d.checkedIn?link("Go to check-in",()=>go("/experience/test-drive/3")):<>
      <MapView trip choice={draft} pick={edit}/>{select("After parking, rate the drive",["Comfortable","Need more room","Too expensive"],choice,pick)}
      {link("Complete test drive",()=>{u({...completeDrive(d),driveFeedback:choice});next();},!choice)}</>}</>;
    case 16:return <><h3>Offer · {car.name}</h3>{invoice}{select("Interested in a trade-in?",["Keep current car","Request appraisal"],choice,pick)}
      {choice==="Request appraisal"&&<label>Current mileage<input type="number" min="0" value={input} onChange={e=>type(e.target.value)}/></label>}
      {link("Review options",()=>{u({trade:choice,mileageForTrade:input});next();},!choice||(choice==="Request appraisal"&&(!input||+input<0)))}</>;
    case 17:return <><h3>Payment options</h3>{select("How would you like to pay?",["Pay in full","Request financing"],choice,pick)}
      {choice==="Request financing"&&<>{select("Term in months",[36,48,60],term,months)}
        {line("Illustration · 6% APR","$0 down")}{line("Monthly","$"+payment(total,term).toFixed(2))}{line("Total of payments",money(Math.round(payment(total,term)*term)))}
        <small>Sample only. Before taxes, insurance and add-ons.</small></>}
      <label><input type="checkbox" checked={show} onChange={e=>set(e.target.checked)}/> Request an insurance quote</label>
      {link("Share preference with Sales",()=>{u({offer:choice,insurance:show,term:choice==="Pay in full"?null:term});go("shop");},!choice)}</>;
    case 18:return <><h3>Review your build</h3>{invoice}
      <label><input type="checkbox" checked={!!d.plan} onChange={e=>u({plan:e.target.checked,order:false})}/> Add service plan · $350</label>
      <details><summary>Plan details</summary>Scheduled inspections for two years. Replacement parts excluded.</details>{link("Continue to checkout")}</>;
    case 19:return <>{invoice}{select("Receive your vehicle",["Dealer pickup","Home delivery"],d.shipping,v=>u({shipping:v,order:false}))}
      <p>Demo payment · No funds will be collected. {d.offer||"Pay in full"}</p>
      <label><input type="checkbox" checked={!!d.terms} onChange={e=>u({terms:e.target.checked})}/> I reviewed this sample order</label>
      {link("Confirm demo order",()=>{u({order:true});next();},!d.terms||!d.shipping||!!d.order)}{d.order&&<button onClick={next}>View receipt</button>}</>;
    case 20:return d.order?<><Result>AU-1024 · Confirmed</Result>{invoice}{line("Delivery",d.shipping)}{link("Track order",()=>go("delivery"))}</>:link("Complete checkout",()=>go("/experience/purchase/4"));
    case 21:return <><h3>{d.order?"AU-1024":"Example order"} · {car.name}</h3>{invoice}
      {line("Order received","Complete")}{line("Vehicle preparation",show?"Delayed":"Complete")}{line(d.shipping||"Dealer pickup",d.delivered?"Delivered":show?"Pending":"Ready")}
      {!d.delivered&&<button onClick={()=>set(!show)}>{show?"Restore availability":"Preview delay"}</button>}{link("Handover details",next,show)}</>;
    case 22:return <><h3>{d.shipping==="Home delivery"?"Home delivery · Las Vegas":"Pickup · Aurora "+d.dealer}</h3>
      {select("Handover time",["Friday morning","Saturday afternoon"],d.handover,v=>u({handover:v,delivered:false}))}
      <label><input type="checkbox" checked={show} onChange={e=>set(e.target.checked)}/> Keys and vehicle inspected</label>
      {link("Confirm handover",()=>{u({delivered:true});next();},!d.handover||!show)}</>;
    case 23:return <><h3>Connect your {car.name}</h3><p>Oliver · Vehicle ending 4107</p>
      {paired?<><Result>Connected to My Aurora</Result>{link("Explore controls")}</>:!d.delivered?link("Finish handover",()=>go("/experience/onboard/2")):<>
      <label>Pairing code · {num||4107}<input inputMode="numeric" maxLength={4} value={input} onChange={e=>type(e.target.value)}/></label>
      {link("Pair vehicle",()=>input===String(num||4107)?u({paired:true}):tell("Check the four digits on your vehicle."))}
      <button onClick={()=>{change((num||4107)+1);type("");tell("");}}>Request new code</button>{note}</>}</>;
    case 24:return <>{ownerHeader}<h3>Get to know your car</h3>
      {select("Quick guide",["Charging","Climate","Trips"],d.lesson||"Charging",v=>u({lesson:v}))}
      <p>{{Charging:"Set the battery level that triggers your alert.",Climate:"Adjust cabin temperature before leaving.",Trips:"Select a compatible station along your route."}[d.lesson||"Charging"]}</p>
      {link("Set up features")}<button onClick={()=>go("trip")}>Skip guide</button></>;
    case 25:return <>{ownerHeader}{selectKey("Notify me by",["In-app","Email","SMS"],"channel")}
      {select("Feature",["Charging alerts","Remote climate","Trip history"],choice,pick)}
      {choice==="Charging alerts"&&<label>Notify at {num||80}%<input type="range" min={50} max={100} value={num||80} onChange={e=>change(+e.target.value)}/></label>}
      <label><input type="checkbox" checked={show} onChange={e=>set(e.target.checked)}/> Allow {d.channel} notifications</label>
      {paired?link("Activate",()=>u({feature:choice,threshold:num||80}),!choice||!show):link("Pair your vehicle",()=>go("activate"))}
      {d.feature&&<Result>{d.feature} active · {d.channel}</Result>}</>;
    case 26:return <>{ownerHeader}<h3>{car.name} · {d.color}</h3>
      {selectKey("Driver profile",["Oliver","Guest"],"driver")}
      <div className="o-grid"><button disabled={!paired} onClick={()=>u({unlocked:!d.unlocked})}>{d.unlocked?<Unlock/>:<Lock/>}{d.unlocked?"Unlocked":"Locked"}</button>
        <button disabled={!paired} onClick={()=>u({climate:!d.climate})}><Thermometer/>{d.climate?"Climate on":"Climate off"}</button></div>
      {!paired&&<button onClick={()=>go("activate")}>Pair to enable controls</button>}
      {d.climate&&<label>Cabin · {d[d.driver||"Oliver"]||72} °F<input type="range" min={60} max={85} value={d[d.driver||"Oliver"]||72} onChange={e=>u({[d.driver||"Oliver"]:+e.target.value})}/></label>}
      {link("Plan a trip")}</>;
    case 27:return <>{ownerHeader}<MapView trip choice={station} pick={v=>u({station:v})}/>
      <label>Start charge · {d.soc??80}%<input type="range" min={15} max={100} value={d.soc??80} onChange={e=>u({soc:+e.target.value,routeSaved:false})}/></label>
      <label>Trip · {Math.round(d.distance/1.609344)} mi<input type="range" min={50} max={1200} step={25} value={d.distance} onChange={e=>u({distance:+e.target.value,routeSaved:false})}/></label>
      {line("Charging stops",trip.stops)}{line("Arrival estimate",trip.end+"%")}<small>Sample route · 10% reserve · Charge to 80% per stop</small>{link("Choose a station")}</>;
    case 28:return <><MapView trip choice={station} pick={v=>u({station:v})}/>
      <h3>{station} Charging</h3>{line("Connector","CCS · 150 kW")}{line("Energy",station==="Lakeside"?"$0.43/kWh":"$0.39/kWh")}
      {line("Availability",station==="Lakeside"?"Full":"3 of 8 open")}
      {link("Save charging stop",()=>{u({routeSaved:true});next();},station==="Lakeside")}
      {station==="Lakeside"&&<button onClick={()=>u({station:"Summit"})}>Show nearby alternative</button>}</>;
    case 29:return <><h3>While you charge</h3>{!d.routeSaved?link("Select a charging stop",()=>go("/experience/drive/3")):<>
      {line(station,"Parked · 24 min")}{!show&&<><p>Trail Café · 3 min walk · Coffee from $4</p>
      <button onClick={()=>tell("Saved · Trail Café by the north exit")}>Save to trip</button><button onClick={()=>{set(true);tell("Suggestion dismissed");}}>Dismiss</button></>}{note}{link("End trip")}</>}</>;
    case 30:return <><h3>Trip summary</h3>{line("Distance",Math.round(d.distance/1.609344)+" mi")}{line("Planned stops",trip.stops)}
      {select("How was the trip?",["Smooth","Charger busy","Report a problem"],choice,pick)}{message}
      {link("Save feedback",()=>u({tripFeedback:{choice,input}}),!choice)}
      {d.tripFeedback&&<Result>{d.tripFeedback.choice} · Saved to trip history</Result>}</>;
    case 31:return <>{ownerHeader}<h3>Vehicle health</h3>{selectKey("Odometer",["8,000 km","10,000 km","12,000 km"],"mileage")}
      <Result>{d.mileage==="8,000 km"?"Inspection in 2,000 km":d.mileage==="12,000 km"?"Inspection overdue by 2,000 km":"Annual inspection due"} · {d.channel}</Result>
      {link("Ask Aurora Care",()=>{u({service:"Annual inspection",question:null});next();})}</>;
    case 34:return <><h3>Workshop status</h3>{d.booking&&line(d.booking.id,d.booking.status)}
      <p>Example estimate · SV-1039</p>{line("Annual inspection","$120")}{line("Optional battery check","+$45")}
      {line("Approved amount",d.approval==="Approved"?"$165":"$120")}
      {d.approval?<Result>{d.approval} · Decision saved</Result>:<>
      <p>Check battery health and charging history?</p>{link("Approve $45",()=>u({approval:"Approved"}))}<button onClick={()=>u({approval:"Declined"})}>Decline</button></>}
      <button onClick={next}>Question about a previous invoice</button></>;
    case 36:return <><h3>Oliver’s garage</h3>{ownerHeader}{line("Rewards",d.redeemed?"400 pts":"1,400 pts")}
      {pending?<><p>Marketing paused while we review {d.ticket.id}.</p>{link("View case",()=>go("/experience/service/5"))}</>:<p>Owner benefits · {car.name}</p>}
      {link("Open wallet")}</>;
    case 37:return <><h3>My wallet</h3>{line("Available",d.redeemed?"400 pts":"1,400 pts")}
      {d.redeemed?<Result>{d.reward} · Voucher AU-726</Result>:<>
      {select("Redeem points",["Charging credit","Accessory voucher","Workshop discount"],choice,pick)}
      {choice&&line("Points required",choice==="Accessory voucher"?"1,600":"1,000")}
      {choice==="Accessory voucher"?<p>You need 200 more points.</p>:link("Redeem 1,000 points",()=>u({reward:choice,redeemed:true}),!choice)}</>}</>;
    case 38:return <><h3>How can we help?</h3>{pending&&<button onClick={()=>go("/experience/service/5")}>Follow up · {d.ticket.id}</button>}
      {selectKey("Contact preference",["Request a call","Service updates only","No promotions"],"contact")}
      {d.contact&&<Result>{d.contact} · Saved</Result>}</>;
    case 39:return <><h3>Next steps for {car.name}</h3>
      {pending?<p>Your case is still open. We’ll hold new offers.</p>:<>
      {select("Choose a next step",["Keep my car","Explore an upgrade","Trade in"],choice,pick)}
      {choice&&<p>{choice==="Keep my car"?"Schedule your next owner check-in.":"Request a comparison and appraisal from your dealer."}</p>}
      {link("Confirm preference",()=>u({intent:choice}),!choice)}
      {d.intent&&<Result>{d.intent} · Confirmed</Result>}</>}</>;
    case 40:return <><h3>My Aurora</h3>{line(car.name,d.color)}{line("Next step",d.intent||"Keep my car")}
      <details><summary>Preview referral</summary><p>Explore Aurora electric vehicles</p><code>aurora.example/models</code></details>
      {link("Explore another model",()=>go("advisor"))}</>;
    default:return children;
  }
}
