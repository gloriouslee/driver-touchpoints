import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Headphones, QrCode, RotateCcw } from "lucide-react";
import { post, useCommand } from "../../lib/boothSync";

const cues = [
  "Compare the results. A clear product FAQ can help an answer engine cite Aurora.",
  "Pick an SUV. The display will use your choice throughout the demo.",
  "Pick a paint color. ON.Match adds a child seat for this family.",
  "Select a test drive slot. Look for your visitor number on the display to see the Sales Cloud lead.",
  "Complete the test drive. Marketing Cloud will prepare a personalized message.",
  "Choose how to reply. Agentforce will use the vehicle and your feedback to respond.",
  "Ask Sales for a quote to pass your conversation to a human advisor.",
  "Report the charge in the simulated ChatGPT App. The service team receives a case.",
  "You can now assess your own AI capabilities. The assessment stays on this device."
];
export function PersonalGuide({step,detail}) {
  const [enabled,setEnabled]=useState(false);
  const [repeat,setRepeat]=useState(0);
  const [unavailable,setUnavailable]=useState(false);
  useEffect(()=>{
    if(!enabled || !window.speechSynthesis)return;
    let current=true;
    const speech=new SpeechSynthesisUtterance(detail+" "+cues[step]);
    speech.lang="en-US";
    speech.onerror=()=>{if(current){setUnavailable(true);setEnabled(false);}};
    window.speechSynthesis.speak(speech);
    return ()=>{current=false;window.speechSynthesis.cancel();};
  },[step,detail,repeat,enabled]);
  return <div className="bp-guide">
    <div><b>Guide</b>
      {"speechSynthesis" in window && !unavailable &&
        <button aria-pressed={enabled} onClick={()=>setEnabled(!enabled)}><Headphones size={16}/>{enabled?"Mute":"Listen"}</button>}
      {enabled&&<button onClick={()=>setRepeat(n=>n+1)}><RotateCcw size={14}/>Replay</button>}
    </div>
    <span aria-live="polite">{cues[step]}</span>
  </div>;
}

export function MoveSession({id,auth,locked}) {
  const [link,setLink]=useState("");
  const [seconds,setSeconds]=useState(0);
  const {busy,error,run}=useCommand();
  useEffect(()=>{
    if(!link)return;
    const end=Date.now()+60000;
    const timer=setInterval(()=>{
      const left=Math.max(0,Math.ceil((end-Date.now())/1000));
      setSeconds(left);
      if(!left){setLink("");clearInterval(timer);}
    },500);
    return ()=>clearInterval(timer);
  },[link]);
  const local=["localhost","127.0.0.1","[::1]"].includes(window.location.hostname);
  return <div className="bp-transfer">
    {!link?<button className="bp-solo" disabled={locked||busy} onClick={()=>run(async()=>{
      const {ticket}=await post(id+"/transfer",auth);
      if(!/^[a-f0-9]{36}$/.test(ticket))throw Error("This display cannot transfer a session.");
      setLink(window.location.origin+"/join#"+[id,auth.number,ticket].join("."));
      setSeconds(60);
    })}><QrCode size={17}/>Move to another device</button>:
    <>
      <b>Private transfer · {seconds}s</b>
      <p>Use this once on your next device. This screen will disconnect after you accept the transfer.</p>
      {local?<a href={link} target="_blank" rel="noreferrer">Preview transfer in another tab ↗</a>:
        <QRCodeSVG size={182} marginSize={4} value={link} aria-label="Private one-time visitor transfer"/>}
      <button disabled={busy} className="bp-solo" onClick={()=>run(async()=>{
        await post(id+"/cancel",auth);setLink("");
      })}>Cancel transfer</button>
    </>}
    {error&&<p role="alert">{error}</p>}
  </div>;
}
