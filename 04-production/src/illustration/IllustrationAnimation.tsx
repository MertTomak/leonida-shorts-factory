// Illustration-style animation engine (data.styleObj === "illustration").
// Each scene: background + main drawing + 1-2 stickers + top title/counter; accuracy row on top, two-tone karaoke captions at the bottom,
// 2D Leo and Nida in the corners (no watermark, owner's decision 03.12.2026). Short transitions (whip / punch / color flash, 6-8 frames), constant light motion inside a scene.
// Voiceover, karaoke timing, music ducking and the effects system reuse the old style's infrastructure.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MusicLayer } from "../shared/Music";
import { SoundLayer } from "../shared/Sounds";
import { SPEECH_MUSIC_VOLUME, SFX_MUSIC_VOLUME, DEFAULT_SPEECH_VOLUME, illustrationSoundPlan, type Speech } from "../shared/soundPlan";
import { voicedChunks } from "../animation/KineticCaption";
import type { AnimationData, IllScene, IllSticker, SpeechMoment, VoiceoverPlan } from "../types";
import { VerdictRow, TwoToneCaption, ClosingCard, Sticker, TopStrip, textWidth, useFontReady } from "./components";
import { upper } from "../brand/tokens";
import { Leo2D, Nida2D, type MascotPose } from "./mascots";
import { SCENE_DRAWINGS } from "./scenes";
import { P, BG_COLORS, clampOpts, sway } from "./base";
import { Background } from "./backgrounds";
import { NotebookClosingCard } from "./notebook";
import "../brand/fonts";

const TRANSITION_ORDER = ["whip", "punch", "flash"] as const;
// Closing card drawings: "closing-card" (first pilot: ticked list) and "closing-notebook" (Leonida Guide notebook)
export const CLOSING_DRAWINGS = ["closing-card", "closing-notebook"];
const isClosing = (s?: { drawing: string }) => !!s && CLOSING_DRAWINGS.includes(s.drawing);
const CAPTION_MAX = 26; // characters: at most 2 lines with the wide font

type TimedScene = Omit<IllScene, "start"> & { start: number; end: number; transitionType: "whip" | "punch" | "flash"; v: number[] };

// Frame of a word in the speech
const momentFrame = (plan: VoiceoverPlan | undefined, moment: SpeechMoment, fps: number): number | undefined => {
  const s = plan?.lines.find((x) => x.no === moment.line);
  if (!s) return undefined;
  const k = s.words[Math.min(moment.word ?? 0, s.words.length - 1)];
  return Math.round(k.start * fps);
};

// Scene times: start tied to a word (with voiceover), otherwise equal split within the section
export const sceneTimes = (scenes: IllScene[], plan: VoiceoverPlan | undefined, sectionStarts: number[], total: number, fps: number): TimedScene[] => {
  const starts = scenes.map((s, i) => {
    if (i === 0) return 0;
    const moment = s.start && plan ? momentFrame(plan, s.start, fps) : undefined;
    if (moment !== undefined) return moment - Math.round(0.12 * fps);
    const sameSection = scenes.filter((x) => x.section === s.section);
    const order = sameSection.indexOf(s);
    const b0 = sectionStarts[s.section] ?? 0;
    const b1 = sectionStarts[s.section + 1] ?? total;
    return Math.round(b0 + ((b1 - b0) * order) / sameSection.length);
  });
  return scenes.map((s, i) => {
    const start = starts[i];
    const v = (s.hits ?? []).map((x) => (typeof x === "number" ? Math.round(x * fps) : (momentFrame(plan, x, fps) ?? start + fps) - start));
    return { ...s, start, end: starts[i + 1] ?? total, transitionType: s.transition ?? TRANSITION_ORDER[(i - 1 + 3) % 3], v };
  });
};

const stickerFrame = (st: NonNullable<IllScene["stickers"]>[number], sceneStart: number, plan: VoiceoverPlan | undefined, fps: number) => {
  if (st.moment) {
    const a = momentFrame(plan, st.moment, fps);
    if (a !== undefined) return a - sceneStart;
  }
  return Math.round((st.delay ?? 0.4) * fps);
};

// ---------- Sticker duration check (automatic, every scene) ----------
// Each sticker must stay fully visible for at least STICKER_MIN seconds after its entry animation ends (9 frames) until the scene ends
// (4 frames earlier if the next transition is a whip). If the rule breaks, production stops and reports which sticker stayed how long.
export const STICKER_MIN = 1.5;
const checked = new Set<string>();
export const stickerTimeCheck = (scenes: TimedScene[], plan: VoiceoverPlan | undefined, fps: number, minimum = STICKER_MIN) => {
  const keyName = JSON.stringify(scenes.map((s) => [s.start, s.end, s.stickers]));
  if (checked.has(keyName)) return;
  const errors: string[] = [];
  scenes.forEach((s, i) => {
    const nextItem = scenes[i + 1];
    const visibleEnd = s.end - (nextItem && nextItem.transitionType === "whip" ? 4 : 0);
    (s.stickers ?? []).forEach((st) => {
      const full = s.start + stickerFrame(st, s.start, plan, fps) + 9;
      const sec = (visibleEnd - full) / fps;
      if (sec < minimum) errors.push(`scene ${i + 1} (${s.drawing}) "${st.text}": fully visible for ${sec.toFixed(2)} sec (at least ${minimum} sec)`);
    });
  });
  if (errors.length) throw new Error(`Sticker duration check failed:\n${errors.join("\n")}`);
  checked.add(keyName);
};

// ---------- Mascot layout and roles ----------
// Each scene uses its own layout (by drawing name); at the start of a scene the mascots glide to their new spots in 12 frames.
// dir: 1 faces right, -1 faces left. pointer: who ("speaking" = whoever is speaking now, or spoke last) points at the target.
type MascotSpot = { x: number; y: number; size: number; dir: 1 | -1 };
// followTarget: Nida points here while saying the "follow" line (during the hand wave)
// start: frames from the scene start; "button": the moment the buttons arrive on the closing card
type Marker = { who: "leo" | "nida" | "speaking"; target: [number, number]; start?: number | "button"; followTarget?: [number, number] };
type Layout = { leo: MascotSpot; nida: MascotSpot; pointer?: Marker };
const VB = { leo: { w: 320, h: 420, root: [168, 204] }, nida: { w: 340, h: 420, root: [228, 258] } } as const;
const CORNER: Layout = { leo: { x: 30, y: 1000, size: 220, dir: 1 }, nida: { x: 706, y: 1000, size: 236, dir: -1 } };
export const MASCOT_LAYOUT: Record<string, Layout> = {
  // hook: corners; Nida points at the notification on the phone
  "phone-notification": { ...CORNER, pointer: { who: "nida", target: [470, 760], start: 10 } },
  // swap places: Nida on the left, Leo on the right
  "gamepad-hourglass": { leo: { x: 740, y: 1010, size: 206, dir: -1 }, nida: { x: 36, y: 1000, size: 226, dir: 1 } },
  // Nida points at the frozen screen, Leo behind on the left
  "monitor-frozen": { leo: { x: 34, y: 1050, size: 186, dir: 1 }, nida: { x: 712, y: 1000, size: 230, dir: -1 }, pointer: { who: "nida", target: [470, 800], start: 6 } },
  "patch-repair": { leo: { x: 30, y: 1010, size: 212, dir: 1 }, nida: { x: 716, y: 1010, size: 222, dir: -1 } },
  // Leo points at the scanner while speaking
  "source-search": { leo: { x: 30, y: 1000, size: 220, dir: 1 }, nida: { x: 730, y: 1040, size: 206, dir: -1 }, pointer: { who: "leo", target: [480, 760], start: 4 } },
  // map: Leo on the right points at the barrier where the route stops; Nida on the left
  "map-blocker": { leo: { x: 726, y: 990, size: 214, dir: -1 }, nida: { x: 34, y: 1030, size: 212, dir: 1 }, pointer: { who: "leo", target: [600, 1000], start: 8 } },
  // task list: both side by side bottom left, the speaker points at the list (the sticker stays bottom right)
  "task-list": { leo: { x: 36, y: 1030, size: 196, dir: 1 }, nida: { x: 236, y: 1050, size: 208, dir: 1 }, pointer: { who: "speaking", target: [500, 760], start: 2 } },
  // crash: both bottom right, Nida points at the floppy (autosave)
  "monitor-crash-record": { leo: { x: 590, y: 1100, size: 160, dir: -1 }, nida: { x: 752, y: 1016, size: 200, dir: -1 }, pointer: { who: "nida", target: [690, 860], start: 30 } },
  "weather-npc": { leo: { x: 30, y: 1010, size: 206, dir: 1 }, nida: { x: 722, y: 1000, size: 220, dir: -1 }, pointer: { who: "nida", target: [700, 560], start: 6 } },
  // closing: Leo right of the heading; Nida left of the buttons points at SAVE (buttons and the question label align right)
  "closing-card": { leo: { x: 774, y: 236, size: 142, dir: -1 }, nida: { x: 8, y: 984, size: 156, dir: 1 }, pointer: { who: "nida", target: [250, 1066], start: "button", followTarget: [700, 1066] } },
  // ---- Leonida Guide identity (illTheme "guide") ----
  // hook: Leo bottom left, Nida bottom right points at the big notification
  "notification-wave": { leo: { x: 30, y: 1040, size: 200, dir: 1 }, nida: { x: 744, y: 1030, size: 206, dir: -1 }, pointer: { who: "nida", target: [420, 860], start: 12 } },
  // paper map: Leo on the right points at the barrier, Nida on the left (on the coast)
  "paper-map-blocker": { leo: { x: 740, y: 990, size: 206, dir: -1 }, nida: { x: 40, y: 1040, size: 206, dir: 1 }, pointer: { who: "leo", target: [586, 1040], start: 8 } },
  "weather-npc-street": { leo: { x: 30, y: 1010, size: 206, dir: 1 }, nida: { x: 730, y: 1000, size: 214, dir: -1 }, pointer: { who: "nida", target: [700, 560], start: 6 } },
  // notebook: Leo and Nida hold the page from the bottom corners; when the buttons arrive Nida points at SAVE, and at FOLLOW while saying "follow"
  "closing-notebook": { leo: { x: 0, y: 790, size: 150, dir: 1 }, nida: { x: 744, y: 782, size: 160, dir: -1 }, pointer: { who: "nida", target: [250, 1070], start: "button", followTarget: [640, 1070] } },
};
const getLayout = (s: TimedScene | undefined): Layout => (s ? MASCOT_LAYOUT[s.drawing] ?? CORNER : CORNER);

// The mascot's on-screen rectangle (for the sticker collision check)
const mascotBox = (who: "leo" | "nida", y: MascotSpot) => ({ x0: y.x, y0: y.y, x1: y.x + y.size, y1: y.y + (y.size * VB[who].h) / VB[who].w });

// Pointing angle: arm/wing rotation (degrees). Nida's arm rests at 61° down-forward, Leo's wing at 162.6° backward.
const pointerAngle = (who: "leo" | "nida", y: MascotSpot, target: [number, number]) => {
  const v = VB[who];
  const o = y.size / v.w;
  const px = y.x + (y.dir === 1 ? v.root[0] : v.w - v.root[0]) * o;
  const py = y.y + v.root[1] * o;
  const a = (Math.atan2(target[1] - py, (target[0] - px) * y.dir) * 180) / Math.PI;
  // When Nida points up, the angle is capped at -30° so the arm doesn't end up behind the jaw
  if (who === "nida") return Math.max(-30, Math.min(60, a)) - 61;
  let r = Math.max(-40, Math.min(50, a)) - 162.6;
  while (r > 0) r -= 360;
  while (r <= -360) r += 360;
  return r;
};

// ---------- Mascot layer ----------
const speechAmplitude = (frame: number, speeches: Speech[], who: "leo" | "nida") => {
  for (const k of speeches) {
    if (k.who !== who || frame < k.frameNo || frame >= k.frameNo + k.duration) continue;
    const z = k.envelope ?? [];
    const i = frame - k.frameNo;
    const g = ((z[i - 1] ?? 0) + (z[i] ?? 0) + (z[i + 1] ?? 0)) / 3;
    return { g: Math.min(1, g * 1.6), local: i, duration: k.duration };
  }
  return undefined;
};
const TRANSITION_FRAMES = 12;
const MascotLayer: React.FC<{ frame: number; speeches: Speech[]; scenes: TimedScene[]; waveHand: boolean; buttonNo: number }> = ({ frame, speeches, scenes, waveHand, buttonNo }) => {
  const no = Math.max(0, scenes.findIndex((s) => frame >= s.start && frame < s.end));
  const scene = scenes[no];
  const now = getLayout(scene);
  const once = no > 0 ? getLayout(scenes[no - 1]) : now;
  const g = scene && no > 0 ? interpolate(frame, [scene.start, scene.start + TRANSITION_FRAMES], [0, 1], { ...clampOpts, easing: Easing.inOut(Easing.cubic) }) : 1;
  const mix = (a: MascotSpot, b: MascotSpot) => ({ x: a.x + (b.x - a.x) * g, y: a.y + (b.y - a.y) * g, size: a.size + (b.size - a.size) * g, dir: a.dir + (b.dir - a.dir) * g });

  // pointer: with "speaking" it follows the speaking order in the scene (8-frame transition)
  const pointing = (who: "leo" | "nida"): number => {
    const is = now.pointer;
    if (!is || !scene) return 0;
    const start = scene.start + (is.start === "button" ? (scene.v[buttonNo] ?? 90) : (is.start ?? 8));
    if (frame < start) return 0;
    const entry = interpolate(frame, [start, start + 8], [0, 1], clampOpts);
    if (is.who !== "speaking") return is.who === who ? entry : 0;
    const inside = speeches.filter((k) => k.frameNo + k.duration > scene.start && k.frameNo < scene.end);
    if (!inside.length) return 0;
    let i = 0;
    for (let j = 0; j < inside.length; j++) if (frame >= inside[j].frameNo) i = j;
    const su = inside[i];
    const instant = Math.max(start, su.frameNo);
    const r = interpolate(frame, [instant, instant + 8], [0, 1], clampOpts);
    if (su.who === who) return Math.min(entry, i === 0 || inside[i - 1].who === who ? 1 : r);
    if (i > 0 && inside[i - 1].who === who) return 1 - r;
    return 0;
  };

  const crop = (phaseOffset: number) => {
    const p = (frame + phaseOffset) % 100;
    return p < 3 ? 1 - Math.abs(p - 1.5) / 1.5 : 0;
  };
  const single = (who: "leo" | "nida") => {
    const place = mix(once[who], now[who]);
    const k = speechAmplitude(frame, speeches, who);
    const entry = interpolate(frame, who === "leo" ? [2, 12] : [8, 18], [0, 1], { ...clampOpts, easing: Easing.out(Easing.back(1.8)) });
    const jumping = k ? Math.abs(Math.sin(k.local / 4)) * 16 * Math.min(1, k.g + 0.3) : Math.abs(sway(frame, 46, 3, who === "leo" ? 0 : 1.5));
    const wobble = k ? Math.sin(k.local / 5) * 4 : sway(frame, 80, 1.2, who === "leo" ? 0 : 2);
    const waving = waveHand && who === "nida";
    const arm = k ? 0.55 + 0.25 * Math.sin(k.local / 6) : waving ? 1 : 0.05;
    const baseAngle = who === "nida" ? -arm * 110 + (waving ? Math.sin(frame / 4) * 18 : 0) : -arm * 70;
    // pointing: no pointing while waving (if the layout has followTarget, it points at the FOLLOW button at that moment)
    const follow = waving && who === "nida" && now.pointer?.who === "nida" ? now.pointer.followTarget : undefined;
    const b = follow ? 1 : waving ? 0 : pointing(who);
    const target = follow ?? now.pointer?.target;
    const targetAngle = target && b > 0 ? pointerAngle(who, now[who], target) + Math.sin(frame / 7) * 3 : baseAngle;
    const pose: MascotPose = {
      mouth: k ? k.g : 0,
      crop: crop(who === "leo" ? 0 : 47),
      arm,
      armAngle: baseAngle + (targetAngle - baseAngle) * b,
      extend: b,
    };
    return (
      <div key={who} style={{ position: "absolute", left: place.x, top: place.y, translate: `0px ${(1 - entry) * 400 - jumping}px`, rotate: `${wobble}deg`, transformOrigin: "50% 100%" }}>
        <div style={{ scale: `${place.dir} 1`, filter: `drop-shadow(0px 8px 0px ${P.night})` }}>
          {who === "leo" ? <Leo2D size={place.size} pose={pose} /> : <Nida2D size={place.size} pose={pose} />}
        </div>
      </div>
    );
  };
  return (
    <>
      {single("leo")}
      {single("nida")}
    </>
  );
};

// ---------- Sticker placement: avoid the mascots ----------
// Sticker box estimate (text measured on canvas); on collision it moves to free space with the smallest shift (shrinking up to 20% if needed).
type Box = { x0: number; y0: number; x1: number; y1: number };
const STICKER_AREA = { x0: 40, x1: 940, y0: 440, y1: 1300 };
const stickerSize = (st: IllSticker, scaleK: number) => {
  const size = (st.size ?? 64) * scaleK;
  const textLabel = textWidth(upper(st.text), "'Barlow Condensed'", 900, size, 0.5);
  const bottomSize = Math.max(28, Math.round(size * 0.42));
  const bottom = st.bottom ? textWidth(st.bottom, "Inter", 800, bottomSize) : 0;
  const w = 12 + 52 + (st.icon ? size * 0.85 + 14 : 0) + Math.max(textLabel, bottom) + 8;
  const h = 12 + (st.bottom ? 22 : 14) + size + (st.bottom ? bottomSize * 1.15 + 4 : 0) + 10;
  return { w, h };
};
const intersects = (a: Box, b: Box, margin = 0) => a.x0 < b.x1 + margin && a.x1 > b.x0 - margin && a.y0 < b.y1 + margin && a.y1 > b.y0 - margin;
const layoutCache = new Map<string, { x: number; y: number; scaleK: number }[]>();
export const stickerSpots = (stickers: IllSticker[], blockers: Box[]) => {
  const keyName = JSON.stringify([stickers, blockers]);
  const saved = layoutCache.get(keyName);
  if (saved) return saved;
  const filled: Box[] = [];
  const result = stickers.map((st) => {
    let best = { x: st.x, y: st.y, scaleK: 1 };
    let bestCost = Infinity;
    for (const scaleK of [1, 0.9, 0.8]) {
      const { w, h } = stickerSize(st, scaleK);
      for (let dy = -700; dy <= 300; dy += 10) {
        for (let dx = -500; dx <= 500; dx += 10) {
          const cost = Math.abs(dx) + 1.4 * Math.abs(dy) + (1 - scaleK) * 3000;
          if (cost >= bestCost) continue;
          const x = st.x + dx;
          const y = st.y + dy;
          const k = { x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 };
          if (k.x0 < STICKER_AREA.x0 || k.x1 > STICKER_AREA.x1 || k.y0 < STICKER_AREA.y0 || k.y1 > STICKER_AREA.y1) {
            // outside the area is only allowed at the original position (the data may have put it there on purpose)
            if (dx !== 0 || dy !== 0 || scaleK !== 1) continue;
          }
          if (blockers.some((e) => intersects(k, e, 14)) || filled.some((e) => intersects(k, e, 10))) continue;
          bestCost = cost;
          best = { x, y, scaleK };
        }
      }
    }
    const { w, h } = stickerSize(st, best.scaleK);
    filled.push({ x0: best.x - w / 2, x1: best.x + w / 2, y0: best.y - h / 2, y1: best.y + h / 2 });
    return best;
  });
  layoutCache.set(keyName, result);
  return result;
};

// ---------- Single scene ----------
const Scene: React.FC<{ s: TimedScene; frame: number; fps: number; data: AnimationData; plan?: VoiceoverPlan }> = ({ s, frame, fps, data, plan }) => {
  useFontReady();
  const t = frame - s.start;
  const layout = getLayout(s);
  const blockers = s.mascot === "none" ? [] : [mascotBox("leo", layout.leo), mascotBox("nida", layout.nida)];
  const duration = s.end - s.start;
  // 4% slow zoom across the scene (camera)
  const cam = 1 + 0.04 * Math.min(1, Math.max(0, t / Math.max(1, duration)));
  const Drawing = SCENE_DRAWINGS[s.drawing];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: String(cam), transformOrigin: "50% 45%" }}>
        {s.bg.type !== "map" && s.bg.type !== "paper-map" ? <Background bg={s.bg} t={t} /> : null}
        {Drawing ? <Drawing t={t} duration={duration} v={s.v} bigHeading={s.bigHeading} theme={data.illTheme} /> : null}
        {s.drawing === "closing-card" && data.closingCard ? (
          <ClosingCard
            t={t}
            heading={data.closingCard.heading}
            lines={data.closingCard.lines}
            ticks={s.v.slice(0, data.closingCard.lines.length)}
            buttonStart={s.v[data.closingCard.lines.length] ?? 3 * fps}
            questionStart={s.v[data.closingCard.lines.length + 1] ?? 5 * fps}
            question={data.closing.question}
            followSub={data.closingCard.followSub}
            verdict={data.verdict}
            note={data.verdictNoteShort ?? data.verdictNote}
            footnote={data.closingCard.footnote}
            questionRight={layout.nida.x < 150 && layout.nida.y > 900}
          />
        ) : null}
      </AbsoluteFill>
      {/* notebook closing is independent of the camera: the zoom must not cross the right edge (x <= 880) */}
      {s.drawing === "closing-notebook" && data.closingCard ? (
        <NotebookClosingCard
          t={t}
          heading={data.closingCard.heading}
          lines={data.closingCard.lines}
          ticks={s.v.slice(0, data.closingCard.lines.length)}
          buttonStart={s.v[data.closingCard.lines.length] ?? 3 * fps}
          questionStart={s.v[data.closingCard.lines.length + 1] ?? 5 * fps}
          question={data.closing.question}
          followSub={data.closingCard.followSub}
          verdict={data.verdict}
          note={data.verdictNoteShort ?? data.verdictNote}
          footnote={data.closingCard.footnote}
        />
      ) : null}
      {/* top title and stickers are independent of the camera (text doesn't shake) */}
      {!s.bigHeading ? <TopStrip heading={s.heading} counter={s.counter} t={t} /> : null}
      {(s.stickers ?? []).map((st, i) => {
        const place = stickerSpots(s.stickers ?? [], blockers)[i];
        return (
          <div key={i} style={{ position: "absolute", left: place.x, top: place.y, scale: String(place.scaleK), transformOrigin: "0px 0px" }}>
            <Sticker s={{ ...st, x: 0, y: 0 }} t={t} start={stickerFrame(st, s.start, plan, fps)} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const IllustrationAnimation: React.FC<{ data: AnimationData; sectionStarts: number[] }> = ({ data, sectionStarts }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const plan = data.dialogue && data.sounds?.voiceover ? data.voiceoverPlan : undefined;
  const scenes = sceneTimes(data.scenes ?? [], plan, sectionStarts, durationInFrames, fps);

  const speeches: Speech[] = plan
    ? plan.lines.map((s) => ({ frameNo: Math.round(s.start * fps), duration: Math.round(s.duration * fps), who: s.who, file: s.file, vol: data.sounds?.speechVolume ?? DEFAULT_SPEECH_VOLUME, envelope: s.envelope, note: `${s.no}. ${s.who === "leo" ? "Leo" : "Nida"}: ${s.text}` }))
    : [];

  // sound: whoosh on transitions, pop on sticker entry, ding on the closing card, blip on closing ticks and buttons
  const closing = scenes.find(isClosing);
  stickerTimeCheck(scenes, plan, fps);
  const soundPlan = illustrationSoundPlan({
    fps,
    transitions: scenes.slice(1).map((s) => s.start),
    pops: scenes.flatMap((s) => (s.stickers ?? []).map((st) => s.start + stickerFrame(st, s.start, plan, fps))),
    ding: closing?.start,
    blips: closing ? closing.v.map((v) => closing.start + v) : [],
    settings: data.sounds,
    speeches,
  });
  const hasSound = !!(data.sounds?.sfx || speeches.length);
  const musicVolume = data.musicVolume ?? (hasSound ? SFX_MUSIC_VOLUME : undefined);

  // visible scenes and transitions
  const layers: React.ReactNode[] = [];
  scenes.forEach((s, i) => {
    const nextItem = scenes[i + 1];
    const entryMargin = s.transitionType === "whip" && i > 0 ? 4 : 0;
    const exitMargin = nextItem && nextItem.transitionType === "whip" ? 4 : 0;
    if (frame < s.start - entryMargin || frame >= s.end + exitMargin) return;
    let styleObj: React.CSSProperties = {};
    if (i > 0 && frame < s.start + 8) {
      if (s.transitionType === "whip") {
        const x = interpolate(frame, [s.start - 4, s.start + 4], [1080, 0], { ...clampOpts, easing: Easing.out(Easing.cubic) });
        styleObj = { transform: `translateX(${x}px) skewX(${(-x / 1080) * 10}deg)` };
      } else if (s.transitionType === "punch") {
        styleObj = { scale: String(interpolate(frame, [s.start, s.start + 8], [1.3, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) })) };
      }
    }
    if (nextItem && nextItem.transitionType === "whip" && frame >= nextItem.start - 4) {
      const x = interpolate(frame, [nextItem.start - 4, nextItem.start + 4], [0, -1080], { ...clampOpts, easing: Easing.in(Easing.cubic) });
      styleObj = { transform: `translateX(${x}px) skewX(${(-x / 1080) * 10}deg)` };
    }
    layers.push(
      <AbsoluteFill key={i} style={styleObj}>
        <Scene s={s} frame={frame} fps={fps} data={data} plan={plan} />
      </AbsoluteFill>,
    );
  });
  const currentOne = scenes.find((s) => frame >= s.start && frame < s.end) ?? scenes[scenes.length - 1];
  const flash = currentOne && currentOne.start > 0 && currentOne.transitionType !== "whip" ? interpolate(frame, [currentOne.start, currentOne.start + 7], [currentOne.transitionType === "flash" ? 0.85 : 0.6, 0], clampOpts) : 0;
  const flashColor = currentOne?.transitionType === "flash" ? BG_COLORS[currentOne.bg.color ?? "purple"][0] : "#FFFFFF";

  // caption chunks
  const chunks = plan ? voicedChunks(plan.lines, [...sectionStarts.slice(1), durationInFrames], fps, CAPTION_MAX) : [];

  const waveHand = !!(closing && frame >= closing.start && speeches.some((k) => k.who === "nida" && frame >= k.frameNo && frame < k.frameNo + k.duration && k.note.includes("follow")));
  const verdictVisible = !isClosing(currentOne);

  return (
    <AbsoluteFill style={{ background: P.night }}>
      <MusicLayer music={data.music} vol={musicVolume} speeches={speeches} low={data.sounds?.musicLow ?? SPEECH_MUSIC_VOLUME} />
      <SoundLayer plan={soundPlan} />
      {layers}
      {flash > 0 ? <AbsoluteFill style={{ background: flashColor, opacity: flash }} /> : null}
      {currentOne?.mascot === "none" ? null : <MascotLayer frame={frame} speeches={speeches} scenes={scenes} waveHand={waveHand} buttonNo={data.closingCard?.lines.length ?? 0} />}
      {/* accuracy row: every scene (on the closing card the badge sits inside the card) */}
      <VerdictRow verdict={data.verdict} note={data.verdictNoteShort ?? data.verdictNote} opacityK={verdictVisible ? 1 : interpolate(frame, [closing?.start ?? 0, (closing?.start ?? 0) + 6], [1, 0], clampOpts)} />
      {plan ? <TwoToneCaption chunks={chunks} frame={frame} fps={fps} accents={data.accentWords ?? []} tip={(data.speakerHint ?? "dot") === "dot"} /> : null}
      {data.sample ? (
        <div style={{ position: "absolute", top: 140, left: 300, background: P.yellow, color: P.night, fontFamily: "Barlow Condensed", fontWeight: 800, fontSize: 28, padding: "4px 14px", border: `4px solid ${P.night}` }}>SAMPLE · NOT VERIFIED</div>
      ) : null}
    </AbsoluteFill>
  );
};
