import { useEffect, useState } from "react";
import { Headphones, Pause, ChevronDown } from "lucide-react";

const steps = {
  search: "Publish the product facts with ON.Optima, then open Aurora’s source in the answer.",
  ads: "Open the sponsored result to see the dealership landing page.",
  site: "Pick an audience and decide whether to share this preference with the advisor.",
  intent: "Choose a priority. ON.X suggests a vehicle and explains the trade-off.",
  advisor: "Set a budget and minimum range. Choose one of the models that meets both filters.",
  browser: "Run the agent search and approve a showroom before sharing Oliver’s choice.",
  configure: "Rotate the car, choose a model and finish, then add an accessory to see the new price.",
  test: "Pick a time and confirm a test drive. Inspect the lead in Business view, then complete the drive.",
  follow: "Open the dealer’s email and try a reply. Inspect Journey Builder and the conversation in Business view.",
  quote: "Choose a purchase preference and check the configured price.",
  shop: "Choose delivery and confirm the demo order to generate an order reference.",
  delivery: "Open the delivery message, pick a handover time and confirm receipt.",
  activate: "Choose a notification channel and activate a connected feature.",
  trip: "Change the route distance to recalculate charging stops.",
  care: "Select an odometer reading to check the next maintenance milestone.",
  lookup: "Select a service to compare the price, duration and scope in ChatGPT Apps.",
  booking: "Choose a workshop and confirm a time. Open the appointment in Business view.",
  complaint: "Review the sample charge and submit the complaint. Open the service case to reply.",
  loyalty: "Pick an owner benefit and redeem it to add a reward to the wallet.",
  renew: "Choose whether to keep the car, upgrade or trade in. Check the next action for the dealer."
};

export default function SceneGuide({scene, tab, paused}) {
  const [expanded,setExpanded] = useState(true);
  const [audio,setAudio] = useState(false);
  const text = tab === "Business view" ? scene.source.businessImpact :
    tab === "How it works" ? scene.implementation : scene.step ? scene.guide || scene.source.driver : steps[scene.id];
  useEffect(()=>{
    if (!audio || paused || !window.speechSynthesis) return;
    const line = new SpeechSynthesisUtterance(text);
    line.lang = "en-US";
    window.speechSynthesis.speak(line);
    return () => window.speechSynthesis.cancel();
  },[audio,text,paused]);
  return <div className="scene-guide">
    <div className="flex items-center gap-4">
      <button aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
        <i className="cx-orb" aria-hidden="true"/> Guide <ChevronDown size={14}/>
      </button>
      {"speechSynthesis" in window && <button aria-pressed={audio} onClick={()=>setAudio(!audio)}>
        {audio ? <Pause size={15}/> : <Headphones size={15}/>} {audio ? "Stop audio" : "Listen"}
      </button>}
    </div>
    {expanded && <p aria-live="polite">{text}</p>}
  </div>;
}
