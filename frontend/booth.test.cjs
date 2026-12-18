const test = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const {randomBytes} = require("node:crypto");
const { createBooth } = require("./booth.cjs");

async function fixture(t) {
  const host="127.0.0.1";
  let clock=10000000;
  const app=createBooth({host,port:0,now:()=>clock});
  const server=app.listen(0,host);
  t.after(()=>{server.close();server.closeAllConnections();});
  await once(server,"listening");
  const origin="http://"+host+":"+server.address().port;
  async function request(action,body={},expected=200){
    const res=await fetch(origin+"/room/"+action,{
      method:"POST",headers:{origin,"Content-Type":"application/json"},body:JSON.stringify(body)
    });
    assert.equal(res.status,expected,action);
    return res.headers.get("content-type").startsWith("application/json")?res.json():{};
  }
  const {admin,id}=await request("create");
  const ask=(action,body,status)=>request(id+"/"+action,body,status);
  const join=async()=>{
    const secret=randomBytes(18).toString("hex");
    const {number}=await ask("join",{secret});
    return {number,secret};
  };
  return {admin,ask,join,tick:ms=>{clock+=ms;}};
}

test("join and choice retries are safe, and a guest sees only their own records",async t=>{
  const {admin,ask,join}=await fixture(t);
  const a=await join(),b=await join();
  assert.equal((await ask("join",a)).number,a.number);
  await ask("sync",{...a,number:b.number},403);
  await ask("status",a,403);
  await ask("reply",{...a,kind:"sales",choice:0},403);
  await ask("reply",{...a,admin,kind:"sales",choice:0},400);
  const {guests,version}=await ask("status",{admin});
  assert.equal(guests.length,2);
  assert.ok(!("secret" in guests[0]));
  const waiting=ask("status",{admin,since:version});
  const pick={...a,step:0,choice:0};
  await ask("choose",pick);
  const retry=await ask("choose",pick,409);
  assert.deepEqual(retry.steps,[0]);
  assert.deepEqual((await waiting).guests[0].steps,[0]);
  await ask("choose",{...a,step:1,choice:99},409);
  assert.deepEqual((await ask("sync",b)).steps,[]);
});

test("only predefined messages reach the paired visitor, once per role",async t=>{
  const {ask,admin,join}=await fixture(t);
  const g=await join(),other=await join();
  const reply={admin,number:g.number,kind:"sales",choice:1};
  for(let step=0;step<7;step++)await ask("choose",{...g,step,choice:0});
  const pending=ask("sync",{...g,since:7});
  await ask("reply",{...reply,choice:"text"},400);
  await ask("reply",{...reply,kind:"service"},400);
  await ask("reply",reply);
  assert.equal((await pending).sales.choice,1);
  await ask("reply",{...reply,choice:0},409);
  await ask("choose",{...g,step:7,choice:0});
  await ask("reply",{...reply,kind:"service"});
  const view=await ask("sync",g);
  assert.equal(view.sales.choice,1);
  assert.equal(view.service.choice,1);
  assert.equal((await ask("sync",other)).sales,undefined);
  await ask("remove",{admin,number:g.number});
  await ask("sync",g,403);
  await ask("close",{admin});
  await ask("sync",other,410);
});

test("background guest reads do not prolong inactivity",async t=>{
  const {ask,admin,join,tick}=await fixture(t);
  const g=await join();
  tick(899000);
  await ask("status",{admin});
  await ask("sync",g);
  tick(2000);
  assert.equal((await ask("status",{admin})).guests.length,0);
  tick(901000);
  await ask("status",{admin},410);
});

test("20 simulated visitors complete isolated eight-step flows",async t=>{
  const {ask,admin,join}=await fixture(t);
  const guests=await Promise.all(Array.from({length:20},()=>join()));
  const timing=[];
  for(let step=0;step<8;step++){
    const before=performance.now();
    await Promise.all(guests.map((guest,i)=>ask("choose",{...guest,step,choice:step===1?i%3:0})));
    const view=await ask("status",{admin});
    timing.push(Math.round(performance.now()-before));
    assert.equal(view.guests.length,20);
    for(const [i,g] of guests.entries()){
      const data=view.guests.find(row=>row.number===g.number);
      assert.equal(data.steps.length,step+1);
      if(step>0)assert.equal(data.steps[1],i%3);
    }
  }
  t.diagnostic("Local batch completion in ms, 20 writes and a snapshot: "+timing.join(", "));
});
test("private visitor transfer expires, can be cancelled and ends the old device's poll",async t=>{
  const {admin,ask,join,tick}=await fixture(t);
  const a=await join();
  const b={number:a.number, secret:randomBytes(18).toString("hex")};
  const pick=await ask("choose",{...a,step:0,choice:0});
  const expired=await ask("transfer",a);
  tick(60000);
  await ask("redeem",{...b,...expired},410);
  const cancelled=await ask("transfer",a);
  await ask("cancel",a);
  await ask("redeem",{...b,...cancelled},410);
  const ticket=await ask("transfer",a);
  const oldRead=ask("sync",{...a,since:pick.version},410);
  const moved=await ask("redeem",{...b,...ticket});
  await oldRead;
  assert.deepEqual(moved.steps,[0]);
  await ask("sync",a,403);
  await ask("redeem",{...a,...ticket},410);
  await ask("redeem",{...b,...ticket});
  assert.equal((await ask("status",{admin})).guests.length,1);
});
