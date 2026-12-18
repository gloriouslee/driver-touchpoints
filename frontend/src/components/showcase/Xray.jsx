import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown } from "lucide-react";

import { money, vehicles, searchFact, searchIntents } from "../../data/showcase";
export { default as Readiness } from "./Assessment";

export function Architecture({chapter}) {
  const [node,setNode]=useState(0);
  return <section className="cx-panel cx-architecture">
    <small>FPT DCX / Reference architecture</small>
    <h2>{chapter.offering}</h2>
    <div className="cx-diagram"><div>{chapter.nodes.map((name,index)=>
      <div key={name}>{index>0 && <ArrowDown size={22}/>}
        <button aria-pressed={node===index} onClick={()=>setNode(index)}>0{index+1}　{name}</button></div>)}</div>
      <article key={node}>
        <small>{chapter.scene.pillar}</small>
        <h3>{chapter.nodes[node]}</h3><p>{chapter.notes[node]}</p>
        <b>FPT delivery</b><p>{chapter.scene.implementation}</p>
        <Link to="/lab#control" className="font-bold text-brand underline">Inspect a test drive integration →</Link>
      </article>
    </div>
  </section>;
}

function Recap({data}) {
  return <div className="cx-recap">
    {[
      ["AI citation",data.optimized?"Aurora Motors":"Original results"],
      ["Configuration",vehicles[data.model].name+" · "+money(vehicles[data.model].price+(data.cost||0))],
      ["Lead",data.lead?.id],["Email",data.journey?.opened?"Opened":data.journey?"Delivered":null],
      ["Sales handoff",data.journey?.handoff?.owner],["Service case",data.ticket?.id],
    ].map(([key,value])=><div key={key}><span>{key}</span><strong>{value||"—"}</strong></div>)}
  </div>;
}

export function Impact({chapter,data}) {
  return <section className="cx-panel">
    <small>Impact / Illustrative scenario</small>
    <h2>{chapter.label==="Impact"?"Oliver’s journey":chapter.product}</h2>
    <div className="cx-comparison">
      <div><small>Before</small><h3>{chapter.before}</h3></div>
      <div><small>With FPT DCX</small><h3>{chapter.after}</h3></div>
    </div>
    <b>What to measure</b><p>{chapter.kpi}</p>
    <Recap data={data}/>
  </section>;
}

export function Audit({data,change}) {
  return <section className="cx-panel">
    <small>ON.Optima / Editorial simulation</small><h2>Would AI cite this page?</h2>
    <div className="cx-comparison">
      <div><small>Original page</small><h3>Aurora E5</h3><p>Ready for every adventure. Download our brochure.</p></div>
      <div><small>Suggested copy</small><h3>Aurora E5 · $34,900</h3><p>The E5 offers {searchFact(data.profile, true)}.</p></div>
    </div>
    <b>Content review</b><p>Check the catalog and publish a factual answer to “{searchIntents[data.profile][0]}”</p>
    <button className="cx-solid" onClick={change}>{data.optimized?"Restore original page":"Publish demo changes"}</button>
    <p>{data.optimized?"Aurora now appears in the simulated answer.":"The original answer omits Aurora."} Real search results vary.</p>
  </section>;
}

