// Fictional Aurora examples. These describe demo behavior and proposed delivery work.
export const solutions = [
  {
    id:"optima", name:"ON.Optima", family:"FPT ON.Ecosystem", area:"AI Visibility", scene:"search",
    title:"Can AI cite your car?", photo:"HERO_IMG",
    problem:"An EV buyer asks about child seats and range. The brochure has the answers, but the web page only says “ready for adventure.”",
    pitch:"Compare competing answers, find gaps in existing pages and draft new content for editorial review. Publish verified product facts through the CMS and repeat the same questions.",
    nodes:[
      ["Question audit","Compare the family SUV query with cited pages. Identify missing evidence for seating, range and price.","Question set → coverage gaps"],
      ["Content studio","Regenerate the model summary, write a missing FAQ and check each statement against the approved vehicle catalog.","Gaps + catalog → review draft"],
      ["CMS review","A product editor can accept or reject each change. Candidate CMS platforms include Adobe AEM, Sitecore XM Cloud, Liferay DXP, WordPress and HubSpot.","Approved draft → product page"],
      ["Repeat the test","Run a fixed set of questions, record the answers, inspect cited sources and flag stale or incorrect facts. No ranking is guaranteed.","Answer samples → citation log"]
    ],
    measure:["Citation coverage","Divide questions with an accurate Aurora citation by all questions tested. Compare the same questions, engines and locales across runs."],
    work:["Agree on priority questions and benchmark brand mentions against relevant competitors.","Map model attributes to CMS fields and prototype an editorial approval workflow.","Review citations for accuracy, track changed pages and prioritize the next content gaps."],
    links:["onx","adobe"]
  },
  {
    id:"onx", name:"ON.X", family:"FPT ON.Ecosystem", area:"AI Understandability", scene:"advisor",photo:"s2t1",
    title:"Find the right EV.",
    problem:"Oliver wants a family SUV under $40,000. He needs a shortlist he can act on without comparing three spec sheets.",
    pitch:"Turn a natural-language request into budget and range filters. Show the evidence behind a recommendation, then let the driver take it into the configurator.",
    nodes:[
      ["Intent","Capture the price ceiling and minimum range. Ask the buyer to clarify missing criteria.","Conversation → filters"],
      ["Product catalog","Compare like-for-like prices and miles across the approved inventory. Flag a request with no matching vehicle.","Filters → eligible models"],
      ["Guided action","Explain the match, keep alternatives visible and invite the driver to configure a chosen trim.","Confirmed model → build"]
    ],
    measure:["Shortlist conversion","Track how often a visitor configures a vehicle after receiving a shortlist. Review no-match queries separately."],
    work:["Interview shoppers to identify buying criteria and unanswered questions.","Map catalog, CMS and CRM data to a comparison interface and explicit next actions.","Test unit conversions, unsupported questions and journeys with empty results."],
    links:["match","browser"]
  },
  {
    id:"match",name:"ON.Match",family:"FPT ON.Ecosystem",area:"AI Understandability",scene:"configure",photo:"s2t4",
    title:"Make the build personal.",
    problem:"A daily commuter and a family may buy the same EV. Showing them the same accessories overlooks why they drive.",
    pitch:"Bring customer preferences and catalog compatibility together. Explain the recommendation and show how the selected accessory affects the price.",
    nodes:[
      ["Market context","Combine available trend signals with category knowledge from an industry specialist.","Trends + expertise → selection rules"],
      ["Profiles","Compare the driver’s shared needs with compatible accessories from the catalog. Use generic options without permission.","Driver + catalog → candidates"],
      ["Recommendation","Rank the eligible choices and show the reason. Add an accessory only when selected.","Selection → updated total"]
    ],
    measure:["Accessory attachment","Compare orders with an accessory against all eligible orders. Review returns and opt-outs alongside that rate."],
    work:["Map product compatibility, audience preferences and consent rules.","Integrate recommendations into the product detail page and checkout.","Monitor accepted offers, inappropriate suggestions and missing inventory."],
    links:["one","marketing"]
  },
  {
    id:"browser",name:"ON.Browser",family:"FPT ON.Ecosystem",area:"AI Accessibility",scene:"browser",photo:"s2t2",
    title:"Let an agent look.",
    problem:"A shopper wants a nearby showroom with the selected car. Dealer availability lives across several pages.",
    pitch:"Explore a possible agent-assisted dealer search. The driver controls which dealer to approach. This concept illustrates a use case without assuming a specific protocol or live booking support.",
    nodes:[
      ["Driver request","Capture vehicle and location preferences with a narrow purpose.","Request → search criteria"],
      ["Public inventory","Check the demo dealer list for availability. Keep private account information outside the search.","Criteria → dealer options"],
      ["Owner approval","Ask for confirmation before any dealer contact. Stop when consent is missing.","Decision → selected dealer"]
    ],
    question:"The agent has found a matching dealer. What did the driver authorize?",
    options:[["Search only","Showroom list ready","Keep the results on screen. No contact request leaves the session."],["Select Central","Central selected","Save the showroom preference. The driver must still confirm a time."],["No stock","Offer another location","Do not invent a slot. Ask the driver to broaden the search."]],
    measure:["Dealer selection","Compare confirmed dealer choices with completed searches. Count abandoned searches with no inventory."],
    work:["Review which pages and read-only data can be offered to agents.","Prototype the search and confirmation boundary with sample inventory.","Test ambiguous matches, missing consent and unavailable stock."],
    links:["onx","sales"]
  },
  {
    id:"one",name:"ON.E",family:"FPT ON.Ecosystem",area:"AI Actionability",scene:"shop",photo:"s4t3",
    title:"Compose a checkout.",
    problem:"A retailer wants to test vehicle pickup, delivery and optional care plans before committing to a commerce build.",
    pitch:"Use composable commerce templates to explore requirements, assemble modules and review a working prototype. Estimate timing and budget after the scope is clear.",
    nodes:[
      ["Explore & advise","Map checkout requirements, regional rules and the buyer’s preferred fulfillment method.","Brief → module shortlist"],
      ["Build & simulate","Combine a fulfillment selector and a care-plan module. Test each path using a fictional vehicle.","Modules → prototype"],
      ["Scope the rollout","Review the integration effort and operational dependencies before estimating project cost or timing.","Validated scope → delivery plan"]
    ],
    measure:["Checkout completion","Compare completed orders with checkout starts by fulfillment type. Review exits at optional add-ons."],
    work:["Agree on a pilot market and define the smallest checkout worth testing.","Compose the storefront and map order, inventory and fulfillment interfaces.","Validate totals, duplicate submission protection and recovery from order errors."],
    links:["match","service"]
  },
  {
    id:"sales",name:"Sales Cloud",family:"Salesforce",area:"AI Actionability",scene:"test",photo:"s3t1",
    title:"From booking to lead.",
    problem:"A test drive is confirmed, but the sales rep still has to ask which car and color the driver chose.",
    pitch:"Carry the selected model, finish and dealer appointment into a lead. Keep one record through changes and assign a clear follow-up owner.",
    nodes:[
      ["Vehicle configuration","Capture the last confirmed trim, paint and showroom.","Build → booking request"],
      ["Dealer schedule","Check slot availability and confirm the appointment before creating the record.","Confirmed slot → booking ID"],
      ["Lead workspace","Route the lead to the sales team and keep the previous activity when the visitor reschedules.","Booking ID → lead TD-101"]
    ],
    question:"What happens to a confirmed drive?",
    options:[["New booking","TD-101 created","Assign Mia to the Saturday drive with the vehicle details."],["Same booking again","One active lead","Recognize the booking ID and ignore the repeat submission."],["Change dealer","Appointment updated","Keep the history on TD-101 and recheck the requested slot."]],
    measure:["Time to first contact","Measure the interval from booking confirmation to the first sales response. Monitor duplicate records separately."],
    work:["Map dealer ownership and booking identifiers.","Configure lead routing, appointment updates and activity history.","Monitor unassigned leads and test recovery after a repeated request."],
    links:["marketing","agentforce"]
  },
  {
    id:"marketing",name:"Marketing Cloud",family:"Salesforce",area:"AI Interactivity",scene:"follow",photo:"s3t4",
    title:"After the test drive.",
    problem:"A reminder sent before a test drive feels premature. A generic email afterwards ignores what Oliver actually drove.",
    pitch:"Use the completion event to start a follow-up journey. Personalize the email with the model, finish and showroom, then route replies for the right response.",
    nodes:[
      ["Dealer event","Separate a booking from a completed test drive. Track the appointment ID.","Drive status → eligible event"],
      ["Journey Builder","Check contact permission and whether this appointment has already triggered a message.","Eligible event → send decision"],
      ["Email & feedback","Merge the confirmed vehicle and dealer details into the template. Route an inbound response into the conversation.","Message → reply thread"]
    ],
    question:"Which event reaches the journey?",
    options:[["Booked only","Waiting for completion","Keep the reservation. Do not start the post-drive email."],["Drive completed","Send one email","Hi Oliver, how did the Ocean blue Aurora E7 feel on your drive at Central?"],["Opted out","Marketing suppressed","Record the contact preference and skip promotional follow-up."],["Repeated event","Duplicate skipped","The same appointment already entered the journey. Keep one message."]],
    measure:["Response after a drive","Compare drivers who reply with eligible drivers who received the email. Track duplicate sends, bounces and opt-outs."],
    work:["Define event eligibility, audience rules and channel preferences.","Configure the journey, template fields and reply routing.","Reconcile sends against completed drives and investigate exceptions."],
    links:["agentforce","sales"]
  },
  {
    id:"agentforce",name:"Agentforce Marketing 1:1",family:"Salesforce",area:"AI Trustworthiness",scene:"follow",photo:"s3t5",
    title:"When price is the issue.",
    problem:"Oliver replies that the E7 costs too much. Sales needs the original conversation and his budget before proposing a quote.",
    pitch:"Recognize the objection, compare lower-priced inventory, and pass the transcript to an advisor on request or when nothing fits.",
    nodes:[
      ["Inbound email","Connect the reply to the original vehicle and appointment.","Reply → conversation"],
      ["Response rules","Use listed prices and stated budget. Do not invent a discount or an unavailable vehicle.","Intent → eligible alternative"],
      ["Sales handoff","Transfer the thread, reason and next action to the lead owner when human review is needed.","Transcript → assigned follow-up"]
    ],
    measure:["Handoff quality","Review the share of escalated conversations that include the reason, original vehicle and reply history. Track time to a human reply."],
    work:["Map the supported intents and escalation policy with Marketing and Sales.","Connect email threads, inventory lookup and lead ownership.","Review unsupported replies and audit handoffs that missed their response target."],
    links:["sales","marketing"]
  },
  {
    id:"service",name:"ChatGPT Apps",family:"OpenAI · Salesforce Service Cloud",area:"AI Actionability",scene:"complaint",photo:"s7t4",
    title:"Help after delivery.",
    problem:"Six months after delivery, an owner wants to check a maintenance item, schedule a visit or challenge a charge without repeating the story.",
    pitch:"Bring an example service menu into the conversation. Confirm appointments and complaints with the owner before passing the request to a workshop or service advisor.",
    nodes:[
      ["Owner request","Distinguish a lookup, appointment request and complaint. Verify access before showing private data.","Question → service intent"],
      ["Service review","Show relevant options, price or previous visit. Ask the owner to confirm actions that change records.","Review → confirmed action"],
      ["Service Cloud","Open a case with the visit and the reported issue. Give the owner a reference for the next conversation.","Issue → case CS-2048"]
    ],
    question:"What does the owner need today?",
    options:[["Check my battery","Battery check · 30 min · $45","Show a health report and charging-history review. No appointment was created."],["Book a visit","Review appointment","Central · Saturday 11:30 AM. Ask the owner to confirm before reserving a slot."],["Dispute a charge","Review complaint","Check the invoice and request confirmation before creating a service case."]],
    measure:["Service resolution","Track confirmed appointments, case resolution time and how often an owner needs to repeat information after a handoff."],
    work:["Identify the service intents and data that require owner verification.","Design in-conversation screens and integrate service actions with confirmation steps.","Monitor unresolved cases and test fallback to a human advisor."],
    links:["sales","onx"]
  },
  {
    id:"adobe",name:"Adobe Experience Manager",family:"Adobe · Target · Real-Time CDP",area:"AI Accessibility",scene:"site",photo:"s1t3",
    title:"A showroom that adapts.",
    problem:"Commuters and families arrive on the same vehicle page with different questions. The team wants to reuse verified product data across variations.",
    pitch:"Model a shared content library and choose a relevant page variant from an approved audience signal. Keep a useful default for anonymous visitors.",
    nodes:[
      ["Audience context","Check whether the visitor shared a preference for personalization.","Consent → allowed attributes"],
      ["Content variants","Prepare approved family, commuting and generic content in the DXP.","Vehicle facts → content blocks"],
      ["Experience delivery","Select a matching variation, keep a fallback and measure engagement against a control.","Page variant → engagement signal"]
    ],
    question:"Which signal can the showroom use?",
    options:[["Family","Space for the school run","Show five seats, two child-seat anchors and cargo space."],["Commuter","Start with a full battery","Feature scheduled charging and the home charging guide."],["No consent","Meet the Aurora range","Use a generic comparison page with no audience-based personalization."]],
    measure:["Content engagement","Compare visits that reach a vehicle comparison across a randomized test and control. Track fallback use separately."],
    work:["Audit content duplication and audience permissions.","Design reusable AEM content and map allowed audience signals to variants.","Review experiments, stale claims and the default experience."],
    links:["optima","match"]
  }
];

export const solutionById=id=>solutions.find(s=>s.id===id);
export const sceneSolutions={
  search:"optima",site:"adobe",intent:"onx",advisor:"onx",browser:"browser",configure:"match",
  test:"sales",follow:"marketing",shop:"one",lookup:"service",booking:"service",complaint:"service"
};
// Register approved local media only. Missing entries intentionally hide the Video tab.
// Shape: optima: { title, src, poster, captions, chapters } (mp4 + en WebVTT).
export const media={};
export const collectionKey="dcx.solutions.v1";
export const parseIds=value=>[...new Set((value||"").split(",").filter(id=>solutionById(id)))];
export function savedIds(){
  try{return parseIds(sessionStorage.getItem(collectionKey));}catch{return [];}
}
export function saveIds(ids){
  try{sessionStorage.setItem(collectionKey,ids.join(","));}catch{/* Private browsing may block storage. */}
}
export const clearSolutions=()=>saveIds([]);
