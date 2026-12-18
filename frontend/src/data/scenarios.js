import { act, prepare, seed } from "./ces";
import { previewEmail } from "./marketing";
import { threadFor } from "./conversation";

export const scenarios = {
  price: "Price objection",
  unread: "Unopened email",
  optout: "Marketing opt-out",
  offline: "CRM unavailable",
  missing: "Missing catalog data",
  person: "Request a person",
  stock: "Model out of stock"
};
export const defaults = { scenario: "price", wait: 24, template: "Compare options", ai: true, reminder: true };

export function simulate(settings, source = seed()) {
  const data = { ...seed(), model: source.model, color: source.color, dealer: source.dealer, budget: source.budget };
  const { scenario, wait, template, ai, reminder } = settings;
  const events = [];
  const booked = prepare(4, {...data, template});
  const booking = scenario === "stock" ? null : {
    reference: "DRV-101", vehicle: booked.lead.vehicle, appointment: booked.lead.appointment,
    source: booked.lead.source, marketingConsent: scenario !== "optout"
  };
  let lead = null;
  const log = (name, outcome, hours = 0) => events.push({ name, outcome, hours });
  function finish(customer, business, impact, emails = 0) {
    return { events, customer, business, impact, emails, booking, lead };
  }
  if (scenario === "stock") {
    log("Inventory lookup", "Selected trim unavailable");
    log("Booking blocked", "No appointment or lead created");
    return finish("Choose a different vehicle or request an availability alert.", "Wait for a new selection.", "Avoid a trip for an unavailable vehicle.");
  }
  log("Availability checked", "Test drive slot reserved");
  if (scenario === "offline") {
    log("Lead sync", "Connection interrupted · queued " + booking.reference);
    if (!settings.retries) return finish("Your booking is saved. Dealer confirmation is pending.",
      "Retry the same booking when CRM reconnects.", "One pending sync. No lead created.");
    lead = booked.lead;
    log("Retry accepted", booking.reference + " → " + lead.id + " · " + lead.owner);
    if (settings.retries > 1) log("Duplicate suppressed", "Matched " + booking.reference + " to existing lead " + lead.id);
    return finish("Your appointment is confirmed for " + booking.appointment + ".",
      "Mia owns the lead. Wait for the completed drive before sending a follow-up.",
      "One appointment and one lead after " + settings.retries + (settings.retries === 1 ? " retry." : " retries."));
  }
  lead = booked.lead;
  log("Sales Cloud", booked.lead.id + " · " + booked.lead.owner);
  if (scenario === "optout") {
    log("Consent check", "Marketing permission withdrawn");
    return finish("Your test drive is complete. Follow-up marketing is paused.", "Exclude Oliver from the email audience.", "Booking retained, promotional email suppressed.");
  }
  const email = previewEmail(booked.lead, template);
  log("Marketing Cloud", email.subject);
  if (scenario === "unread") {
    log("Open check", "No open event", wait);
    log("Decision split", reminder ? "One reminder sent" : "Exit without a reminder", wait);
    return finish(reminder ? "Oliver receives a reminder after " + wait + " hours." : "Only the original email arrives.",
      reminder ? "End follow-up after one reminder." : "Stop at the first unopened email.", "No Sales task created.", reminder ? 2 : 1);
  }
  const reply = scenario === "person" ? "Talk to Sales" : "Too expensive";
  log("Customer reply", reply);
  if (!ai || scenario === "missing") {
    log("Advisor task", ai ? "Missing product facts" : "Automated replies disabled");
    return finish("Mia will review your question and respond personally.", "Route the email to Mia with the saved build.", "Manual review before any price recommendation.", 1);
  }
  const result = act(5, act(4,booked), reply);
  const message = threadFor(result).at(-1).text;
  log(result.journey.handoff ? "Sales handoff" : "Agentforce", message);
  return finish(message, result.lead.followUp, result.journey.handoff ? "One conversation transferred." : "Alternative offered in the same email thread.", 1);
}
