import raw from "./journey.json";

export const STAGES = raw.stages;
export const PORTFOLIO = raw.portfolio;
export const MEASURES = raw.measures;

export const ACCELERATORS = [
  { id: "optima", name: "ON.Optima", code: "OPT", re: /ON\.Optima/ },
  { id: "onx", name: "ON.X", code: "ONX", re: /ON\.X/ },
  { id: "match", name: "ON.Match", code: "MCH", re: /ON\.Match/ },
  { id: "one", name: "ON.E", code: "ONE", re: /ON\.E\b/ },
  { id: "journeys", name: "Ready-to-Use Journeys", code: "RUJ", re: /Journeys/ },
  { id: "agents", name: "AI Agents · Consultant Portal", code: "AGT", re: /Agent|Consultant/ },
  { id: "data", name: "Data Analytics · Predictive Models", code: "DAT", re: /Analytics|Predictive|Data/ },
  { id: "cxray", name: "CX-Ray · Journey Tracker · DXMA", code: "CXR", re: /CX-Ray|Journey Tracker|DXMA/ },
].map((a, i) => ({ ...a, ...PORTFOLIO[i] }));
ACCELERATORS.push({ id: "browser", name: "ON.Browser", code: "BRW", re: /ON\.Browser/ });

export const accIdsFor = (text = "") => ACCELERATORS.filter((a) => a.re.test(text)).map((a) => a.id);

export const splitList = (s = "") => s.split(/•|;/).map((x) => x.trim()).filter(Boolean);

export const SLIDES = STAGES.flatMap((s, si) => [
  ...s.steps.map((_, ti) => ({ si, ti, path: `/experience/${s.id}/${ti + 1}` })),
  { si, ti: "summary", path: `/experience/${s.id}/summary` },
]);

export const pad = (n) => String(n).padStart(2, "0");
