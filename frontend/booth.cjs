// Trusted rehearsal LAN only. Anonymous, short-lived demo choices in RAM.
const express = require("express");
const { transfer } = require("./server/rooms.cjs");
const { randomBytes } = require("node:crypto");
const { join } = require("node:path");
const token = () => randomBytes(18).toString("hex");
const limits = [1,3,3,3,1,2,1,1];

function createBooth({ host, port, ttl = 900000, now = Date.now }) {
  const app = express();
  const rooms = new Map();
  function snapshot({ number, steps, times, sales, service, version }) {
    return { number, steps, times, sales, service, version };
  }
  // One long poll per viewer. Always return the latest full state after a gap.
  function wake(target) {
    target.version++;
    for (const send of target.pending) send();
  }
  function read(target, req, res, value) {
    if (req.body.since !== target.version) return res.json(value());
    if (target.pending.size >= 4) return res.sendStatus(429);
    function send() {
      cleanup();
      if (!res.destroyed) {
        if (target.closed) res.sendStatus(410);
        else res.json(value());
      }
    }
    const timer = setTimeout(send, 9000);
    function cleanup() {
      clearTimeout(timer);
      target.pending.delete(send);
      res.off("close", cleanup);
    }
    res.once("close", cleanup);
    target.pending.add(send);
  }
  function remove(room, g) {
    room.guests.delete(g.number);
    g.closed = true;
    wake(g);
    if (!room.closed) wake(room);
  }
  function close(id, room) {
    rooms.delete(id);
    room.closed = true;
    for (const guest of room.guests.values()) remove(room, guest);
    wake(room);
  }
  function expire() {
    const cutoff = now() - ttl;
    for (const [id, room] of rooms) {
      if (room.last < cutoff) close(id, room);
      else for (const guest of room.guests.values()) {
        if (guest.last < cutoff) remove(room, guest);
      }
    }
  }
  setInterval(expire, 15000).unref();
  app.disable("x-powered-by");
  app.use((req,res,next) => {
    if (req.headers.host !== host + ":" + (port || req.socket.localPort)) return res.sendStatus(403);
    res.set("Referrer-Policy","no-referrer");
    next();
  });
  app.get("/api/room", (_,res) => res.json({enabled:true,presenterCode:false}));
  app.use("/room", express.json({limit:"1kb"}), (req,res,next) => {
    res.set("Cache-Control","no-store");
    if (req.method !== "POST" || req.get("origin") !== "http://" + req.headers.host || !req.is("application/json")) return res.sendStatus(403);
    expire();
    next();
  });
  app.post("/room/create", (req,res) => {
    if (rooms.size >= 12) return res.sendStatus(429);
    const id = token(), admin = token();
    rooms.set(id,{admin, guests:new Map(), last:now(), count:0, version:0, pending:new Set()});
    res.json({id,admin});
  });
  app.post("/room/:id/:action", (req,res) => {
    const { id, action } = req.params;
    const room = rooms.get(id);
    if (!room) return res.sendStatus(410);
    const { admin, number, secret, step, choice, kind } = req.body;
    if (action === "join") {
      // A retry after a lost acknowledgement must not allocate another visitor.
      if (typeof secret !== "string" || !/^[0-9a-f]{36}$/.test(secret)) return res.sendStatus(400);
      const prior = [...room.guests.values()].find(g => g.secret === secret);
      if (prior) return res.json(snapshot(prior));
      if (room.paused || room.guests.size >= 30) return res.sendStatus(429);
      const g = {number:++room.count,secret,steps:[],times:[],last:now(),version:0,pending:new Set()};
      room.guests.set(g.number,g);
      wake(room);
      return res.json(snapshot(g));
    }
    const guest = room.guests.get(number);
    const move = transfer(action, guest, req.body, now(), Array.from(room.guests.values()));
    if (move) {
      if (move[0] === 200 && action === "redeem") {
        // End outstanding polls authorized using the old credential.
        guest.closed=true;
        for (const send of guest.pending) send();
        guest.closed=false;
      }
      return res.status(move[0]).json(move[1] || {});
    }
    if (["choose","leave","sync"].includes(action)) {
      if (!guest || guest.secret !== secret) return res.sendStatus(403);
      if (action === "sync") return read(guest,req,res,()=>snapshot(guest));
      if (action === "leave") {
        remove(room,guest);
        return res.json({});
      }
      if (step !== guest.steps.length || step >= limits.length || !Number.isInteger(choice) || choice < 0 || choice >= limits[step])
        return res.status(409).json(snapshot(guest));
      guest.steps.push(choice);
      guest.last = now();
      guest.times.push(guest.last);
      wake(guest);
      wake(room);
      return res.json(snapshot(guest));
    }
    if (room.admin !== admin) return res.sendStatus(403);
    room.last = now();
    if (action === "pause" && typeof req.body.paused === "boolean") {
      room.paused = req.body.paused;
      wake(room);
      return res.json({});
    }
    if (action === "status") return read(room,req,res,()=>({version:room.version,paused:!!room.paused,guests:Array.from(room.guests.values(),snapshot)}));
    if (action === "close") {
      close(id,room);
      return res.json({});
    }
    if (!guest) return res.sendStatus(404);
    if (action === "remove") {
      remove(room,guest);
      return res.json({});
    }
    if (action === "reply") {
      // The only values a presenter can publish are two predefined options per role.
      const needed = kind === "sales" ? 7 : kind === "service" ? 8 : Infinity;
      if (guest.steps.length < needed || ![0,1].includes(choice)) return res.sendStatus(400);
      if (guest[kind]) return res.status(409).json(snapshot(guest));
      guest[kind] = { choice, time:now() };
      wake(guest);
      wake(room);
      return res.json(snapshot(guest));
    }
    res.sendStatus(404);
  });
  const root = join(__dirname,"build");
  app.use(express.static(root,{index:"index.html",dotfiles:"deny",redirect:false}));
  app.get(["/lab","/studio","/booth","/join","/ces","/experience","/experience/:stage/:step"],(_,res)=>res.sendFile(join(root,"index.html")));
  return app;
}
module.exports = { createBooth };
if (require.main === module) {
  const host = process.env.BOOTH_HOST || "127.0.0.1";
  const port = Number(process.env.PORT || 4101);
  createBooth({host,port}).listen(port,host,()=>console.log("Local exhibition display · http://"+host+":"+port+"/"));
}
