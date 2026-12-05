// Illustration-style components: sticky label, top title strip + counter, accuracy row, watermark,
// closing checklist card, two-tone karaoke captions. Measurements from 07-reports/quality-bar.md section 13.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender, interpolate } from "remotion";
import { fontsReady } from "../brand/fonts";
import { FONT, CHANNEL, BADGE, upper, type Verdict } from "../brand/tokens";
import type { IllSticker, VoiceoverLine } from "../types";
import { StatusIcon } from "./drawings";
import { K, P, clampOpts, pop } from "./base";

// Safe area (1080x1920): top 200, right 140, bottom 340. Text and labels inside x 40-940, y 200-1580.
export const AREA = { left: 40, right: 940, top: 200, bottom: 1580, centerX: 490 } as const;

// ---------- Small icons (for labels and buttons) ----------
export type MiniIcon = "warning" | "tick" | "lock" | "lockOpen" | "question" | "star" | "magnifier" | "save" | "plus" | "screen" | "cloud" | "person" | "news" | "clockIcon" | "download" | "bell" | "send" | "bulb";
export const Icon: React.FC<{ name: MiniIcon; size: number; color?: string }> = ({ name, size, color = P.night }) => {
  const s = { width: size, height: size, display: "block", flexShrink: 0, overflow: "visible" } as const;
  switch (name) {
    case "warning":
      return (<svg viewBox="0 0 60 60" style={s}><path d="M30,6 L56,52 L4,52 Z" fill={P.red} stroke={P.night} strokeWidth={5} strokeLinejoin="round" /><rect x={27} y={20} width={6} height={18} rx={3} fill="#FFF" /><circle cx={30} cy={44} r={3.5} fill="#FFF" /></svg>);
    case "tick":
      return (<svg viewBox="0 0 60 60" style={s}><circle cx={30} cy={30} r={26} fill={P.money} stroke={P.night} strokeWidth={5} /><path d="M17,31 L26,40 L43,21" fill="none" stroke="#FFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></svg>);
    case "lock":
    case "lockOpen":
      return (<svg viewBox="0 0 60 60" style={s}><path d={name === "lock" ? "M18,28 L18,20 Q18,8 30,8 Q42,8 42,20 L42,28" : "M18,28 L18,16 Q18,4 30,4 Q42,4 42,16 L42,18"} fill="none" stroke={P.night} strokeWidth={6} strokeLinecap="round" /><rect x={10} y={26} width={40} height={30} rx={7} fill={name === "lock" ? P.red : P.money} stroke={P.night} strokeWidth={5} /></svg>);
    case "question":
      return (<svg viewBox="0 0 60 60" style={s}><circle cx={30} cy={30} r={26} fill={P.teal} stroke={P.night} strokeWidth={5} /><text x={30} y={42} textAnchor="middle" fontFamily={FONT.heading} fontWeight={900} fontSize={36} fill={P.night}>?</text></svg>);
    case "star":
      return (<svg viewBox="0 0 60 60" style={s}><path d="M30,4 L37,22 L56,22 L41,34 L47,54 L30,42 L13,54 L19,34 L4,22 L23,22 Z" fill={P.yellow} stroke={P.night} strokeWidth={5} strokeLinejoin="round" /></svg>);
    case "magnifier":
      return (<svg viewBox="0 0 60 60" style={s}><line x1={38} y1={38} x2={54} y2={54} stroke={color} strokeWidth={9} strokeLinecap="round" /><circle cx={25} cy={25} r={17} fill={P.cam} stroke={color} strokeWidth={6} /></svg>);
    case "save":
      return (<svg viewBox="0 0 60 60" style={s}><path d="M14,4 L46,4 L46,56 L30,44 L14,56 Z" fill={P.yellow} stroke={P.night} strokeWidth={5} strokeLinejoin="round" /></svg>);
    case "plus":
      return (<svg viewBox="0 0 60 60" style={s}><path d="M30,8 L30,52 M8,30 L52,30" stroke={color} strokeWidth={10} strokeLinecap="round" /></svg>);
    case "screen":
      return (<svg viewBox="0 0 60 60" style={s}><rect x={4} y={8} width={52} height={36} rx={6} fill="#06030C" stroke={P.night} strokeWidth={5} /><rect x={22} y={46} width={16} height={8} fill={P.night} /></svg>);
    case "cloud":
      return (<svg viewBox="0 0 60 60" style={s}><path d="M16,46 Q4,46 4,36 Q4,26 15,25 Q18,12 31,12 Q44,12 47,24 Q56,25 56,36 Q56,46 46,46 Z" fill="#FFF" stroke={P.night} strokeWidth={5} strokeLinejoin="round" /></svg>);
    case "person":
      return (<svg viewBox="0 0 60 60" style={s}><circle cx={30} cy={18} r={11} fill={P.teal} stroke={P.night} strokeWidth={5} /><path d="M10,56 Q10,32 30,32 Q50,32 50,56 Z" fill={P.teal} stroke={P.night} strokeWidth={5} strokeLinejoin="round" /></svg>);
    case "news":
      return (<svg viewBox="0 0 60 60" style={s}><rect x={6} y={8} width={48} height={44} rx={6} fill="#FFF" stroke={P.night} strokeWidth={5} /><rect x={13} y={16} width={18} height={14} fill={P.pink} /><path d="M36,18 H46 M36,26 H46 M13,37 H46 M13,44 H40" stroke={P.night} strokeWidth={4} strokeLinecap="round" /></svg>);
    case "download": // save (guide theme): arrow dropping into a tray
      return (<svg viewBox="0 0 60 60" style={s}><path d="M30,6 L30,36 M17,24 L30,37 L43,24" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /><path d="M8,38 L8,52 L52,52 L52,38" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>);
    case "bell": // follow (guide theme)
      return (<svg viewBox="0 0 60 60" style={s}><path d="M30,6 Q14,8 14,28 L14,38 L8,46 L52,46 L46,38 L46,28 Q46,8 30,6 Z" fill={color} stroke={P.night} strokeWidth={4} strokeLinejoin="round" /><circle cx={30} cy={52} r={6} fill={color} stroke={P.night} strokeWidth={4} /></svg>);
    case "send": // share / send to a friend: paper plane
      return (<svg viewBox="0 0 60 60" style={s}><path d="M4,28 L56,6 L42,54 L28,36 Z" fill={color} stroke={P.night} strokeWidth={4} strokeLinejoin="round" /><path d="M28,36 L56,6" fill="none" stroke={P.night} strokeWidth={4} strokeLinecap="round" /></svg>);
    case "bulb": // tip
      return (<svg viewBox="0 0 60 60" style={s}><path d="M30,4 Q48,4 48,22 Q48,32 40,38 L40,44 L20,44 L20,38 Q12,32 12,22 Q12,4 30,4 Z" fill="#FFFFFF" stroke={P.night} strokeWidth={5} strokeLinejoin="round" /><rect x={20} y={46} width={20} height={9} rx={4} fill={P.gray} stroke={P.night} strokeWidth={4} /><path d="M24,22 Q30,14 36,22" fill="none" stroke={P.teal} strokeWidth={4} strokeLinecap="round" /></svg>);
    case "clockIcon":
      return (<svg viewBox="0 0 60 60" style={s}><circle cx={30} cy={30} r={25} fill="#FFF" stroke={P.night} strokeWidth={5} /><path d="M30,16 L30,30 L40,36" fill="none" stroke={P.night} strokeWidth={5} strokeLinecap="round" /></svg>);
  }
};

// ---------- Sticky label (sticker) ----------
export type StickerColor = "yellow" | "pink" | "teal" | "white" | "warning" | "money" | "purple";
const STICKER: Record<StickerColor, { bg: string; textLabel: string; frameBox: string }> = {
  yellow: { bg: P.yellow, textLabel: P.night, frameBox: P.night },
  pink: { bg: P.pink, textLabel: "#FFFFFF", frameBox: P.night },
  teal: { bg: P.teal, textLabel: P.night, frameBox: P.night },
  white: { bg: "#FFFFFF", textLabel: P.night, frameBox: P.night },
  warning: { bg: "#FFFFFF", textLabel: P.red, frameBox: P.red },
  money: { bg: P.money, textLabel: P.night, frameBox: P.night },
  purple: { bg: P.purpleLight, textLabel: "#FFFFFF", frameBox: P.night },
};
export type StickerData = IllSticker;
export const Sticker: React.FC<{ s: StickerData; t: number; start: number }> = ({ s, t, start }) => {
  const r = STICKER[s.color ?? "yellow"];
  const size = s.size ?? 64;
  const o = pop(t, start, 9);
  if (o <= 0) return null;
  const tilt = s.tilt ?? 0;
  const angle = interpolate(t, [start, start + 6, start + 9], [0, tilt * 1.6, tilt], clampOpts);
  return (
    <div style={{ position: "absolute", left: s.x, top: s.y, translate: "-50% -50%", scale: String(o), rotate: `${angle}deg`, zIndex: 5 }}>
      <div
        style={{
          display: "flex", alignItems: "center", gap: 14, background: r.bg, border: `6px solid ${r.frameBox}`, borderRadius: 18,
          boxShadow: `6px 10px 0 ${P.night}`, padding: s.bottom ? "10px 26px 12px" : "8px 26px 6px", whiteSpace: "nowrap",
        }}
      >
        {s.icon ? <Icon name={s.icon} size={Math.round(size * 0.85)} /> : null}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: 0.5, color: r.textLabel }}>{upper(s.text)}</div>
          {s.bottom ? <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: Math.max(28, Math.round(size * 0.42)), lineHeight: 1.15, color: r.textLabel === "#FFFFFF" ? "#FFFFFF" : P.nightLight, marginTop: 4 }}>{s.bottom}</div> : null}
        </div>
      </div>
    </div>
  );
};

// ---------- Heading text with outline + hard shadow ----------
export const OutlineText: React.FC<{ text: string; size: number; color?: string; styleObj?: React.CSSProperties; family?: "dar" | "wide" }> = ({ text, size, color = "#FFFFFF", styleObj, family = "dar" }) => (
  <div
    style={{
      fontFamily: family === "dar" ? FONT.heading : FONT.text, fontWeight: 900, fontSize: size, lineHeight: 0.95, color: color, letterSpacing: family === "dar" ? 0 : -1,
      WebkitTextStroke: `${Math.max(8, Math.round(size * 0.1))}px ${P.night}`, paintOrder: "stroke fill", textShadow: `0 ${Math.max(6, Math.round(size * 0.07))}px 0 ${P.night}`, ...styleObj,
    }}
  >
    {upper(text)}
  </div>
);

// ---------- Top title strip + counter badge ----------
// counter: [no, total] (e.g. 1/2). Without a counter the title is centered.
export const TopStrip: React.FC<{ heading?: string; counter?: [number, number]; t: number; y?: number }> = ({ heading, counter, t, y = 300 }) => {
  if (!heading) return null;
  const g = pop(t, 2, 9);
  const widthPx = counter ? 740 : 880;
  const size = Math.min(92, Math.floor(widthPx / (upper(heading).length * 0.5)));
  return (
    <div style={{ position: "absolute", top: y, left: AREA.left + 20, width: AREA.right - AREA.left - 40, height: 120, display: "flex", alignItems: "center", justifyContent: counter ? "flex-start" : "center", gap: 22 }}>
      {counter ? (
        <div style={{ scale: String(g), width: 114, height: 114, borderRadius: "50%", background: P.yellow, border: `6px solid ${P.night}`, boxShadow: `0 8px 0 ${P.night}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <span style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 68, color: P.night, lineHeight: 1 }}>{counter[0]}</span>
          <span style={{ fontFamily: FONT.heading, fontWeight: 800, fontSize: 32, color: P.night, lineHeight: 1, marginTop: 22 }}>/{counter[1]}</span>
        </div>
      ) : null}
      <div style={{ translate: `${(1 - Math.min(1, g)) * -40}px 0px`, opacity: Math.min(1, g * 1.4), whiteSpace: "nowrap" }}>
        <OutlineText text={heading} size={size} />
      </div>
    </div>
  );
};

// ---------- Accuracy row: badge + one-line note (every scene) ----------
export const VerdictRow: React.FC<{ verdict: Verdict; note?: string; y?: number; opacityK?: number }> = ({ verdict, note, y = 214, opacityK = 1 }) => {
  const r = BADGE[verdict];
  return (
    <div style={{ position: "absolute", top: y, left: 0, width: AREA.right, display: "flex", justifyContent: "center", opacity: opacityK }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(26,11,46,0.88)", border: `4px solid ${P.night}`, borderRadius: 16, padding: "6px 20px 6px 6px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: r.bg, color: r.textLabel, border: `4px solid ${P.night}`, borderRadius: 11, padding: "4px 14px 2px", fontFamily: FONT.heading, fontWeight: 900, fontSize: 40, letterSpacing: 1, lineHeight: 1.05 }}>
          <Icon name="warning" size={30} />
          {verdict}
        </div>
        {note ? <div style={{ fontFamily: FONT.text, fontWeight: 700, fontSize: 30, color: "#FFFFFF", whiteSpace: "nowrap" }}>{note}</div> : null}
      </div>
    </div>
  );
};

// ---------- Watermark strip (UNUSED: per the owner's decision of 03.12.2026, illustration templates have no watermark) ----------
export const WatermarkStrip: React.FC<{ y?: number; notOfficial?: boolean }> = ({ y = 1500, notOfficial = true }) => (
  <div style={{ position: "absolute", top: y, left: AREA.left, width: AREA.right - AREA.left, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "rgba(26,11,46,0.72)", borderRadius: 10, padding: "4px 16px", fontFamily: FONT.text, fontWeight: 600, fontSize: 25, letterSpacing: 1.5, color: "#FFFFFF", whiteSpace: "nowrap" }}>
      {upper(CHANNEL.name)} · {CHANNEL.user}{notOfficial ? <span style={{ color: P.gray }}> · Not an official account</span> : null}
    </div>
  </div>
);

// ---------- Button (SAVE / FOLLOW) ----------
export const Button: React.FC<{ text: string; icon: MiniIcon; color: "white" | "pink"; widthPx: number; bottom?: string }> = ({ text, icon, color, widthPx, bottom }) => (
  <div style={{ width: widthPx, height: 128, background: color === "white" ? "#FFFFFF" : P.pink, border: `${K}px solid ${P.night}`, borderRadius: 24, boxShadow: `0 10px 0 ${P.night}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
    <Icon name={icon} size={56} color={color === "white" ? P.night : "#FFFFFF"} />
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 68, lineHeight: 0.95, color: color === "white" ? P.night : "#FFFFFF" }}>{upper(text)}</div>
      {bottom ? <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 28, color: color === "white" ? P.nightLight : "#FFFFFF" }}>{bottom}</div> : null}
    </div>
  </div>
);

// ---------- Closing checklist card ----------
// ticks: frame (local) where each line gets its tick; buttons/question: entry frames
export const ClosingCard: React.FC<{
  t: number; heading: string; lines: string[]; ticks: number[]; buttonStart: number; questionStart: number; question: string; followSub?: string;
  verdict: Verdict; note?: string; footnote?: string; questionRight?: boolean; // questionRight: buttons and question label align right (a mascot stands on the left)
}> = ({ t, heading, lines, ticks, buttonStart, questionStart, question, followSub, verdict, note, footnote, questionRight }) => {
  const card = pop(t, 0, 10);
  const r = BADGE[verdict];
  return (
    <div style={{ position: "absolute", top: 292, left: 60, width: 840 }}>
      <div style={{ display: "flex", justifyContent: "center", scale: String(pop(t, 2, 9)) }}>
        <OutlineText text={heading} size={120} color={P.yellow} />
      </div>
      <div style={{ marginTop: 26, scale: String(card), background: "#FFFFFF", border: `${K}px solid ${P.night}`, borderRadius: 26, boxShadow: `0 12px 0 ${P.night}`, padding: "14px 34px 22px" }}>
        {lines.map((s, i) => {
          const d = pop(t, ticks[i] ?? 0, 6);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, height: 92, borderBottom: `4px dashed ${P.whiteShade}` }}>
              <div style={{ width: 64, height: 64, flexShrink: 0, position: "relative" }}>
                <div style={{ position: "absolute", inset: 0 }}><StatusIcon status="empty" size={64} /></div>
                {d > 0 ? <div style={{ position: "absolute", inset: 0, scale: String(d) }}><StatusIcon status="tick" size={64} /></div> : null}
              </div>
              <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 46, color: P.night, opacity: 0.55 + 0.45 * Math.min(1, d) }}>{s}</div>
            </div>
          );
        })}
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 18 }}>
          <div style={{ background: r.bg, color: r.textLabel, border: `4px solid ${P.night}`, borderRadius: 10, padding: "3px 12px 1px", fontFamily: FONT.heading, fontWeight: 900, fontSize: 34 }}>{verdict}</div>
          {note ? <div style={{ fontFamily: FONT.text, fontWeight: 700, fontSize: 30, color: P.nightLight }}>{note}</div> : null}
        </div>
        {footnote ? <div style={{ marginTop: 8, fontFamily: FONT.text, fontWeight: 600, fontSize: 28, color: P.grayShade }}>{footnote}</div> : null}
      </div>
      <div style={{ marginTop: 34, width: 810, display: "flex", justifyContent: questionRight ? "flex-end" : "space-between", gap: questionRight ? 20 : 0 }}>
        <div style={{ scale: String(pop(t, buttonStart, 9)), rotate: "-2deg" }}><Button text="Save" icon="save" color="white" widthPx={questionRight ? 340 : 385} /></div>
        <div style={{ scale: String(pop(t, buttonStart + 5, 9)), rotate: "2deg" }}><Button text="Follow" icon="plus" color="pink" widthPx={questionRight ? 340 : 385} bottom={followSub} /></div>
      </div>
      <div style={{ marginTop: 30, display: "flex", justifyContent: questionRight ? "flex-end" : "center", scale: String(pop(t, questionStart, 9)), transformOrigin: questionRight ? "100% 50%" : undefined }}>
        <div style={{ display: "flex", alignItems: "center", gap: questionRight ? 12 : 14, background: P.teal, border: `6px solid ${P.night}`, borderRadius: 18, boxShadow: `6px 10px 0 ${P.night}`, padding: questionRight ? "10px 20px" : "10px 24px", rotate: "-1.5deg" }}>
          <Icon name="question" size={questionRight ? 46 : 52} />
          <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: questionRight ? 34 : 38, color: P.night, whiteSpace: "nowrap" }}>{question}</div>
        </div>
      </div>
    </div>
  );
};

// ---------- Text measuring (canvas) ----------
// Measured once the fonts load; rendering waits until then (so no wrong line breaks slip through).
let fontLoaded = false;
fontsReady.then(() => {
  fontLoaded = true;
});
export const useFontReady = () => {
  const [, refresh] = useState(0);
  useEffect(() => {
    if (fontLoaded) return;
    const h = delayRender("illustration fonts (measuring)");
    fontsReady.then(() => {
      refresh((x) => x + 1);
      continueRender(h);
    });
  }, []);
  return fontLoaded;
};
let measureCtx: CanvasRenderingContext2D | null = null;
const measureCache = new Map<string, number>();
// font: like "900 100px Inter"; measured at size 100, scaled linearly
export const textWidth = (text: string, family: string, wght: number, size: number, letterGap = 0) => {
  const keyName = `${family}|${wght}|${text}|${fontLoaded ? 1 : 0}`;
  let w100 = measureCache.get(keyName);
  if (w100 === undefined) {
    if (!measureCtx) measureCtx = document.createElement("canvas").getContext("2d");
    if (!measureCtx) return text.length * size * 0.6;
    measureCtx.font = `${wght} 100px ${family}`;
    w100 = measureCtx.measureText(text).width;
    measureCache.set(keyName, w100);
  }
  return (w100 * size) / 100 + letterGap * text.length;
};

// ---------- Caption line balancing ----------
// A chunk is first fitted on one line (text shrinks up to 10% if needed). If it doesn't fit, it is split into two lines of balanced width;
// a short one-word line ("IT.", "OK?") is penalized. Karaoke timing doesn't change (layout only).
export const CAPTION_BOX = { left: 60, widthPx: 820 } as const; // x 60-880 (right column empty)
const CAPTION_WIDTH = CAPTION_BOX.widthPx - 26; // outline margin
const CAPTION_GAP = 20;
const CAPTION_HINT = 34 + 14 + 16;
const captionWordWidth = (k: string, size: number) => textWidth(upper(k), "Inter", 900, size, -1);
export const captionLines = (words: string[], size: number, tip: boolean): { lines: [number, number][]; size: number } => {
  const n = words.length;
  const g = words.map((k) => captionWordWidth(k, size));
  const widthPx = (i: number, j: number) => g.slice(i, j).reduce((a, b) => a + b, 0) + CAPTION_GAP * (j - i - 1) + (i === 0 && tip ? CAPTION_HINT : 0);
  const single = widthPx(0, n);
  if (single <= CAPTION_WIDTH) return { lines: [[0, n]], size };
  const small = Math.floor(size * (CAPTION_WIDTH / single));
  if (n === 1 || small >= Math.round(size * 0.9)) return { lines: [[0, n]], size: Math.max(small, Math.round(size * 0.6)) };
  let best = 1;
  let bestCost = Infinity;
  for (let k = 1; k < n; k++) {
    const w1 = widthPx(0, k);
    const w2 = widthPx(k, n);
    let cost = Math.max(w1, w2) + Math.abs(w1 - w2) * 0.15;
    for (const [i, j] of [[0, k], [k, n]] as const) {
      if (j - i === 1) cost += words[i].replace(/[^\p{L}\p{N}]/gu, "").length <= 4 ? 1000 : 150;
    }
    if (/[,;:]$/.test(words[k - 1])) cost -= 40;
    if (cost < bestCost) {
      bestCost = cost;
      best = k;
    }
  }
  const widest = Math.max(widthPx(0, best), widthPx(best, n));
  return { lines: [[0, best], [best, n]], size: widest > CAPTION_WIDTH ? Math.floor(size * (CAPTION_WIDTH / widest)) : size };
};

// ---------- Two-tone karaoke captions ----------
// Rule: the word being spoken is dark orange (#FF6A10, the owner's rule, kept); at most one "accent word" per chunk is yellow (#FFD93B),
// the rest white. If the spoken word is the accent word it turns orange, then back to yellow once spoken.
// Text: wide geometric (Inter) black, uppercase, thick outline + hard shadow. Position: y ~1300-1490, x 60-920, at most 2 lines.
export const KARAOKE_ORANGE = "#FF6A10";
export type IllChunk = { line: VoiceoverLine; first: number; end: number; start: number; finish: number };
const plain = (k: string) => upper(k).replace(/[^\p{L}\p{N}]/gu, "");
export const TwoToneCaption: React.FC<{ chunks: IllChunk[]; frame: number; fps: number; accents: string[]; tip?: boolean; size?: number }> = ({ chunks, frame, fps, accents, tip = true, size = 76 }) => {
  useFontReady();
  const no = chunks.findIndex((o) => frame >= o.start && frame < o.finish);
  if (no < 0) return null;
  const o = chunks[no];
  const previous = chunks[no - 1];
  const adjacent = !!previous && previous.finish === o.start;
  const opacityK = Math.min(interpolate(frame, [o.start, o.start + (adjacent ? 5 : 7)], [0, 1], clampOpts), interpolate(frame, [o.finish - 4, o.finish], [1, 0], clampOpts));
  const scaleK = interpolate(frame, [o.start, o.start + 4, o.start + 7], [0.9, 1.04, 1], clampOpts);
  const t = frame / fps;
  const words = o.line.words.slice(o.first, o.end);
  const vSet = new Set(accents.map(plain));
  const accentNo = words.findIndex((k) => vSet.has(plain(k.k)));
  const color = o.line.who === "leo" ? P.pink : P.teal;
  const place = captionLines(words.map((k) => k.k), size, tip);
  const writeWords = (k: (typeof words)[number], i: number) => {
    const isReading = t >= k.start && t < k.end;
    const renkK = isReading ? KARAOKE_ORANGE : i === accentNo ? P.yellow : "#FFFFFF";
    return (
      <span key={o.first + i} style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
        {/* speaker dot: thick dark outline + thin white ring (stands out on a pink route/background too) */}
        {tip && i === 0 ? <span style={{ display: "inline-block", width: 44, height: 44, boxSizing: "border-box", borderRadius: "50%", background: color, border: `8px solid ${P.night}`, boxShadow: `0 0 0 4px #FFFFFF, 0 7px 0 4px ${P.night}`, marginLeft: 4 }} /> : null}
        <span style={{ fontFamily: FONT.text, fontWeight: 900, fontSize: place.size, lineHeight: 1.12, letterSpacing: -1, color: renkK, WebkitTextStroke: `13px ${P.night}`, paintOrder: "stroke fill", textShadow: `0 7px 0 ${P.night}`, whiteSpace: "nowrap" }}>
          {upper(k.k)}
        </span>
      </span>
    );
  };
  return (
    <div style={{ position: "absolute", left: CAPTION_BOX.left, width: CAPTION_BOX.widthPx, bottom: 1920 - 1488, display: "flex", justifyContent: "center", opacity: opacityK, scale: String(scaleK), transformOrigin: "50% 100%" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
        {place.lines.map(([a, b], s) => (
          <div key={s} style={{ display: "flex", flexWrap: "nowrap", alignItems: "center", justifyContent: "center", gap: CAPTION_GAP, whiteSpace: "nowrap" }}>
            {words.slice(a, b).map((k, j) => writeWords(k, a + j))}
          </div>
        ))}
      </div>
    </div>
  );
};
