import { act, seed, merge } from "./ces";
import { simulate, defaults, scenarios } from "./scenarios";
import { tourFrom, tourParams } from "./tours";

test("simulate each outcome and enforce suppression before automation", () => {
  for (const scenario of Object.keys(scenarios)) {
    const result = simulate({...defaults,scenario});
    expect(result.events.length).toBeGreaterThan(1);
    expect(result.customer).toBeTruthy();
    if (["stock","optout","offline"].includes(scenario)) expect(result.emails).toBe(0);
  }
  expect(simulate({...defaults, scenario:"unread", wait:2}).events.at(-1).hours).toBe(2);
  expect(simulate({...defaults, scenario:"unread", reminder:false}).emails).toBe(1);
  expect(simulate({...defaults, ai:false}).events.at(-1).name).toBe("Advisor task");
  expect(simulate(defaults).events.at(-1).name).toBe("Agentforce");
});

test("replaying the queued booking preserves its identity without starting marketing", () => {
  const run = retries => simulate({...defaults, scenario:"offline", retries});
  expect(run(0).lead).toBeNull();
  expect(run(0).booking).toEqual(run(1).booking);
  expect(run(1).lead.id).toBe(run(2).lead.id);
  expect(run(2).events.at(-1).name).toBe("Duplicate suppressed");
  expect(run(2).emails).toBe(0);
  expect(simulate({...defaults,scenario:"optout"}).booking.marketingConsent).toBe(false);
  expect(simulate({...defaults,scenario:"stock"}).booking).toBeNull();
});

test("a showroom build reaches Sales and the follow-up without stale choices", () => {
  const car = merge(seed(), {model:2, color:"Graphite", extra:"Child seat", cost:220});
  const afterDrive = act(4,act(3,car));
  expect(afterDrive.lead).toMatchObject({vehicle:"Aurora E9",finish:"Graphite",accessory:"Child seat",configuredPrice:43120});
  expect(afterDrive.journey.body).toMatch(/graphite Aurora E9.*child seat/);
  expect(merge(afterDrive,{color:"Pearl white"}).lead).toBeNull();
});

test("pitch links preserve platform, service priority, and time", () => {
  const plan = tourFrom(new URLSearchParams("tour=technical&driver=fleet&duration=60&goal=2&platform=1"));
  expect(plan.stops.map(stop=>stop.index)).toEqual([0,3,6,7]);
  expect(tourFrom(tourParams(plan))).toEqual(plan);
});
