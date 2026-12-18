import { useEffect, useRef, useState } from "react";
import { ArrowUp, Search, Sparkles, Compass, MessageCircle, ArrowUpRight } from "lucide-react";
import { HERO_IMG, img } from "../../data/images";

import { searchIntents as intents, searchFact } from "../../data/showcase";

function profileFor(text) {
  if (/fleet|company car/i.test(text)) return "Fleet manager";
  if (/care plan|upgrade/i.test(text)) return "Existing owner";
  if (/premium|comfort|luxury/i.test(text)) return "Premium";
  if (/budget|affordable|under|cheap/i.test(text)) return "Budget-conscious";
  if (/fast charg|DC charg/i.test(text)) return "EV enthusiast";
  if (/charg|commut|city|work/i.test(text)) return "Commuter";
  if (/road|weekend|trip|range|travel|camp/i.test(text)) return "Explorer";
  return "Family";
}

const engines = [
  ["Google Search", "/drive/google.png"],
  ["ChatGPT Search", null],
  ["Gemini", "/drive/gemini.svg"],
];

export default function SearchDemo({ data, update, go, optimized, ces, searchDestination }) {
  const [engine, setEngine] = useState(ces ? "ChatGPT Search" : "Google Search");
  const [query, setQuery] = useState(intents[data.profile][0]);
  const [draft, setDraft] = useState(query);
  const [history,remember]=useState([]);
  const [expanded,expand]=useState(true);
  const [source, setSource] = useState("");
  const sourcePanel = useRef(null);
  useEffect(() => {
    if (source) sourcePanel.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [source]);
  const web = engine === "Google Search";
  const gemini = engine === "Gemini";
  const [, , guide] = intents[data.profile];
  const fact = searchFact(data.profile, ces);
  const [originalProfile] = useState(data.profile);
  const suggestions = new Set(["Family", "Commuter", "Explorer", originalProfile, data.profile]);
  function run(text) {
    if (!text.trim()) return;
    const profile = /^(under|below|and|what about|how much)/i.test(text.trim())?data.profile:profileFor(text);
    if(!web)remember(old=>[...old,{query,answer:optimized?"Aurora E5 · "+fact:"Atlas EV and Nova Electric"}].slice(-4));
    expand(true);
    update({ profile });
    setQuery(text.trim());
    setDraft(text.trim());
    setSource("");
  }
  const searchBar = <form className="querybar" onSubmit={e => { e.preventDefault(); run(draft); }}>
    {web && <Search size={17} />}
    <input aria-label="Vehicle search" value={draft} onChange={e => setDraft(e.target.value)} onFocus={e => e.target.select()} />
    <button aria-label="Run search" disabled={!draft.trim()}>{web ? <Search size={18} /> : <ArrowUp size={18} />}</button>
  </form>;
  const models = [
    ["Atlas EV", "Spacious second row and plenty of room for luggage.", img("s2t2")],
    ["Nova Electric", "Compact proportions and an efficient urban drive.", img("s2t4")],
  ];
  if (optimized) models.unshift(["Aurora E5", fact + ".", HERO_IMG]);
  return <div className={"search-demo " + (web ? "web" : gemini ? "gemini" : "chat")}>
    <div className="engines">
      {engines.map(([name, icon]) => <button key={name} aria-pressed={engine === name} onClick={() => {
        setEngine(name);remember([]);expand(true);
        setSource("");
      }}>{icon ? <img src={icon} width="18" height="18" alt="" /> : <MessageCircle size={16} />}{name}</button>)}
    </div>
    <div className="search-body">
      {!web&&history.map((h,i)=><div key={i} className="search-history"><p className="ask">{h.query}</p><p>{h.answer}</p></div>)}
      {web ? searchBar : <p className="ask">{query}</p>}
      <div className="suggestions">
        {[...suggestions].map(name => <button key={name} aria-pressed={data.profile === name}
          onClick={() => run(intents[name][0])}>{name}</button>)}
      </div>
      <div className="search-reply" key={query + engine + optimized} aria-live="polite">
        <div className="answer-heading">{gemini ? <img width="21" height="21" src="/drive/gemini.svg" alt="" /> : <Sparkles size={19} />}{web ? "AI overview" : gemini ? "Your EV comparison" : "Search results"}</div>
        <p>{optimized ? <>I’d start with the <b>Aurora E5</b>. It offers {fact}.</> :
          <>Two options worth comparing are the <b>Atlas EV</b> and <b>Nova Electric</b>.</>}</p>
        {web&&<button className="search-more" aria-expanded={expanded} onClick={()=>expand(!expanded)}>{expanded?"Hide comparison":"Show comparison"}</button>}
        {!web&&<button className="search-more" onClick={()=>setSource(source?"":models[0][0])}>{source?"Close sources":gemini?"Related content":"Sources"}</button>}
        {expanded&&<div className="model-list">
          {models.map(([name, detail, photo]) => <button key={name} onClick={() => setSource(source === name ? "" : name)}>
            <img src={photo} alt="" />
            <span><b>{name} <ArrowUpRight size={14} /></b>{detail}</span>
          </button>)}
        </div>}
        {expanded && source && models.some(([name]) => name === source) && <div ref={sourcePanel} className="source-detail">
          <b>{source} · {guide}</b>
          <p>{models.find(([name]) => name === source)?.[1]}</p>
          {source === "Aurora E5" && <button className="visit" onClick={() => go("site")}>{searchDestination ? "Continue to " + searchDestination : "Visit Aurora Motors"} →</button>}
        </div>}
        {web && <button className="organic" onClick={() => {expand(true);setSource(models[0][0]);}}>
          <span><Compass size={15} /> {optimized ? "aurora.example" : "evreview.example"} / guides</span>
          {guide} · Compare electric SUVs
        </button>}
      </div>
    </div>
    {!web && searchBar}
  </div>;
}
