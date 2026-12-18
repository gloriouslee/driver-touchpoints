import { initial, scenes, vehicles, profiles } from "./showcase";
import { syncRecords } from "./crm";
import { completeDrive, openEmail } from "./marketing";
import { customerReply } from "./conversation";

// Durations add up to 180 seconds. The service chapter opens after delivery.
export const chapters = [
  ["search",20,"Search","Will AI find Aurora?","AI Visibility","ON.Optima",
    "Oliver asks AI for an electric SUV. Compare the answers before and after publishing clear product facts.",
    "Compare AI results","Product facts|CMS publishing|AI answer",
    "The original page hides key specifications in a brochure.|ON.Optima helps editors turn facts into accessible product copy and FAQs.|Inspect which source supports each claim. Visibility varies by engine and query.",
    "Brand absent from this answer","Aurora cited in this example","Share of relevant answers citing the brand"],
  ["advisor",20,"Advisor","Which EV fits?","AI Understandability","ON.X",
    "Set a budget and range. Choose a model or let the advisor shortlist a longer-range option.",
    "Find my match","Driver intent|Vehicle catalog|Shortlist",
    "Capture the budget and range requested by the driver.|Map prices and range to consistent units and check available models.|Present eligible vehicles and let Oliver decide.",
    "Compare spec sheets by hand","See eligible vehicles together","Shortlist to configuration rate"],
  ["configure",20,"Build","Make it yours.","AI Accessibility","ON.Match · Adobe Commerce",
    "Drag to rotate the car. Choose a model, paint and accessory, then check the price saved for Oliver.",
    "Add a matching extra","Driver profile|Accessory catalog|Configured price",
    "Use the preference shared in this demo.|Read eligible accessories and prices from the commerce catalog.|Send the chosen finish and total to the next screen.",
    "One catalog for every driver","Relevant accessories with prices","Accessory attachment rate"],
  ["test",20,"Test drive","One tap. One lead.","AI Actionability","Salesforce Sales Cloud",
    "Choose a showroom and time on the phone, or confirm the suggested slot. Then open the new lead.",
    "Confirm Sat 10:00","Booking form|Dealer availability|Sales Cloud",
    "Oliver confirms the showroom, car and time.|Check the requested slot against the demo schedule.|Create a lead with its appointment, source and sales owner.",
    "Re-enter booking details","Sales sees the selected build","Time from booking to first contact"],
  ["follow",25,"Email","After the drive.","AI Interactivity","Marketing Cloud · Journey Builder",
    "Complete the drive. A personalized email arrives in Gmail. Open Business to follow the journey.",
    "Complete test drive","Drive completed|Journey Builder|Gmail",
    "The dealer marks the drive complete.|Start a single follow-up for this appointment and merge the saved vehicle details.|Deliver the simulated message and record when Oliver opens it.",
    "Manually compose a follow-up","Send a personal note after the drive","Drive to email response rate"],
  ["follow",25,"Handoff","Too expensive?","AI Trustworthiness","Agentforce Marketing 1:1",
    "Reply about price. Compare the alternative, then ask for a person. Sales receives the conversation.",
    "Reply “Too expensive”","Email reply|Agentforce|Sales advisor",
    "Read the message in the context of the test drive.|Match the objection to available lower-priced vehicles. Avoid inventing a discount.|Pass the transcript to the lead owner on request or if nothing fits.",
    "Repeat the conversation","Sales inherits the context","Handoff to first human response"],
  ["complaint",20,"Service","Six months later.","AI Actionability","ChatGPT Apps · Service Cloud",
    "Oliver now owns the car. Report an unexpected workshop charge and inspect the case in Service Cloud.",
    "Submit sample complaint","ChatGPT Apps|Aurora Care|Service Cloud",
    "Collect the issue inside the owner conversation.|Show the visit and issue to the owner for confirmation.|Route the case to a service advisor with the visit reference.",
    "Repeat the issue across channels","Carry the visit into the case","Time to case resolution"],
  ["renew",30,"Impact","Your turn.","AI Trustworthiness","FPT Digital Commerce & Experiences",
    "Review what crossed between systems. Choose one of six AI capabilities to see where your business can start.",
    "Explore AI readiness","Assess|Implement|Operate",
    "Map customer questions to content and system gaps.|Pilot one journey with clear approval points.|Track outcomes and review exceptions with service owners.",
    "Disconnected touchpoints","One journey across teams","Completion rate by stage"],
].map(([id,seconds,label,title,offering,product,guide,action,nodes,notes,before,after,kpi]) =>
  ({scene:scenes.find(s=>s.id===id),seconds,label,title,offering,product,guide,action,nodes:nodes.split("|"),notes:notes.split("|"),before,after,kpi}));

export const seed = () => ({...initial, consent:true, miles:true, source:"AI search · Aurora", model:1});
export function bestFit(data) {
  return vehicles.findLastIndex(v=>v.price<=data.budget && v.range>=(data.minimum||400));
}
export function merge(data, patch) {
  const changed = {...data,...patch};
  if (changed.faqTopics) changed.optimized=changed.faqTopics.includes(changed.profile);
  if ("budget" in patch || "minimum" in patch) changed.selected=false;
  if (patch.profile && patch.profile!==data.profile) {
    changed.extra=null; changed.cost=0;
  }
  if (["model","color","extra","dealer","profile"].some(k => changed[k] !== data[k])) {
    Object.assign(changed,{test:null,lead:null,journey:null,reply:null,ticket:null,delivered:false});
  }
  if (patch.test && patch.test !== data.test) changed.ticket = null;
  if(changed.model!==data.model)Object.assign(changed,{booking:null,serviceView:null,question:null,careHistory:[],extra:patch.extra??null,cost:patch.cost??0,reviewRequested:0});
  syncRecords(data,patch,changed);
  return changed;
}

export function waitingForCustomer(data) {
  return ["Marketing opt-out", "Need more time", "Compare another brand"].includes(data.journey?.intent) && !data.journey?.handoff;
}

export function act(i,data,feedback) {
  const car = vehicles[data.model];
  switch(i) {
    case 0:return merge(data,{optimized:!data.optimized,faqTopics:null});
    case 1:return bestFit(data)<0?data:merge(data,{model:bestFit(data),selected:true});
    case 2:{
      const [,extra,cost] = profiles[data.profile];
      return merge(data,{extra,cost});
    }
    case 3:return merge(data,{test:car.name+" · "+data.dealer+" · Sat 10:00"});
    case 4:return merge(data,completeDrive(data));
    case 5:{
      if (data.journey.handoff || waitingForCustomer(data)) return data;
      const opened = merge(data,openEmail(data));
      const message = data.journey.responded ? "Can I talk to Sales?" : feedback || "I love the car, but it is too expensive.";
      return merge(opened, customerReply(opened, message));
    }
    case 6:return merge(data,{serviceView:"complaint",ticket:{invoice:true,topic:"Unexpected charge",message:"Please explain the extra charge on my inspection.",visit:"SV-1038 · Annual inspection · Aurora "+data.dealer,status:"Open"}});
    default:return data;
  }
}

// Jumping into a later chapter supplies missing fictional prerequisites only.
export function prepare(i,data) {
  let d=data;
  if(i>=4 && i<=5 && !d.test) d=act(3,d);
  if(i===5 && !d.journey) d=act(4,d);
  if(i===6 && !d.delivered) d={...d,delivered:true};
  return d;
}

// Business shortcuts start after the customer action, with a fictional record to inspect.
export function chapterPreview(i,business=false) {
  const data=prepare(i,seed());
  return business && [3,4,5,6].includes(i) ? act(i,data) : data;
}

export function done(i,d) {
  return [d.optimized,d.selected,d.extra,d.test,d.journey,d.journey?.handoff || waitingForCustomer(d),d.ticket,true][i];
}
export const readiness = [
  ["Visibility","Do you track when AI answers cite your brand?","Audit a sample of high-intent questions and verify citations with ON.Optima.","Experience Strategy"],
  ["Accessibility","Can assistants retrieve approved, current product details?","Identify blocked content and expose an approved product feed through your DXP.","Experience Platform"],
  ["Understandability","Are prices, variants and units consistent across channels?","Normalize catalog attributes and test answers with ON.X against the source data.","Experience Design"],
  ["Interactivity","Can a conversation continue across email and CRM?","Map identity, consent and interaction events to a shared customer profile.","Experience Insights"],
  ["Actionability","Can an agent complete a booking after confirmation?","Pilot a booking flow with availability checks, confirmation and duplicate protection.","Commerce Platform"],
  ["Trustworthiness","Do you audit agent actions and test human escalation?","Review permissions, keep an audit trail and test handoff to a named owner.","Maintenance & Operations"],
];
