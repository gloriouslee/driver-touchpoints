import { act, chapters, prepare } from "./ces";
import { profiles, searchIntents, vehicles } from "./showcase";
import { audiences, drivers, durations, tourData, tourFrom, tourParams } from "./tours";

test("every custom tour can replay from a link and run with its own vehicle and clock", () => {
  for (const audience of audiences) {
    for (const driver of drivers) {
      for (const duration of durations) {
        const options = { audience, driver, duration };
        const plan = tourFrom(tourParams(options));
        expect(plan).toMatchObject(options);
        expect(plan.stops.reduce((sum, stop) => sum + stop.seconds, 0)).toBe(duration);
        const route = plan.stops.map(stop => stop.index);
        expect(route[0]).toBe(0);
        expect(route.at(-1)).toBe(7);
        expect(route).toEqual([...new Set(route)].sort((a, b) => a - b));

        let data = tourData(plan);
        const vehicle = vehicles[data.model];
        expect(vehicle.price).toBeLessThanOrEqual(driver.budget);
        expect(vehicle.range).toBeGreaterThanOrEqual(driver.minimum);
        expect(profiles[data.profile]).toBeDefined();
        expect(searchIntents[data.profile]).toBeDefined();
        for (const index of route) {
          data = act(index, prepare(index, data));
          if (index === 5) {
            data = act(index, data);
            expect(data.journey.handoff.owner).toBe(data.lead.owner);
          }
        }
        if (data.lead) expect(data.lead.vehicle).toBe(vehicle.name);
        if (route.includes(6)) expect(data.ticket.vehicle).toBe(vehicle.name);
      }
    }
  }
});

test("legacy links keep the full tour, invalid presets use supported values", () => {
  for (const search of ["", "chapter=Service", "tour=unknown&duration=60"]) {
    const plan = tourFrom(new URLSearchParams(search));
    expect(plan.stops.map(stop => stop.seconds)).toEqual(chapters.map(chapter => chapter.seconds));
  }
  const plan = tourFrom(new URLSearchParams("tour=cio&driver=__proto__&duration=-1"));
  expect(plan.driver.profile).toBe("Family");
  expect(plan.duration).toBe(90);
});

test("follow-up respects customer intent on manual and timed actions", () => {
  const email = prepare(5, tourData({}));
  for (const choice of ["Need more time", "Compare another brand"]) {
    const waiting = act(5, email, choice);
    expect(waiting.reply).toBe(choice);
    expect(waiting.journey.handoff).toBeUndefined();
    expect(act(5, waiting)).toBe(waiting);
  }
  const direct = act(5, email, "Talk to Sales");
  expect(direct.journey.handoff.owner).toBe(email.lead.owner);
  expect(direct.reply).toBe("Talk to Sales");
  const happy = act(5, email, "Loved it");
  expect(happy.lead.followUp).toBe("Prepare quote");
  expect(act(5, happy).journey.handoff.owner).toBe(email.lead.owner);
});
