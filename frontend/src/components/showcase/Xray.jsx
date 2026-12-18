import { useState } from "react";
import { ArrowDown, ArrowUpRight, Check, Printer } from "lucide-react";

import { readiness } from "../../data/ces";
import { money, vehicles } from "../../data/showcase";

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

export function Readiness({answers,setAnswers}) {
  const [active,setActive]=useState(0);
  const count=Object.keys(answers).length;
  const complete=count===readiness.length;
  const [name,question,step,pillar]=readiness[active];
  const levels=["Not yet","In pilot","In operation"];
  return <section className="cx-panel cx-check">
    <small>FPT DCX / Quick self-assessment · {count} of 6</small>
    <h2>How ready is your business?</h2>
    <div className="cx-dimensions">{readiness.map(([label],i)=><button key={label} onClick={()=>setActive(i)} aria-pressed={i===active}>
      {answers[i]!==undefined && <Check size={14}/>}{label}</button>)}</div>
    <h3>{question}</h3>
    <div className="cx-levels">{levels.map((level,i)=><button key={level} aria-pressed={answers[active]===i}
      onClick={()=>setAnswers({...answers,[active]:i})}>{level}</button>)}</div>
    {answers[active]!==undefined && <article><small>{pillar} · {answers[active]===2?"Review":"Next step"}</small><p>{step}</p>
      {!complete && <button className="cx-solid" onClick={()=>setActive(readiness.findIndex((_,i)=>answers[i]===undefined))}>Next question <ArrowUpRight size={16}/></button>}</article>}
    {complete && <div className="cx-results">
      <b>{Object.values(answers).filter(v=>v===2).length} of 6 capabilities in operation</b>
      <p>Self-reported. Start with the least mature capabilities.</p>
      {readiness.map(([label,,action,service],i)=>({label,action,service,level:answers[i]})).sort((a,b)=>a.level-b.level).map(row=>
        <details key={row.label}><summary>{row.label} · {levels[row.level]}</summary><b>{row.service}</b><p>{row.action}</p></details>)}
      <button className="cx-solid" onClick={()=>window.print()}><Printer size={16}/> Print / Save PDF</button>
    </div>}
    <p className="cx-local">This session only · No contact details required</p>
    <div className="cx-print">{readiness.map(([label,,action,service],i)=><article key={label}><b>{label} · {levels[answers[i]]} / {service}</b><p>{action}</p></article>)}</div>
  </section>;
}

export function Audit({data,change}) {
  return <section className="cx-panel">
    <small>ON.Optima / Editorial simulation</small><h2>Would AI cite this page?</h2>
    <div className="cx-comparison">
      <div><small>Original page</small><h3>Aurora E5</h3><p>Ready for every adventure. Download our brochure.</p></div>
      <div><small>Suggested copy</small><h3>Aurora E5 · $34,900</h3><p>Five seats, two child-seat anchors and a flat cargo floor. Estimated range of 261 miles.</p></div>
    </div>
    <b>Content review</b><p>Verify seating and range against the vehicle catalog. Publish the facts as text and add a family SUV FAQ.</p>
    <button className="cx-solid" onClick={change}>{data.optimized?"Restore original page":"Publish demo changes"}</button>
    <p>{data.optimized?"Aurora now appears in the simulated answer.":"The original answer omits Aurora."} Real search results vary.</p>
  </section>;
}
