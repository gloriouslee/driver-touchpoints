import { useState } from "react";
import { CheckCircle2, ChevronRight, Sparkles } from "lucide-react";
import { money, profiles, vehicles, searchIntents } from "../../data/showcase";
import { threadFor } from "../../data/conversation";
import { bestFit, done, waitingForCustomer } from "../../data/ces";

export default function AgentJourney({data,i,perform,action,chapter}) {
  const [inspect,setInspect]=useState(false);
  const car=vehicles[data.model];
  const candidate=vehicles[bestFit(data)];
  const [,extra,cost]=profiles[data.profile];
  const responded=!!data.journey?.responded;
  const prompts=[
    searchIntents[data.profile][0] + " · Show sources",
    "Compare vehicles within "+money(data.budget)+".",
    "Find a compatible accessory for my "+car.name+".",
    "Can you book a Saturday test drive?",
    "Let me know when the dealer follows up.",
    waitingForCustomer(data) ? data.journey.intent : responded ? "Connect me with a person." : "Can you suggest a less expensive option?",
    "I need help with a charge on my last inspection.",
  ];
  const preview=[
    "The current shortlist misses Aurora. Run the same query against the revised FAQ and inspect the source.",
    !candidate?"No model meets both filters. Change budget or range in Human view.":candidate.name+" · "+money(candidate.price)+" · "+Math.round(candidate.range/1.609344)+" miles. This is the longest-range option in your budget.",
    extra+" · "+money(cost)+". Add it to the "+data.color.toLowerCase()+" build?",
    "Aurora "+data.dealer+" · Saturday at 10 AM · "+car.name+". Confirm to share the booking with the dealer.",
    "After the dealer confirms the drive, the follow-up journey can send a personalized email.",
    responded?threadFor(data).at(-1)?.text:"Send a price objection in the existing email thread. The simulated advisor will check the catalog.",
    "Invoice SV-1038 · $120 inspection + $45 battery check. Share this invoice with Aurora "+data.dealer+". Request a breakdown from a service advisor.",
  ];
  const outcome=[
    "Aurora E5 now appears in the sample answer. Source · " + searchIntents[data.profile][2],
    car.name+" selected · "+money(car.price),
    data.extra+" · "+money(car.price+(data.cost||0))+" configured",
    data.test+" · Booking confirmed",
    data.journey?.subject,
    waitingForCustomer(data) ? threadFor(data).at(-1)?.text : "Your conversation is now with "+data.journey?.handoff?.owner+".",
    data.ticket?.id+" · "+data.ticket?.topic,
  ];
  return <section className="cx-panel cx-agent">
    <small className="flex items-center gap-2"><Sparkles size={18}/> Agent journey / Simulation</small>
    <h2>{prompts[i]}</h2>
    <div className="cx-track">{chapter.nodes.map((node,n)=><span key={node}>
      {n>0&&<ChevronRight size={16}/>}{node}</span>)}</div>
    <article>
      <b>{done(i,data)?"Result":"Proposed next step"}</b>
      <p>{done(i,data)?outcome[i]:preview[i]}</p>
      <button className="cx-solid" disabled={i===1&&!candidate} onClick={perform}>{i===6&&!data.ticket?"Confirm and open case":action}<ChevronRight size={17}/></button>
    </article>
    <button className="flex gap-2 mt-5 items-center font-semibold" aria-expanded={inspect} onClick={()=>setInspect(!inspect)}>
      <CheckCircle2 size={17}/> {inspect?"Hide":"Show"} source and permissions
    </button>
    {inspect&&<p>{chapter.notes.join(" ")} All actions use fictional records.</p>}
  </section>;
}
