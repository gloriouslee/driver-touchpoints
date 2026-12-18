import { act,merge,seed } from "./ces";
import { vehicles,money } from "./showcase";
import { customerReply, salesReply } from "./conversation";
import { openEmail } from "./marketing";
import { recordChange } from "./crm";

export const paint=["Ocean blue","Pearl white","Graphite"];
export const slots=["Fri 2:00 PM","Sat 10:00 AM","Sun 3:30 PM"];
export const options=[
  ["Compare AI answers"],vehicles.map(v=>v.name+" · "+money(v.price)),paint,slots,
  ["Complete test drive"],["Too expensive","I loved it"],["Ask Sales for a quote"],["Report an unexpected charge"]
];
export const prompts=["Which SUV fits a family of four?","Choose your Aurora","Choose a finish","Confirm your drive","Ready to drive?","Reply to Mia","Review your options","Six months later","Your case is open"];
export const shotIndex=[0,0,1,2,3,4,5,5,6];
export const events=["Visitor connected","Aurora cited in AI results","Model selected","Configuration saved","Lead TD-101 created","Email delivered","Agentforce replied","Handed to Sales","Case CS-2048 created"];
export const replies={
  sales:[
    ["Compare prices","I’ll prepare a side-by-side quote with the available trims and a breakdown of dealer fees."],
    ["Review financing","I’ll include a financing illustration in your quote so you can compare monthly payments with the cash price."]
  ],
  service:[
    ["Check invoice","I’m reviewing your invoice with our workshop. I’ll follow up with an itemized explanation of the charge."],
    ["Arrange callback","I’ve assigned your case to the service desk. We’ll call to review the charge before taking any further action."]
  ]
};
export function replay({steps,times,sales,service}){
  let d=seed();
  steps.forEach((pick,n)=>{
    if(n===1)d=merge(d,{model:pick});
    else if(n===2)d=act(2,merge(d,{color:paint[pick]}));
    else if(n===3)d=merge(d,{test:vehicles[d.model].name+" · Central · "+slots[pick]});
    else if(n===5){
      d=merge(d,openEmail(d));
      d=merge(d,customerReply(d,options[5][pick]));
    } else if(n===6)d=merge(d,customerReply(d,options[6][pick]));
    else d=act(n>5?n-1:n,d);
  });
  if(sales)d=merge(d,salesReply(d,replies.sales[sales.choice][1]));
  if(service)d=merge(d,recordChange("ticket",d.ticket,{
    status:"Advisor assigned",owner:"Noah Tran"
  },replies.service[service.choice][1]));
  // Keep timestamps stable across refreshes, using only the server's event times.
  if(d.journey){
    d.journey.sent=times[4];
    if(d.journey.opened)d.journey.opened=times[5];
    if(d.journey.responded)d.journey.responded=times[5];
    if(d.journey.handoff)d.journey.handoff.time=times[6];
    d.journey.thread?.forEach((message,n)=>{
      message.time=message.role==="sales"?sales.time:times[[4,5,5,6,6][n]];
    });
  }
  if(d.lead){
    const timeline=[times[3],times[4],times[4],times[5],times[5],times[5],times[6],times[6],sales?.time].filter(Boolean);
    d.lead.events.forEach((event,n)=>{event.time=timeline.at(-n-1)||times[3];});
  }
  d.ticket?.events.forEach((event,n)=>{event.time=!n&&service?service.time:times[7];});
  return d;
}
