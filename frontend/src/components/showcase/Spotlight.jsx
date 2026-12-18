import { useEffect, useState } from "react";
import { X } from "lucide-react";

// Each step targets the actual control in the simulation, including the phone's nested scroll pane.
function hint({i,tab,data,agent,complete,noMatch,choosingReply,searchDestination}) {
  const advance=["footer .advance",i===7?"Finish the tour.":"Continue to the next scene."];
  const action=agent && tab===0?".cx-agent .cx-solid":".story .cx-action";
  if(i===7){
    if(tab!==0)return [action,"Check your own AI readiness."];
    if(document.querySelector(".cx-results"))return [".cx-results .cx-solid","Save your review as a PDF or finish the tour."];
    if(document.querySelector(".cx-check article .cx-solid"))return [".cx-check article .cx-solid","See the next question."];
    return [".cx-levels","Choose a level for this capability."];
  }
  if(i===1 && noMatch) {
    if(agent || tab!==0)return [".cx-toggle button","Return to Human view to adjust the filters."];
    return [".device-area fieldset","Lower the range or increase your budget."];
  }
  if(tab===2)return [".cx-diagram button[aria-pressed=false]","Inspect another system in this flow."];
  if(tab===3)return advance;
  if(tab===1 && i===0 && !data.optimized)return [".cx-panel .cx-solid","Publish the revised page in this simulation."];
  if(complete){
    if(i===0 && tab===0 && !agent){
      if(document.querySelector(".source-detail .visit"))return [".source-detail .visit",searchDestination ? "Continue to " + searchDestination + "." : "Visit Aurora to compare the available EVs."];
      return [".search-reply .model-list button","Open Aurora’s source to check the facts."];
    }
    if(i>=3 && tab===0)return [".channel-tabs button:nth-child(2)","Follow the update in Business view."];
    return advance;
  }
  if (choosingReply) return [".cx-response", "Choose a reply, then send it to see the result in Business view."];
  return [action,[
    "See how a clearer FAQ changes the answer.",
    "Find the longest range in your budget.",
    "Add an accessory for this driver.",
    "Confirm the sample drive to create a lead.",
    "Complete the drive to trigger the email.",
    data.journey?.responded?"Send the conversation to Sales.":"Simulate a price objection.",
    "Send an example case to Service Cloud."
  ][i]];
}

export default function Spotlight({context,close}){
  const [box,setBox]=useState(null);
  useEffect(()=>{
    let frame,old;
    function track(){
      const [selector,text]=hint(context);
      const el=document.querySelector(".ces "+selector);
      if(el && el.getClientRects().length){
        if(old!==el){
          old=el;
          el.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});
        }
        const r=el.getBoundingClientRect();
        if(selector===".device-area fieldset"){
          const top=el.previousElementSibling?.getBoundingClientRect().top;
          if(top!=null && top<r.top){r.height+=r.top-top;r.y=top;}
        }
        const w=Math.min(294,window.innerWidth-28);
        const top=r.top>143?r.top-108:r.bottom+15;
        const next={x:r.left-5,y:r.top-5,width:r.width+10,height:r.height+10,text,
          left:Math.max(14,Math.min(window.innerWidth-w-14,r.left+r.width/2-w/2)),top,w};
        setBox(b=>b && b.x===next.x && b.y===next.y && b.width===next.width && b.height===next.height && b.text===text && b.w===w?b:next);
      }else setBox(null);
    }
    const refresh=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(track);};
    const observer=new MutationObserver(refresh);
    observer.observe(document.querySelector(".ces .drive-grid"),{childList:true,subtree:true,attributes:true,attributeFilter:["aria-pressed","hidden"]});
    const escape=e=>{if(e.key==="Escape")close();};
    window.addEventListener("scroll",refresh,true);
    window.addEventListener("resize",refresh);
    window.addEventListener("keydown",escape);
    refresh();
    const settled=setTimeout(refresh,500);
    return ()=>{
      clearTimeout(settled);observer.disconnect();cancelAnimationFrame(frame);
      window.removeEventListener("scroll",refresh,true);
      window.removeEventListener("resize",refresh);
      window.removeEventListener("keydown",escape);
    };
  },[context,close]);
  if(!box)return null;
  return <div className="cx-hint">
    <div className="cx-highlight" style={{left:box.x,top:box.y,width:box.width,height:box.height}}/>
    <div className="cx-tip" style={{left:box.left,top:box.top,width:box.w}}>
      <button aria-label="Close spotlight" onClick={close}><X size={18}/></button>
      <small>Guide · {context.position+1} / {context.count}</small><div role="status">{box.text}</div>
    </div>
  </div>;
}
