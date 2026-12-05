// Agents Office local server: reachable only from this machine (127.0.0.1), read-only.
// GET /       → dashboard (index.html)
// GET /data   → status.json + today's event log + stats counted from the folders
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DASHBOARD = dirname(fileURLToPath(import.meta.url));
const PROJECT = join(DASHBOARD, "..");
const HOST = "127.0.0.1";
const PORT = Number(process.env.AGENTS_OFFICE_PORT || 8200);

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const read = (p) => { try { return readFileSync(p, "utf8"); } catch { return null; } };
const list = (p) => { try { return readdirSync(p, { withFileTypes: true }).filter((d) => !d.name.startsWith(".")); } catch { return []; } };
const todays = (p, day) => list(p).filter((d) => d.name.startsWith(day));

function events(day) {
  const t = read(join(DASHBOARD, "events", `${day}.jsonl`));
  if (!t) return [];
  const lines = t.split("\n").filter(Boolean).slice(-400);
  const out = [];
  for (const s of lines) { try { out.push(JSON.parse(s)); } catch {} }
  return out;
}

function status() {
  try { return JSON.parse(read(join(DASHBOARD, "status.json")) || "{}"); } catch { return {}; }
}

function stats(day, s) {
  const items = s.items || [];
  const count = (f) => items.filter(f).length;
  const pool = existsSync(join(PROJECT, "01-research", `${day}.md`));
  const plans = list(join(PROJECT, "02-plan")).filter((x) => x.name.endsWith(".md")).map((x) => x.name).sort();
  const reports = list(join(PROJECT, "07-reports")).filter((x) => x.isFile());
  const outputToday = todays(join(PROJECT, "04-production", "output"), day).filter((x) => x.isDirectory());
  let cards = 0;
  for (const c of outputToday) if (existsSync(join(PROJECT, "04-production", "output", c.name, "publish-card.md"))) cards++;
  const published = list(join(PROJECT, "06-published")).filter((x) => x.isDirectory()).length;
  const lastFix = items.filter((x) => x.reviewer === "FIX").map((x) => x.topic || x.id)[0];
  return {
    news: [["Today's pool", pool ? "ready" : "none"]],
    planning: [["Latest plan", plans.length ? plans[plans.length - 1].replace(".md", "") : "none"]],
    analysis: [["Report files", String(reports.length)]],
    script: [["Written today", String(todays(join(PROJECT, "03-scripts"), day).length)]],
    studio: [["Today's output", `${outputToday.length} folders`]],
    packaging: [["Publish cards", String(cards)]],
    quality: [["APPROVE / FIX", `${count((x) => x.reviewer === "APPROVE")} / ${count((x) => x.reviewer === "FIX")}`], ...(lastFix ? [["Latest fix", lastFix]] : [])],
    publishing: [["Archived", String(published)]],
    approval: [["Folder", "05-awaiting-approval"]],
  };
}

function awaiting() {
  return list(join(PROJECT, "05-awaiting-approval")).filter((x) => x.isDirectory()).length;
}

const send = (res, code, body, type) => {
  res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  res.end(body);
};

const server = createServer((req, res) => {
  const host = (req.headers.host || "").split(":")[0];
  if (host !== "127.0.0.1" && host !== "localhost") return send(res, 403, "forbidden", "text/plain; charset=utf-8");
  if (req.method !== "GET") return send(res, 405, "read-only", "text/plain; charset=utf-8");
  const path = (req.url || "/").split("?")[0];
  if (path === "/" || path === "/index.html") return send(res, 200, readFileSync(join(DASHBOARD, "index.html")), "text/html; charset=utf-8");
  if (path === "/data") {
    try {
      const day = today(), s = status();
      const body = JSON.stringify({ status: s, events: events(day), stats: stats(day, s), awaiting: awaiting(), serverTime: new Date().toISOString() });
      return send(res, 200, body, "application/json; charset=utf-8");
    } catch (e) {
      return send(res, 500, JSON.stringify({ error: String(e).slice(0, 200) }), "application/json; charset=utf-8");
    }
  }
  if (path === "/health") return send(res, 200, '{"status":"ok"}', "application/json");
  return send(res, 404, "not found", "text/plain; charset=utf-8");
});

server.on("error", (e) => {
  if (e.code === "EADDRINUSE") console.log(`Dashboard already running: http://${HOST}:${PORT}`);
  else console.error(e);
  process.exit(0);
});
server.listen(PORT, HOST, () => console.log(`Agents Office: http://${HOST}:${PORT}  (close this window to stop it)`));
