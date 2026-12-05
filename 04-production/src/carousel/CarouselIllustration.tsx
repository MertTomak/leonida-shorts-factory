// Carousel · illustration style (data.styleObj === "illustration", illTheme "guide"). 1080x1350, one "scene card" per card.
// Channel identity "guide notebook": dotted background (color per category), paper boxes, spiral notebook page,
// numbered badges (alternating Leo pink / Nida teal), teal/pink pill buttons, Leo and Nida. No photos.
// Card types: cover · info · map · stepList · summary · cta (types.ts · IllCard).
// On every card: card counter + progress bar (bottom right). Accuracy badge + short note (bottom left) on the COVER and SUMMARY cards only;
// inner cards (info, map, steps, call to action) have no badge, a one-line source strip sits bottom left instead (owner's decision, 03.12.2026).
// If an inner card needs the badge, turn it on with card.badge: true (cover/summary can turn it off with false). No watermark and no
// "not an official account" line (owner's decision, 03.12.2026). Edge margin 56 px; bottom row y 1252-1312.
// The source strip is always ONE line (28 px, 27/26 px if it doesn't fit); if it doesn't fit at 26 px either, production stops.
// Automatic overflow check: production stops if a heading doesn't fit at its minimum size, a sticker leaves the card, or the text box leaves no room for the drawing.
import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT, upper, type Verdict } from "../brand/tokens";
import type { CarouselData, IllCard, CardSticker, CardBackground } from "../types";
import { Icon, OutlineText, textWidth, useFontReady, type MiniIcon, type StickerColor } from "../illustration/components";
import { PaperMapPiece } from "../illustration/drawingsGuide";
import { DuoBackground, DotPattern, DottedBackground } from "../illustration/backgrounds";
import { K, P } from "../illustration/base";
import { Pill, Mascot, BadgeSticker, SeriesStrip } from "../cheat/CheatIllustration";
import { DRAWING_BOX, cardDrawing } from "./cardDrawings";

const W = 1080;
const H = 1350;
const EDGE = 56;
const INNER = W - 2 * EDGE; // 968
const TOP = 48; // top heading row
const HEADING_H = 112;
const CONTENT_TOP = TOP + HEADING_H + 14; // 174
const CONTENT_BOTTOM = 1232;
const LABEL_Y = 1252; // bottom row: badge + note or source strip (left), counter (right) · no watermark (owner's decision, 03.12.2026)
const SHADOW = (n = 8) => `0 ${n}px 0 ${P.night}`;

const DEFAULT_BACKGROUND: Record<IllCard["type"], CardBackground> = { cover: "duo", info: "pink", map: "navy", stepList: "petrol", summary: "navy", cta: "purple" };
const INFO_LOOP: CardBackground[] = ["pink", "teal", "purple", "petrol"];

// ---------- measuring ----------
const BARLOW = FONT.heading;
const INTER = FONT.text;
const measure = (m: string, family: string, wght: number, size: number) => textWidth(m, family, wght, size);
// Largest size that fits one line into the area, including the outline margin
const fitSize = (m: string, most: number, area: number) => {
  const w100 = measure(upper(m), BARLOW, 900, 100);
  return Math.min(most, Math.floor((area * 100) / (w100 + 12)));
};
// Greedy line breaking (Inter); returns the lines
const wrapText = (m: string, size: number, area: number, wght = 700) => {
  const words = m.split(/[ \t\n]+/).filter(Boolean); // non-breaking space (U+00A0, e.g. "$4,000") is kept
  const lines: string[] = [];
  let s = "";
  for (const k of words) {
    const candidate = s ? `${s} ${k}` : k;
    if (measure(candidate, INTER, wght, size) * 1.03 <= area || !s) s = candidate;
    else {
      lines.push(s);
      s = k;
    }
  }
  if (s) lines.push(s);
  return lines;
};

// ---------- bg ----------
const PaperBackground: React.FC = () => (
  <>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="cb-square" width="54" height="54" patternUnits="userSpaceOnUse"><path d="M54,0 L0,0 L0,54" fill="none" stroke={P.paperLine} strokeWidth={3} /></pattern>
        <radialGradient id="cb-v" cx="540" cy="620" r="900" gradientUnits="userSpaceOnUse">
          <stop offset="0.5" stopColor={P.paperShade} stopOpacity="0" />
          <stop offset="1" stopColor={P.paperShade} stopOpacity="0.9" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={P.paper} />
      <rect width={W} height={H} fill="url(#cb-square)" />
      <rect width={W} height={H} fill="url(#cb-v)" />
    </svg>
    <DotPattern color={P.paperShade} opacityK={0.5} interval={54} r={3} />
  </>
);
const CardBackgroundDraw: React.FC<{ bg: CardBackground }> = ({ bg }) => {
  if (bg === "duo") return <DuoBackground t={0} />;
  if (bg === "paper") return <PaperBackground />;
  return <DottedBackground t={0} color={bg} />;
};

// ---------- shared pieces ----------
const CounterBadge: React.FC<{ no: number; total: number }> = ({ no, total }) => (
  <div style={{ width: 104, height: 104, borderRadius: "50%", background: P.yellow, border: `6px solid ${P.night}`, boxShadow: SHADOW(8), display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxSizing: "border-box" }}>
    <span style={{ fontFamily: BARLOW, fontWeight: 900, fontSize: 62, color: P.night, lineHeight: 1 }}>{no}</span>
    <span style={{ fontFamily: BARLOW, fontWeight: 800, fontSize: 30, color: P.night, lineHeight: 1, marginTop: 20 }}>/{total}</span>
  </div>
);

const STICKER: Record<StickerColor, { bg: string; textLabel: string; frameBox: string }> = {
  yellow: { bg: P.yellow, textLabel: P.night, frameBox: P.night },
  pink: { bg: P.pink, textLabel: "#FFFFFF", frameBox: P.night },
  teal: { bg: P.teal, textLabel: P.night, frameBox: P.night },
  white: { bg: "#FFFFFF", textLabel: P.night, frameBox: P.night },
  warning: { bg: "#FFFFFF", textLabel: P.red, frameBox: P.red },
  money: { bg: P.money, textLabel: P.night, frameBox: P.night },
  purple: { bg: P.purpleLight, textLabel: "#FFFFFF", frameBox: P.night },
};
const stickerWidth = (s: CardSticker) => {
  const size = Math.max(36, s.size ?? 58);
  const main = measure(upper(s.text), BARLOW, 900, size);
  const bottom = s.bottom ? measure(s.bottom, INTER, 800, Math.max(30, Math.round(size * 0.46))) : 0;
  return Math.max(main, bottom) + (s.icon ? size * 0.85 + 14 : 0) + 52 + 12;
};
// Sticker: left/right aligned or centered; in card coordinates. Tilt -6..+6.
const StickerW: React.FC<{ s: CardSticker; x: number; y: number; align: "left" | "right" | "middle"; tilt: number }> = ({ s, x, y, align, tilt }) => {
  const r = STICKER[s.color ?? "yellow"];
  const size = Math.max(36, s.size ?? 58);
  const tx = align === "left" ? "0%" : align === "right" ? "-100%" : "-50%";
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: `${tx} -50%`, rotate: `${Math.max(-6, Math.min(6, tilt))}deg`, zIndex: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, background: r.bg, border: `6px solid ${r.frameBox}`, borderRadius: 18, boxShadow: `6px 10px 0 ${P.night}`, padding: s.bottom ? "10px 26px 12px" : "8px 26px 6px", whiteSpace: "nowrap" }}>
        {s.icon ? <Icon name={s.icon} size={Math.round(size * 0.85)} /> : null}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div style={{ fontFamily: BARLOW, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: 0.5, color: r.textLabel }}>{upper(s.text)}</div>
          {s.bottom ? <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: Math.max(30, Math.round(size * 0.46)), lineHeight: 1.15, color: r.textLabel === "#FFFFFF" ? "#FFFFFF" : P.nightLight, marginTop: 4 }}>{s.bottom}</div> : null}
        </div>
      </div>
    </div>
  );
};
type Area = { x: number; y: number; width: number; size: number };
// Mascot head check: mascots are drawn on the top layer (z 9), so their heads never end up behind anything.
// Production also stops if a head box overlaps a text element (button, sticker, note, source strip, badge row).
type Box = Area & { name: string };
const MASCOT_Z = 9;
// Head box (viewBox coordinates: Leo 320x420, Nida 340x420; cap, beak, headphones and chin included)
const HEAD_VB = { leo: { w: 320, x0: 120, x1: 320, y0: 0, y1: 118 }, nida: { w: 340, x0: 92, x1: 336, y0: 20, y1: 216 } };
const headBox = (who: "leo" | "nida", x: number, y: number, size: number, dir: 1 | -1): Box => {
  const b = HEAD_VB[who];
  const o = size / b.w;
  const x0 = dir === 1 ? b.x0 : b.w - b.x1;
  const x1 = dir === 1 ? b.x1 : b.w - b.x0;
  return { name: who === "leo" ? "Leo's head" : "Nida's head", x: x + x0 * o, y: y + b.y0 * o, width: (x1 - x0) * o, size: (b.y1 - b.y0) * o };
};
const intersects = (a: Area, b: Area, margin = 6) => a.x - margin < b.x + b.width && b.x < a.x + a.width + margin && a.y - margin < b.y + b.size && b.y < a.y + a.size + margin;
const startCheck = (starts: Box[], blockers: Box[], errors: string[], cardNo: number) => {
  for (const b of starts) for (const e of blockers) if (intersects(b, e)) errors.push(`card ${cardNo}: ${b.name} overlaps ${e.name} (a mascot head must never sit behind/under anything); move the mascot or the element`);
};
// Called as a plain function (overflow errors are collected before the card is drawn).
// pin: card coordinate of the flag pin on the map; if given, the first sticker (when it has no spot) goes next to the pin without covering the flag
const Stickers: React.FC<{ list?: CardSticker[]; area: Area; errors: string[]; cardNo: number; pin?: [number, number]; boxes?: Box[] }> = ({ list, area, errors, cardNo, pin, boxes }) => (
  <>
    {(list ?? []).slice(0, 2).map((s, i) => {
      if (pin && (s.place === "pin" || (!s.place && i === 0)) && s.x === undefined) {
        const widthPx = stickerWidth(s);
        const onLeft = pin[0] - 40 - widthPx >= EDGE;
        const x = onLeft ? pin[0] - 40 : pin[0] + 40;
        if (!onLeft && x + widthPx > W - EDGE + 8) errors.push(`card ${cardNo}: sticker "${s.text}" doesn't fit next to the pin; shorten it`);
        const loadP = Math.max(36, s.size ?? 58) * (s.bottom ? 1.75 : 1.2) + 30;
        boxes?.push({ name: `sticker "${s.text}"`, x: onLeft ? x - widthPx : x, y: pin[1] - 40 - loadP / 2, width: widthPx, size: loadP });
        return <StickerW key={i} s={s} x={onLeft ? x : x} y={pin[1] - 40} align={onLeft ? "right" : "left"} tilt={s.tilt ?? -4} />;
      }
      const place = s.place && s.place !== "pin" ? s.place : i === 0 ? "top-left" : "bottom-right";
      const left = place.endsWith("left");
      const right = place.endsWith("right");
      const top = place.startsWith("top");
      const widthPx = stickerWidth(s);
      const loadH = Math.max(36, s.size ?? 58) * (s.bottom ? 1.75 : 1.2) + 30;
      let x = left ? EDGE + 4 : right ? W - EDGE - 4 : W / 2;
      let y = top ? area.y + loadH / 2 + 6 : area.y + area.size - loadH / 2 - 10;
      if (s.x !== undefined) x = s.x;
      if (s.y !== undefined) y = s.y;
      const align = s.x !== undefined ? "middle" : left ? "left" : right ? "right" : "middle";
      const leftEdge = align === "left" ? x : align === "right" ? x - widthPx : x - widthPx / 2;
      if (leftEdge < EDGE - 8 || leftEdge + widthPx > W - EDGE + 8) errors.push(`card ${cardNo}: sticker "${s.text}" runs into the edge margin (width ~${Math.round(widthPx)} px); shorten the text or reduce size`);
      boxes?.push({ name: `sticker "${s.text}"`, x: leftEdge, y: y - loadH / 2, width: widthPx, size: loadH });
      return <StickerW key={i} s={s} x={x} y={y} align={align} tilt={s.tilt ?? (i === 0 ? -4 : 4)} />;
    })}
  </>
);

// Main illustration: the 984x600 artwork is fitted into the area and centered
const Drawing: React.FC<{ card: IllCard; area: Area }> = ({ card, area }) => {
  const Artwork = cardDrawing(card.drawing);
  if (!Artwork) return null;
  const s = Math.min(1, area.width / DRAWING_BOX.width, area.size / DRAWING_BOX.size);
  return (
    <div style={{ position: "absolute", left: area.x + (area.width - DRAWING_BOX.width * s) / 2, top: area.y + (area.size - DRAWING_BOX.size * s) / 2, width: DRAWING_BOX.width, height: DRAWING_BOX.size, scale: String(s), transformOrigin: "0 0", zIndex: 3 }}>
      <Artwork a={card.drawingOptions ?? {}} />
    </div>
  );
};

// Top heading: (counter) + category; category at least 70 px. Called as a plain function (overflow errors are collected before the card is drawn).
const TopTitle: React.FC<{ text: string; counter?: [number, number]; errors: string[]; cardNo: number }> = ({ text, counter, errors, cardNo }) => {
  const area = INNER - (counter ? 104 + 22 : 0) - 8;
  const size = fitSize(text, 88, area);
  if (size < 70) errors.push(`card ${cardNo}: category "${text}" doesn't fit at 70 px; shorten it`);
  return (
    <div style={{ position: "absolute", left: EDGE, top: TOP, width: INNER, height: HEADING_H, display: "flex", alignItems: "center", gap: 22 }}>
      {counter ? <CounterBadge no={counter[0]} total={counter[1]} /> : null}
      <div style={{ whiteSpace: "nowrap" }}><OutlineText text={text} size={Math.max(70, size)} /></div>
    </div>
  );
};

// Notebook paper box (explanation / recipe): height computed up front; position (top) is given by the caller
const BOX_TEXT = 36;
const BOX_LINE = Math.round(BOX_TEXT * 1.27);
const BOX_PAD = { top: 30, bottom: 26, side: 40 };
const NOTE_LINE = 38;
type BoxMetrics = { paragraphs: string[][]; noteLine: string[]; heightPx: number };
const measureBox = (text: string | string[], inGameName: boolean, sourceNote: string | undefined, numbered: boolean): BoxMetrics => {
  const list = Array.isArray(text) ? text : [text];
  const area = INNER - 2 * BOX_PAD.side - 12 - (numbered ? 58 : 0);
  const paragraphs = list.map((p) => wrapText(p, BOX_TEXT, area));
  const noteLine = sourceNote ? wrapText(sourceNote, 30, INNER - 2 * BOX_PAD.side - 12 - 42, 700) : [];
  const line = paragraphs.reduce((a, p) => a + p.length, 0);
  const heightPx = BOX_PAD.top + BOX_PAD.bottom + line * BOX_LINE + (list.length - 1) * 12 + (inGameName ? 52 : 0) + (noteLine.length ? 14 + noteLine.length * NOTE_LINE : 0);
  return { paragraphs, noteLine, heightPx };
};
const PaperBox: React.FC<{ metrics: BoxMetrics; top: number; inGameName?: string; nameLabel?: string; numbered?: boolean; tilt?: number }> = ({ metrics, top, inGameName, nameLabel, numbered, tilt = -0.8 }) => (
  <div style={{ position: "absolute", left: EDGE, top: top, width: INNER, height: metrics.heightPx, rotate: `${tilt}deg`, zIndex: 4 }}>
    <div style={{ position: "absolute", inset: 0, background: P.paper, border: `${K}px solid ${P.night}`, borderRadius: 22, boxShadow: `6px 12px 0 ${P.night}`, boxSizing: "border-box" }} />
    {/* band */}
    <div style={{ position: "absolute", top: -20, left: "50%", translate: "-50% 0px", rotate: "2deg", width: 150, height: 36, background: P.tealLight, border: `3px solid ${P.night}`, opacity: 0.94 }} />
    {/* pink margin line */}
    <div style={{ position: "absolute", left: 26, top: K, bottom: K, width: 4, background: P.pinkLight }} />
    <div style={{ position: "absolute", inset: 0, padding: `${BOX_PAD.top}px ${BOX_PAD.side}px ${BOX_PAD.bottom}px ${BOX_PAD.side + 12}px`, display: "flex", flexDirection: "column", gap: 12, boxSizing: "border-box" }}>
      {metrics.paragraphs.map((p, i) => (
        <div key={i} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
          {numbered ? (
            <div style={{ width: 42, height: 42, marginTop: 2, flexShrink: 0, borderRadius: "50%", background: i % 2 ? P.teal : P.pink, border: `5px solid ${P.night}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BARLOW, fontWeight: 900, fontSize: 28, color: i % 2 ? P.night : "#FFFFFF", boxSizing: "border-box" }}>{i + 1}</div>
          ) : null}
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: BOX_TEXT, lineHeight: `${BOX_LINE}px`, color: P.night, letterSpacing: -0.3 }}>
            {p.map((s, j) => <div key={j} style={{ whiteSpace: "nowrap" }}>{s}</div>)}
          </div>
        </div>
      ))}
      {inGameName ? (
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 2, height: 40 }}>
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 30, color: "#FFFFFF", background: P.pink, border: `3px solid ${P.night}`, borderRadius: 10, padding: "0px 12px 2px", whiteSpace: "nowrap" }}>{nameLabel ?? "In-game name"}</span>
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 32, color: P.night, whiteSpace: "nowrap" }}>{inGameName}</span>
        </div>
      ) : null}
      {metrics.noteLine.length ? (
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginTop: 2 }}>
          <div style={{ marginTop: 3 }}><Icon name="warning" size={32} /></div>
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, lineHeight: `${NOTE_LINE}px`, color: P.nightLight }}>
            {metrics.noteLine.map((x, i) => <div key={i} style={{ whiteSpace: "nowrap" }}>{x}</div>)}
          </div>
        </div>
      ) : null}
    </div>
  </div>
);

// Card heading (category strip + big heading). Plain function: returns { hand, bottom }.
const CATEGORY_SIZE = 40;
const cardHeading = (category: string, heading: string, bg: CardBackground, errors: string[], cardNo: number) => {
  const size = fitSize(heading, 88, INNER - 8);
  if (size < 70) errors.push(`card ${cardNo}: heading "${heading}" doesn't fit at 70 px; shorten it`);
  const stripColor = bg === "teal" ? P.pink : P.teal;
  const stripText = bg === "teal" ? "#FFFFFF" : P.night;
  const headingTop = TOP + 66;
  const hand = (
    <>
      <div style={{ position: "absolute", left: EDGE, top: TOP - 6, zIndex: 5 }}>
        <div style={{ display: "inline-block", rotate: "-1.5deg", background: stripColor, border: `6px solid ${P.night}`, borderRadius: 14, boxShadow: SHADOW(7), padding: "4px 20px 0px", fontFamily: BARLOW, fontWeight: 900, fontSize: CATEGORY_SIZE, lineHeight: 1.05, color: stripText, letterSpacing: 1, whiteSpace: "nowrap" }}>{upper(category)}</div>
      </div>
      <div style={{ position: "absolute", left: EDGE, top: headingTop, zIndex: 5, whiteSpace: "nowrap" }}><OutlineText text={upper(heading)} size={Math.max(70, size)} color={bg === "paper" ? P.pink : undefined} /></div>
    </>
  );
  return { hand, bottom: headingTop + Math.round(Math.max(70, size) * 1.02) };
};

// Source strip: one line, a dark pill as tall as the counter (60 px). On inner cards left of the counter (bottom row),
// on badge cards (cover/summary) 12 px above the badge row. 28 px; 27/26 px if it doesn't fit; error if it doesn't fit at 26 px.
const SOURCE_SIZES = [28, 27, 26];
const SOURCE_H = 60;
const SOURCE_MARGIN = 4 + 14 + 30 + 12 + 18 + 4; // frame + left gap + icon + spacing + right gap + frame
const sourceWidth = (m: string, size: number) => measure(m, INTER, 700, size) * 1.03 + SOURCE_MARGIN;
const SourceStrip: React.FC<{ text: string; size: number; top: number }> = ({ text, size, top }) => (
  <div style={{ position: "absolute", left: EDGE, top: top, height: SOURCE_H, zIndex: 7, display: "flex", alignItems: "center", gap: 12, background: "rgba(26,11,46,0.88)", border: `4px solid ${P.night}`, borderRadius: 16, padding: "0 18px 0 14px", boxSizing: "border-box" }}>
    <Icon name="news" size={30} color={P.paper} />
    <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: size, lineHeight: 1, color: P.paper, whiteSpace: "nowrap" }}>{text}</div>
  </div>
);

// Board layout: the drawing sits inside a taped paper frame (slightly tilted). Returns the inner area.
const FRAME_EDGE = 22;
// inside the frame: dark tone of the card background (opacityK), the drawing stays bright
const FRAME_INNER: Record<CardBackground, string> = { navy: "#16214A", petrol: "#083A3F", purple: "#2A1158", pink: "#6A1247", teal: "#0B6B64", paper: "#2A1748", duo: "#2A1748" };
const Frame: React.FC<{ area: Area; bg: CardBackground; tilt: number }> = ({ area, bg, tilt }) => (
  <div style={{ position: "absolute", left: area.x, top: area.y, width: area.width, height: area.size, rotate: `${tilt}deg`, zIndex: 2 }}>
    <div style={{ position: "absolute", inset: 0, background: P.paper, border: `${K}px solid ${P.night}`, borderRadius: 18, boxShadow: `8px 12px 0 ${P.night}` }} />
    <div style={{ position: "absolute", inset: FRAME_EDGE, background: FRAME_INNER[bg], border: `5px solid ${P.night}`, borderRadius: 10, overflow: "hidden" }}>
      <DotPattern color="#FFFFFF" opacityK={0.08} interval={36} r={3} />
    </div>
    {/* corner tapes */}
    <div style={{ position: "absolute", top: -16, left: -22, rotate: "-32deg", width: 120, height: 34, background: P.pinkLight, border: `3px solid ${P.night}`, opacity: 0.95 }} />
    <div style={{ position: "absolute", top: -16, right: -22, rotate: "32deg", width: 120, height: 34, background: P.tealLight, border: `3px solid ${P.night}`, opacity: 0.95 }} />
  </div>
);
const innerArea = (a: Area): Area => ({ x: a.x + FRAME_EDGE + 14, y: a.y + FRAME_EDGE + 14, width: a.width - 2 * (FRAME_EDGE + 14), size: a.size - 2 * (FRAME_EDGE + 14) });

// Bottom row: badge + short note (left; badge cards only), counter + progress (right, every card)
const BottomLine: React.FC<{ verdict: Verdict; note?: string; no: number; total: number; badge: boolean; hideRight?: boolean }> = ({ verdict, note, no, total, badge, hideRight }) => (
  <>
    {badge ? (
      <div style={{ position: "absolute", left: EDGE, top: LABEL_Y, height: 60, display: "flex", alignItems: "center", zIndex: 7 }}>
        <div style={{ background: "rgba(26,11,46,0.88)", border: `4px solid ${P.night}`, borderRadius: 16, padding: "5px 18px 5px 6px" }}>
          <BadgeSticker verdict={verdict} size={34} note={note} noteColor="#FFFFFF" />
        </div>
      </div>
    ) : null}
    {hideRight ? null : (
      <div style={{ position: "absolute", right: EDGE, top: LABEL_Y, height: 60, display: "flex", alignItems: "center", zIndex: 7 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, background: "rgba(26,11,46,0.88)", border: `4px solid ${P.night}`, borderRadius: 16, padding: "6px 16px" }}>
          <span style={{ fontFamily: BARLOW, fontWeight: 900, fontSize: 34, lineHeight: 1, color: "#FFFFFF" }}>{no}/{total}</span>
          <div style={{ width: 90, height: 16, borderRadius: 999, border: `3px solid ${P.paper}`, overflow: "hidden", boxSizing: "border-box" }}>
            <div style={{ width: `${Math.round((no / total) * 100)}%`, height: "100%", background: `linear-gradient(90deg, ${P.pink}, ${P.teal})` }} />
          </div>
        </div>
      </div>
    )}
  </>
);
const SampleStamp: React.FC = () => (
  <div style={{ position: "absolute", top: 6, left: 0, width: W, display: "flex", justifyContent: "center", zIndex: 20 }}>
    <div style={{ background: P.yellow, color: P.night, fontFamily: BARLOW, fontWeight: 800, fontSize: 28, padding: "2px 14px", border: `4px solid ${P.night}` }}>SAMPLE · CONTENT NOT VERIFIED</div>
  </div>
);

// Two-tone big heading line (accent in the second color)
const TwoToneLine: React.FC<{ text: string; accent?: string; size: number; accentColor: string }> = ({ text, accent, size, accentColor }) => {
  const m = upper(text);
  const v = accent ? upper(accent) : "";
  const i = v ? m.indexOf(v) : -1;
  const st = { display: "inline" } as const;
  if (i < 0) return <OutlineText text={m} size={size} styleObj={{ whiteSpace: "nowrap" }} />;
  return (
    <div style={{ display: "flex", whiteSpace: "pre" }}>
      {i > 0 ? <OutlineText text={m.slice(0, i)} size={size} styleObj={st} /> : null}
      <OutlineText text={v} size={size} color={accentColor} styleObj={st} />
      {i + v.length < m.length ? <OutlineText text={m.slice(i + v.length)} size={size} styleObj={st} /> : null}
    </div>
  );
};

// ---------- card ----------
// video: drawn inside the scroll-card video; the card counter + progress bar at the bottom right are hidden (the top strip already has them).
// Layout stays the same (the source strip keeps its place); PNGs are not affected.
export const CarouselIllCard: React.FC<{ data: CarouselData; index: number; video?: boolean }> = ({ data, index, video }) => {
  const ready = useFontReady();
  const cardList = data.cardList as IllCard[];
  const card = cardList[index];
  const total = cardList.length;
  const no = index + 1;
  const errors: string[] = [];
  const verdict = card.verdict ?? data.verdict;
  const note = card.verdictNoteValue ?? data.verdictNoteShort ?? data.verdictNote;
  const board = data.illLayout === "board";
  const infos = cardList.map((k, i) => (k.type === "info" ? i : -1)).filter((i) => i >= 0);
  const bg: CardBackground = card.bg ?? (card.type === "info" ? INFO_LOOP[infos.indexOf(index) % INFO_LOOP.length] : DEFAULT_BACKGROUND[card.type]);
  const accentColor = bg === "teal" ? P.pink : P.teal;

  // Accuracy badge: by default on the cover and summary cards only (owner's decision, 03.12.2026); card.badge turns it on/off
  const hasBadge = card.badge ?? (card.type === "cover" || card.type === "summary");
  const counterWidth = measure(`${no}/${total}`, BARLOW, 900, 34) + 12 + 90 + 2 * 16 + 8;
  const leftLimit = INNER - counterWidth - 16; // width left of the counter on the bottom row
  // badge + short note must not collide with the counter
  if (hasBadge) {
    const badgeWidth = 6 + 16 + 34 * 0.75 + 10 + measure(verdict, BARLOW, 900, 34) + 16 + 10 + 18 + (note ? 12 + measure(note, INTER, 800, 30) : 0) + 8;
    if (badgeWidth > leftLimit) errors.push(`card ${no}: badge note "${note}" hits the counter (~${Math.round(badgeWidth)} px, at most ${Math.round(leftLimit)}); shorten it`);
  }

  // source strip (if any, one line): on cards without a badge, left of the counter on the bottom row; on badge cards, above the badge (content base moves up)
  const source = card.source?.trim();
  const sourceArea = hasBadge ? INNER : leftLimit;
  let sourceSize = 0;
  if (source) {
    sourceSize = SOURCE_SIZES.find((b) => sourceWidth(source, b) <= sourceArea) ?? 0;
    if (!sourceSize) {
      errors.push(`card ${no}: source strip doesn't fit on one line (~${Math.round(sourceWidth(source, 26))} px at 26 px, at most ${Math.round(sourceArea)}); shorten "${source}"`);
      sourceSize = 26;
    }
  }
  const sourceTop = hasBadge ? LABEL_Y - 12 - SOURCE_H : LABEL_Y;
  const topSource = !!source && hasBadge; // is the source strip above the badge row
  const groundY = topSource ? sourceTop : LABEL_Y; // base line for mascots/drawing
  const innerBottom = topSource ? groundY - 22 : CONTENT_BOTTOM; // bottom limit of the content
  // boxes of text elements for the mascot head check
  const blockers: Box[] = [];
  const starts: Box[] = [];
  if (topSource) blockers.push({ name: "source strip", x: EDGE, y: sourceTop, width: sourceWidth(source!, sourceSize), size: SOURCE_H });
  blockers.push({ name: hasBadge ? "badge row" : "bottom row (source strip + counter)", x: EDGE, y: LABEL_Y, width: INNER, size: 60 });
  // Mascot: drawn on the top layer, head box recorded
  const drawMascot = (who: "leo" | "nida", x: number, y: number, size: number, dir: 1 | -1, t: number, extra?: { pointer?: [number, number]; pointerW?: number }) => {
    starts.push(headBox(who, x, y, size, dir));
    return (
      <div key={who} style={{ position: "absolute", inset: 0, zIndex: MASCOT_Z, pointerEvents: "none" }}>
        <Mascot who={who} x={x} y={y} size={size} dir={dir} t={t} pointer={extra?.pointer} pointerW={extra?.pointerW} />
      </div>
    );
  };

  let body: React.ReactNode = null;

  if (card.type === "cover") {
    const series = card.seriesStrip ?? `${data.series}${data.section ? ` · Part ${data.section}` : ""}`;
    const lines = card.heading.slice(0, 3);
    const size = Math.min(150, ...lines.map((s) => fitSize(s, 150, INNER - 10)));
    if (size < 96) errors.push(`card ${no}: cover heading doesn't fit at 96 px; shorten the lines`);
    const topSize = card.topLine ? Math.min(64, fitSize(card.topLine, 64, INNER - 10)) : 0;
    if (card.topLine && topSize < 50) errors.push(`card ${no}: top line doesn't fit at 50 px; shorten it`);
    const topLineY = TOP + 80;
    const headingTop = card.topLine ? topLineY + Math.round(topSize * 1.08) + 6 : TOP + 78;
    const headingSub = headingTop + lines.length * Math.round(size * 0.98);
    const promiseLine = card.promise ? wrapText(card.promise, 36, INNER, 800) : [];
    if (promiseLine.length > 2) errors.push(`card ${no}: promise is longer than 2 lines; shorten it`);
    const promiseSub = headingSub + (promiseLine.length ? 16 + promiseLine.length * 46 : 0);
    const hasMascot = (card.mascot ?? "both") !== "none";
    const top = promiseSub + (board ? 48 : 24); // board: frame tapes must not overlap the promise
    const areaRaw: Area = hasMascot ? { x: EDGE + 150, y: top, width: INNER - 150, size: groundY - 110 - top } : { x: EDGE + 40, y: top, width: INNER - 80, size: groundY - 24 - top };
    const area = board ? innerArea(areaRaw) : areaRaw;
    if (areaRaw.size < 330) errors.push(`card ${no}: only ${Math.round(areaRaw.size)} px left for the cover illustration (at least 330); shorten the heading or the promise`);
    const mascot = card.mascot ?? "both";
    const mSize = 170;
    body = (
      <>
        <div style={{ position: "absolute", left: EDGE, top: TOP + 4, zIndex: 5 }}><SeriesStrip text={series} size={40} /></div>
        {card.topLine ? <div style={{ position: "absolute", left: EDGE, top: topLineY, zIndex: 5, whiteSpace: "nowrap" }}><OutlineText text={card.topLine} size={topSize} color={P.paper} /></div> : null}
        <div style={{ position: "absolute", left: EDGE, top: headingTop, display: "flex", flexDirection: "column", zIndex: 5 }}>
          {lines.map((s, i) => <div key={i} style={{ height: Math.round(size * 0.98) }}><TwoToneLine text={s} accent={card.accent} size={size} accentColor={accentColor} /></div>)}
        </div>
        {promiseLine.length ? (
          <div style={{ position: "absolute", left: EDGE + 4, top: headingSub + 16, fontFamily: INTER, fontWeight: 800, fontSize: 36, lineHeight: "46px", color: P.paper, textShadow: `0 4px 0 ${P.night}`, zIndex: 5 }}>
            {promiseLine.map((s, i) => <div key={i} style={{ whiteSpace: "nowrap" }}>{s}</div>)}
          </div>
        ) : null}
        {board ? <Frame area={areaRaw} bg={bg} tilt={1.2} /> : null}
        <Drawing card={card} area={area} />
        {Stickers({ list: card.stickers, area: areaRaw, errors, cardNo: no, boxes: blockers })}
        {mascot === "leo" || mascot === "both" ? drawMascot("leo", EDGE - 6, groundY - 16 - mSize * 1.31, mSize, 1, 4) : null}
        {mascot === "nida" || mascot === "both" ? drawMascot("nida", EDGE + (mascot === "both" ? 150 : 0), groundY - 16 - mSize * 1.235, mSize, 1, 30) : null}
        {/* swipe hint */}
        {(() => { const kg = measure(upper(card.swipe ?? "Swipe"), BARLOW, 900, 44) + 10 + 52 + 44 + 12; blockers.push({ name: "SWIPE sticker", x: W - EDGE - kg, y: groundY - 92, width: kg, size: 66 }); return null; })()}
        <div style={{ position: "absolute", right: EDGE, top: groundY - 92, rotate: "-4deg", zIndex: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, background: P.paper, border: `6px solid ${P.night}`, borderRadius: 999, boxShadow: `5px 8px 0 ${P.night}`, padding: "4px 22px 2px" }}>
            <span style={{ fontFamily: BARLOW, fontWeight: 900, fontSize: 44, lineHeight: 1.05, color: P.night }}>{upper(card.swipe ?? "Swipe")}</span>
            <svg viewBox="0 0 60 40" width={52} style={{ display: "block", overflow: "visible" }}><path d="M4,20 L50,20 M34,6 L52,20 L34,34" fill="none" stroke={P.pink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
      </>
    );
  } else if (card.type === "info" || card.type === "map") {
    const hasHeading = !!card.heading;
    const counter: [number, number] | undefined = card.type === "info" && !hasHeading ? card.counter ?? (infos.length > 1 ? [infos.indexOf(index) + 1, infos.length] : undefined) : undefined;
    const start = hasHeading ? cardHeading(card.category, card.heading!, bg, errors, no) : null;
    const innerTop = start ? start.bottom + 18 : CONTENT_TOP;
    const text = card.type === "info" ? card.explanation : card.recipe;
    const numbered = card.type === "map" && Array.isArray(card.recipe) && card.recipe.length > 1 && card.numbered !== false;
    const metrics = measureBox(text, !!card.inGameName, card.sourceNote, numbered);
    const nameLabel = card.type === "info" ? card.nameLabel : undefined;
    if (card.inGameName && measure(nameLabel ?? "In-game name", INTER, 800, 30) + 30 + measure(card.inGameName, INTER, 800, 32) > INNER - 2 * BOX_PAD.side - 12) errors.push(`card ${no}: line "${card.inGameName}" doesn't fit in the box; shorten it`);
    // notebook: drawing on top, box below · board (info only): box on top, framed drawing below
    const boardInfo = board && card.type === "info";
    const boxTop = boardInfo ? innerTop + 8 : innerBottom - metrics.heightPx;
    const areaRaw: Area = boardInfo ? { x: EDGE + 6, y: boxTop + metrics.heightPx + 40, width: INNER - 12, size: innerBottom - (boxTop + metrics.heightPx + 40) } : { x: EDGE, y: innerTop, width: INNER, size: boxTop - 30 - innerTop };
    const area = boardInfo ? innerArea(areaRaw) : areaRaw;
    const minimum = card.type === "map" ? 420 : 340;
    const hp = card.type === "map" ? card.map.pin ?? card.map.route?.[card.map.route.length - 1] : undefined;
    const pinCard: [number, number] | undefined = hp ? [area.x + hp[0] * area.width, area.y + hp[1] * area.size] : undefined;
    if (areaRaw.size < minimum) errors.push(`card ${no}: text box too long, only ${Math.round(areaRaw.size)} px left for the ${card.type === "map" ? "map" : "drawing"} (at least ${minimum}); shorten the text`);
    body = (
      <>
        {start ? start.hand : TopTitle({ text: card.category, counter, errors, cardNo: no })}
        {card.type === "info" ? (
          <>
            {boardInfo ? <Frame area={areaRaw} bg={bg} tilt={index % 2 ? 1.2 : -1.2} /> : null}
            <Drawing card={card} area={area} />
          </>
        ) : (
          <div style={{ position: "absolute", left: area.x, top: area.y, rotate: "-1deg", filter: `drop-shadow(6px 12px 0 ${P.night})` }}>
            <PaperMapPiece widthPx={area.width} heightPx={area.size} t={14} settings={card.map} />
            <div style={{ position: "absolute", left: 26, bottom: 24, rotate: "-3deg", background: P.paper, border: `5px solid ${P.night}`, borderRadius: 10, padding: "2px 14px 0px", fontFamily: BARLOW, fontWeight: 900, fontSize: 34, letterSpacing: 2, color: P.night, boxShadow: SHADOW(5) }}>ILLUSTRATIVE · NOT TO SCALE</div>
          </div>
        )}
        {Stickers({ list: card.stickers, area: areaRaw, errors, cardNo: no, pin: pinCard })}
        <PaperBox metrics={metrics} top={boxTop} inGameName={card.inGameName} nameLabel={nameLabel} numbered={numbered} tilt={boardInfo ? 0 : index % 2 ? 0.8 : -0.8} />
      </>
    );
  } else if (card.type === "stepList") {
    const stepList = card.stepList.slice(0, 4);
    if (card.stepList.length > 4 || card.stepList.length < 2) errors.push(`card ${no}: a steps card needs 3-4 steps (${card.stepList.length})`);
    const start = card.heading ? cardHeading(card.category, card.heading, bg, errors, no) : null;
    const innerTop = start ? start.bottom + 18 : CONTENT_TOP;
    const BADGE_SIZE = 62;
    const ICON = 64;
    const textArea = INNER - 60 - 30 - BADGE_SIZE - 26 - ICON - 26 - 30;
    const lines = stepList.map((a) => wrapText(a.text, 38, textArea, 800));
    lines.forEach((s, i) => s.length > 2 && errors.push(`card ${no}: step ${i + 1} is longer than 2 lines; shorten it`));
    const lineHeightPx = lines.map((s) => Math.max(card.explanation ? 100 : 116, 34 + s.length * 48));
    const DESC_TEXT = 34;
    const DESC_LINE = 43;
    const descList = card.explanation ? (Array.isArray(card.explanation) ? card.explanation : [card.explanation]) : [];
    const descLine = descList.map((a) => wrapText(a, DESC_TEXT, INNER - 14 - 46 - 30 - 40, 700));
    const descHeight = descList.length ? 18 + descLine.reduce((a, p) => a + p.length, 0) * DESC_LINE + (descList.length - 1) * 8 : 0;
    const pageHeight = 26 + lineHeightPx.reduce((a, b) => a + b, 0) + descHeight + (card.sourceNote ? 56 : 0) + 22;
    const pageTop = innerBottom - pageHeight;
    const areaRaw: Area = { x: EDGE, y: innerTop, width: INNER, size: pageTop - 40 - innerTop };
    const area = board ? innerArea(areaRaw) : areaRaw;
    if (card.drawing && areaRaw.size < 220) errors.push(`card ${no}: steps leave only ${Math.round(areaRaw.size)} px for the drawing (at least 220)`);
    body = (
      <>
        {start ? start.hand : TopTitle({ text: card.category, errors, cardNo: no })}
        {card.drawing && board ? <Frame area={areaRaw} bg={bg} tilt={-1} /> : null}
        {card.drawing ? <Drawing card={card} area={area} /> : null}
        {Stickers({ list: card.stickers, area: areaRaw, errors, cardNo: no })}
        <div style={{ position: "absolute", left: EDGE + 14, top: pageTop, width: INNER - 14, height: pageHeight, zIndex: 4 }}>
          <div style={{ position: "absolute", inset: 0, background: P.paper, border: `${K}px solid ${P.night}`, borderRadius: 24, boxShadow: SHADOW(12) }} />
          {/* spiral (left edgePx) */}
          <div style={{ position: "absolute", left: -26, top: 34, bottom: 34, display: "flex", flexDirection: "column", justifyContent: "space-around" }}>
            {Array.from({ length: Math.max(3, stepList.length + 1) }).map((_, i) => <div key={i} style={{ width: 54, height: 22, borderRadius: 11, border: `6px solid ${P.night}`, background: P.metal, boxSizing: "border-box" }} />)}
          </div>
          {/* pink place imi */}
          <svg viewBox="0 0 60 130" width={46} style={{ position: "absolute", right: 150, top: -16, display: "block", overflow: "visible" }}>
            <path d="M4,0 L56,0 L56,124 L30,100 L4,124 Z" fill={P.pink} stroke={P.night} strokeWidth={6} strokeLinejoin="round" />
          </svg>
          <div style={{ position: "absolute", left: 60 + BADGE_SIZE + 14, top: K, height: 26 + lineHeightPx.reduce((a, b) => a + b, 0), width: 4, background: P.pinkLight }} />
          <div style={{ position: "absolute", inset: 0, padding: "26px 30px 18px 46px", boxSizing: "border-box" }}>
            {stepList.map((a, i) => {
              const pink = i % 2 === 0;
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", height: lineHeightPx[i], borderBottom: i < stepList.length - 1 || descList.length ? `4px solid ${P.paperLine}` : "none", gap: 26, boxSizing: "border-box" }}>
                  <div style={{ width: BADGE_SIZE, height: BADGE_SIZE, flexShrink: 0, borderRadius: "50%", background: pink ? P.pink : P.teal, border: `6px solid ${P.night}`, boxShadow: SHADOW(5), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BARLOW, fontWeight: 900, fontSize: 42, color: pink ? "#FFFFFF" : P.night, boxSizing: "border-box" }}>{i + 1}</div>
                  <div style={{ flex: 1, fontFamily: INTER, fontWeight: 800, fontSize: 38, lineHeight: "48px", color: P.night, letterSpacing: -0.3 }}>
                    {lines[i].map((s, j) => <div key={j} style={{ whiteSpace: "nowrap" }}>{s}</div>)}
                  </div>
                  {a.icon ? (
                    <div style={{ width: ICON + 16, height: ICON + 16, flexShrink: 0, borderRadius: 20, background: pink ? "#FFD6E8" : P.tealLight, border: `5px solid ${P.night}`, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", rotate: `${pink ? -4 : 4}deg` }}>
                      <Icon name={a.icon as MiniIcon} size={ICON - 12} />
                    </div>
                  ) : null}
                </div>
              );
            })}
            {descList.length ? (
              <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 8, fontFamily: INTER, fontWeight: 700, fontSize: DESC_TEXT, lineHeight: `${DESC_LINE}px`, color: P.nightLight, letterSpacing: -0.3 }}>
                {descLine.map((p, i) => <div key={i}>{p.map((x, j) => <div key={j} style={{ whiteSpace: "nowrap" }}>{x}</div>)}</div>)}
              </div>
            ) : null}
            {card.sourceNote ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14, marginLeft: BADGE_SIZE + 26 }}>
                <Icon name="warning" size={32} />
                <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: P.nightLight, whiteSpace: "nowrap" }}>{card.sourceNote}</span>
              </div>
            ) : null}
          </div>
        </div>
      </>
    );
  } else if (card.type === "summary") {
    const items = card.items.slice(0, 6);
    if (card.items.length > 6 || card.items.length < 3) errors.push(`card ${no}: a summary card needs 3-6 items (${card.items.length})`);
    const TEXT = items.length > 5 ? 38 : 44;
    const LINE_H = Math.round(TEXT * 1.2);
    const textArea = INNER - 30 - 24 - 62 - 36 - 30;
    const itemLine = items.map((m) => wrapText(m, TEXT, textArea, 800));
    itemLine.forEach((x, i) => x.length > 2 && errors.push(`card ${no}: summary item ${i + 1} is longer than 2 lines; shorten it`));
    const footnoteLine = card.footnote ? wrapText(card.footnote, 30, 560, 700) : [];
    if (footnoteLine.length > 2) errors.push(`card ${no}: footnote is longer than 2 lines; shorten it`);
    const TAB = 100;
    const tabTop = TOP + 4;
    const pageTop = tabTop + TAB - K;
    const pageBottom = innerBottom - 24;
    const pageHeight = pageBottom - pageTop;
    const mSize = 180;
    const BOTTOM_PAD = 30 + footnoteLine.length * 38 + 150; // footnote + Leo and Nida in the bottom corners
    const lineHeightPx = itemLine.map((x) => Math.max(96, 26 + x.length * LINE_H));
    const remaining = pageHeight - 36 - BOTTOM_PAD - lineHeightPx.reduce((a, b) => a + b, 0);
    if (remaining < 0) errors.push(`card ${no}: summary lines don't fit on the page (${Math.round(remaining)} px); shorten the items`);
    const extra = Math.max(0, Math.min(26, Math.floor(remaining / items.length)));
    const linesY = lineHeightPx.map((y) => y + extra);
    const listSub = 30 + linesY.reduce((a, b) => a + b, 0);
    blockers.push({ name: "summary items", x: EDGE, y: pageTop, width: INNER, size: listSub });
    if (footnoteLine.length) blockers.push({ name: "footnote", x: W / 2 - 280, y: pageTop + listSub + 18, width: 560, size: 16 + footnoteLine.length * 38 });
    body = (
      <>
        <div style={{ position: "absolute", left: EDGE, top: tabTop, width: INNER }}>
          <div style={{ display: "inline-flex", alignItems: "center", height: TAB, background: P.teal, border: `${K}px solid ${P.night}`, borderBottom: "none", borderRadius: "22px 22px 0 0", padding: "4px 34px 0px", fontFamily: BARLOW, fontWeight: 900, fontSize: 76, lineHeight: 1, color: P.night, letterSpacing: 1, boxSizing: "border-box", whiteSpace: "nowrap" }}>{upper(card.heading)}</div>
        </div>
        {card.cornerDrawing ? <Drawing card={{ ...card, drawing: card.cornerDrawing }} area={{ x: W - EDGE - 250, y: 10, width: 250, size: 150 }} /> : null}
        <div style={{ position: "absolute", left: EDGE, top: pageTop, width: INNER, height: pageHeight, zIndex: 3 }}>
          <div style={{ position: "absolute", inset: 0, background: P.paper, border: `${K}px solid ${P.night}`, borderRadius: "0 26px 26px 26px", boxShadow: SHADOW(12) }} />
          <div style={{ position: "absolute", top: -26, left: 560, right: 300, display: "flex", justifyContent: "space-between" }}>
            {Array.from({ length: 3 }).map((_, i) => <div key={i} style={{ width: 22, height: 48, borderRadius: 11, border: `6px solid ${P.night}`, background: P.metal }} />)}
          </div>
          <div style={{ position: "absolute", left: 30 + 62 + 22, top: K, height: listSub, width: 4, background: P.pinkLight }} />
          <div style={{ position: "absolute", inset: 0, padding: "30px 30px 0 30px", boxSizing: "border-box" }}>
            {items.map((m, i) => {
              const pink = i % 2 === 0;
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 36, height: linesY[i], borderBottom: `4px solid ${P.paperLine}`, boxSizing: "border-box" }}>
                  <div style={{ width: 62, height: 62, flexShrink: 0, borderRadius: "50%", background: pink ? P.pink : P.teal, border: `6px solid ${P.night}`, boxShadow: SHADOW(5), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BARLOW, fontWeight: 900, fontSize: 42, color: pink ? "#FFFFFF" : P.night, boxSizing: "border-box" }}>{i + 1}</div>
                  <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: TEXT, lineHeight: `${LINE_H}px`, color: P.night, letterSpacing: -0.4 }}>
                    {itemLine[i].map((x, j) => <div key={j} style={{ whiteSpace: "nowrap" }}>{x}</div>)}
                  </div>
                </div>
              );
            })}
          </div>
          {footnoteLine.length ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: listSub + 18, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: INTER, fontWeight: 700, fontSize: 30, lineHeight: "38px", color: P.nightLight, textAlign: "center" }}>
              <div style={{ width: 560, borderTop: `4px dashed ${P.paperShade}`, marginBottom: 12 }} />
              {footnoteLine.map((x, i) => <div key={i} style={{ whiteSpace: "nowrap" }}>{x}</div>)}
            </div>
          ) : null}
        </div>
        {/* Leo and Nida hold the page from the bottom corners (in front of the page) */}
        {drawMascot("nida", EDGE - 30, pageBottom - mSize * 1.235 + 40, mSize, 1, 30)}
        {drawMascot("leo", W - EDGE - mSize + 34, pageBottom - mSize * 1.31 + 40, mSize, -1, 4)}
        {Stickers({ list: card.stickers, area: { x: EDGE, y: pageTop, width: INNER, size: pageHeight }, errors, cardNo: no, boxes: blockers })}
      </>
    );
  } else {
    // call to action
    const heading = card.heading ?? ["Found it", "useful?"];
    const accent = card.accent ?? (card.heading ? undefined : "useful?");
    const size = Math.min(150, ...heading.map((s) => fitSize(s, 150, INNER - 10)));
    if (size < 90) errors.push(`card ${no}: CTA heading doesn't fit; shorten it`);
    const headingTop = TOP + 14;
    const buttonY = headingTop + heading.length * Math.round(size * 0.98) + 40;
    const questionLine = wrapText(card.question, 42, INNER - 170, 800);
    if (questionLine.length > 2) errors.push(`card ${no}: comment question is longer than 2 lines; shorten it`);
    // Pill widths. FOLLOW goes next to SAVE (top row), so the bottom area stays free for the mascots and the drawing
    // and Leo's head never ends up behind a button. If it doesn't fit, it goes next to SEND, otherwise down to the bottom area.
    const pillW = (m: string, bottom?: string, size = 72, bottomSize = 34) => Math.max(measure(upper(m), BARLOW, 900, size), bottom ? measure(bottom, INTER, 800, bottomSize) : 0) + size * 0.8 + 14 + 2 * Math.round(size * 0.6) + 2 * K;
    const saveW = pillW("Save", card.saveSub ?? "open while playing");
    const sendW = pillW("Send", card.sendSub ?? "to a friend");
    const followW = pillW("Follow", card.followSub, 64, 32);
    const GAP = 28;
    const pile = saveW + GAP + sendW > INNER - 10 || saveW + GAP + followW <= INNER - 10; // SEND drops to row 2 if it doesn't fit, or if FOLLOW takes the spot next to SAVE
    const followSpot: "save" | "send" | "bottom" = saveW + GAP + followW <= INNER - 10 ? "save" : pile && sendW + GAP + followW <= INNER - 10 ? "send" : "bottom";
    const PILL_H = 130;
    const line2Y = buttonY + PILL_H + 22;
    const questionY = buttonY + 168 + (pile ? 160 : 0);
    const questionNoteW = 22 + 70 + 18 + Math.max(measure("COMMENT BELOW", BARLOW, 900, 40), ...questionLine.map((x) => measure(x, INTER, 800, 42))) + 34 + 32;
    const bottomTop = questionY + 86 + questionLine.length * 54 + 30;
    const followY = followSpot === "save" ? buttonY + (PILL_H - 112) / 2 : followSpot === "send" ? line2Y + (PILL_H - 112) / 2 : bottomTop;
    const saveCenter: [number, number] = [EDGE + 150, buttonY + 70];
    const mSize = 200;
    const leoX = W - EDGE - mSize + 10;
    // drawing area: between Nida and Leo (left of FOLLOW if FOLLOW moved down)
    const bottomArea: Area = followSpot === "bottom" ? { x: EDGE + 220, y: bottomTop + 20, width: INNER - 220 - 390, size: groundY - 20 - (bottomTop + 20) } : { x: EDGE + 220, y: bottomTop, width: leoX - 20 - (EDGE + 220), size: groundY - 20 - bottomTop };
    if (card.drawing && bottomArea.size < 160) errors.push(`card ${no}: only ${Math.round(bottomArea.size)} px left for the CTA drawing (at least 160)`);
    const drawingScale = Math.min(1, bottomArea.width / 984, bottomArea.size / 600);
    // if Nida holds the drawing, the drawing is aligned left (into Nida's hand); target is the drawing's bottom-left corner (handle)
    const drawingLeft = card.nidaTarget === "drawing";
    const drawingArea: Area = drawingLeft ? { ...bottomArea, x: EDGE + 200, width: 984 * drawingScale } : bottomArea;
    const drawingCenter: [number, number] = [drawingArea.x + 40 * drawingScale, drawingArea.y + (bottomArea.size + 600 * drawingScale) / 2 - 90 * drawingScale];
    const target = card.nidaTarget === "drawing" && card.drawing ? drawingCenter : saveCenter;
    if (pile && sendW > INNER) errors.push(`card ${no}: SEND button doesn't fit; shorten the bottom line`);
    // the top row holds SAVE, plus FOLLOW if it sits next to SAVE, plus SEND if it isn't moved to row 2
    const topRowW = saveW + (followSpot === "save" ? GAP + followW : 0) + (pile ? 0 : GAP + sendW);
    if (topRowW > INNER) errors.push(`card ${no}: CTA buttons are ${Math.round(topRowW)} px wide but the row is ${INNER} px; they run off the card`);
    // the CTA card already has the "COMMENT BELOW" note; a sticker doing the same job would repeat it
    (card.stickers ?? []).forEach((st) => /comment/i.test(st.text) && errors.push(`card ${no}: sticker "${st.text}" repeats the COMMENT BELOW note; remove it`));
    // blockers (text elements)
    blockers.push({ name: "SAVE button", x: EDGE, y: buttonY, width: saveW, size: PILL_H });
    const sendX = pile ? (followSpot === "send" ? W - EDGE - sendW - GAP - followW : W - EDGE - sendW) : EDGE + saveW + GAP;
    blockers.push({ name: "SEND button", x: sendX, y: pile ? line2Y : buttonY, width: sendW, size: PILL_H });
    blockers.push({ name: "COMMENT BELOW note", x: EDGE, y: questionY, width: questionNoteW, size: 86 + questionLine.length * 54 });
    const followX = followSpot === "bottom" ? W - EDGE - followW : W - EDGE - followW;
    blockers.push({ name: "FOLLOW button", x: followX, y: followY, width: followW, size: 112 });
    const followHand = (
      <div style={{ rotate: "1.5deg" }}>
        <Pill text="Follow" icon="bell" type="outline" size={64} bottom={card.followSub} bottomSize={32} />
      </div>
    );
    body = (
      <>
        <div style={{ position: "absolute", left: EDGE, top: headingTop, display: "flex", flexDirection: "column", zIndex: 5 }}>
          {heading.map((s, i) => <div key={i} style={{ height: Math.round(size * 0.98) }}><TwoToneLine text={s} accent={accent} size={size} accentColor={accentColor} /></div>)}
        </div>
        <div style={{ position: "absolute", left: EDGE, width: INNER, top: buttonY, display: "flex", alignItems: "center", flexWrap: pile ? "wrap" : "nowrap", justifyContent: pile ? "space-between" : "flex-start", rowGap: 22, columnGap: GAP, zIndex: 5 }}>
          <div style={{ rotate: "-2deg" }}><Pill text="Save" icon="download" type="filled" size={72} bottom={card.saveSub ?? "open while playing"} bottomSize={34} /></div>
          {followSpot === "save" ? <div style={{ marginLeft: "auto" }}>{followHand}</div> : null}
          {pile ? <div style={{ flexBasis: "100%", height: 0 }} /> : null}
          <div style={{ rotate: "2deg", marginLeft: pile ? "auto" : 0 }}><Pill text="Send" icon="send" type="outline" size={72} bottom={card.sendSub ?? "to a friend"} bottomSize={34} /></div>
          {followSpot === "send" ? followHand : null}
        </div>
        <div style={{ position: "absolute", left: EDGE, top: questionY, width: INNER, zIndex: 5 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 18, rotate: "-1.5deg", background: P.paper, border: `6px solid ${P.night}`, borderLeft: `26px solid ${P.teal}`, borderRadius: 18, boxShadow: `6px 10px 0 ${P.night}`, padding: "16px 34px 18px 22px" }}>
            <Icon name="question" size={70} />
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontFamily: BARLOW, fontWeight: 900, fontSize: 40, lineHeight: 1, color: P.pink, letterSpacing: 1 }}>COMMENT BELOW</span>
              <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 42, lineHeight: "54px", color: P.night }}>
                {questionLine.map((s, i) => <div key={i} style={{ whiteSpace: "nowrap" }}>{s}</div>)}
              </div>
            </div>
          </div>
        </div>
        {followSpot === "bottom" ? <div style={{ position: "absolute", right: EDGE, top: followY, zIndex: 5 }}>{followHand}</div> : null}
        {card.drawing ? <Drawing card={card} area={drawingArea} /> : null}
        {drawMascot("nida", EDGE - 10, groundY - 22 - mSize * 1.235, mSize, 1, 30, { pointer: target, pointerW: 1 })}
        {drawMascot("leo", leoX, groundY - 22 - mSize * 1.31, mSize, -1, 4)}
        {Stickers({ list: card.stickers, area: bottomArea, errors, cardNo: no, boxes: blockers })}
      </>
    );
  }


  startCheck(starts, blockers, errors, no);
  if (ready && errors.length) throw new Error(`Carousel overflow check failed:\n- ${errors.join("\n- ")}`);

  return (
    <AbsoluteFill style={{ background: P.night, overflow: "hidden" }}>
      <CardBackgroundDraw bg={bg} />
      {body}
      {source ? <SourceStrip text={source} size={sourceSize} top={sourceTop} /> : null}
      <BottomLine verdict={verdict} note={note} no={no} total={total} badge={hasBadge} hideRight={video} />
      {data.sample ? <SampleStamp /> : null}
    </AbsoluteFill>
  );
};
