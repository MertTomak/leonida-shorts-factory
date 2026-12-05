// Leonida Guide voiceover: reads the dialogue lines in the animation data with a free built-in macOS voice (VOICE below).
// Usage: node scripts/synthesizeVoice.mjs <data.json> [--contentId <name>]
// produce.mjs runs this automatically in the animation flow when the data has "dialogue".
//
// Each line: say -v <VOICE> -r <rate> → ffmpeg (pitch per character, leading/trailing silence trimmed, peak -3 dBFS)
// → public/voiceover/<contentId>/NN-who.wav (44.1 kHz mono). Line lengths are measured, section lengths follow the audio,
// each word's time inside the line is spread in proportion to its syllable count, and each frame's voice amplitude (0-1) is extracted.
// Result: public/voiceover/<contentId>/time.json (Animation.tsx receives it as data.voiceoverPlan).
// The wavs are also copied to voice-tests/<contentId without the date prefix>/ so they can be listened to.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const FPS = 30;

// ---------- settings ----------
export const VOICE = "Samantha"; // the original Turkish channel used "Yelda"
export const CHARACTER = {
  nida: { speed: 185, pitch: 1.12 }, // higher pitch
  leo: { speed: 175, pitch: 0.84 }, // deeper pitch
};
const PEAK_DB = -3; // peak level of each line (dBFS); stays under -1 dB in the mix with music and effects
const GAP = 0.3; // gap between lines in the same section (sec)
const TOP_MARGIN = { hook: 0.5, other: 0.45 }; // between section start and the first line (hook: the mascots bounce in)
const END_MARGIN = { other: 0.6, closing: 1.6 }; // breathing room after the last line (closing: music ends at 1.5 sec, the call stays on screen)
const MIN_SIZE = { hook: 3, whyItMatters: 3, step: 5, closing: 5 }; // minimum section length (sec)
const TOTAL = { minimum: 20, most: 45 };
// The optional data field "voiceoverTime" overrides the defaults above per content (for short news videos).
// { hookStart, start, lineSpacing, end, closingEnd, minimum: { hook, whyItMatters, step, closing }, totalMin } — fields left out keep the default.
const timing = (z = {}) => ({
  gapSize: z.lineSpacing ?? GAP,
  startMargin: { hook: z.hookStart ?? TOP_MARGIN.hook, other: z.start ?? TOP_MARGIN.other },
  endMargin: { other: z.end ?? END_MARGIN.other, closing: z.closingEnd ?? END_MARGIN.closing },
  minimum: { ...MIN_SIZE, ...(z.minimum ?? {}) },
  totalMin: z.totalMin ?? TOTAL.minimum,
});

const sec = (x) => Math.round(x * 1000) / 1000;
const frameNo = (x) => Math.round(x * FPS);

// Syllable count: number of vowel groups; approximate reading for vowel-less abbreviations and digits
const VOWELS = /[aeiouyıöüâîû]+/giu;
const syllables = (word) => {
  const k = word.replace(/[^\p{L}\p{N}]/gu, "");
  if (!k) return 0;
  const vowel = (k.match(VOWELS) ?? []).length;
  if (vowel) return vowel;
  if (/^\p{N}+$/u.test(k)) return k.length * 2; // "15" → fif-teen, "2" → roughly two
  return k.length; // "NPC" → en-pee-see
};
// Short pause allowance after punctuation (in syllables)
const stop = (word, end) => (end ? 0 : /[.!?]$/.test(word) ? 1.4 : /[,:;]$/.test(word) ? 0.9 : 0);

// Word times (fallback path): proportional to syllables within the line. If pronunciation and text have the same word count, the pronunciation's syllables are used;
// otherwise the pronunciation's total syllables are mapped onto the text words in proportion to their own syllable estimates.
const wordTimes = (text, pronunciation, start, duration) => {
  const mk = text.split(/\s+/).filter(Boolean);
  const ok = (pronunciation ?? text).split(/\s+/).filter(Boolean);
  const wght = mk.map((k, i) => (ok.length === mk.length ? Math.max(1, syllables(ok[i])) : Math.max(1, syllables(k))) + stop(k, i === mk.length - 1));
  const total = wght.reduce((a, b) => a + b, 0);
  let t = 0;
  return mk.map((k, i) => {
    const b = start + (t / total) * duration;
    t += wght[i] - stop(k, i === mk.length - 1);
    const s = start + (t / total) * duration;
    t += stop(k, i === mk.length - 1);
    return { k, start: sec(b), end: sec(s) };
  });
};

// Audio alignment: if the silences inside the line (amplitude < 0.45, at least 5 frames) match the number of punctuated word boundaries,
// the line is split at those silences and each piece's words are spread by syllable ratio inside it. Otherwise null.
const SILENCE_THRESHOLD = 0.45;
const SILENCE_MIN = 5;
const silences = (envelope) => {
  const r = [];
  let start = -1;
  envelope.forEach((v, i) => {
    if (v < SILENCE_THRESHOLD) {
      if (start < 0) start = i;
    } else {
      if (start > 0 && i - start >= SILENCE_MIN) r.push([start, i]); // leading silence doesn't count
      start = -1;
    }
  });
  return r; // trailing silence (from start to the end) is not added
};
const alignedTimes = (text, pronunciation, start, duration, envelope) => {
  const mk = text.split(/\s+/).filter(Boolean);
  const limit = mk.map((k, i) => (i < mk.length - 1 && /[.,:;!?]$/.test(k) ? i + 1 : -1)).filter((i) => i > 0);
  const ss = silences(envelope);
  if (!limit.length || ss.length !== limit.length) return null;
  const parts = [];
  let previous = 0;
  let t0 = 0;
  limit.forEach((k, i) => {
    parts.push({ first: previous, end: k, t0, t1: ss[i][0] / FPS });
    previous = k;
    t0 = ss[i][1] / FPS;
  });
  parts.push({ first: previous, end: mk.length, t0, t1: duration });
  const ok = (pronunciation ?? text).split(/\s+/).filter(Boolean);
  const same = ok.length === mk.length;
  return parts.flatMap((p) => {
    const bald = mk.slice(p.first, p.end);
    const web = bald.map((k, j) => Math.max(1, syllables(same ? ok[p.first + j] : k)));
    const top = web.reduce((a, b) => a + b, 0);
    let t = 0;
    return bald.map((k, j) => {
      const b = start + p.t0 + (t / top) * (p.t1 - p.t0);
      t += web[j];
      return { k, start: sec(b), end: sec(start + p.t0 + (t / top) * (p.t1 - p.t0)) };
    });
  });
};

const ffprobeDuration = (file) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim());
const peakDb = (file) => {
  const r = execFileSync("sh", ["-c", `ffmpeg -hide_banner -i "${file}" -af volumedetect -f null - 2>&1`]).toString();
  return Number(r.match(/max_volume: (-?[\d.]+) dB/)[1]);
};
// Amplitude per frame (RMS, 0-1): the mascot's talking motion is tied to this
const extractEnvelope = (file) => {
  const r = execFileSync("sh", ["-c", `ffmpeg -hide_banner -i "${file}" -af "asetnsamples=n=${44100 / FPS}:p=0,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level" -f null - 2>&1`]).toString();
  const db = [...r.matchAll(/RMS_level=(-?[\d.]+|-inf)/g)].map((m) => (m[1] === "-inf" ? -120 : Number(m[1])));
  // -45 dB → 0, -12 dB → 1
  return db.map((d) => Math.round(Math.min(1, Math.max(0, (d + 45) / 33)) * 100) / 100);
};

export const synthesizeVoice = (data, contentId) => {
  const d = data.dialogue;
  if (!d) return undefined;
  const Z = timing(data.voiceoverTime);
  const dirName = `voiceover/${contentId}`;
  const target = join(root, "public", dirName);
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  const temp = join(target, "_ham");
  mkdirSync(temp, { recursive: true });

  const sectionDefs = [
    { name: "hook", type: "hook", lines: d.hook ?? [] },
    { name: "why it matters", type: "whyItMatters", lines: d.whyItMatters ?? [] },
    ...data.stepList.map((_, i) => ({ name: `step ${i + 1}`, type: "step", lines: d.stepList?.[i] ?? [] })),
    { name: "closing", type: "closing", lines: d.closing ?? [] },
  ];

  // 1) synthesize and process the lines
  let no = 0;
  const processed = sectionDefs.map((b) =>
    b.lines.map((s) => {
      no++;
      const name = `${String(no).padStart(2, "0")}-${s.who}`;
      const k = CHARACTER[s.who];
      if (!k) throw new Error(`Unknown speaker: ${s.who} (must be leo or nida)`);
      const rawPath = join(temp, `${name}.wav`);
      execFileSync("say", ["-v", VOICE, "-r", String(k.speed), "--file-format=WAVE", "--data-format=LEI16@22050", "-o", rawPath, s.pronunciation || s.text]);
      const gapW = join(temp, `${name}-pitch.wav`);
      // pitch: played via the sample rate, then the tempo is restored (speed is set with -r); silence trimmed; 6 ms soft edges
      execFileSync("ffmpeg", [
        "-y", "-hide_banner", "-loglevel", "error", "-i", rawPath, "-af",
        [
          `asetrate=${Math.round(22050 * k.pitch)}`, "aresample=44100", `atempo=${(1 / k.pitch).toFixed(6)}`,
          "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.01",
          "areverse", "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.03", "areverse",
          "afade=t=in:d=0.006", "areverse", "afade=t=in:d=0.02", "areverse",
        ].join(","),
        "-ac", "1", "-ar", "44100", gapW,
      ]);
      const benefit = PEAK_DB - peakDb(gapW);
      const end = join(target, `${name}.wav`);
      execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", gapW, "-af", `volume=${benefit.toFixed(2)}dB`, "-c:a", "pcm_s16le", "-ac", "1", "-ar", "44100", end]);
      return { ...s, file: `${dirName}/${name}.wav`, local: end, duration: ffprobeDuration(end), envelope: extractEnvelope(end) };
    }),
  );
  rmSync(temp, { recursive: true, force: true });

  // 2) section lengths and line times
  const sections = [];
  const lines = [];
  let t = 0;
  sectionDefs.forEach((b, bi) => {
    const start = t;
    let cursorMark = start + (b.type === "hook" ? Z.startMargin.hook : Z.startMargin.other);
    const ss = processed[bi];
    ss.forEach((s, i) => {
      if (i > 0) cursorMark += Z.gapSize;
      const sStart = frameNo(cursorMark) / FPS; // lines start on a frame boundary
      lines.push({
        no: lines.length + 1, section: b.name, who: s.who, text: s.text, ...(s.pronunciation ? { pronunciation: s.pronunciation } : {}),
        file: s.file, start: sec(sStart), end: sec(sStart + s.duration), duration: sec(s.duration),
        words: alignedTimes(s.text, s.pronunciation, sStart, s.duration, s.envelope) ?? wordTimes(s.text, s.pronunciation, sStart, s.duration),
        aligned: !!alignedTimes(s.text, s.pronunciation, sStart, s.duration, s.envelope), envelope: s.envelope,
      });
      cursorMark = sStart + s.duration;
    });
    let duration = (ss.length ? cursorMark : start) - start + (b.type === "closing" ? Z.endMargin.closing : Z.endMargin.other);
    duration = Math.max(duration, Z.minimum[b.type]);
    duration = frameNo(duration) / FPS;
    sections.push({ name: b.name, type: b.type, start: sec(start), end: sec(start + duration), duration: sec(duration) });
    t = start + duration;
  });
  // total length limits: under 20 sec (or voiceoverTime.totalMin) the closing is extended; over 45 sec it stops
  if (t < Z.totalMin) {
    const extra = frameNo(Z.totalMin - t) / FPS;
    const k = sections[sections.length - 1];
    k.end = sec(k.end + extra);
    k.duration = sec(k.duration + extra);
    t += extra;
  }
  if (t > TOTAL.most) throw new Error(`Voiceover video is ${t.toFixed(2)} sec: over the 45 sec limit. Shorten the dialogue.`);

  const plan = {
    vol: VOICE,
    character: CHARACTER,
    total: sec(t),
    durations: { hook: sections[0].duration, whyItMatters: sections[1].duration, stepList: sections.slice(2, -1).map((b) => b.duration), closing: sections[sections.length - 1].duration },
    sections,
    lines,
  };
  writeFileSync(join(target, "time.json"), JSON.stringify(plan, null, 1));

  // 3) listening copies
  const trial = join(root, "voice-tests", contentId.replace(/^\d{4}-\d{2}-\d{2}-/, ""));
  mkdirSync(trial, { recursive: true });
  // only old top-level wavs are deleted; subfolders (e.g. old/) are kept
  for (const f of readdirSync(trial).filter((a) => a.endsWith(".wav"))) rmSync(join(trial, f), { force: true });
  for (const f of readdirSync(target).filter((a) => a.endsWith(".wav"))) copyFileSync(join(target, f), join(trial, f));

  return plan;
};

// Prints the timeline as a readable table
export const writeTimeline = (plan) => {
  console.log(`Voiceover (${plan.vol}): total ${plan.total.toFixed(2)} sec`);
  for (const b of plan.sections) console.log(`  ${b.name.padEnd(13)} ${b.start.toFixed(2).padStart(6)} - ${b.end.toFixed(2).padStart(6)} sec (${b.duration.toFixed(2)} sec)`);
  for (const s of plan.lines) console.log(`  ${String(s.no).padStart(2)} ${s.who.padEnd(4)} ${s.start.toFixed(2).padStart(6)} - ${s.end.toFixed(2).padStart(6)}  ${s.text}${s.aligned ? "  (aligned to pauses)" : ""}`);
};

// run directly
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  const road = argv.find((a) => !a.startsWith("--") && argv[argv.indexOf(a) - 1] !== "--contentId");
  if (!road) {
    console.error("Usage: node scripts/synthesizeVoice.mjs <data.json> [--contentId <name>]");
    process.exit(1);
  }
  const contentId = argv.includes("--contentId") ? argv[argv.indexOf("--contentId") + 1] : basename(road, ".json");
  const plan = synthesizeVoice(JSON.parse(readFileSync(resolve(road), "utf8")).data, contentId);
  if (!plan) console.log("Data has no dialogue; voiceover skipped.");
  else writeTimeline(plan);
}
