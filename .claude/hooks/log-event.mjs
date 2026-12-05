// Agents Office event log. Runs in the background (async) as a Claude Code hook.
// Appends the event from stdin as one line to dashboard/events/YYYY-MM-DD.jsonl.
// It never fails and never blocks work: everything is inside try/catch and the exit code is always 0.
import { appendFileSync, mkdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const project = process.env.CLAUDE_PROJECT_DIR || join(dirname(fileURLToPath(import.meta.url)), "..", "..");

const shorten = (s, n) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
};

function summary(g) {
  const event = g.hook_event_name;
  if (event === "SubagentStart") return "started";
  if (event === "SubagentStop") return "done";
  const i = g.tool_input || {};
  if (i.description) return shorten(i.description, 90);
  if (i.file_path) return basename(String(i.file_path));
  if (i.pattern) return shorten(i.pattern, 60);
  if (i.query) return shorten(i.query, 80);
  if (i.url) return shorten(i.url, 80);
  if (i.command) return shorten(i.command, 60);
  if (i.subagent_type) return `agent: ${i.subagent_type}`;
  return "";
}

let input = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (p) => (input += p));
process.stdin.on("end", () => {
  try {
    const g = JSON.parse(input || "{}");
    const now = new Date();
    const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const record = {
      time: now.toISOString(),
      event: g.hook_event_name || "",
      agent: g.agent_type || "main-session",
      agentId: g.agent_id || "",
      tool: g.tool_name || "",
      summary: summary(g),
      session: g.session_id ? String(g.session_id).slice(0, 8) : "",
    };
    const folder = join(project, "dashboard", "events");
    mkdirSync(folder, { recursive: true });
    appendFileSync(join(folder, `${day}.jsonl`), JSON.stringify(record) + "\n");
  } catch {
    // logging never stops the work
  }
  process.exit(0);
});
