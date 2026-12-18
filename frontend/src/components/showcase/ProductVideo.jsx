import { useEffect, useRef, useState } from "react";

const modes = [["Teaser",10],["Highlight",45],["Full video",Infinity]];

export default function ProductVideo({video}) {
  const player=useRef();
  const [length,setLength]=useState(0);
  const [level,setLevel]=useState(2);
  const [chapters,setChapters]=useState([]);
  const [lines,setLines]=useState([]);
  const [error,setError]=useState("");
  const from=level===2?0:Math.min(Math.max(0,Number(video.start)||0),Math.max(0,length-1));
  const until=Math.min(length,from+modes[level][1]);
  function play(at) {
    const el=player.current;
    el.currentTime=at;
    el.play().catch(()=>setError("Press Play to start this preview."));
  }
  useEffect(()=>{
    const el=player.current;
    const tracks=Array.from(el.querySelectorAll("track"));
    const read=()=>{
      for(const element of tracks){
        const {track}=element;
        if(!track.cues)continue;
        const cues=Array.from(track.cues,cue=>({time:cue.startTime,text:cue.text}));
        if(track.kind==="captions")setLines(cues);
        if(track.kind==="chapters")setChapters(cues);
      }
    };
    for(const element of tracks){
      element.track.mode=element.kind==="chapters"?"hidden":"showing";
      element.addEventListener("load",read);
      element.addEventListener("error",failed);
    }
    function failed(){setError("A text track could not be loaded. Check the WebVTT file.");}
    read();
    return ()=>tracks.forEach(element=>{
      element.removeEventListener("load",read);
      element.removeEventListener("error",failed);
    });
  },[video.captions,video.chapters]);
  function jump(time){setLevel(2);play(time);}
  return <div className="product-player">
    <video ref={player} className="sx-video" controls playsInline preload="metadata" poster={video.poster}
      src={video.src} onLoadedMetadata={e=>setLength(e.currentTarget.duration)}
      onError={()=>setError("Cannot play this file. Check the video format.")}
      onPlay={e=>{if(level!==2 && (e.currentTarget.currentTime>=until || e.currentTarget.currentTime<from))e.currentTarget.currentTime=from;}}
      onTimeUpdate={e=>{
        if(level===2 || !length)return;
        const el=e.currentTarget;
        if(el.currentTime<from-.1)el.currentTime=from;
        if(el.currentTime>=until && !el.paused)el.pause();
      }}>
      {video.captions&&<track default kind="captions" src={video.captions} srcLang="en" label="English"/>}
      {video.chapters&&<track kind="chapters" src={video.chapters} srcLang="en" label="Chapters"/>}
    </video>
    {length>0 && <div>{modes.map(([label,seconds],i)=>
      <button key={label} aria-pressed={level===i} onClick={()=>{
        setLevel(i);
        play(i===2?0:Math.min(Number(video.start)||0,Math.max(0,length-1)));
      }}>{label} · {Math.ceil(Math.min(seconds,i===2?length:length-Math.min(Number(video.start)||0,Math.max(0,length-1))))}s</button>)}</div>}
    {error&&<p role="alert">{error}</p>}
    {chapters.length>0 && <div>{chapters.map(({time,text},i)=><button key={i} onClick={()=>jump(time)}>{text}</button>)}</div>}
    {lines.length>0 && <details><summary>Transcript · English</summary>
      <div data-lenis-prevent>{lines.map(({time,text},i)=><button key={i} onClick={()=>jump(time)}>
        {Math.floor(time/60)}:{String(Math.floor(time%60)).padStart(2,"0")} · {text}</button>)}</div>
    </details>}
  </div>;
}
