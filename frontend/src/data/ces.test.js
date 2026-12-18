import { act, bestFit, chapters, chapterPreview, merge, prepare, seed } from "./ces";

test("tour takes three minutes and all scenes are mapped",()=>{
  expect(chapters.reduce((sum,c)=>sum+c.seconds,0)).toBe(180);
  expect(chapters.every(c=>c.scene?.path)).toBe(true);
});

test("no false recommendation outside budget and minimum range",()=>{
  const d=merge(seed(),{budget:35000,minimum:500});
  expect(bestFit(d)).toBe(-1);
  expect(act(1,d)).toBe(d);
  expect(bestFit({...d,budget:43000})).toBe(2);
});

test("drive, email, objection, handoff and service use the selected car",()=>{
  const d=merge(seed(),{model:2,color:"Graphite"});
  const testDrive=act(3,d);
  expect(testDrive.lead.vehicle).toBe("Aurora E9");
  expect(testDrive.journey).toBeFalsy();
  const email=act(4,testDrive);
  expect(email.journey.body).toContain("graphite Aurora E9");
  expect(act(4,email).journey).toBe(email.journey);
  const reply=act(5,email);
  expect(reply.journey.thread.at(-1).role).toBe("agent");
  const sales=act(5,reply);
  expect(sales.journey.handoff.owner).toBe(testDrive.lead.owner);
  const service=act(6,prepare(6,sales));
  expect(service.ticket.vehicle).toBe("Aurora E9");
  const changed=merge(service,{model:0});
  for(const key of ["ticket","journey","test","lead"])expect(changed[key]).toBeNull();
});

test("direct links seed only the fictional records required by that chapter",()=>{
  expect(prepare(5,seed()).journey).toBeTruthy();
  expect(prepare(6,seed()).lead).toBeUndefined();
  expect(prepare(7,seed()).lead).toBeUndefined();
});

test("business shortcuts show the record while customer chapters still await the action",()=>{
  expect(chapterPreview(3,true).lead.id).toBe("TD-101");
  expect(chapterPreview(4,true).journey.subject).toBeTruthy();
  expect(chapterPreview(5,true).journey.responded).toBeTruthy();
  expect(chapterPreview(6,true).ticket.id).toBe("CS-2048");
  expect(chapterPreview(3).lead).toBeFalsy();
  expect(chapterPreview(4).journey).toBeFalsy();
  expect(chapterPreview(5).journey.responded).toBeFalsy();
  expect(chapterPreview(6).ticket).toBeFalsy();
});
