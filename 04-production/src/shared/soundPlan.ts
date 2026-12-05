// Sound plan: computes on which frame the effects and mascot mumbles play.
// Plain TypeScript (no React): can be run directly with Node 24 to print the timeline.
// Files come from brand/sfx; scripts/assets.mjs copies them to public/kit/sfx.

export type SfxType = "pop" | "blip" | "whoosh" | "ding" | "jump";
export type SoundEvent = { frameNo: number; type: SfxType; vol: number; note: string };
export type Mumble = { frameNo: number; duration: number; who: "leo" | "nida"; sourceStart: number; vol: number; note: string };
// Voiceover line (Leo/Nida, macOS voice): in frames, envelope = amplitude 0-1 per frame
export type Speech = { frameNo: number; duration: number; who: "leo" | "nida"; file: string; vol: number; envelope?: number[]; note: string };
export type SoundPlan = { sfx: SoundEvent[]; mumbles: Mumble[]; speeches: Speech[] };

export const SFX_FILE: Record<SfxType, string> = {
  pop: "kit/sfx/creatorshome-sharp-pop-328170.mp3",
  blip: "kit/sfx/alexzavesa-water-drop-notification-1-463596.mp3",
  whoosh: "kit/sfx/dragon-studio-simple-whoosh-382724.mp3",
  ding: "kit/sfx/dragon-studio-ding-sfx-472366.mp3",
  jump: "kit/sfx/freesound_community-cartoon-jump-6462.mp3",
};
// Effect file durations (seconds), for Sequence length
export const SFX_DURATION: Record<SfxType, number> = { pop: 1.02, blip: 1.02, whoosh: 0.58, ding: 1.7, jump: 1.78 };
// Silence at the start of the file (seconds): the event starts this much earlier so the audible moment lines up with the motion
export const SFX_DELAY: Record<SfxType, number> = { pop: 0, blip: 0.22, whoosh: 0.12, ding: 0, jump: 0 };
// Files have different levels: effect volume (default 0.5) is multiplied by these factors. Ding and whoosh are soft.
export const SFX_GAIN: Record<SfxType, number> = { pop: 0.9, blip: 1.1, whoosh: 0.7, ding: 0.7, jump: 0.8 };

export const MUMBLE_FILE = {
  nida: "kit/sfx/freesound_community-chipmunk-telephone-gibberish-1-99627.mp3",
  leo: "kit/sfx/freesound_community-cartoon-phone-voice-88637.mp3",
} as const;
// Mumble pieces (seconds in the source file): cut between silent gaps, each 0.6-0.9 sec
export const MUMBLE_CLIPS = {
  nida: [[0.1, 0.8], [0.9, 1.6], [4.3, 5.0], [5.7, 6.4], [7.1, 8.0]],
  leo: [[0.1, 0.75], [0.8, 1.4], [1.5, 2.1]],
} as const;
// Leo's file was recorded very quietly (peak -26 dB), Nida's peaks at 0 dB: factor to even out the levels
export const MUMBLE_GAIN = { nida: 0.6, leo: 16 } as const;

export const DEFAULT_SFX_VOLUME = 0.5;
export const DEFAULT_MUMBLE_VOLUME = 0.6;
export const SFX_MUSIC_VOLUME = 0.2; // music while effects or mumbles play
// Voiceover: music ducks to this level during speech, effects over speech are softened by this factor
export const SPEECH_MUSIC_VOLUME = 0.09;
export const DEFAULT_SPEECH_VOLUME = 1;
export const SPEECH_SFX_GAIN = 0.4;
const DUCK_IN = 0.2; // sec: music starts ducking this long before speech
const DUCK_OUT = 0.45; // sec: after speech the music returns to normal over this time
const DUCK_MERGE = 0.8; // sec: if the gap between speeches is shorter, music stays ducked (no pumping)

export type SoundSettings = {
  sfx?: boolean;
  mumbles?: boolean;
  sfxVolume?: number;
  mumbleVolume?: number;
  // Leo and Nida voiceover (with data.dialogue). When true, mumbles are off and music ducks during speech.
  voiceover?: boolean;
  speechVolume?: number; // 0-1, default 1 (files normalized to -3 dBFS peak)
  musicLow?: number; // music level during speech, default 0.09
};

// ---------- Animation ----------
// These values must match Scene3D.tsx and Animation.tsx (entry arc, pose tables, transition durations).
const LEO_IN = 3; // frame: Leo's entry arc starts
const NIDA_IN = 12; // frame: Nida's entry arc starts
const NIDA_POINT = [-0.15, 1.5, 0.6, 1.6, 2.5];
const NIDA_SWING = [0, 0.1, 0.1, 0.12, 0.45];
const LEO_JUMP_PERIOD = 7; // Leo's jump: |sin(frame / 7)|

export type AnimationSection = { start: number; end: number; name: string };

export const animationSoundPlan = (o: {
  fps: number;
  duration: number; // total frameNo
  sections: AnimationSection[]; // hook, why it matters, steps, closing (in order)
  photoBounds: number[]; // section starts where the photo changes (crossfade starts at b - 11)
  live?: { limits: number[]; pose: number[] };
  settings?: SoundSettings;
  speeches?: Speech[]; // voiceover lines (if any: no mumbles, sfx softened over speech)
}): SoundPlan => {
  const { fps, duration, sections, photoBounds, live, settings } = o;
  const speeches = o.speeches ?? [];
  const sfxVolume = settings?.sfxVolume ?? DEFAULT_SFX_VOLUME;
  const mumbleVolume = settings?.mumbleVolume ?? DEFAULT_MUMBLE_VOLUME;
  const sfx: SoundEvent[] = [];
  const add = (heard: number, type: SfxType, note: string) =>
    sfx.push({ frameNo: Math.max(0, Math.round(heard - SFX_DELAY[type] * fps)), type, vol: sfxVolume * SFX_GAIN[type], note });

  if (settings?.sfx) {
    if (live) {
      add(LEO_IN, "pop", "Leo enters");
      add(NIDA_IN, "pop", "Nida enters");
    }
    // section transitions: whoosh in the middle of the photo crossfade (section start) or at the panel entry
    for (const b of sections.slice(1)) {
      const photo = photoBounds.includes(b.start);
      add(b.start - 2, "whoosh", photo ? `photo transition → ${b.name}` : `section transition → ${b.name}`);
    }
    if (live) {
      // blip when Nida raises her arm to point or starts waving (pose transition within ±14 frames of the boundary)
      live.limits.forEach((s, k) => {
        const once = live.pose[k];
        const after = live.pose[k + 1];
        const pointer = NIDA_POINT[after] - NIDA_POINT[once] > 0.5;
        const shake = NIDA_SWING[after] - NIDA_SWING[once] > 0.2;
        if (pointer || shake) add(s + 9, "blip", shake ? "Nida waves" : "Nida points");
      });
      // closing: at the first takeoff after Leo's jump reaches full height (when |sin| crosses zero)
      const container = sections[sections.length - 1];
      const period = Math.PI * LEO_JUMP_PERIOD;
      let takeoff = Math.ceil((container.start + 14) / period) * period;
      // don't collide with the waving blip: at least 0.6 sec later
      const lastBlip = sfx.filter((e) => e.type === "blip").reduce((m, e) => Math.max(m, e.frameNo), -1e9);
      while (takeoff < lastBlip + SFX_DELAY.blip * fps + 0.6 * fps) takeoff += period;
      add(Math.round(takeoff), "jump", "Leo jumps");
    }
  }

  // an effect fully over speech (if its first audible 0.4 sec overlaps speech) is softened
  if (speeches.length) {
    for (const e of sfx) {
      const d0 = e.frameNo + SFX_DELAY[e.type] * fps;
      const d1 = d0 + 0.4 * fps;
      if (speeches.some((k) => d0 < k.frameNo + k.duration && d1 > k.frameNo)) {
        e.vol *= SPEECH_SFX_GAIN;
        e.note += " (over speech, softened)";
      }
    }
  }

  const mumbles: Mumble[] = [];
  if (settings?.mumbles && !speeches.length) {
    // busy ranges: the audible part of effects (first 0.5 sec) must not overlap a mumble
    const filled = sfx.map((e) => [e.frameNo, e.frameNo + Math.round((SFX_DELAY[e.type] + 0.5) * fps)]);
    const partNo = { leo: 0, nida: 0 };
    let order = 0; // Leo and Nida alternate
    for (const b of sections) {
      const length = b.end - b.start;
      const count = length >= 7 * fps ? 2 : 1;
      const locations = count === 2 ? [0.22, 0.62] : [0.3];
      for (const k of locations) {
        const who = order++ % 2 === 0 ? "leo" : "nida";
        const parts = MUMBLE_CLIPS[who];
        const p = parts[partNo[who]++ % parts.length];
        const durationFrames = Math.round((p[1] - p[0]) * fps);
        let start = Math.round(b.start + Math.max(0.8 * fps, length * k));
        const overlaps = (x: number) =>
          filled.some(([d0, d1]) => x < d1 + 3 && x + durationFrames > d0 - 3) || mumbles.some((m) => x < m.frameNo + m.duration + 0.4 * fps && x + durationFrames > m.frameNo - 0.4 * fps);
        while (overlaps(start) && start + durationFrames < b.end - 0.5 * fps) start += 3;
        // don't run past the section end or into the video's last 1.5 seconds
        if (start + durationFrames > b.end - 0.4 * fps || start + durationFrames > duration - 1.5 * fps || overlaps(start)) continue;
        mumbles.push({ frameNo: start, duration: durationFrames, who, sourceStart: p[0], vol: mumbleVolume * MUMBLE_GAIN[who], note: `${who === "leo" ? "Leo" : "Nida"} mumble (${b.name})` });
      }
    }
  }
  return { sfx: sfx.sort((a, b) => a.frameNo - b.frameNo), mumbles, speeches };
};

// ---------- Illustration-style animation ----------
// Effects map to scene events: whoosh on scene transitions, pop on sticker entry, ding on the closing card,
// blip on closing ticks and buttons. Effects over speech are softened (SPEECH_SFX_GAIN).
export const illustrationSoundPlan = (o: {
  fps: number;
  transitions: number[]; // scene starts (frames), except the first scene
  pops: number[]; // sticker entries (frames, absolute)
  ding?: number; // closing card entry
  blips?: number[]; // closing ticks / buttons
  settings?: SoundSettings;
  speeches?: Speech[];
}): SoundPlan => {
  const { fps, settings } = o;
  const speeches = o.speeches ?? [];
  const sfxVolume = settings?.sfxVolume ?? DEFAULT_SFX_VOLUME;
  const sfx: SoundEvent[] = [];
  const add = (heard: number, type: SfxType, note: string, gain = 1) =>
    sfx.push({ frameNo: Math.max(0, Math.round(heard - SFX_DELAY[type] * fps)), type, vol: sfxVolume * SFX_GAIN[type] * gain, note });
  if (settings?.sfx) {
    for (const g of o.transitions) if (g !== o.ding) add(g - 2, "whoosh", "scene transition");
    // no more than one pop at once (within 6 frames)
    let end = -1e9;
    for (const p of [...o.pops].sort((a, b) => a - b)) {
      if (p - end < 6) continue;
      add(p, "pop", "sticker entry", 0.75);
      end = p;
    }
    if (o.ding !== undefined) add(o.ding, "ding", "closing card");
    for (const b of o.blips ?? []) add(b, "blip", "closing tick / button", 0.7);
  }
  if (speeches.length) {
    for (const e of sfx) {
      const d0 = e.frameNo + SFX_DELAY[e.type] * fps;
      const d1 = d0 + 0.4 * fps;
      if (speeches.some((k) => d0 < k.frameNo + k.duration && d1 > k.frameNo)) {
        e.vol *= SPEECH_SFX_GAIN;
        e.note += " (over speech, softened)";
      }
    }
  }
  return { sfx: sfx.sort((a, b) => a.frameNo - b.frameNo), mumbles: [], speeches };
};

// Music ducking factor: 1 without speech, low/normal during speech; soft in and out
export const musicDuckLevel = (frame: number, fps: number, speeches: { frameNo: number; duration: number }[], normal: number, low: number) => {
  if (!speeches.length) return normal;
  // merge nearby speeches
  const intervals: [number, number][] = [];
  for (const k of [...speeches].sort((a, b) => a.frameNo - b.frameNo)) {
    const end = intervals[intervals.length - 1];
    if (end && k.frameNo - end[1] < DUCK_MERGE * fps) end[1] = Math.max(end[1], k.frameNo + k.duration);
    else intervals.push([k.frameNo, k.frameNo + k.duration]);
  }
  let ducking = 0;
  for (const [a, b] of intervals) {
    const g = interp(frame, a - DUCK_IN * fps, a, 0, 1);
    const c = 1 - interp(frame, b, b + DUCK_OUT * fps, 0, 1);
    ducking = Math.max(ducking, Math.min(g, c));
  }
  return normal + (low - normal) * ducking;
};
const interp = (x: number, x0: number, x1: number, y0: number, y1: number) => {
  const t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
  const y = t * t * (3 - 2 * t);
  return y0 + (y1 - y0) * y;
};

// ---------- Cheat sheet Reels ----------
export const cheatSoundPlan = (o: { fps: number; duration: number; photoCount: number; pulseStart: number; safe: boolean; settings?: SoundSettings }): SoundPlan => {
  const { fps, duration, photoCount, pulseStart, safe, settings } = o;
  const sfxVolume = settings?.sfxVolume ?? DEFAULT_SFX_VOLUME;
  const sfx: SoundEvent[] = [];
  const add = (heard: number, type: SfxType, note: string) =>
    sfx.push({ frameNo: Math.max(0, Math.round(heard - SFX_DELAY[type] * fps)), type, vol: sfxVolume * SFX_GAIN[type], note });
  if (settings?.sfx) {
    add(2, "ding", "SAVE plate");
    if (safe && photoCount > 1) {
      const crossSection = duration / photoCount;
      for (let i = 1; i < photoCount; i++) add(Math.round(crossSection * i), "whoosh", `photo transition ${i} → ${i + 1}`);
    }
    if (safe) add(pulseStart + Math.round(0.4 * fps), "blip", "SAVE pulse starts");
  }
  return { sfx, mumbles: [], speeches: [] };
};

// ---------- Cheat sheet Reels, illustration style ----------
// Pop on entries (one pop per 6 frames), blip on info notes, whoosh on scene transitions, ding on SAVEs.
export const cheatIllSoundPlan = (o: { fps: number; pops: number[]; blips: number[]; whooshes: number[]; dings: number[]; settings?: SoundSettings }): SoundPlan => {
  const { fps, settings } = o;
  const sfxVolume = settings?.sfxVolume ?? DEFAULT_SFX_VOLUME;
  const sfx: SoundEvent[] = [];
  const add = (heard: number, type: SfxType, note: string, gain = 1) =>
    sfx.push({ frameNo: Math.max(0, Math.round(heard - SFX_DELAY[type] * fps)), type, vol: sfxVolume * SFX_GAIN[type] * gain, note });
  if (settings?.sfx) {
    let end = -1e9;
    for (const p of [...o.pops].sort((a, b) => a - b)) {
      if (p - end < 6) continue;
      add(p, "pop", "entry", 0.75);
      end = p;
    }
    for (const b of o.blips) add(b, "blip", "note / button", 0.7);
    for (const w of o.whooshes) add(w, "whoosh", "transition");
    for (const d of o.dings) add(d, "ding", "SAVE");
  }
  return { sfx: sfx.sort((a, b) => a.frameNo - b.frameNo), mumbles: [], speeches: [] };
};

// Talking sway (head and body during mumbles or voiceover).
// Mumble: small head shake with a 0-1 sine envelope (old behavior). Voiceover (envelope given): head and body sway
// frame by frame with the voice amplitude; returns a slight forward lean (tilt) and arm/body motion (hand) over the line.
const TILT_TRANSITION = 6; // frames: the forward lean starts and ends softly
export const speechMotion = (frame: number, mumbles: { frameNo: number; duration: number; who: "leo" | "nida"; envelope?: number[] }[], who: "leo" | "nida") => {
  let tilt = 0;
  let hand = 0;
  let result = { startX: 0, startZ: 0, breathe: 0 };
  for (const m of mumbles) {
    if (m.who !== who) continue;
    if (m.envelope) {
      // the lean starts a little before the line and ends a little after (soft outside the window too)
      const e = Math.min(1, Math.max(0, (frame - (m.frameNo - TILT_TRANSITION)) / TILT_TRANSITION), Math.max(0, (m.frameNo + m.duration + TILT_TRANSITION - frame) / TILT_TRANSITION));
      tilt = Math.max(tilt, e * e * (3 - 2 * e));
    }
    if (frame < m.frameNo || frame >= m.frameNo + m.duration) continue;
    const local = frame - m.frameNo;
    if (m.envelope) {
      // amplitude: 3-frame average (no flicker)
      const z = (i: number) => m.envelope![Math.min(m.envelope!.length - 1, Math.max(0, i))] ?? 0;
      const g = ((z(local - 1) + z(local) + z(local + 1)) / 3) * Math.min(1, (local + 1) / 4, (m.duration - local) / 4);
      result = { startX: Math.sin(local * 1.3) * 0.1 * g + 0.05 * g, startZ: Math.sin(local * 0.7) * 0.06 * g, breathe: g * 0.016 };
      // hand: ramps in/out over 6 frames at line start and end (no jumps)
      hand = Math.sin(local / 3.2) * (0.35 + 0.65 * g) * Math.min(1, (local + 1) / 6, (m.duration - local) / 6);
    } else {
      const t = local / m.duration;
      const envelope = Math.sin(Math.PI * t);
      result = { startX: Math.sin(local * 1.5) * 0.09 * envelope, startZ: Math.sin(local * 0.8) * 0.05 * envelope, breathe: Math.abs(Math.sin(local * 1.5)) * 0.012 * envelope };
    }
  }
  return { ...result, tilt, hand };
};
