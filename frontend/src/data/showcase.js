import { STAGES } from "./journey";

// Each scene owns a group of the original touchpoints, including their deep links.
const groups = [
  [
    ["search", [1], "Which EV fits my family?", "ON.Optima", "Turn vehicle specs and FAQs into useful answers that search engines can cite.", "Experience Platform"],
    ["ads", [2], "Discover Aurora", "ChatGPT Ads", "Match a sponsored placement to a campaign and measure the visit separately from organic citations.", "Experience Insight"],
    ["site", [3, 5], "A showroom for you", "Adobe Experience Manager · Adobe Target · Real-Time CDP", "Select an audience and serve the relevant content variation with permission.", "Experience Design"],
    ["intent", [4], "Talk to a vehicle advisor", "ON.X", "Turn a driver’s priority into a catalog recommendation and carry it into comparison.", "Experience Design"],
  ],
  [
    ["advisor", [1, 3], "Find the right EV", "ON.X · Enterprise LLM", "Use a catalog to filter by price and range, then pass the selected vehicle to the configurator.", "Experience Design"],
    ["browser", [2, 5], "Find a dealer with an agent", "ON.Browser", "Guide an agent through a vehicle search and let the driver approve the proposed dealer.", "Experience Platform"],
    ["configure", [4], "Make it yours", "ON.Match · Adobe Commerce", "Rank compatible accessories using the driver profile and recalculate the configured price.", "Commerce Platform"],
  ],
  [
    ["test", [1, 2, 3], "Book a test drive", "Salesforce Sales Cloud", "Check dealer availability and attach a confirmed slot to the lead.", "Experience Platform"],
    ["follow", [4, 5], "After the test drive", "Salesforce Marketing Cloud · Agentforce Marketing", "Agentforce interprets email replies, compares catalog prices and passes the conversation to Sales when a customer requests a quote or needs help.", "Experience Insight"],
  ],
  [
    ["quote", [1, 2], "Review your offer", "Agentforce Sales · Enterprise LLM", "Prepare a quote from the saved build and send the selected purchase preference to sales.", "Experience Strategy"],
    ["shop", [3, 4, 5], "Place your order", "ON.E · Salesforce Commerce Cloud", "Compose a checkout from delivery and add-on modules. Submit a single order for fulfillment.", "Commerce Platform"],
  ],
  [
    ["delivery", [1, 2], "Take delivery", "Salesforce Experience Cloud", "Expose order status in an owner portal and send the handover slot to the dealer.", "Experience Platform"],
    ["activate", [3, 4, 5], "Set up your car", "ON.X · Mobile experience", "Save the driver’s preferences and activate selected companion features.", "Experience Design"],
  ],
  [
    ["trip", [1, 2, 3], "Plan a weekend drive", "ON.X · Connected services", "Combine route distance and estimated range to suggest charging stops.", "Experience Design"],
    ["care", [4, 5], "A check-up is due", "Predictive analytics · Adobe Journey Optimizer", "Trigger an owner reminder from a mileage threshold and channel preference.", "Operation"],
  ],
  [
    ["lookup", [1, 2], "Ask about service", "ChatGPT Apps · Service Cloud", "Read a service catalog and present eligible options inside the conversation.", "Experience Platform"],
    ["booking", [3], "Schedule a workshop visit", "ChatGPT Apps · Salesforce Field Service", "Check workshop availability and write a booking only after driver confirmation.", "Operation"],
    ["complaint", [4, 5], "Report a service issue", "ChatGPT Apps · Agentforce Service · Service Cloud", "Capture the issue, attach the visit and hand the case to a human advisor with context.", "Operation"],
  ],
  [
    ["loyalty", [1, 2, 3], "Choose a loyalty reward", "ON.Match · Marketing Cloud", "Match owner interests to eligible rewards and record the redemption.", "Experience Insight"],
    ["renew", [4, 5], "What comes next?", "Adobe Journey Optimizer · Sales Cloud", "Route renewal intent to an advisor or schedule an owner check-in.", "Experience Strategy"],
  ],
];

const context = {
  lookup: {
    driver: "Check what a workshop visit covers, how long it takes and what it costs.",
    action: "Read the selected model and approved service menu. Return the duration, scope and price in the app.",
    driverImpact: "Compare services without leaving the conversation.",
    businessImpact: "Help owners answer routine questions before calling a dealer.",
    kpi: "Self-service completion and lookup-to-booking rate",
  },
  complaint: {
    driver: "Report a problem with a previous service visit and request an advisor.",
    action: "Create one CRM case after review and pass the case notes and visit reference to the service team.",
    driverImpact: "The advisor sees the details the owner already shared.",
    businessImpact: "Route unresolved cases to an advisor and pause promotional outreach during recovery.",
    kpi: "Time to first response and case resolution time",
  },
  browser: {
    driver: "Ask an agent to find a dealer with the selected EV.",
    action: "Read model availability and present the matching dealers for approval.",
    driverImpact: "Keep control over which dealer receives the request.",
    businessImpact: "Route qualified enquiries to dealers with matching inventory.",
    kpi: "Dealer selection rate",
  },
  care: {
    driver: "Check when the next inspection is due.",
    action: "Evaluate the mileage rule against the demo service schedule.",
    driverImpact: "See a maintenance reminder on the preferred channel.",
    businessImpact: "Invite owners to plan workshop visits before service is overdue.",
    kpi: "Reminder-to-booking rate",
  },
};

export const scenes = groups.flatMap((rows, index) => {
  const stage = STAGES[index];
  return rows.map(([id, steps, title, tech, implementation, pillar]) => ({
    id, steps, title, tech, implementation, pillar, stage, index,
    source: { ...stage.steps[steps[0] - 1], ...context[id] },
    path: "/experience/" + stage.id + "/" + steps[0],
  }));
});

export const quick = ["search", "advisor", "test", "follow", "delivery", "lookup", "booking", "complaint"]
  .map(id => scenes.find(scene => scene.id === id));

export const vehicles = [
  { name: "Aurora E5", price: 34900, range: 420 },
  { name: "Aurora E7", price: 39500, range: 480 },
  { name: "Aurora E9", price: 42900, range: 520 },
];

export const profiles = {
  Family: ["Space for the whole family", "Child seat", 220, "Room for two children on the school run."],
  Commuter: ["Charge at home", "Home charger", 850, "Start the morning with a full battery."],
  Explorer: ["Pack for the weekend", "Roof box", 490, "Extra space for camping gear."],
  "EV enthusiast": ["Plan a long trip", "Fast charging adapter", 280, "More charging options on long routes."],
  Premium: ["Travel in comfort", "Comfort package", 1100, "Ventilated seats for long drives."],
  "Budget-conscious": ["Keep costs down", "All-weather mats", 90, "Protect the cabin with a low-cost extra."],
  "Existing owner": ["Upgrade your EV", "Care plan", 350, "Schedule routine maintenance after the upgrade."],
  "Fleet manager": ["Equip a company EV", "Fleet tracker", 290, "Report vehicle location to the fleet team."],
};

export const searchIntents = {
  Family: ["Best family EV for four", "five seats, two child-seat anchors and a flat cargo floor", "Family SUV guide"],
  Commuter: ["Best EV for commuting", "home charging support and scheduled charging", "Home charging guide"],
  Explorer: ["Best EV for road trips", "420 km of estimated range and roof rails for extra luggage", "Weekend EV guide"],
  "EV enthusiast": ["Which EV supports fast charging?", "DC fast charging and route planning", "Charging guide"],
  Premium: ["Which EV has a premium cabin?", "an optional comfort package with ventilated seats", "Interior options"],
  "Budget-conscious": ["Which EV starts under $35,000?", "a starting price of $34,900", "Model pricing"],
  "Existing owner": ["Which EV offers a care plan when I upgrade?", "an optional $350 care plan", "Owner upgrades"],
  "Fleet manager": ["Which EV supports fleet tracking?", "an optional fleet tracker for company vehicles", "Fleet options"]
};

export function searchFact(profile, miles) {
  const fact = searchIntents[profile][1];
  return miles ? fact.replace("420 km", "261 miles") : fact;
}

export const initial = {
  profile: "Family", model: 0, color: "Ocean blue", dealer: "Central", budget: 40000,
  service: "Annual inspection", channel: "In-app", distance: 350,
};

export const money = value => "$" + value.toLocaleString("en-US");
export const services = {
  "Annual inspection": ["60 min", "$120", "Vehicle health report, brakes and cabin filter"],
  "Battery check": ["30 min", "$45", "Battery condition report and charging history"],
  "Tire rotation": ["40 min", "$65", "Rotation, tread and pressure check"],
};
