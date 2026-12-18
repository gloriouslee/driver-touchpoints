import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { ArrowRight, ArrowUpRight, Bookmark, Check, ChevronRight, Copy, Layers, Printer, QrCode, X } from "lucide-react";
import { scenes } from "../../data/showcase";
import { media, parseIds, savedIds, saveIds, solutionById, solutions } from "../../data/solutions";
import { img } from "../../data/images";
import Lab from "./SolutionLab";
import "./solutions.css";

const tabs=["Overview","Try it","How it works","Business value","FPT services","Take away"];
const stepNames=["Assess","Design & integrate","Operate & improve"];

export function SolutionButton({id,open,children}){
  const s=solutionById(id);
  return <button type="button" className="sx-entry" aria-haspopup="dialog" onClick={()=>open(id)}>
    <Layers size={16}/>{children||s?.name||"Solution Explorer"}<ArrowUpRight size={16}/>
  </button>;
}

const businessChapters={sales:"Test drive",marketing:"Email",agentforce:"Handoff",service:"Service"};

function Catalog({select}){
  return <div className="sx-catalog">
    <h2 className="display-title">Choose a solution</h2>
    <p>Try a simulation, follow the data or explore FPT services.</p>
    <div className="sx-groups">
      {["FPT ON.Ecosystem","Platform solutions"].map((label,index)=>
        <section key={label}>
          <h3>{label}</h3>
          {solutions.filter(item=>item.family.startsWith("FPT ")===(index===0)).map(item=>
            <button key={item.id} onClick={()=>select(item.id)}>
              <img alt="" src={img(item.photo)} />
              <span><strong>{item.name}</strong>{item.title}</span>
              <ChevronRight size={18}/>
            </button>)}
        </section>)}
    </div>
  </div>;
}

function Flow({solution:s}){
  const [node,pick]=useState(0);
  const [name,description,io]=s.nodes[node];
  return <>
    <small>Reference architecture · Select a step</small>
    <div className="sx-flow">{s.nodes.map(([label],i)=>
      <button key={label} onClick={()=>pick(i)} aria-pressed={node===i}>
        <span>0{i+1}</span>{label}
      </button>)}</div>
    <section key={name} className="sx-result">
      <small>Step {node+1} / {s.nodes.length}</small>
      <h3>{name}</h3><p>{description}</p><b>{io}</b>
      <button className="sx-text" onClick={()=>pick((node+1)%s.nodes.length)}>
        {node===s.nodes.length-1?"Back to input":"Follow the data"} <ArrowRight size={16}/>
      </button>
    </section>
  </>;
}

function Share({ids,select,toggle}){
  const [manual,setManual]=useState(false);
  const [copied,setCopied]=useState(false);
  const link=new URL("/",window.location.origin);
  link.searchParams.set("solutions",ids.join(","));
  const local=["127.0.0.1","localhost","[::1]"].includes(link.hostname);
  const input=useRef();
  async function copy(){
    try{await navigator.clipboard.writeText(link.href);setCopied(true);}
    catch{setManual(true);input.current.select();}
  }
  return <div className="sx-share">
    <section>
      <small>FPT DCX · Your selection</small><h3>Take the ideas with you.</h3>
      <p>The link includes only the solutions below. Your answers and demo records stay on this device.</p>
      {ids.map(id=><div className="sx-item" key={id}>
        <button onClick={()=>select(id)}>{solutionById(id).name}<ArrowUpRight size={15}/></button>
        {ids.length>1&&<button aria-label={"Remove "+solutionById(id).name} onClick={()=>toggle(id)}><X size={16}/></button>}
      </div>)}
      <div className="sx-picks">
        <button onClick={()=>window.print()}><Printer size={16}/> Print / Save PDF</button>
        <button onClick={copy}>{copied?<Check size={16}/>:<Copy size={16}/>}{copied?"Copied":"Copy link"}</button>
      </div>
      <input aria-label="Collection URL" readOnly ref={input} onFocus={e=>e.target.select()} value={link.href}/>
      {manual&&<p role="status">Copy the selected link with your device’s copy command.</p>}
    </section>
    <div className="sx-share-box">
      {local?<><QrCode size={44}/><b>Preview on this laptop</b><p>For a phone QR, open the site using a reachable private network address.</p></>:
        <><QRCodeSVG value={link.href} size={178} level="M" marginSize={3}/><b>Scan to open on your phone</b></>}
      <a href={link.href} target="_blank" rel="noreferrer">Preview collection ↗</a>
    </div>
  </div>;
}

function PrintBrief({ids}){
  return <div className="sx-print">
    <h2>FPT DCX / Automotive solutions</h2>
    <p>Aurora Motors · Illustrative scenarios and reference architecture</p>
    {ids.map(id=>{
      const s=solutionById(id);
      return <section key={id}>
        <b>{s.area}　/　{s.family}</b><h3>{s.name}</h3>
        <p>{s.pitch}</p>
        <p><strong>Reference flow</strong>　{s.nodes.map(n=>n[0]).join(" → ")}</p>
        <p><strong>Measure</strong>　{s.measure[1]}</p>
        <p><strong>First step</strong>　{s.work[0]}</p>
        {!["localhost","127.0.0.1","[::1]"].includes(window.location.hostname)&&<p>{new URL("/?solutions="+s.id,window.location.origin).href}</p>}
      </section>;
    })}
  </div>;
}

export default function SolutionExplorer({initial,fromLink=false,close,context={},launch=false}){
  const first=parseIds(initial);
  const [id,setId]=useState(first[0]||"optima");
  const [saved,setSaved]=useState(()=>fromLink?first:savedIds());
  const [tab,setTab]=useState(initial==="all"?"Catalog":first.length>1?"Take away":"Overview");
  const dialog=useRef();
  const body=useRef();
  const s=solutionById(id);
  const inList=saved.includes(id);
  const catalog=tab==="Catalog";
  const sharing=tab==="Take away";
  const ids=saved.length?saved:[id];
  const scene=scenes.find(item=>item.id===s.scene);
  const video=media[id];
  const sections=video?[...tabs.slice(0,2),"Video",...tabs.slice(2)]:tabs;
  function toggle(target){
    const next=saved.includes(target)?saved.filter(k=>k!==target):[...saved,target];
    saveIds(next);setSaved(next);
    if(tab==="Take away"&&target===id&&next.length)setId(next[0]);
  }
  function select(target){
    setId(target);
    setTab("Overview");
  }
  useEffect(()=>{
    const el=dialog.current;
    el.showModal();
    return ()=>el.close();
  },[]);
  useEffect(()=>{
    body.current.scrollTop=0;
    if(!dialog.current.contains(document.activeElement)) body.current.focus({preventScroll:true});
    const active=dialog.current.querySelector(".sx-tabs [aria-pressed=true]");
    if(active){
      const bar=active.parentElement;
      bar.scrollLeft=active.offsetLeft-(bar.clientWidth-active.offsetWidth)/2;
    }
  },[id,tab]);

  return createPortal(<dialog className="sx-dialog" ref={dialog} aria-label="Solution Explorer"
    onCancel={close} onKeyDown={e=>e.stopPropagation()} data-lenis-prevent>
    <div className="sx-window">
      <div className="sx-bar">
        {catalog ? <span className="sx-label"><Layers size={19}/> Solution Explorer</span> : <>
        <button onClick={()=>setTab("Catalog")} className="sx-all" aria-label="All solutions">
          <Layers size={17}/><span>All<span> solutions</span></span>
        </button>
        <select aria-label="Select a solution" value={id} onChange={e=>select(e.target.value)}>
          {solutions.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        </>}
        {(!catalog || saved.length>0) && <button onClick={()=>{if(catalog)setId(saved[0]);setTab("Take away");}} aria-label="View collection"><Bookmark size={17}/>{saved.length}</button>}
        <button onClick={close} aria-label="Close explorer"><X size={21}/></button>
      </div>
      <div className="sx-scroll" tabIndex={-1} ref={body} data-lenis-prevent>
        {catalog ? <Catalog select={select}/> : <>
        <div className="sx-hero" style={{"--sx-image":"url("+img(s.photo)+")"}}>
          <small>{s.family}　/　{s.area}</small>
          <h2 className="display-title">{s.name}</h2>
          <button aria-pressed={inList} onClick={()=>toggle(id)}><Bookmark size={16} fill={inList?"currentColor":"none"}/>{inList?"Saved":"Save"}</button>
        </div>
        <nav className="sx-tabs" aria-label="Solution sections">{sections.map(name=>
          <button aria-pressed={tab===name} key={name} onClick={()=>setTab(name)}>{name}</button>)}</nav>
        <div className="sx-content" key={id}>
          {tab==="Overview"&&<>
            <div className="sx-columns">
              <div><small>Automotive example</small><h3>{s.title}</h3><p>{s.problem}</p>
                <button className="sx-cta" onClick={()=>setTab("Try it")}>Try the simulation <ArrowRight size={16}/></button></div>
              <section className="sx-result"><small>What changes</small><p>{s.pitch}</p>
                <button className="sx-text" onClick={()=>setTab("How it works")}>Explore the flow <ChevronRight size={16}/></button>
              </section>
            </div>
            <div className="sx-related"><b>Related solutions</b>{s.links.map(k=>
              <button key={k} onClick={()=>select(k)}>{solutionById(k).name}<ArrowUpRight size={15}/></button>)}</div>
          </>}
          <div hidden={tab!=="Try it"}>
            <Lab solution={s} {...context}/>
          </div>
          {tab==="Video"&&video&&<section>
            <small>Real product footage</small>
            <h3>{video.title}</h3>
            <video className="sx-video" controls playsInline preload="metadata" poster={video.poster}>
              <source src={video.src} type="video/mp4"/>
              <track default kind="captions" src={video.captions} srcLang="en" label="English"/>
              {video.chapters&&<track kind="chapters" src={video.chapters} srcLang="en" label="Chapters"/>}
            </video>
          </section>}
          {tab==="How it works"&&<Flow solution={s}/>}
          {tab==="Business value"&&<>
            <small>What to measure</small><h3>{s.measure[0]}</h3>
            <p>{s.measure[1]}</p>
            <div className="sx-columns">
              <div className="sx-edit"><small>Today</small><p>{s.problem}</p></div>
              <section className="sx-result"><small>Proposed pilot</small><p>{s.work[1]}</p>
                <button className="sx-text" onClick={()=>setTab("FPT services")}>See the delivery plan <ArrowRight size={16}/></button>
              </section>
            </div>
          </>}
          {tab==="FPT services"&&<>
            <small>Proposed FPT DCX engagement</small><h3>From assessment to operations</h3>
            {s.work.map((text,i)=><div className="sx-work" key={text}>
              <span>0{i+1}</span><b>{stepNames[i]}</b><p>{text}</p>
            </div>)}
          </>}
          {sharing&&saved.length>0&&!inList&&<button className="sx-text mb-4" onClick={()=>toggle(id)}>Add {s.name} to this collection <Bookmark size={15}/></button>}
          {sharing&&<Share ids={ids} select={select} toggle={toggle} key={ids.join(",")}/>}
        </div>
        </>}
      </div>
      {!catalog && <div className="sx-bottom">
        {launch && businessChapters[id] ?
          <Link className="sx-business" to={"/ces?chapter="+encodeURIComponent(businessChapters[id])+"&view=business"}>Business View <ArrowRight size={16}/></Link> :
          <span>Interactive simulation · Aurora Motors</span>}
        {launch?<Link to={id==="agentforce"?"/ces?chapter=Handoff":id==="marketing"?"/ces?chapter=Email":scene.path}>Open journey scene <ArrowRight size={16}/></Link>:
          <button onClick={close}>Back to journey <ArrowRight size={16}/></button>}
      </div>}
    </div>
    <PrintBrief ids={ids}/>
  </dialog>,document.body);
}
