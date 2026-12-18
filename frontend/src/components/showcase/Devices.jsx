import DiscoveryChat from "./DiscoveryChat";
import {Store,TestVisit,Garage} from "./Aurora";
import Step from "./Step";
import {screenNumber} from "../../data/screens";
import Vehicle from "./Vehicle";
import { useEffect, useState } from "react";
import { Wifi, Signal, LockKeyhole, Ellipsis, ChevronLeft, ChevronRight, RotateCw, CalendarDays, CarFront, Sparkles, Navigation } from "lucide-react";
import { HERO_IMG } from "../../data/images";
import Simulator from "./Simulator";
import Mailbox from "./Mail";
import SearchDemo from "./SearchDemo";


const desktop = ["search", "site", "advisor", "browser", "configure", "follow", "quote", "shop", "delivery"];
const mailbox = ["delivery", "follow"];
const channels = {
  ads: "ChatGPT Search", intent: "ON.X · Aurora", test: "Aurora Bookings", activate: "My Aurora",
  trip: "Aurora Maps", care: "Vehicle health", lookup: "ChatGPT Apps", booking: "ChatGPT Apps",
  complaint: "ChatGPT Apps", loyalty: "Aurora Rewards", renew: "My Aurora",
};

const clock = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hourCycle: "h23" });

function StatusBar() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);
  return <div className="statusbar">
    <time>{clock.format(now)}</time>
    <i className="sensor" />
    <span><Signal size={15} strokeWidth={3} /><Wifi size={15} strokeWidth={2.5} /><i className="battery" /></span>
  </div>;
}

function Phone({ scene, children, car, context }) {
  const n=screenNumber(scene);
  const service=["lookup","booking","complaint"].includes(scene.id)&&![31,34].includes(n);
  const chat=service||["ads","intent"].includes(scene.id);
  const Icon = chat ? Sparkles : scene.id === "trip" ? Navigation : scene.id === "test" ? CalendarDays : CarFront;
  const photo = n ? "/drive/"+scene.source.id+".jpg" : { trip: "/drive/road.jpg", care: "/drive/charge.jpg", activate: "/drive/charge.jpg" }[scene.id] || HERO_IMG;
  return <div className="phone-frame">
    <div className="handset">
    <StatusBar />
    {n===2||n===4?<DiscoveryChat {...context} ad={n===2}/>:n>=11&&n<=13?<div className="phone-scroll" data-lenis-prevent><TestVisit {...context}/></div>:service?children:n>=23?<Garage {...context}>{children}</Garage>:<><div className="phone-title"><Icon size={18} />{n===31?"Vehicle health":n===34?"Aurora Service":n===14?"Test drive":channels[scene.id]}</div>
    <div className={"phone-scroll " + (chat ? "conversation" : "owner")} data-lenis-prevent>
      {!chat && <div className="owner-cover">
        <img src={photo} alt="" />
        <b>{car.name}</b>
      </div>}
      <div className="controls">{children}</div>
    </div>
    </>}
    <div className="gesture" />
    </div>
  </div>;
}

export default function Devices(props) {
  const { scene, car, previous, forward } = props;
  const [refresh, setRefresh] = useState(0);
  const n=screenNumber(scene);
  const simulator=scene.step?<Step {...props}><Simulator {...props}/></Step>:<Simulator {...props}/>;
  if (!desktop.includes(scene.id)||n===14) return <Phone context={props} scene={scene} car={car}>{simulator}</Phone>;
  const mail = mailbox.includes(scene.id)&&n!==22;
  const search = scene.id === "search";
  const address = mail ? "mail.example / oliver / inbox" : search ? "search.example / electric-vehicles" : "aurora.example/" + (n===3?car.name.slice(-2).toLowerCase():scene.stage.id);
  return <div className="notebook">
    <div className="display-bezel">
      <div className="desktop-window">
        <div className="window-top"><i /><i /><i /><b>{mail ? "Oliver’s inbox" : search ? "EV research" : "Aurora Motors"}</b></div>
        <div className="location"><button aria-label="Previous scene" disabled={!previous} onClick={previous}><ChevronLeft size={15} /></button>
          <button aria-label="Next scene" disabled={!forward} onClick={forward}><ChevronRight size={15} /></button>
          <button aria-label="Refresh simulation" onClick={() => setRefresh(value => value + 1)}><RotateCw size={14} /></button>
          <span><LockKeyhole size={12} />{address}</span><Ellipsis size={16} />
        </div>
        <div className="desktop-scroll" key={refresh} data-lenis-prevent>
          {search ? <SearchDemo {...props} /> : mail ? <Mailbox {...props}>{simulator}</Mailbox> :
            n&&![7,9].includes(n)?<Store {...props}>{simulator}</Store>:<div className="storefront">
              {scene.id==="configure"||n===7 ? <Vehicle data={props.data} update={props.update}/> : <div className="store-cover">
                <img src={n?"/drive/"+scene.source.id+".jpg":HERO_IMG} alt="" />
                <div><span>A U R O R A</span><b>{car.name}</b></div>
              </div>}
              <div className="controls">{simulator}</div>
            </div>}
        </div>
      </div>
    </div>
    <div className="laptop-base" />
  </div>;
}
