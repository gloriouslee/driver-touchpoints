import {useState,useEffect,useRef} from "react";
import {ArrowUp,ChevronRight,Plus,SquarePen,Menu,Square,ArrowUpRight} from "lucide-react";
import {vehicles,money} from "../../data/showcase";

const photos=["HERO_IMG","s2t3","s6t3"];
const range=v=>Math.round(v.range/1.609344);
const suggestions=["Under $38,000","At least 290 miles","Which goes farthest?","Charging at home","Room for kids"];
function reply(text){
 const query=text.toLowerCase().replace(/,/g,"");
 const price=query.match(/\b(\d{2,3})\s?k\b|\b(\d{4,6})\b/);
 const limit=price?Number(price[2]||price[1]*1000):Infinity;
 const min=Number(query.match(/(\d+)\s*mi/)?.[1]||0);
 const specific=vehicles.findIndex(v=>query.includes(v.name.slice(-2).toLowerCase()));
 let cars=vehicles.map((v,i)=>i).filter(i=>vehicles[i].price<=limit&&range(vehicles[i])>=min&&(specific<0||specific===i));
 if(!cars.length)return {text:"No matching SUV. Prices start at $34,900 and the longest estimated range is 323 mi. Try changing your budget or minimum range."};
 if(/farthest|longest|maximum|most range/.test(query))cars=cars.reverse().slice(0,1);
 if(/cheapest|low(est|er) price/.test(query))cars=cars.slice(0,1);
 if(price||min||specific>=0||/budget|price|cost|range|farthest|longest|compare/.test(query))
   return {text:cars.length===1?"Here’s the closest match.":"These models fit your search. Prices exclude taxes and options.",cars,budget:limit};
 if(/charg|plug/.test(query))return {text:"If you can charge overnight, compare the cost per kWh at home with a nearby public charger. A 30-mile commute at 0.30 kWh per mile uses about 9 kWh."};
 if(/kids|child|family|seats|space/.test(query))return {text:"Look for two child-seat anchors and check that your stroller fits with the rear seats up. The E5 has five seats and a flat cargo floor.",cars:[0]};
 return {text:"I can compare Aurora models by budget or miles per charge. Try “Under $40,000 with 290 miles of range.”"};
}
export default function DiscoveryChat({ad,update,go,car}){
 const [history,log]=useState([]),[input,type]=useState(""),[menu,show]=useState(false);
 const [pending,wait]=useState(""),[hidden,hide]=useState(false),[fresh,reset]=useState(false);
 const feed=useRef(null);
 useEffect(()=>{
   if(!pending)return;
   const id=setTimeout(()=>{log(h=>[...h,{query:pending,...reply(pending)}].slice(-8));wait("");},500);
   return ()=>clearTimeout(id);
 },[pending]);
 useEffect(()=>{
   const f=feed.current;
   if(menu||pending||history.length)f.scrollTop=f.scrollHeight;
   else f.scrollTop=0;
 },[history,menu,pending]);
 function ask(q){
   if(pending){type(pending);wait("");return;}
   if(!q.trim())return;
   type("");show(false);wait(q.trim());
 }
 function models(cars,budget){
   return <div className="dc-options">{cars.map(i=><button key={i} onClick={()=>{
     update({model:i,...(budget>=34000&&budget<=47000?{budget}:{})});
     go(ad?"site":"/experience/discovery/5");
   }}><img alt="" src={"/drive/"+photos[i]+".jpg"}/><span><b>{vehicles[i].name}</b>{money(vehicles[i].price)} · {range(vehicles[i])} mi</span><ChevronRight size={18}/></button>)}</div>;
 }
 return <div className="gpt discovery-chat">
   <div className="gpt-head"><button aria-label="Questions" onClick={()=>show(!menu)}><Menu size={21}/></button>
     <strong>{ad?<>ChatGPT <span>5</span></>:"Aurora advisor"}</strong>
     <button aria-label="New chat" onClick={()=>{reset(true);log([]);wait("");type("");show(true);}}><SquarePen size={20}/></button>
   </div>
   <div className="gpt-feed" data-lenis-prevent ref={feed} aria-live="polite">
    {!fresh&&(ad?<><p className="ask">What should I look for in a family EV?</p>
      <p>Start with your weekly mileage and where you’ll charge. Bring a child seat and stroller to the test drive to check the fit.</p>
      {hidden?<button onClick={()=>hide(false)}>Undo hide</button>:<article>
        <small>Sponsored · Aurora Motors</small>
        <img src="/drive/HERO_IMG.jpg" alt="Aurora electric SUV"/>
        <b>Aurora E5</b><p>From $34,900 · 261 mi estimated range</p>
        <button className="solid" onClick={()=>{update({source:"Sponsored visit",model:0});go("site");}}>Visit showroom <ArrowUpRight size={16}/></button>
        <details><summary>About this ad</summary>Shown for this EV topic. The sponsor has no influence on the answer.<button onClick={()=>hide(true)}>Hide ad</button></details>
      </article>}
    </>:<>
      <p className="ask">What are my options beyond the {car.name}?</p>
      <p>Here’s the lineup by starting price. Choose a model or tell me your budget and how far you drive.</p>
      {models([0,1,2])}
    </>)}
    {history.map(({query,text,cars,budget},i)=><div key={i}><p className="ask">{query}</p><p>{text}</p>{cars&&models(cars,budget)}</div>)}
    {pending&&<><p className="ask">{pending}</p><span role="status">●</span></>}
    {menu&&<div className="gpt-menu">{suggestions.map(q=><button key={q} disabled={!!pending} onClick={()=>ask(q)}>{q}</button>)}</div>}
   </div>
   <form onSubmit={e=>{e.preventDefault();ask(input);}}>
    <button type="button" aria-label="Suggestions" onClick={()=>show(!menu)}><Plus/></button>
    <div><textarea aria-label="Ask about electric vehicles" rows={1} maxLength={220} value={input} placeholder={ad?"Ask anything":"Ask Aurora"} disabled={!!pending} onChange={e=>type(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();ask(input);}}}/>
    <button aria-label={pending?"Stop":"Send question"} disabled={!pending&&!input.trim()}>{pending?<Square size={14} fill="currentColor"/>:<ArrowUp size={20}/>}</button></div>
   </form>
 </div>;
}
