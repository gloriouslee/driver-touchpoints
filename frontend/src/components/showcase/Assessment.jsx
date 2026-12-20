import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Printer, RotateCcw } from "lucide-react";
import { readiness } from "../../data/ces";
import { solutionById } from "../../data/solutions";
import "./assessment.css";

const evidence = [
  ["Do editors verify citations after each product update?", "Recheck a fixed set of questions after each release. Record missing and incorrect sources.", "optima", "Share of sampled answers citing a verified page"],
  ["Can you detect when a feed is stale or blocked?", "Check feed freshness and alert the catalog owner on a missed refresh.", "adobe", "Share of feeds meeting the agreed refresh interval"],
  ["Do you test ambiguous requests against known answers?", "Build a test set covering conflicting budgets, units and vehicle trims.", "onx", "Share of test requests matched to the correct vehicle"],
  ["Can customers pause outreach and resume on another channel?", "Send a pause request through email and verify its effect in CRM.", "marketing", "Time from preference change to suppression"],
  ["Are failed or repeated requests safe to retry?", "Replay a timed-out appointment and verify there is one booking and one lead.", "sales", "Duplicate bookings per confirmed appointment"],
  ["Can a person review an automated decision and take over?", "Rehearse an exception and verify the advisor receives its source and context.", "agentforce", "Share of escalations delivered with complete context"]
];
const levels = ["Not yet", "In pilot", "In operation"];
const phases = [
  ["Assess", "Confirm the baseline and assign an owner to the measurement below."],
  ["Foundation", "Agree on the authoritative data, access boundaries and customer consent."],
  ["Activate", "Run one controlled pilot with an explicit success criterion."],
  ["Scale", "Repeat the pilot on a second channel and compare exceptions."],
  ["Optimize", "Review the measure after every release and update the regression tests."]
];

export function dimensionScores(answers) {
  return readiness.map(([name, question, action, service], index) => {
    const [proof, followUp, product, metric] = evidence[index];
    const first = answers[index];
    const second = answers[index + readiness.length];
    return { name, question, proof, first, second, service, metric, product,
      score: first + second, action: first <= second ? action : followUp };
  }).sort((a,b) => a.score - b.score);
}

function Report({ rows }) {
  const score = rows.reduce((sum, row) => sum + row.score, 0);
  const focus = rows[0];
  return <>
    <div className="cx-results">
      <small>Self-assessment · {score} of 24 points</small>
      <h3>{score === 24 ? "Validate your controls" : "Start with " + focus.name}</h3>
      <p>Each answer earns 0, 1 or 2 points. Lower scores come first. Ties follow the customer journey.</p>
      <div className="assess-list">{rows.map(row =>
        <details key={row.name}>
          <summary>{row.name} <meter min="0" max="4" value={row.score}/> {row.score}/4</summary>
          <p>{row.action}</p><b>{row.service}</b><p>Measure · {row.metric}</p>
          <Link to={"/?solutions="+row.product}>Explore {solutionById(row.product).name} →</Link>
        </details>)}</div>
      <details><summary>Implementation roadmap</summary>
        {phases.map(([title,body]) => <p key={title}><b>{title}</b> · {body}</p>)}
      </details>
      <button className="cx-solid" onClick={() => window.print()}><Printer size={17}/> Print six-page report</button>
    </div>
    <div className="cx-print">
      {rows.map((row, index) => <section className="report-page" key={row.name}>
        <div className="report-logo"><img src="/fpt-2023.png" alt="FPT"/>Digital Commerce & Experiences · AI readiness</div>
        <h2>{row.name}</h2><b>{row.score}/4 · {row.service} · Overall {score}/24</b>
        <p>Self-reported · Not yet = 0, In pilot = 1, In operation = 2. Pages are ordered by ascending score.</p>
        <p>{row.question} <strong>{levels[row.first]}</strong></p>
        <p>{row.proof} <strong>{levels[row.second]}</strong></p>
        <article><b>Proposed pilot · {solutionById(row.product).name}</b><p>{row.action}</p>
          <strong>Measure</strong><p>{row.metric}</p></article>
        <h3>Implementation roadmap</h3>
        {phases.map(([title,body]) => <p key={title}><b>{title}</b> · {title === "Activate" ? row.action : body}</p>)}
        <p>FPT DCX · Automotive showcase · {index+1} / {rows.length}</p>
      </section>)}
    </div>
  </>;
}

export default function Assessment({answers,setAnswers}) {
  const total = readiness.length * 2;
  const [active, setActive] = useState(0);
  const [review, setReview] = useState(false);
  const count = Array.from({length:total}, (_,i) => answers[i]).filter(value => levels[value]).length;
  const complete = count === total;
  const index = active % readiness.length;
  const second = active >= readiness.length;
  const [name,question,step] = readiness[index];
  function next() {
    if (complete) return setReview(false);
    const order = readiness.flatMap((_,i) => [i,i+readiness.length]);
    setActive(order.find(i => answers[i] === undefined));
  }
  return <section className="cx-panel cx-check">
    {complete && !review ? <>
      <Report rows={dimensionScores(answers)}/>
      <button className="assess-edit" onClick={()=>setReview(true)}>Review answers</button>
    </> : <>
      <small>AI readiness · {count} of {total} answered</small>
      <h2>How ready is your business?</h2>
      <progress className="assess-progress" value={count} max={total}/>
      <div className="cx-dimensions">{readiness.map(([label],i) =>
        <button key={label} aria-pressed={index===i} onClick={()=>setActive(i)}>
          {answers[i]!==undefined && answers[i+6]!==undefined && <Check size={14}/>}{label}
        </button>)}</div>
      <div className="assess-tabs">{["Capability","Evidence"].map((label,n) =>
        <button key={label} aria-pressed={Number(second)===n} onClick={()=>setActive(index+n*6)}>{name} · {label}</button>)}</div>
      <h3>{second ? evidence[index][0] : question}</h3>
      <div className="cx-levels">{levels.map((level,i)=><button key={level} aria-pressed={answers[active]===i}
        onClick={()=>setAnswers({...answers,[active]:i})}>{level}</button>)}</div>
      {answers[active]!==undefined && <article><small>{answers[active]===2?"Verify":"Next step"}</small>
        <p>{second ? evidence[index][1] : step}</p>
        <button className="cx-solid" onClick={next}>{complete?"View report":"Next question"} <ArrowRight size={16}/></button></article>}
    </>}
    <div className="assess-bottom"><span>This session only · No contact details required</span>
      {count>0 && <button onClick={()=>{setAnswers({});setActive(0);setReview(false);}}><RotateCcw size={14}/> Start over</button>}
    </div>
  </section>;
}
