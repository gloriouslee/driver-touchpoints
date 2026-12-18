import { activity } from "./crm";
import { actions } from "./marketing";
import { money, vehicles } from "./showcase";

// Fictional inventory for the exhibition, including an alternative to the entry-level trim.
const inventory = [...vehicles, { name: "Certified pre-owned Aurora E5", price: 29900 }];

export function threadFor(data) {
  const journey = data.journey;
  if (!journey) return [];
  if (journey.thread) return journey.thread;
  const thread = [{ role: "email", name: journey.sender, text: "Hi Oliver, " + journey.body, time: journey.sent }];
  if (data.reply) thread.push({ role: "customer", name: "Oliver", text: data.reply, time: journey.responded });
  return thread;
}

function classify(text) {
  const value = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/đ/g, "d");
  if (/need more time|later|stop|not now|chua|suy nghi|de sau/.test(value)) return "Need more time";
  if (/another brand|other brand|competitor|compare.*(?:offer|brand|make)|hang khac/.test(value)) return "Compare another brand";
  if (/expensive|over budget|price|budget|cheaper|cost|afford|too high|gia|dat qua|cao qua|re hon|ngan sach|mac qua/.test(value)) return "Too expensive";
  if (/love|like it|great|thich|tuyet/.test(value)) return "Loved it";
  return null;
}

function budgetIn(text) {
  const match = text.replace(/[,\.](?=\d{3}\b)/g, "").match(/(?:^|[^\w])(\d{2,3}\s*k|\d{4,6})\b/i);
  if (!match) return null;
  return parseInt(match[1], 10) * (/k/i.test(match[1]) ? 1000 : 1);
}

function advise(lead, budget, vietnamese, miles) {
  const driven = vehicles.find(item => item.name === lead.vehicle) || vehicles[0];
  const options = inventory.filter(item => item.price < driven.price && (!budget || item.price <= budget));
  if (!options.length) return null;
  const option = options[0];
  if (vietnamese) {
    const model = option.name.replace("Certified pre-owned ", "") + (option.range ? "" : " đã qua sử dụng có chứng nhận");
    return "Oliver có thể cân nhắc " + model + " giá " + money(option.price) +
      ", tiết kiệm " + money(driven.price - option.price) + " so với " + driven.name +
      " vừa lái thử. Bạn muốn nhận báo giá hay cho mình biết ngân sách dự kiến?";
  }
  return "Oliver, the " + option.name + " is " + money(option.price) + ", saving " +
    money(driven.price - option.price) + " against the " + driven.name + " you drove (" + money(driven.price) +
    "). " + (option.range ? "Its estimated range is " + (miles ? Math.round(option.range/1.609344)+" miles. " : option.range+" km. ") : "This is a pre-owned option. ") +
    "Would you like a written quote or do you have a budget in mind?";
}

export function transfer(data, reason) {
  const { journey, lead } = data;
  if (!journey || journey.handoff) return {};
  const handoff = { time: Date.now(), owner: lead.owner, reason };
  const thread = [...threadFor(data), {
    role: "handoff", name: "Handoff to Sales", time: handoff.time,
    text: lead.owner + " received the conversation · " + reason,
  }];
  return {
    journey: { ...journey, thread, handoff },
    lead: activity({ ...lead, followUp: "Reply to Oliver", followUpDone: false },
      "Agentforce → " + lead.owner + " · " + reason),
  };
}

export function customerReply(data, message) {
  const text = message.trim();
  if (!text || !data.journey) return {};
  const now = Date.now();
  const thread = [...threadFor(data), { role: "customer", name: "Oliver", text, time: now }];
  const journey = { ...data.journey, thread, responded: data.journey.responded || now };
  let lead = activity(data.lead, "Oliver replied · " + text);
  if (data.contact==="No promotions" || /unsubscribe|stop (email|sending|marketing)|do not contact|opt out/i.test(text)) {
    journey.intent="Marketing opt-out";
    journey.suppressed=true;
    return {journey,contact:"No promotions",lead:{...lead,followUp:null,followUpDone:true}};
  }
  if (journey.handoff) {
    return { journey, lead: { ...lead, followUp: "Reply to Oliver", followUpDone: false } };
  }
  const budget = budgetIn(text);
  const vietnamese = /[\u0300-\u036fđĐ]/.test(text.normalize("NFD")) || /gia cao|dat qua|ngan sach/i.test(text);
  if (vietnamese) journey.vietnamese = true;
  if (budget) {
    journey.requestedBudget = budget;
    lead.budget = budget;
  }
  const wantsSales = /sales|human|advisor|quote|call me|báo giá|tư vấn viên|nhân viên|gọi cho|bao gia|tu van vien/i.test(text)
    && !/don't|do not|không/i.test(text);
  const intent = classify(text) || (budget ? "Too expensive" : null);
  // Keep the original feedback when the customer subsequently requests a handoff.
  const reply = data.reply || intent || (wantsSales ? "Talk to Sales" : null);
  if (intent || (wantsSales && !journey.intent)) {
    journey.intent = intent || "Talk to Sales";
    lead = { ...lead, followUp: actions[journey.intent].title, followUpDone: false };
  }
  const patch = { journey, lead, reply };
  if (wantsSales && intent !== "Need more time") {
    return { ...patch, ...transfer(patch, "Oliver requested a sales advisor or quote") };
  }
  let answer = "Would you like to compare prices, request a quote or take more time?";
  if (intent === "Too expensive") {
    answer = advise(lead, journey.requestedBudget, journey.vietnamese, data.miles);
    if (!answer) {
      thread.push({ role: "agent", name: "Agentforce", time: now, text: journey.vietnamese ?
        "Danh mục hiện chưa có xe trong mức " + money(journey.requestedBudget) + ". Mình sẽ chuyển yêu cầu cho tư vấn viên." :
        "I couldn’t find a vehicle within " + money(journey.requestedBudget) + ". I’ll ask your advisor to check other options." });
      return { ...patch, ...transfer(patch, "No match within " + money(journey.requestedBudget)) };
    }

  }
  if (intent === "Compare another brand") {
    const vehicle = vehicles.find(item => item.name === lead.vehicle);
    const range = data.miles ? Math.round(vehicle.range / 1.609344) + " miles" : vehicle.range + " km";
    answer = "The " + vehicle.name + " starts at " + money(vehicle.price) + " with an estimated range of " +
      range + ". Which competing model and trim are you considering? We can check price, range and equipment side by side.";
  }
  if (intent === "Loved it") answer = "I’m glad you enjoyed the " + lead.vehicle + ", Oliver. Would you like your advisor to prepare a quote?";
  if (intent === "Need more time") answer = "Take your time, Oliver. I’ll pause follow-ups until you get back in touch.";
  thread.push({ role: "agent", name: "Agentforce", text: answer, time: now });
  return patch;
}

export function salesReply(data, message) {
  if (!data.journey?.handoff || !message.trim()) return {};
  const response = { role: "sales", name: data.lead.owner, text: message.trim(), time: Date.now() };
  return {
    journey: { ...data.journey, thread: [...threadFor(data), response] },
    lead: activity({ ...data.lead, followUpDone: true }, response.name + " replied · " + response.text),
  };
}
