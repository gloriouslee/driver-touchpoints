import { bestFit, chapters, seed } from "./ces";

// Ordered priorities select the middle stops. Search and Impact always bookend the tour.
export const audiences = [
  {
    id: "marketing", name: "Marketing & CX", focus: "Turn a test drive into a personalized follow-up.",
    priority: [4, 5, 3, 1], lens: 1
  },
  {
    id: "cio", name: "CIO / CTO", focus: "Trace the data from the catalog to CRM and service.",
    priority: [1, 3, 6, 4, 5], lens: 2
  },
  {
    id: "executive", name: "Business leader", focus: "See which outcomes to measure at each decision.",
    priority: [3, 5, 6, 1, 4], lens: 3
  },
  {
    id: "operations", name: "Sales & service", focus: "Follow the lead, the Sales handoff and the service case.",
    priority: [5, 6, 3, 4], lens: 1
  },
  {
    id: "technical", name: "Technical specialist", focus: "Inspect the recommendation, configuration and booking flows.",
    priority: [1, 2, 3, 4, 6], lens: 2
  },
  {
    id: "explore", name: "General visitor", focus: "Explore the EV experience from first search to ownership.",
    priority: [1, 6, 3, 2, 4, 5], lens: null
  }
];

export const drivers = [
  { id: "family", profile: "Family", budget: 40000, minimum: 400, photo: "s1t1" },
  { id: "ev", profile: "EV enthusiast", budget: 45000, minimum: 500, photo: "charge" },
  { id: "premium", profile: "Premium", budget: 45000, minimum: 450, photo: "s2t4" },
  { id: "budget", profile: "Budget-conscious", budget: 35500, minimum: 400, photo: "HERO_IMG" },
  { id: "owner", profile: "Existing owner", budget: 41000, minimum: 450, photo: "s7t4" },
  { id: "fleet", profile: "Fleet manager", budget: 38000, minimum: 400, photo: "road" }
];

export const durations = [60, 90, 180];

export function tourFrom(query) {
  const audience = audiences.find(item => item.id === query.get("tour"));
  const driver = drivers.find(item => item.id === query.get("driver")) || drivers[0];
  const duration = durations.find(value => String(value) === query.get("duration")) || 90;
  if (!audience) {
    return { stops: chapters.map(({ seconds }, index) => ({ index, seconds })), duration: 180 };
  }
  const count = duration === 180 ? audience.priority.length : duration === 90 ? 3 : 2;
  const platform = ["1","2","3"].includes(query.get("platform")) ? Number(query.get("platform")) : 0;
  const goal = ["1","2","3"].includes(query.get("goal")) ? Number(query.get("goal")) : 0;
  const goalStops = [[], [4,5], [6], [1,2]][goal];
  const platformStops = [[], [3,4,5], [2], [1,2]][platform];
  const ranked = new Set([...goalStops, ...platformStops, ...audience.priority]);
  const picked = query.get("scenes") || "";
  // Keep the funnel chronological. Reserve enough time for the final handoff cue.
  const custom = /^[1-6]{1,6}$/.test(picked) && (picked.length+2)*8 <= duration &&
    [...picked].every((n,i)=>!i || n>picked[i-1]) ? picked : "";
  const middle = custom ? [...custom].map(Number) : [...ranked].slice(0, count).sort((a, b) => a - b);
  const indexes = [0, ...middle, chapters.length - 1];
  const seconds = Math.floor(duration / indexes.length);
  const stops = indexes.map((index, position) => ({
    index, seconds: position === indexes.length - 1 ? duration - seconds * position : seconds
  }));
  return { audience, driver, duration, stops, platform, goal, custom };
}

export function tourData({ driver }) {
  const data = seed();
  if (!driver) return data;
  const { profile, budget, minimum } = driver;
  return { ...data, profile, budget, minimum, model: bestFit(driver) };
}

export function tourParams({ audience, driver, duration, platform, goal, custom }) {
  if (!audience) return new URLSearchParams();
  const params = new URLSearchParams({ tour: audience.id, driver: driver.id, duration: String(duration) });
  if (platform) params.set("platform", platform);
  if (goal) params.set("goal", goal);
  if (custom) params.set("scenes",custom);
  return params;
}
