const { execute } = require('./server/rooms.cjs');
const assert = require('node:assert/strict');
const test = require('node:test');
const code='simulated-test-session';
function server(){
  const records=new Map();
  async function command([op,...args]){
    if(op==='GET')return records.get(args[0]);
    if(op==='SET'){ records.set(args[0],args[1]); return 'OK'; }
    const [, ,key,expected,next]=args;
    if(records.get(key)!==expected)return 0;
    if(next)records.set(key,next);else records.delete(key);
    return 1;
  }
  return (path,body)=>execute(path,body,command,code);
}
test('presenter control survives retries and concurrent joins without leaking authority',async()=>{
  const call=server();
  assert.equal((await call('create',{}))[0],401);
  const [, {id,admin}]=await call('create',{code});
  const room=(path,body)=>call(id+'/'+path,body);
  const a={secret:'a'.repeat(36)}, b={secret:'b'.repeat(36)};
  const joins=await Promise.all([room('join',a),room('join',b)]);
  a.number=joins[0][1].number; b.number=joins[1][1].number;
  assert.notEqual(a.number,b.number);
  assert.equal((await room('join',a))[1].number,a.number);
  assert.equal((await room('pause',{admin,paused:true}))[0],200);
  assert.equal((await room('join',{secret:'c'.repeat(36)}))[0],429);
  assert.equal((await room('sync',{...a,number:b.number}))[0],403);
  for(let step=0;step<8;step++){
    const choice={...a,step,choice:0};
    assert.equal((await room('choose',choice))[0],200);
    assert.equal((await room('choose',choice))[0],409);
  }
  const [,status]=await room('status',{admin});
  assert.equal(status.guests.length,2);
  assert.equal(status.guests[0].secret,undefined);
  assert.equal(status.paused,true);
  assert.equal((await room('reply',{admin,kind:'sales',choice:1,number:a.number}))[0],200);
  assert.equal((await room('sync',a))[1].sales.choice,1);
  assert.equal((await room('sync',b))[1].sales,undefined);
  assert.equal((await room('close',a))[0],403);
  await room('close',{admin});
  assert.equal((await room('sync',a))[0],410);
});

test('deployment advertises solo mode until configured and rejects untrusted writes', async t => {
  const handler = require('./api/room');
  const original = process.env;
  process.env = {};
  t.after(() => { process.env = original; });
  const response = {
    setHeader() {},
    status(status) { this.code = status; return this; },
    json(value) { return value; },
    end() { return this.code; }
  };
  const request = { method:'POST', headers: { origin:'https://other.example', host:'demo.example',
      'content-type':'application/json' }, body:{code}, query:{route:'create'} };
  assert.equal((await handler({method:'GET'},response)).enabled, false);
  assert.equal(await handler(request,response), 503);
  Object.assign(process.env, {BOOTH_PRESENTER_CODE:code, KV_REST_API_URL:'https://store.example', KV_REST_API_TOKEN:'mock'});
  assert.deepEqual(await handler({method:'GET'},response), {enabled:true, presenterCode:true});
  assert.equal(await handler(request,response), 403);
  request.headers.origin='https://demo.example';
  request.body={code:'invalid'};
  assert.deepEqual(await handler(request,response), {});
  assert.equal(response.code, 401);
  request.body={code:'x'.repeat(1100)};
  assert.equal(await handler(request,response), 400);
});

test("only one new device can claim a visitor and the display does not receive the ticket",async()=>{
  const call=server();
  const [, {id,admin}]=await call("create",{code});
  const room=(path,body)=>call(id+"/"+path,body);
  const a={secret:"a".repeat(36)};
  a.number=(await room("join",a))[1].number;
  await room("choose",{...a,step:0,choice:0});
  const [, {ticket}]=await room("transfer",a);
  assert.ok(!JSON.stringify(await room("status",{admin})).includes(ticket));
  const claims=await Promise.all(["b","c"].map(x=>room("redeem",{ticket,number:a.number,secret:x.repeat(36)})));
  assert.deepEqual(claims.map(([status])=>status).sort(),[200,410]);
  assert.deepEqual(claims.find(([s])=>s===200)[1].steps,[0]);
  assert.equal((await room("sync",a))[0],403);
  assert.equal((await room("cancel",a))[0],403);
  await room("close",{admin});
  assert.equal((await room("redeem",{...a,ticket}))[0],410);
});
