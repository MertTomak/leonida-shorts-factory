// Leonida Guide production command.
// Usage: node scripts/produce.mjs <carousel|cheat|animation|list> <data.json> <output-dir> [options]
//   carousel  → card-01.png … card-NN.png + scroll-card-video.mp4 (YouTube Shorts)
//   cheat     → cheat-sheet.png + cheat-sheet-reels.mp4
//   animation → animation.mp4
//   list     → list-video.mp4 (neon map list Shorts)
// Options:
//   --image-only          skip the video for carousel and cheat sheet
//   --video-only           don't re-render the image (PNG) for carousel and cheat sheet, only the video
//   --no-music              no music in the video
//   --music-dir <path>    pick tracks from another folder instead of brand/music (for testing)
//
// Voiceover (animation only): if the data has "dialogue" and sounds.voiceover is true, scripts/synthesizeVoice.mjs runs first
// (macOS voice), the timeline is added to the props as voiceoverPlan and voiceover-timing.json is written to the output folder.
//
// Music: each video gets the track from brand/music that has gone unused the longest
// (never-used tracks first). Picks are logged in brand/music/usage.json.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeTimeline, synthesizeVoice } from "./synthesizeVoice.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const project = join(root, "..");
const argv = process.argv.slice(2);
const option = (name) => argv.includes(name);
const value = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
const [type, dataPath, outputPath] = argv.filter((a, i) => !a.startsWith("--") && argv[i - 1] !== "--music-dir");

if (!["carousel", "cheat", "animation", "list"].includes(type) || !dataPath || !outputPath) {
  console.error("Usage: node scripts/produce.mjs <carousel|cheat|animation|list> <data.json> <output-dir> [--image-only | --video-only] [--no-music] [--music-dir <path>]");
  process.exit(1);
}
const imageOnly = option("--image-only");
const videoOnly = option("--video-only");
if (imageOnly && videoOnly) {
  console.error("--image-only and --video-only can't be used together.");
  process.exit(1);
}
const noMusic = option("--no-music");
const musicDir = resolve(value("--music-dir") ?? join(project, "brand", "music"));
const output = resolve(outputPath);
mkdirSync(output, { recursive: true });

const data = JSON.parse(readFileSync(resolve(dataPath), "utf8"));
// If the animation has a photo, it is copied sharp (2400 px); other templates are unaffected.
execFileSync("node", [join(root, "scripts", "assets.mjs")], {
  stdio: "inherit",
  env: { ...process.env, PHOTO_FILE: type === "animation" ? [data.data?.photo?.file, ...(data.data?.photos ?? []).map((f) => f.file)].filter(Boolean).join(",") : "" },
});

// ---------- music pick ----------
const AUDIO_EXTS = [".mp3", ".wav", ".m4a", ".aac", ".ogg"];
const logPath = join(musicDir, "usage.json");

function pickMusic(verdict) {
  if (noMusic) return undefined;
  const parts = existsSync(musicDir)
    ? readdirSync(musicDir).filter((f) => AUDIO_EXTS.includes(extname(f).toLowerCase())).sort()
    : [];
  if (!parts.length) {
    console.warn(`WARNING: no music tracks in ${musicDir}, rendering the video without music.`);
    return undefined;
  }
  const record = existsSync(logPath) ? JSON.parse(readFileSync(logPath, "utf8")) : [];
  const video = join(relative(join(root, "output"), output), verdict);
  // If the same video is re-rendered its old entry is removed (one entry per video); the pick uses the earlier entries.
  const others = record.filter((r) => r.video !== video);
  const lastUsed = (p) => {
    const k = others.filter((r) => r.part === p).map((r) => r.time);
    return k.length ? Math.max(...k) : -1;
  };
  const selected = [...parts].sort((a, b) => lastUsed(a) - lastUsed(b))[0];
  others.push({ part: selected, time: Date.now(), date: new Date().toISOString(), video });
  writeFileSync(logPath, JSON.stringify(others, null, 2));
  const target = join(root, "public", "music");
  mkdirSync(target, { recursive: true });
  copyFileSync(join(musicDir, selected), join(target, selected));
  console.log(`Music: ${selected}`);
  return `music/${selected}`;
}

// ---------- voiceover (animation + dialogue) ----------
let voiceoverPlan;
if (type === "animation" && data.data?.dialogue && data.data?.sounds?.voiceover) {
  voiceoverPlan = synthesizeVoice(data.data, basename(dataPath, ".json"));
  writeTimeline(voiceoverPlan);
  const { lines, ...summary } = voiceoverPlan;
  writeFileSync(join(output, "voiceover-timing.json"), JSON.stringify({ ...summary, lines: lines.map(({ envelope, ...s }) => s) }, null, 2));
}

function writeProps(music) {
  const road = join(output, `temp_props_${Date.now()}.json`);
  writeFileSync(road, JSON.stringify({ data: { ...data.data, music, ...(voiceoverPlan ? { voiceoverPlan } : {}) } }));
  return road;
}

const remotion = (props, ...args) =>
  execFileSync("npx", ["remotion", ...args, `--props=${props}`, "--timeout=120000", "--log=error"], { cwd: root, stdio: "inherit" });

const imageProps = writeProps(undefined);
try {
  if (type === "carousel") {
    if (!videoOnly) {
      const temp = join(output, "temp_cards");
      rmSync(temp, { recursive: true, force: true });
      remotion(imageProps, "render", "CarouselCards", temp, "--sequence", "--image-format=png");
      for (const f of readdirSync(temp).sort()) {
        const no = Number(f.match(/(\d+)\.png$/)[1]) + 1;
        renameSync(join(temp, f), join(output, `card-${String(no).padStart(2, "0")}.png`));
      }
      rmSync(temp, { recursive: true, force: true });
    }
    if (!imageOnly) {
      const p = writeProps(pickMusic("scroll-card-video.mp4"));
      remotion(p, "render", "ScrollCardVideo", join(output, "scroll-card-video.mp4"), "--codec=h264");
      rmSync(p);
    }
  } else if (type === "cheat") {
    if (!videoOnly) remotion(imageProps, "still", "CheatSheet", join(output, "cheat-sheet.png"));
    if (!imageOnly) {
      const p = writeProps(pickMusic("cheat-sheet-reels.mp4"));
      remotion(p, "render", "CheatVideo", join(output, "cheat-sheet-reels.mp4"), "--codec=h264");
      rmSync(p);
    }
  } else if (type === "list") {
    const p = writeProps(pickMusic("list-video.mp4"));
    remotion(p, "render", "MapList", join(output, "list-video.mp4"), "--codec=h264");
    rmSync(p);
  } else {
    const p = writeProps(pickMusic("animation.mp4"));
    remotion(p, "render", "Animation", join(output, "animation.mp4"), "--codec=h264");
    rmSync(p);
  }
} finally {
  rmSync(imageProps, { force: true });
}
console.log(`Done: ${output}`);
