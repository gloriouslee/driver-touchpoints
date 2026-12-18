import Experiments from "./Experiments";
import { useState } from "react";
import { ArrowRight, Check, FileCheck, MessageCircle, Sparkles } from "lucide-react";
import { money, profiles, vehicles, searchIntents, searchFact } from "../../data/showcase";
import { act, bestFit, prepare, seed } from "../../data/ces";
import { customerReply } from "../../data/conversation";

const baseQueries=[
  ["Family","Which SUV fits a family of four?","The E5 seats five and has two child-seat anchors."],
  ["Commuter","Can I schedule charging at home?","The E5 supports scheduled charging at home."],
  ["Explorer","How far can I drive on one charge?","The E5 has an estimated range of 261 miles."]
];
function Choices({items,current,pick}){
  return <div className="sx-picks">{items.map((label,i)=>
    <button key={label} aria-pressed={i===current} onClick={()=>pick(i)}>{label}</button>)}</div>;
}
function Result({label,title,children}){
  return <section className="sx-result" aria-live="polite">
    <small><Sparkles size={15}/>{label}</small>
    <h3>{title}</h3>{children}
  </section>;
}
function Optima({profile,optimized,apply,coverage}){
  const queries = [...baseQueries];
  for (const name of new Set([profile, ...(coverage || [])])) {
    if (Object.hasOwn(searchIntents, name) && !queries.some(row => row[0] === name)) {
      queries.push([name, searchIntents[name][0], "The E5 offers " + searchFact(name, true) + "."]);
    }
  }
  const [query,setQuery]=useState(Math.max(0,queries.findIndex(([name])=>name===profile)));
  const [topics,setTopics]=useState(()=>coverage?queries.map((_,i)=>i).filter(i=>coverage.includes(queries[i][0])):optimized?queries.map((_,i)=>i):[]);
  const [published,setPublished]=useState(topics);
  const changed=queries.some((_,i)=>topics.includes(i)!==published.includes(i));
  const cites=published.includes(query);
  const toggle=i=>setTopics(topics.includes(i)?topics.filter(v=>v!==i):[...topics,i]);
  return <>
    <h3>Which questions can your page answer?</h3>
    <p>Select facts for the Aurora E5 FAQ, publish the draft, then switch between the example queries.</p>
    <div className="sx-columns">
      <div className="sx-edit">
        <small><FileCheck size={16}/> CMS draft · Verified demo facts</small>
        {queries.map(([name,,fact],i)=><label key={name}>
          <input type="checkbox" checked={topics.includes(i)} onChange={()=>toggle(i)}/>{fact}
        </label>)}
        <button className="sx-cta" disabled={!changed} onClick={()=>setPublished(topics)}>Publish demo FAQ <ArrowRight size={16}/></button>
        {apply&&<button className="sx-text sx-apply" disabled={changed} onClick={()=>apply(published.map(i=>queries[i][0]))}>Use published FAQ in my search <ArrowRight size={16}/></button>}
      </div>
      <Result label={published.length+" / "+queries.length+" questions covered"} title={queries[query][1]}>
        <Choices items={queries.map(q=>q[0])} current={query} pick={setQuery}/>
        <p>{cites?queries[query][2]:"The current page has no supporting fact for this question."}</p>
        <b>{cites?"Source · Aurora E5 FAQ":"No Aurora citation in this example"}</b>
      </Result>
    </div>
    <p className="sx-disclaimer">The simulator checks for an exact topic match. Actual engines decide whether to use or cite a source.</p>

  </>;
}

function Agentforce(){
  const [index,pick]=useState(0);
  const choices=["It’s too expensive","My budget is $25,000","I need more time","Compare another brand","I loved it","Can I speak to Sales?"];
  const [custom,type]=useState("");
  const data=prepare(5,seed());
  const {journey}=customerReply(data,custom.trim()||choices[index]);
  const reply=journey.thread.at(-1);
  return <>
    <h3>How should the dealer handle a reply?</h3>
    <p>Oliver drove an Aurora E7 priced at $39,500. Choose his next email to test the response rules.</p>
    <Choices items={choices} current={custom?-1:index} pick={i=>{pick(i);type("");}}/>
    <input className="sx-custom" aria-label="Custom email reply" placeholder="Or type your own reply" value={custom} maxLength={220} onChange={e=>type(e.target.value)}/>
    <Result label={journey.handoff?"Transferred to Sales":"Agentforce · "+journey.intent} title={reply.name}>
      <p>{reply.text}</p>
      <b>{journey.handoff?"The advisor receives the original conversation.":"The conversation stays in the email thread."}</b>
    </Result>
  </>;
}

function Advisor(){
  const [budget,setBudget]=useState(40000);
  const [range,pick]=useState(1);
  const model=vehicles[bestFit({budget,minimum:[400,450,500][range]})];
  return <>
    <h3>Which EV meets both requirements?</h3>
    <p>Use the longest-range vehicle that meets both conditions. Try a low budget with a high range.</p>
    <label className="sx-slider">Budget · {money(budget)}<input type="range" min="30000" max="45000" step="500" value={budget} onChange={e=>setBudget(Number(e.target.value))}/></label>
    <Choices items={["249+ mi","280+ mi","311+ mi"]} current={range} pick={pick}/>
    <Result label="Catalog check" title={model?model.name:"No eligible vehicle"}>
      <p>{model?money(model.price)+" · "+Math.round(model.range/1.609344)+" miles. Confirm before configuring.":"Ask the driver to revise the filters. Keep the budget intact."}</p>
    </Result>
  </>;
}

function Build({commerce, profile, model = 1}){
  const names = Object.keys(profiles);
  const [index,pick] = useState(commerce ? 0 : Math.max(0, names.indexOf(profile)));
  const [include,setInclude]=useState(false);
  const d=act(2,{...seed(),profile:names[index]});
  const extra=commerce?"Care plan":d.extra;
  const amount=commerce?350:d.cost;
  return <>
    <h3>{commerce?"Prototype a checkout":"Which extra fits the driver?"}</h3>
    <p>{commerce?"Choose a delivery module and see the order preview change.":"Choose a driver profile and inspect the reason for the suggestion."}</p>
    <Choices items={commerce?["Dealer pickup","Home delivery"]:names} current={index} pick={i=>{pick(i);setInclude(false);}}/>
    <Result label={vehicles[model].name + " · Sample build"} title={commerce?["Dealer pickup","Home delivery"][index]:extra}>
      <p>{commerce?"A delivery preference goes to the fulfillment team with the order.":profiles[names[index]][3]}</p>
      <button className="sx-option" aria-pressed={include} onClick={()=>setInclude(!include)}>
        {include&&<Check size={16}/>}{include?"Remove":"Add"} {extra} · {money(amount)}
      </button>
      <b>Illustrative total · {money(vehicles[model].price+(include?amount:0))}</b>
    </Result>
  </>;
}

export default function Lab({solution:s, ...context}){
  const [index,pick]=useState(0);
  if(s.id==="optima")return <Optima {...context}/>;
  if(s.id==="agentforce")return <Agentforce/>;
  if(s.id==="onx")return <Advisor/>;
  if(["one","match"].includes(s.id))return <Build commerce={s.id==="one"} profile={context.profile} model={context.model}/>;
  const [,title,body]=s.options[index];
  return <>
    <h3>{s.question}</h3>
    <Choices items={s.options.map((o,i)=>s.id==="browser"&&i===1?"Choose a dealer":o[0])} current={index} pick={pick}/>
    <Experiments key={s.id+index} kind={s.id} index={index}/>
    {s.id!=="service"&&s.id!=="browser"&&<Result label="Scenario" title={title}><p>{body}</p></Result>}
    <p className="sx-disclaimer"><MessageCircle size={16}/> Try a different choice to compare outcomes.</p>
  </>;
}
