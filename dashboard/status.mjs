// Agents Office status file helper: updates dashboard/status.json.
// Usage:
//   node dashboard/status.mjs item <id> [field=value ...]
//     fields: series, format, topic, stage, agent, reviewer, round
//     stage: research | script | design | packaging | review | awaiting-approval | published
//     reviewer: APPROVE | FIX | (empty)
//   node dashboard/status.mjs step "<current work>"      (shown in the Brain room)
//   node dashboard/status.mjs new-day                    (clears yesterday's items)
// Every call also recounts the items in 05-awaiting-approval.
import { existsSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dashboard = dirname(fileURLToPath(import.meta.url));
const project = join(dashboard, "..");
const file = join(dashboard, "status.json");
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const STAGES = ["research", "script", "design", "packaging", "review", "awaiting-approval", "published"];

let status = { date: today(), updated: "", step: "", items: [], awaiting: 0 };
try {
  if (existsSync(file)) status = { ...status, ...JSON.parse(readFileSync(file, "utf8")) };
} catch {}

const [command, ...args] = process.argv.slice(2);
if (command === "new-day" || status.date !== today()) {
  status.date = today();
  status.items = [];
  status.step = "";
}
if (command === "step") {
  status.step = args.join(" ");
} else if (command === "item") {
  const [id, ...fields] = args;
  if (!id) {
    console.error("id required");
    process.exit(1);
  }
  let item = status.items.find((x) => x.id === id);
  if (!item) {
    item = { id, series: "", format: "", topic: "", stage: "research", agent: "", reviewer: "", round: 0 };
    status.items.push(item);
  }
  for (const f of fields) {
    const i = f.indexOf("=");
    if (i < 0) continue;
    const k = f.slice(0, i), v = f.slice(i + 1);
    if (k === "round") item.round = Number(v) || 0;
    else if (k === "stage" && !STAGES.includes(v)) console.error(`unknown stage: ${v}`);
    else item[k] = v;
  }
} else if (command && command !== "new-day") {
  console.error("commands: item | step | new-day");
  process.exit(1);
}

try {
  status.awaiting = readdirSync(join(project, "05-awaiting-approval"), { withFileTypes: true }).filter(
    (d) => d.isDirectory() && !d.name.startsWith("."),
  ).length;
} catch {
  status.awaiting = 0;
}
status.updated = new Date().toISOString();
const temp = file + ".tmp";
writeFileSync(temp, JSON.stringify(status, null, 2));
renameSync(temp, file);
console.log(`status.json updated (${status.items.length} items, ${status.awaiting} awaiting approval)`);
