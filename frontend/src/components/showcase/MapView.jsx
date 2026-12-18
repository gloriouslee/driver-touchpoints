import {MapPin,Zap} from "lucide-react";

export default function MapView({choice,pick,trip=false}){
  const pins=trip?["Lakeside","Summit"]:["Central","Westside"];
  const Icon=trip?Zap:MapPin;
  const route=choice===pins[1]?"M154 150L151 114L186 107L179 72L233 60":"M154 150L151 114L109 121L105 104L69 111";
  return <div className="road-map">
    <svg viewBox="0 0 320 158" preserveAspectRatio="none" aria-hidden="true">
      <rect width="320" height="158" fill="#f1eee8"/>
      <path fill="#cce3c9" d="M0 0h68l8 37-36 7 7 36-47 8ZM222 122l66-14 10 50h-69Z"/>
      <path fill="#aed7eb" d="M280 0q-42 28 10 75t30 83h20V0Z"/>
      <g transform="rotate(-11 160 79)" stroke="white">
        {Array.from({length:12},(_,i)=><path key={i} d={"M"+(i*28-10)+" -40v240"} strokeWidth={i%3===0?4:2}/>)}
        {Array.from({length:11},(_,i)=><path key={i} d={"M-20 "+(i*18-13)+"h315"} strokeWidth={i%3===0?4:2}/>)}
        <path d="M-10 79H160L335 105M107 -30V200" stroke="#fce2a1" strokeWidth="6" fill="none"/>
        <g stroke="none" fill="#67717a" fontSize="9">
          <text x="13" y="55">{trip?"Lake Rd":"Charleston Blvd"}</text>
          <text x="136" y="25">{trip?"Summit Rd":"Fremont St"}</text>
          <text x="200" y="124">{trip?"Scenic Dr":"Main St"}</text>
          <text x="115" y="48" transform="rotate(90 115 48)">{trip?"US 95":"Las Vegas Blvd"}</text>
        </g>
      </g>
      <path d={route} stroke="white" strokeWidth="7" fill="none"/>
      <path d={route} stroke="#3178ed" strokeWidth="4" strokeLinejoin="round" fill="none"/>
      <circle cx="154" cy="150" r="6" fill="#3178ed" stroke="white" strokeWidth="2"/>
    </svg>
    {pins.map((p,i)=><button key={p} style={{left:i?"73%":"22%",top:i?"38%":"70%",transform:"translate(-50%,-100%)"}} aria-pressed={choice===p} onClick={()=>pick(p)}><Icon size={15}/>{p}</button>)}
    <small>Illustrative route</small>
  </div>;
}
