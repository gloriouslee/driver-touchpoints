import {useState} from "react";
import {seed,merge} from "../../data/ces";
import Service from "./Service";
import {vehicles} from "../../data/showcase";
import MapView from "./MapView";

export default function Experiments({kind,index}){
 const [data,setData]=useState(seed);
 const [id,go]=useState(["lookup","booking","complaint"][index]);
 const [name,select]=useState("Central");
 const [saved,save]=useState("");
 if(kind==="service")return <div className="care-trial">
   <Service key={id} car={vehicles[data.model]} {...{id,data,go}} update={patch=>setData(d=>merge(d,patch))}/>
 </div>;
 if(kind==="browser")return <>
   <MapView choice={name} pick={v=>{select(v);save("");}}/>
   <p>{name} · {index===2?"No matching vehicles":"Aurora E7 in stock"}</p>
   {index!==2&&<button className="sx-cta" onClick={()=>save(name)}>Approve {name}</button>}
   {saved&&<p role="status">Selected {saved} · No appointment created</p>}
 </>;
 if(kind==="adobe")return <div className="o-preview"><img src={"/drive/"+["s2t2","charge","road"][index]+".jpg"} alt="Aurora preview"/><b>{["Family · Flexible seating","Commuter · Home charging","Guest · Explore models"][index]}</b></div>;
 if(kind==="sales"||kind==="marketing")return <>
  <button className="sx-cta" onClick={()=>save(kind==="sales"?["TD-101 · Mia Chen · Central","Duplicate ignored · TD-101","TD-101 · Westside · New time required"][index]:["Waiting for completed drive","Delivered · One follow-up email","Suppressed · No email","Already delivered · No duplicate"][index])}>Run sample event</button>
  {saved&&<p role="status">{saved}</p>}
 </>;
 return null;
}
