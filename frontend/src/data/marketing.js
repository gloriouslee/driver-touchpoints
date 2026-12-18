import { activity } from "./crm";

export const actions = {
  "Loved it": { title: "Prepare quote", detail: "Prepare a quote for the saved configuration." },
  "Too expensive": { title: "Review budget", detail: "Compare the base model with lower-cost options." },
  "Compare another brand": { title: "Compare vehicles", detail: "Share the Aurora specs and ask for the competing trim before comparing offers." },
  "Talk to Sales": { title: "Assign advisor", detail: "Send the conversation and the saved build to the assigned sales advisor." },
  "Need more time": { title: "Hold outreach", detail: "Pause follow-up until Oliver asks for a quote." },
};

export function previewEmail(lead, template) {
  const { vehicle, finish, appointment, owner } = lead;
  const [, dealer, time] = appointment.split(" · ");
  const intro = "thanks for driving the " + finish.toLowerCase() + " " + vehicle + " at Aurora " + dealer + " (" + time + ").";
  const compare = template === "Compare options";
  return {
    subject: "Oliver, " + (compare ? "let’s compare options for your " : "how was your drive in the ") + vehicle + (compare ? "" : "?"),
    sender: owner + " · Aurora " + dealer,
    body: intro + (lead.accessory ? " Your saved build includes the " + lead.accessory.toLowerCase() + "." : "") + (compare ? " Would you like to compare trims or review the price?" : " How did it feel on the road? I can prepare your configuration or help you explore other options."),
  };
}

export function completeDrive(data) {
  if (!data.lead || data.journey) return {};
  const time = Date.now();
  const email = previewEmail(data.lead, data.template);
  const completed = activity(data.lead, "Test drive completed · " + data.lead.appointment);
  return {
    journey: { ...email, appointment: data.lead.appointment, sent: time },
    lead: activity(completed, "Marketing Cloud · Email delivered to Oliver"),
    reply: null,
  };
}

export function openEmail(data) {
  if (!data.journey || data.journey.opened) return {};
  return {
    journey: { ...data.journey, opened: Date.now() },
    lead: activity(data.lead, "Oliver opened the follow-up email"),
  };
}
