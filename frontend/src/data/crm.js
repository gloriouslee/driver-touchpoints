import { vehicles } from "./showcase";

export const pipelines = {
  lead: ["New", "Contacted", "Qualified", "Converted"],
  ticket: ["Open", "Advisor assigned", "In progress", "Resolved"],
  booking: ["Confirmed", "Checked in", "Completed"],
};

export const labels = { lead: "Lead", ticket: "Case", booking: "Appointment" };

export function activity(record, text) {
  const event = { text, time: Date.now() };
  return { ...record, events: [event, ...(record.events || [])] };
}

// Save a snapshot at confirmation. Editing an unsubmitted selection must not change a CRM record.
export function syncRecords(previous, patch, next) {
  const vehicle = vehicles[next.model].name;
  if (patch.test && patch.test !== previous.lead?.appointment) {
    const lead = {
      id: "TD-101", owner: "Mia Chen", status: "New", ...previous.lead,
      source: next.source || "Aurora website", vehicle, appointment: patch.test,
      finish: next.color, accessory: next.extra || null, configuredPrice: vehicles[next.model].price + (next.cost || 0), budget: next.budget, followUp: null, followUpDone: false,
    };
    next.journey = null;
    next.reply = null;
    const action = previous.lead ? "Test drive updated" : "Lead created";
    next.lead = activity(lead, action + " · " + patch.test);
  }
  if (patch.booking && !patch.booking.id) {
    const { site, service, slot } = patch.booking;
    const booking = {
      id: "SV-1042", owner: "Noah Tran", events: previous.booking?.events,
      status: "Confirmed", vehicle, site, service, slot,
    };
    next.booking = activity(booking, [previous.booking ? "Rescheduled" : "Booked", site, service, slot].join(" · "));
  }
  if (patch.ticket && !patch.ticket.id) {
    next.ticket = activity({
      ...patch.ticket, id: "CS-2048", vehicle, owner: "Service queue", priority: "Medium",
    }, "Case opened via Aurora Care · " + patch.ticket.topic);
  }
  if (patch.reply && patch.reply !== previous.reply && next.lead) {
    next.lead = activity(next.lead, "Test drive feedback · " + patch.reply + " → " + next.lead.followUp);
  }
}

export function recordChange(type, record, changes, message) {
  return { [type]: activity({ ...record, ...changes }, message) };
}
