import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, COLORS, upper } from "../brand/tokens";
import type { VoiceoverLine } from "../types";

// Bold, outlined captions that appear word by word.
// Without voiceover, words are spread at equal intervals over the first 88% of the section.
const GROUP = 3; // at most this many words on screen at once
const YELLOW = "#FACC15";

// Slow mode (data.slowCaption): words spread over the first 92% of the section, chunks of 3-4 words, a short breath between chunks.
const BREATH = 4; // frameNo
// Chunk boundaries: 2-4 word chunks, preferably 3; split at sentence/comma ends when possible (dynamic programming)
const slowLimits = (words: string[]) => {
  const n = words.length;
  const sizeCost: Record<number, number> = { 2: 2.5, 3: 0, 4: 1 };
  const best: number[] = Array(n + 1).fill(Infinity);
  const previous: number[] = Array(n + 1).fill(0);
  best[0] = 0;
  for (let i = 1; i <= n; i++) {
    for (const size of [2, 3, 4]) {
      const j = i - size;
      if (j < 0 || best[j] === Infinity) continue;
      const ending = /[.,:;!?]$/.test(words[i - 1]);
      const cost = best[j] + sizeCost[size] + (i === n || ending ? 0 : 1.2);
      if (cost < best[i]) {
        best[i] = cost;
        previous[i] = j;
      }
    }
  }
  if (best[n] === Infinity) return [0];
  const limits: number[] = [];
  for (let i = n; i > 0; i = previous[i]) limits.unshift(previous[i]);
  return limits;
};

// ---------- Karaoke style (data.captionStyle: "karaoke") ----------
// A chunk (2-5 words, at a sentence/comma boundary) arrives whole; the word being spoken is dark orange, the rest white.
// Chunk change: short fade and a small shift; no pop. Word durations follow word length (no voiceover).
const KARAOKE_ORANGE = "#FF6A10";
const KARAOKE_IN = 6; // frameNo
const KARAOKE_OUT = 4; // frameNo
// maxChars: if given (karaoke with voiceover) a chunk never exceeds this many characters, so at most 2 lines stay on screen
const karaokeChunks = (words: string[], maxChars = Infinity) => {
  const n = words.length;
  const sizeCost: Record<number, number> = { 2: 1.2, 3: 0, 4: 0.3, 5: 1.4 };
  const best: number[] = Array(n + 1).fill(Infinity);
  const previous: number[] = Array(n + 1).fill(0);
  best[0] = 0;
  for (let i = 1; i <= n; i++) {
    for (const size of [2, 3, 4, 5]) {
      const j = i - size;
      if (j < 0 || best[j] === Infinity) continue;
      let cost = best[j] + sizeCost[size];
      if (words.slice(j, i).join(" ").length > maxChars) cost += 20;
      if (i < n) cost += /[.!?:]$/.test(words[i - 1]) ? 0 : /[,;]$/.test(words[i - 1]) ? 0.4 : 2.5;
      // no sentence end inside a chunk
      for (let k = j; k < i - 1; k++) cost += /[.!?:]$/.test(words[k]) ? 8 : /[,;]$/.test(words[k]) ? 0.8 : 0;
      if (cost < best[i]) {
        best[i] = cost;
        previous[i] = j;
      }
    }
  }
  if (best[n] === Infinity) return [0];
  const limits: number[] = [];
  for (let i = n; i > 0; i = previous[i]) limits.unshift(previous[i]);
  return limits;
};
const VOICED_MAX_CHARS = 36;

const KaraokeCaption: React.FC<{ words: string[]; safe?: boolean; photo?: boolean }> = ({ words, safe, photo }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  // word starts: over the first 92% of the section, by word length (long words stay slightly longer)
  const wght = words.map((k) => k.replace(/[^\p{L}\p{N}]/gu, "").length + 3);
  const total = wght.reduce((a, b) => a + b, 0);
  const reading = durationInFrames * 0.92;
  const startFrame: number[] = [];
  let accum = 0;
  for (const a of wght) {
    startFrame.push((accum / total) * reading);
    accum += a;
  }
  const limits = karaokeChunks(words);
  let readText = 0;
  for (let i = 0; i < words.length; i++) if (frame >= startFrame[i]) readText = i;
  let chunk = 0;
  for (let k = 0; k < limits.length; k++) if (limits[k] <= readText) chunk = k;
  const chunkStart = limits[chunk];
  const chunkEnd = limits[chunk + 1] ?? words.length;
  const entryFrame = chunk === 0 ? 0 : startFrame[chunkStart];
  const exitFrame = chunk + 1 < limits.length ? startFrame[chunkEnd] : durationInFrames;
  const opacityK = Math.min(
    interpolate(frame, [entryFrame, entryFrame + KARAOKE_IN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(frame, [exitFrame - KARAOKE_OUT, exitFrame], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );
  const shift = interpolate(frame, [entryFrame, entryFrame + KARAOKE_IN], [14, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: safe ? (photo ? 450 : 400) : 300, paddingRight: safe ? 140 : 0 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: safe ? "0 16px" : "0 22px", padding: safe ? "0 50px" : "0 70px", opacity: opacityK, translate: `0px ${shift}px` }}>
        {words.slice(chunkStart, chunkEnd).map((k, i) => (
          <span
            key={chunkStart + i}
            style={{
              display: "inline-block", fontFamily: FONT.heading, fontWeight: 900, fontSize: safe ? 76 : 104, lineHeight: 1.05,
              color: chunkStart + i === readText ? KARAOKE_ORANGE : "#FFFFFF", WebkitTextStroke: safe ? "12px #120A22" : "14px #120A22", paintOrder: "stroke fill",
              textShadow: safe ? "0 6px 0 rgba(18,10,34,.6)" : "0 8px 0 rgba(18,10,34,.6)",
            }}
          >
            {k}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Karaoke in sync with the audio (data.dialogue + voiceover) ----------
// Chunks come from the dialogue lines (one speaker per chunk; long lines are split into 2-5 word chunks).
// A chunk arrives when its first word is spoken and stays until the next chunk or the end of the section. The spoken word is dark orange.
// Speaker: small colored dot left of the chunk (Leo pink, Nida teal). One layer for the whole video (absolute frames).
const SPEAKER_COLOR = { leo: COLORS.neonPink, nida: COLORS.teal } as const;
type VoicedChunk = { line: VoiceoverLine; first: number; end: number; start: number; finish: number };

// maxChars: chunk length limit (default 36; shorter in the illustration style, which uses wider text)
export const voicedChunks = (lines: VoiceoverLine[], sectionEnds: number[], fps: number, maxChars = VOICED_MAX_CHARS): VoicedChunk[] => {
  const chunks: VoicedChunk[] = [];
  lines.forEach((line) => {
    const limits = karaokeChunks(line.words.map((k) => upper(k.k)), maxChars);
    limits.forEach((first, i) => {
      const end = limits[i + 1] ?? line.words.length;
      chunks.push({ line, first, end, start: Math.round(line.words[first].start * fps), finish: 0 });
    });
  });
  // end: start of the next chunk (same section) or end of the section
  chunks.forEach((o, i) => {
    const sectionEnd = sectionEnds.find((b) => b > o.start) ?? Infinity;
    const nextItem = chunks[i + 1];
    o.finish = nextItem && nextItem.start < sectionEnd ? nextItem.start : sectionEnd;
  });
  return chunks;
};

export const VoicedKaraoke: React.FC<{ chunks: VoicedChunk[]; safe?: boolean; photo?: boolean; tip?: boolean }> = ({ chunks, safe, photo, tip = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const no = chunks.findIndex((o) => frame >= o.start && frame < o.finish);
  if (no < 0) return null;
  const o = chunks[no];
  const previous = chunks[no - 1];
  const adjacent = !!previous && previous.finish === o.start; // the previous chunk just ended: switch with a short fade
  const opacityK = Math.min(
    interpolate(frame, [o.start, o.start + (adjacent ? KARAOKE_IN : KARAOKE_IN + 2)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(frame, [o.finish - KARAOKE_OUT, o.finish], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );
  const shift = interpolate(frame, [o.start, o.start + KARAOKE_IN], [14, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const t = frame / fps;
  const words = o.line.words.slice(o.first, o.end);
  const size = safe ? 76 : 104;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: safe ? (photo ? 450 : 400) : 300, paddingRight: safe ? 140 : 0 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: safe ? "0 16px" : "0 22px", padding: safe ? "0 50px" : "0 70px", opacity: opacityK, translate: `0px ${shift}px` }}>
        {tip ? (
          <span style={{ display: "inline-block", width: Math.round(size * 0.42), height: Math.round(size * 0.42), borderRadius: "50%", background: SPEAKER_COLOR[o.line.who], border: `${safe ? 6 : 7}px solid #120A22`, boxShadow: "0 4px 0 rgba(18,10,34,.6)", marginRight: 2 }} />
        ) : null}
        {words.map((k, i) => (
          <span
            key={o.first + i}
            style={{
              display: "inline-block", fontFamily: FONT.heading, fontWeight: 900, fontSize: size, lineHeight: 1.05,
              color: t >= k.start && t < k.end ? KARAOKE_ORANGE : "#FFFFFF", WebkitTextStroke: safe ? "12px #120A22" : "14px #120A22", paintOrder: "stroke fill",
              textShadow: safe ? "0 6px 0 rgba(18,10,34,.6)" : "0 8px 0 rgba(18,10,34,.6)",
            }}
          >
            {upper(k.k)}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const KineticCaption: React.FC<{ text: string; safe?: boolean; photo?: boolean; slow?: boolean; karaoke?: boolean }> = ({ text, safe, photo, slow, karaoke }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const words = upper(text).split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  if (karaoke) return <KaraokeCaption words={words} safe={safe} photo={photo} />;

  const interval = (durationInFrames * (slow ? 0.92 : 0.88)) / words.length;
  const currentOne = Math.min(words.length - 1, Math.floor(frame / interval));
  // Safe area: the last group must not be a single word (e.g. 7 words -> 3+2+2)
  let limits: number[] = [];
  for (let i = 0; i < words.length; i += GROUP) limits.push(i);
  if (safe && words.length > GROUP && words.length % GROUP === 1) limits[limits.length - 1] = words.length - 2;
  if (slow) limits = slowLimits(words);
  let groupStart = 0;
  for (const b of limits) if (b <= currentOne) groupStart = b;
  const groupEnd = limits.find((b) => b > groupStart) ?? words.length;
  const group = safe || slow ? words.slice(groupStart, groupEnd) : words.slice(Math.floor(currentOne / GROUP) * GROUP, Math.floor(currentOne / GROUP) * GROUP + GROUP);
  if (!safe && !slow) groupStart = Math.floor(currentOne / GROUP) * GROUP;
  // breath: a few frames stay empty right before the chunk changes
  if (slow && groupEnd < words.length && frame >= groupEnd * interval - BREATH) return null;

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: safe ? (photo ? 450 : 400) : 300, paddingRight: safe ? 140 : 0 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: safe ? "0 16px" : "0 22px", padding: safe ? "0 50px" : "0 70px" }}>
        {group.map((k, i) => {
          const no = groupStart + i;
          if (no > currentOne) return null;
          const local = frame - no * interval;
          const pop = interpolate(local, [0, 4, 8], [0.6, 1.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <span
              key={no}
              style={{
                display: "inline-block", scale: String(pop), fontFamily: FONT.heading, fontWeight: 900, fontSize: safe ? 76 : 104, lineHeight: 1.05,
                color: no === currentOne ? YELLOW : "#FFFFFF", WebkitTextStroke: safe ? "12px #120A22" : "14px #120A22", paintOrder: "stroke fill",
                textShadow: safe ? "0 6px 0 rgba(18,10,34,.6)" : "0 8px 0 rgba(18,10,34,.6)",
              }}
            >
              {k}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
