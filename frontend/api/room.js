const { execute } = require("../server/rooms.cjs");

module.exports = async function room(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const endpoint = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  const code = process.env.BOOTH_PRESENTER_CODE;
  const enabled = !!(endpoint?.startsWith("https://") && token && code?.length >= 12);
  if (req.method === "GET") return res.json({ enabled, presenterCode: true });
  if (!enabled) return res.status(503).end();
  if (req.method !== "POST" || req.headers.origin !== "https://" + req.headers.host ||
      !req.headers["content-type"]?.startsWith("application/json")) return res.status(403).end();
  if (!req.body || typeof req.body !== "object" || JSON.stringify(req.body).length > 1024 ||
      typeof req.query.route !== "string") return res.status(400).end();
  async function command(args) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(args), signal: AbortSignal.timeout(4000)
    });
    if (!response.ok) throw Error("Storage unavailable");
    const {result, error} = await response.json();
    if (error) throw Error("Storage error");
    return result;
  }
  try {
    const [status, result] = await execute(req.query.route, req.body, command, code);
    return res.status(status).json(result || {});
  } catch {
    return res.status(503).json({});
  }
};
