import {MapPin,Zap} from "lucide-react";
import "./route.css";

const routes=["M366 346 351 265 247 287 229 202 136 222","M366 346 351 265 445 245 436 225 420 161 472 150"];
export default function MapView({choice,pick,trip=false}){
  const pins=trip?["Lakeside","Summit"]:["Central","Westside"];
  const Icon=trip?Zap:MapPin;
  const index=choice===pins[1]?1:0;
  return <figure className="dx-route" data-drawn="">
    <div className="dx-chart">
      <img src="/routes/streets.svg" alt=""/>
      <svg viewBox="0 0 640 410" role="img" aria-label={"Sample route from Sunset Road to "+pins[index]}>
        {routes.map((route,i)=><path key={i} d={route} stroke="#849496" strokeDasharray="5 9" strokeWidth="5" fill="none"/>)}
        <g fill="none" strokeLinejoin="round" strokeLinecap="round">
          <path d={routes[index]} stroke="white" strokeWidth="18"/>
          <path d={routes[index]} stroke="#1252ad" strokeWidth="12"/>
          <path d={routes[index]} stroke="#3882ff" strokeWidth="7"/>
        </g>
        <circle cx="366" cy="346" r="32" fill="#2779ff" opacity=".19"/>
        <circle cx="366" cy="346" r="16" fill="#176ff4" stroke="white" strokeWidth="5"/>
        {pins.map((p,i)=><circle key={p} cx={i?472:136} cy={i?150:222} r="10" fill={i===index?"#112b36":"#788689"} stroke="white" strokeWidth="4"/>)}
      </svg>
      {pins.map((p,i)=><button key={p} style={{left:i?"73.75%":"21.25%",top:i?"36.58%":"54.15%"}} aria-pressed={i===index} onClick={()=>pick(p)}><Icon size={14}/>{p}</button>)}
    </div>
    <figcaption>Sample map · {pins[index]}{trip&&<a href="/routes/index.html" target="_blank" rel="noreferrer">Station guide ↗</a>}</figcaption>
  </figure>;
}
