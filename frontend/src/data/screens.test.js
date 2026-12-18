import React, {act} from "react";
import {createRoot} from "react-dom/client";

import {screens,screenNumber} from "./screens";
import {tripPlan,payment} from "./owner";
import {requestFor,daysFor} from "./care";
import {seed,merge} from "./ces";
import {vehicles} from "./showcase";
import Devices from "../components/showcase/Devices";
import {customerReply} from "./conversation";
import {completeDrive} from "./marketing";
global.IS_REACT_ACT_ENVIRONMENT=true;
jest.mock("../components/showcase/Vehicle",()=>()=> <div>Vehicle studio</div>);
test("all 40 deep links are distinct and ordered",()=>{
 expect(new Set(screens.map(s=>s.path)).size).toBe(40);
 screens.forEach((s,i)=>expect(screenNumber(s)).toBe(i+1));
});
let node,root;
beforeEach(()=>{node=document.createElement("div");document.body.append(node);root=createRoot(node);});
afterEach(()=>{act(()=>root.unmount());node.remove();});
function render(scene,data,update=()=>{}){
 const car=vehicles[data.model];
 act(()=>root.render(<Devices {...{scene,data,update,car,total:car.price,go:()=>{}}}/>));
}
test.each(screens.map(s=>[s.path,s]))("opens %s with no existing records",(_,s)=>{
 render(s,seed());expect(node.textContent.length).toBeGreaterThan(12);
});
const button=t=>Array.from(node.querySelectorAll("button")).find(b=>b.textContent===t);
const click=t=>act(()=>button(t).click());
test("service case is only created after review",()=>{
 let data=seed();const submit=p=>{data=merge(data,p);render(screens[34],data,submit);};
 render(screens[34],data,submit);click("Ask an advisor");expect(data.ticket).toBeFalsy();
 click("Send request");expect(data.ticket.id).toBe("CS-2048");expect(data.ticket.visit).toContain("SV-1038");
 click("Request a human advisor");expect(data.ticket.owner).toBe("Noah Tran");
});
test("changing workshop drops the previous selection",()=>{
 let data=seed();render(screens[32],data,p=>{data=merge(data,p);});
 const i=daysFor("Central").findIndex(d=>d.slots.length);
 act(()=>node.querySelectorAll(".date-strip button")[i].click());
 click(daysFor("Central")[i].slots[0]);expect(button("Confirm appointment").disabled).toBe(false);
 act(()=>node.querySelectorAll(".workshop")[1].click());expect(button("Confirm appointment").disabled).toBe(true);
 click(daysFor("Westside")[i].slots[0]);click("Confirm appointment");expect(data.booking.site).toBe("Westside");
});
test("realistic queries preserve service and classify invoice",()=>{
 expect(requestFor("Why was I charged $165 instead of $120?")).toMatchObject({target:"complaint"});
 expect(requestFor("What does a battery check cost?")).toEqual({target:"lookup",service:"Battery check"});
 expect(requestFor("Book a battery check")).toEqual({target:"booking",service:"Battery check"});
});
test("range reserve and financing term",()=>{
 expect(tripPlan(350,420,80).stops).toBe(1);expect(tripPlan(350,420,15).stops).toBe(2);
 expect(payment(34900,60)).toBeLessThan(payment(34900,36));
});
test("opt out stops automated email",()=>{
 const a=merge(seed(),{test:"Sat 10"});const b=merge(a,completeDrive(a));
 expect(customerReply(b,"Stop emailing me").contact).toBe("No promotions");
});
