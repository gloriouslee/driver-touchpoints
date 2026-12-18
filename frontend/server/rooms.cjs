// Rooms contain only demo choices. Persist each revision atomically across serverless instances.
const { randomBytes, timingSafeEqual } = require("node:crypto");
const ttl = 900;
const limits = [1, 3, 3, 3, 1, 2, 1, 1];
const valid = value => typeof value === "string" && /^[a-f0-9]{36}$/.test(value);
const token = () => randomBytes(18).toString("hex");

function guestView({ number, steps, times, version, sales, service }) {
  return { number, steps, times, version, sales, service };
}

// Keep presenter and visitor credentials out of QR codes. Only the new device knows its next secret.
function transfer(action, guest, body, now, guests) {
  if (!["transfer","redeem","cancel"].includes(action)) return null;
  if (!guest || !valid(body.secret)) return [403];
  if (action === "redeem") {
    if (!valid(body.ticket)) return [410];
    // Acknowledgement may have been lost. Only the device that already claimed the ticket can retry.
    if (guest.secret === body.secret && guest.claimed === body.ticket) return [200,guestView(guest)];
    if (guest.pendingMove?.ticket !== body.ticket || now >= guest.pendingMove.until) return [410];
    if (guests.some(g=>g.secret === body.secret)) return [400];
    guest.secret = body.secret;
    guest.claimed = body.ticket;
    delete guest.pendingMove;
    guest.last = now;
    guest.version++;
    return [200, guestView(guest)];
  }
  if (guest.secret !== body.secret) return [403];
  if (action === "cancel") {
    delete guest.pendingMove;
    return [200,{}];
  }
  guest.pendingMove = { ticket:token(), until:now+60000 };
  return [200,{ticket:guest.pendingMove.ticket}];
}

function transition(room, action, body, now) {
  const { number, secret, admin, choice, step, kind } = body;
  const guest = room.guests.find(item => item.number === number);
  const move = transfer(action, guest, body, now, room.guests);
  if (move) return move;
  if (action === "join") {
    if (!valid(secret)) return [400];
    const existing = room.guests.find(item => item.secret === secret);
    if (existing) return [200, guestView(existing)];
    if (room.paused || room.guests.length >= 30) return [429];
    const created = { secret, number: ++room.count, steps: [], times: [], version: 0, last: now };
    room.guests.push(created);
    room.version++;
    return [200, guestView(created)];
  }
  if (["choose", "leave", "sync"].includes(action)) {
    if (!guest || guest.secret !== secret) return [403];
    if (action === "sync") return [200, guestView(guest)];
    if (action === "choose") {
      if (!Number.isInteger(step) || step !== guest.steps.length || step >= limits.length ||
          !Number.isInteger(choice) || choice < 0 || choice >= limits[step]) return [409, guestView(guest)];
      guest.steps.push(choice);
      guest.times.push(now);
      guest.last = now;
      guest.version++;
      room.version++;
      return [200, guestView(guest)];
    }
  } else {
    if (admin !== room.admin) return [403];
    if (action === "status") {
      if (now - room.last > 30000) room.last = now;
      return [200, { version: room.version, guests: room.guests.map(guestView), paused: room.paused }];
    }
    if (action === "close") return [200, {}, true];
    if (action === "pause" && typeof body.paused === "boolean") {
      room.paused = body.paused;
      room.version++;
      return [200, {}];
    }
    if (!guest) return [404];
    if (action === "reply") {
      if (!["sales","service"].includes(kind) || ![0,1].includes(choice) ||
          guest.steps.length < (kind === "sales" ? 7 : 8)) return [400];
      if (guest[kind]) return [409, guestView(guest)];
      guest[kind] = { choice, time: now };
      guest.version++;
      room.version++;
      return [200, guestView(guest)];
    }
    if (action !== "remove") return [404];
  }
  room.guests = room.guests.filter(item => item !== guest);
  room.version++;
  return [200, {}];
}

const compareAndSet = `
if redis.call("GET", KEYS[1]) ~= ARGV[1] then return 0 end
if ARGV[2] == "" then redis.call("DEL", KEYS[1])
else redis.call("SET", KEYS[1], ARGV[2], "EX", ARGV[3]) end
return 1`;

async function execute(route, body, command, code) {
  if (route === "create") {
    const key = Buffer.from(code);
    const supplied = Buffer.from(typeof body.code === "string" ? body.code : "");
    if (!key.length || supplied.length !== key.length || !timingSafeEqual(key, supplied)) return [401];
    const id = token();
    const room = { admin: token(), guests: [], count: 0, version: 0, last: Date.now(), paused: false };
    const saved = await command(["SET", "ces:" + id, JSON.stringify(room), "EX", ttl, "NX"]);
    return saved ? [200, {id, admin: room.admin}] : [503];
  }
  const [id, action, extra] = route.split("/");
  if (!valid(id) || !action || extra !== undefined) return [404];
  const key = "ces:" + id;
  for (let attempt = 0; attempt < 6; attempt++) {
    const before = await command(["GET", key]);
    if (!before) return [410];
    const room = JSON.parse(before);
    const now = Date.now();
    if (now - room.last >= ttl*1000) return [410];
    const active = room.guests.filter(g => now - g.last < ttl*1000);
    if (active.length !== room.guests.length) {
      room.version++;
      room.guests = active;
    }
    const [status, value, close] = transition(room, action, body, now);
    if (status !== 200) return [status, value];
    const after = close ? "" : JSON.stringify(room);
    const lifetime = Math.ceil(ttl - (now - room.last)/1000);
    if (before === after || await command(["EVAL", compareAndSet, 1, key, before, after, lifetime])) {
      return [200, {...value, pollAfter: 3000}];
    }
  }
  return [429];
}

module.exports = { execute, transfer };
