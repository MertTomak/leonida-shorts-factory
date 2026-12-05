// Map list Shorts template (1080x1920): tells an "N items" list on our own neon Leonida map.
// Fixed transition language (same pace in every video): 1) neon number + zoom into the region on the map, 2) the item card opens,
// 3) the tabs (WHERE / WHEN / HOW ...) light up in turn. Top bar + progress strip and bottom panel (mini map, counter) always on screen.
// Safe area: top 200, right 140, bottom 340 (text x 40-940, y 200-1580). No channel name or watermark; badge once (at the opening).
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, BADGE, LOCALE, upper, type Verdict } from "../brand/tokens";
import { P, fadeIn, clampOpts, pop, rand } from "../illustration/base";
import { Button, Icon, textWidth, useFontReady } from "../illustration/components";
import { DRAWING_BOX, cardDrawing } from "../carousel/cardDrawings";
import type { DrawingOptions } from "../types";
import { MusicLayer } from "../shared/Music";
import { SoundLayer } from "../shared/Sounds";
import { SFX_DELAY, SFX_GAIN, SFX_MUSIC_VOLUME, type SfxType, type SoundPlan } from "../shared/soundPlan";
import { LeonidaMap, PLACES, blendCamera, placeLocation, type MapPin, type Camera } from "./LeonidaMap";

// ---------- Data ----------
export type ListItem = {
  place: string; // map place name, UPPERCASE and English spelling (must be in the PLACES table, or give location)
  location?: [number, number];
  county?: string; // county name to show (from the table if missing)
  heading: string;
  chipList?: { text: string; color?: "yellow" | "pink" | "teal" }[];
  drawing?: string;
  drawingOptions?: DrawingOptions;
  tabs: { name: string; text: string }[]; // 1-3 tab
  boost?: Record<string, number>; // contribution to the bars in the bottom panel
};
export type ListData = {
  series: string;
  verdict: Verdict;
  verdictNote?: string;
  topTitle: string; // top bar, e.g. "HIDDEN CARS"
  hook: { top: string; main: string; bottom?: string };
  hud: { heading: string; bars: { name: string; max: number; color?: "teal" | "pink" | "yellow" }[] };
  items: ListItem[];
  closing: { heading: [string, string]; accent?: string; saveSub?: string; followSub?: string; question: string };
  sources?: string[];
  music?: string;
  musicVolume?: number;
  sounds?: { sfx?: boolean };
};

// ---------- Timeline (frames) ----------
const HOOK = 78;
const TRANSITION = 33; // neon number + zoom
const CARD_IN = 14;
const ITEM_END = 10;
const CLOSING = 108;
// Lesson from the reference: tab sentences are short (one line is ideal). Duration 1.4-2.4 sec by sentence length.
const tabDuration = (text: string) => Math.round(Math.min(72, Math.max(42, 26 + text.length * 0.9)));

export const listTimeline = (v: ListData) => {
  let k = HOOK;
  const items = v.items.map((m) => {
    const start = k;
    const cardStart = start + TRANSITION;
    let s = cardStart + CARD_IN + 6;
    const tabStart = m.tabs.map((x) => {
      const b = s;
      s += tabDuration(x.text);
      return b;
    });
    const end = s + ITEM_END;
    k = end;
    return { start, cardStart, tabStart, end };
  });
  return { items, closingStart: k, total: k + CLOSING };
};
export const listDuration = (v: ListData) => listTimeline(v).total;

// ---------- Measurements ----------
const LEFT = 40;
const WIDTH = 900;
const TOP = 205;
const HUD_Y = 1292;
const HUD_H = 282;
const COLORS = { teal: P.teal, pink: P.pink, yellow: P.yellow } as const;
const neon = (r: string, g = 1) => `0 0 ${10 * g}px ${r}, 0 0 ${28 * g}px ${r}, 0 0 ${60 * g}px ${r}`;
const CAMERA_OVERVIEW: Camera = { x: 560, y: 470, z: 1.0, focusY: 0.43 };
const itemCamera = (x: number, y: number): Camera => ({ x, y, z: 2.7, focusY: 0.42 });
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clampOpts, easing: Easing.inOut(Easing.cubic) });

// Word wrapping (measured): returns the lines
const wrapLines = (text: string, family: string, wght: number, size: number, widthPx: number) => {
  const lines: string[] = [];
  let s = "";
  for (const k of text.split(/\s+/)) {
    const candidate = s ? `${s} ${k}` : k;
    if (s && textWidth(candidate, family, wght, size) > widthPx) {
      lines.push(s);
      s = k;
    } else s = candidate;
  }
  if (s) lines.push(s);
  return lines;
};
const fitSize = (text: string, family: string, wght: number, size: number, widthPx: number) => {
  const w = textWidth(text, family, wght, size);
  return w <= widthPx ? size : Math.floor((size * widthPx) / w);
};

// ---------- Sound plan ----------
const soundPlan = (v: ListData, z: ReturnType<typeof listTimeline>, fps: number): SoundPlan => {
  const e: SoundPlan["sfx"] = [];
  const add = (frameNo: number, type: SfxType, factor: number, note: string) =>
    e.push({ frameNo: Math.max(0, Math.round(frameNo - SFX_DELAY[type] * fps)), type, vol: 0.5 * SFX_GAIN[type] * factor, note });
  if (v.sounds?.sfx === false) return { sfx: [], mumbles: [], speeches: [] };
  v.items.forEach((_, i) => add(10 + i * 6, "pop", 0.45, `opening pin ${i + 1}`));
  add(HOOK - 30, "ding", 0.6, "opening promise");
  z.items.forEach((m, i) => {
    add(m.start, "whoosh", 1, `transition ${i + 1}`);
    add(m.start + 14, "pop", 0.8, `number ${i + 1}`);
    add(m.cardStart, "pop", 0.7, `card ${i + 1}`);
    m.tabStart.forEach((s, j) => add(s, "blip", 0.7, `tab ${i + 1}.${j + 1}`));
    if (v.items[i].boost) add(m.cardStart + 22, "ding", 0.45, `counter ${i + 1}`);
  });
  add(z.closingStart, "whoosh", 1, "closing");
  add(z.closingStart + 26, "pop", 0.8, "buttons");
  return { sfx: e, mumbles: [], speeches: [] };
};

// ---------- Parts ----------
const TopBar: React.FC<{ v: ListData; z: ReturnType<typeof listTimeline>; f: number }> = ({ v, z, f }) => {
  const n = v.items.length;
  const current = z.items.findIndex((m) => f >= m.start && f < m.end);
  const counter = f >= z.closingStart ? n : current + 1;
  const entry = fadeIn(f, 0, 10);
  return (
    <div style={{ position: "absolute", left: LEFT, top: TOP, width: WIDTH, opacity: entry, translate: `0 ${(1 - entry) * -30}px` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 58 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: P.pink, boxShadow: neon(P.pink, 0.5), opacity: f % 30 < 18 ? 1 : 0.35 }} />
          <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 46, letterSpacing: 2, color: "#FFFFFF", whiteSpace: "nowrap" }}>{v.topTitle}</div>
        </div>
        <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 52, color: P.pinkLight, textShadow: neon(P.pink, 0.5), letterSpacing: 2 }}>
          {String(Math.max(0, counter)).padStart(2, "0")}
          <span style={{ color: P.gray, textShadow: "none", fontSize: 40 }}>/{String(n).padStart(2, "0")}</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        {z.items.map((m, i) => {
          const filled = f >= m.end || f >= z.closingStart ? 1 : f < m.start ? 0 : (f - m.start) / (m.end - m.start);
          const now = i === current;
          return (
            <div key={i} style={{ flex: 1, height: 12, borderRadius: 6, background: "rgba(142,107,216,0.28)", overflow: "hidden" }}>
              <div style={{ width: `${filled * 100}%`, height: "100%", background: now ? P.pink : P.teal, boxShadow: now ? neon(P.pink, 0.3) : undefined }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const BadgeRow: React.FC<{ verdict: Verdict; note?: string; opacityK: number }> = ({ verdict, note, opacityK }) => {
  const r = BADGE[verdict];
  return (
    <div style={{ position: "absolute", left: LEFT, top: 300, width: WIDTH, display: "flex", justifyContent: "center", opacity: opacityK }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(10,5,32,0.85)", border: `3px solid ${r.bg}`, borderRadius: 14, padding: "5px 18px 5px 5px", boxShadow: `0 0 18px ${r.bg}66` }}>
        <div style={{ background: r.bg, color: r.textLabel, borderRadius: 9, padding: "3px 14px 1px", fontFamily: FONT.heading, fontWeight: 900, fontSize: 36, letterSpacing: 1 }}>{verdict}</div>
        {note ? <div style={{ fontFamily: FONT.text, fontWeight: 700, fontSize: 28, color: "#FFFFFF", whiteSpace: "nowrap" }}>{note}</div> : null}
      </div>
    </div>
  );
};

const IllustrativeStamp: React.FC<{ opacityK: number }> = ({ opacityK }) => (
  <div style={{ position: "absolute", left: LEFT, top: HUD_Y - 54, opacity: opacityK, fontFamily: FONT.heading, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: P.purplePastel, border: `2px solid ${P.purplePastel}`, borderRadius: 8, padding: "2px 10px 0", background: "rgba(10,5,32,0.7)" }}>
    ILLUSTRATIVE MAP · NOT TO SCALE
  </div>
);

const BottomPanel: React.FC<{ v: ListData; z: ReturnType<typeof listTimeline>; f: number; pins: (mini: boolean) => MapPin[]; current: number }> = ({ v, z, f, pins, current }) => {
  const entry = fadeIn(f, 4, 12);
  // bar values: rise 22 frames after the card opens
  const value = (name: string) =>
    v.items.reduce((top, m, i) => {
      const a = m.boost?.[name] ?? 0;
      const k = z.items[i].cardStart + 22;
      return top + a * interpolate(f, [k, k + 12], [0, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) });
    }, 0);
  const nextItem = f >= z.closingStart ? null : current + 1 < v.items.length ? v.items[current + 1].place : null;
  const center = v.items.length ? placeLocation(v.items[Math.max(0, current)].place, v.items[Math.max(0, current)].location) : undefined;
  const miniCamera: Camera = current >= 0 && center ? { x: 560 + (center.x - 560) * 0.25, y: 470 + (center.y - 470) * 0.25, z: 1.05 } : { x: 560, y: 470, z: 1.0 };
  return (
    <div style={{ position: "absolute", left: LEFT, top: HUD_Y, width: WIDTH, height: HUD_H, opacity: entry, translate: `0 ${(1 - entry) * 40}px`, background: "rgba(10,5,32,0.92)", border: `3px solid ${P.teal}`, borderRadius: 22, boxShadow: `0 0 24px ${P.teal}55, inset 0 0 30px ${P.purple}`, display: "flex", alignItems: "center", gap: 26, padding: "0 26px" }}>
      <div style={{ position: "relative", width: 240, height: 240, borderRadius: 16, overflow: "hidden", border: `2px solid ${P.purpleLight}`, flexShrink: 0 }}>
        <LeonidaMap w={240} h={240} cam={miniCamera} t={f} pins={pins(true)} mini idPrefix="mini" />
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 36, letterSpacing: 3, color: P.teal, textShadow: neon(P.teal, 0.25) }}>{v.hud.heading}</div>
        {v.hud.bars.map((c) => {
          const d = value(c.name);
          const color = COLORS[c.color ?? "teal"];
          return (
            <div key={c.name}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT.heading, fontWeight: 800, fontSize: 30, color: "#FFFFFF", letterSpacing: 1 }}>
                <span>{c.name}</span>
                <span style={{ color: color }}>
                  {Math.round(d)}/{c.max}
                </span>
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                {Array.from({ length: c.max }, (_, i) => {
                  const fillAmt = Math.max(0, Math.min(1, d - i));
                  return (
                    <div key={i} style={{ flex: 1, height: 22, borderRadius: 5, background: "rgba(142,107,216,0.25)", overflow: "hidden" }}>
                      <div style={{ width: `${fillAmt * 100}%`, height: "100%", background: color, boxShadow: fillAmt > 0 ? `0 0 12px ${color}` : undefined }} />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 27, color: P.gray, whiteSpace: "nowrap", height: 34 }}>
          {nextItem ? (
            <>
              NEXT: <span style={{ color: P.yellow }}>{nextItem}</span>
            </>
          ) : f >= z.closingStart ? (
            <span style={{ color: P.money }}>ALL DONE</span>
          ) : (
            <span style={{ color: P.yellow }}>LAST ITEM</span>
          )}
        </div>
      </div>
    </div>
  );
};

const NeonNumber: React.FC<{ no: number; t: number }> = ({ no, t }) => {
  const flicker = [0, 1, 0.25, 1, 0.55, 1][Math.min(5, Math.max(0, Math.floor(t / 2)))] ?? 1;
  const exit = interpolate(t, [TRANSITION - 8, TRANSITION + 4], [1, 0], clampOpts);
  const s = interpolate(t, [0, 10], [1.25, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 360, display: "flex", justifyContent: "center", opacity: flicker * exit, scale: String(s) }}>
      <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 330, lineHeight: 1, color: "#FFE3F1", WebkitTextStroke: `6px ${P.pink}`, textShadow: neon(P.pink, 1.2), letterSpacing: 6 }}>
        {String(no).padStart(2, "0")}
      </div>
    </div>
  );
};

const RegionLabel: React.FC<{ place: string; county?: string; t: number; size: number }> = ({ place, county, t, size }) => {
  const g = pop(t, 8, 10);
  const exit = interpolate(t, [TRANSITION - 6, TRANSITION + 4], [1, 0], clampOpts);
  return (
    <div style={{ position: "absolute", left: LEFT, width: WIDTH, top: 900, display: "flex", flexDirection: "column", alignItems: "center", opacity: exit, scale: String(g) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(10,5,32,0.88)", border: `3px solid ${P.yellow}`, borderRadius: 16, padding: "6px 24px 2px", boxShadow: neon(P.yellow, 0.35) }}>
        <svg width={40} height={50} viewBox="0 0 40 50">
          <path d="M20 48 C14 36 4 28 4 18 A16 16 0 1 1 36 18 C36 28 26 36 20 48 Z" fill={P.pink} stroke="#0A0520" strokeWidth={3} />
          <circle cx={20} cy={18} r={6} fill="#0A0520" />
        </svg>
        <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: size, color: "#FFFFFF", letterSpacing: 2, whiteSpace: "nowrap" }}>{place}</div>
      </div>
      {county ? <div style={{ marginTop: 10, fontFamily: FONT.heading, fontWeight: 800, fontSize: 32, letterSpacing: 6, color: P.teal, textShadow: neon(P.teal, 0.3) }}>{county} REGION</div> : null}
    </div>
  );
};

const ItemCard: React.FC<{ m: ListItem; no: number; t: number; tabStart: number[]; metrics: { heading: number; lines: string[][] } }> = ({ m, no, t, tabStart, metrics }) => {
  const g = interpolate(t, [0, CARD_IN], [0, 1], { ...clampOpts, easing: Easing.out(Easing.back(1.4)) });
  const Artwork = cardDrawing(m.drawing);
  const cs = Math.min(820 / DRAWING_BOX.width, 440 / DRAWING_BOX.size);
  const current = tabStart.reduce((a, b, i) => (t >= b ? i : a), -1);
  const county = m.county ?? PLACES[m.place]?.county;
  return (
    <div style={{ position: "absolute", left: LEFT, top: 312, width: WIDTH, height: 954, opacity: Math.min(1, g * 1.4), scale: String(0.9 + 0.1 * g), background: "linear-gradient(180deg, rgba(26,11,46,0.94), rgba(10,5,32,0.94))", border: `3px solid ${P.pink}`, borderRadius: 26, boxShadow: `0 0 30px ${P.pink}66` }}>
      {/* place chip + number */}
      <div style={{ position: "absolute", left: 30, top: 24, right: 30, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(255,217,59,0.12)", border: `2px solid ${P.yellow}`, borderRadius: 12, padding: "4px 16px 0" }}>
          <svg width={24} height={30} viewBox="0 0 40 50">
            <path d="M20 48 C14 36 4 28 4 18 A16 16 0 1 1 36 18 C36 28 26 36 20 48 Z" fill={P.yellow} />
          </svg>
          <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 34, letterSpacing: 2, color: P.yellow, whiteSpace: "nowrap" }}>
            {m.place}
            {county ? <span style={{ color: P.gray, fontWeight: 700 }}> · {county}</span> : null}
          </div>
        </div>
        <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 64, lineHeight: 1, color: "#FFE3F1", textShadow: neon(P.pink, 0.45) }}>{String(no).padStart(2, "0")}</div>
      </div>
      {/* heading */}
      <div style={{ position: "absolute", left: 30, right: 30, top: 104, fontFamily: FONT.heading, fontWeight: 900, fontSize: metrics.heading, lineHeight: 1, color: "#FFFFFF", whiteSpace: "nowrap", translate: `${(1 - fadeIn(t, 3, 10)) * 40}px 0`, opacity: fadeIn(t, 3, 10) }}>
        {upper(m.heading)}
      </div>
      {/* chips */}
      <div style={{ position: "absolute", left: 30, right: 30, top: 204, display: "flex", gap: 12, flexWrap: "nowrap" }}>
        {(m.chipList ?? []).map((c, i) => {
          const r = COLORS[c.color ?? "teal"];
          return (
            <div key={i} style={{ scale: String(pop(t, 8 + i * 4, 8)), fontFamily: FONT.heading, fontWeight: 800, fontSize: 30, letterSpacing: 1, color: r, border: `2px solid ${r}`, borderRadius: 999, padding: "3px 18px 0", background: `${r}1F`, whiteSpace: "nowrap" }}>
              {c.text}
            </div>
          );
        })}
      </div>
      {/* drawing */}
      <div style={{ position: "absolute", left: 30, right: 30, top: 272, height: 480, borderRadius: 18, overflow: "hidden", background: `radial-gradient(ellipse at 50% 60%, ${P.purpleLight} 0%, ${P.purple} 45%, #120830 100%)`, border: `2px solid ${P.purpleLight}` }}>
        {Artwork ? (
          <div style={{ position: "absolute", left: (840 - DRAWING_BOX.width * cs) / 2, top: (480 - DRAWING_BOX.size * cs) / 2 + 6, width: DRAWING_BOX.width, height: DRAWING_BOX.size, scale: String(cs * (0.94 + 0.06 * pop(t, 4, 12))), transformOrigin: "0 0" }}>
            <Artwork a={m.drawingOptions ?? {}} />
          </div>
        ) : null}
      </div>
      {/* tabs */}
      <div style={{ position: "absolute", left: 30, right: 30, top: 778, display: "flex", gap: 12 }}>
        {m.tabs.map((s, i) => {
          const status = i === current ? "current" : i < current ? "done" : "waiting";
          const side = status === "current" ? pop(t, tabStart[i], 7) : 1;
          return (
            <div key={i} style={{ flex: 1, height: 64, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, scale: String(side), fontFamily: FONT.heading, fontWeight: 900, fontSize: 34, letterSpacing: 2, whiteSpace: "nowrap", background: status === "current" ? P.teal : "rgba(46,211,198,0.08)", color: status === "current" ? "#0A0520" : status === "done" ? P.teal : "rgba(185,174,214,0.55)", border: `2px solid ${status === "waiting" ? "rgba(185,174,214,0.35)" : P.teal}`, boxShadow: status === "current" ? neon(P.teal, 0.4) : undefined }}>
              {status === "done" ? <Icon name="tick" size={28} color={P.teal} /> : null}
              {s.name}
            </div>
          );
        })}
      </div>
      {/* the current tab's sentence (word by word) */}
      <div style={{ position: "absolute", left: 30, right: 30, top: 856, height: 76, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {current >= 0
          ? (() => {
              let order = 0;
              return metrics.lines[current].map((line, si) => (
                <div key={`${current}-${si}`} style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 44, lineHeight: 1.22, color: "#FFFFFF", whiteSpace: "nowrap" }}>
                  {line.split(" ").map((k, ki) => {
                    const o = fadeIn(t, tabStart[current] + 2 + order++ * 1.6, 5);
                    return (
                      <span key={ki} style={{ opacity: o, display: "inline-block", translate: `0 ${(1 - o) * 14}px`, marginRight: 11 }}>
                        {k}
                      </span>
                    );
                  })}
                </div>
              ));
            })()
          : null}
      </div>
    </div>
  );
};

const Closing: React.FC<{ v: ListData; t: number }> = ({ v, t }) => {
  const k = v.closing;
  return (
    <div style={{ position: "absolute", left: LEFT, top: 330, width: WIDTH, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {k.heading.map((s, i) => {
        const accent = k.accent && s.toLocaleLowerCase(LOCALE).includes(k.accent.toLocaleLowerCase(LOCALE));
        return (
          <div key={i} style={{ scale: String(pop(t, 4 + i * 5, 10)), fontFamily: FONT.heading, fontWeight: 900, fontSize: 150, lineHeight: 0.98, color: accent ? "#FFE3F1" : "#FFFFFF", WebkitTextStroke: accent ? `5px ${P.pink}` : undefined, textShadow: accent ? neon(P.pink, 0.9) : "0 6px 0 #0A0520" }}>
            {upper(s)}
          </div>
        );
      })}
      <div style={{ marginTop: 300, width: 810, display: "flex", justifyContent: "space-between" }}>
        <div style={{ scale: String(pop(t, 26, 9)), rotate: "-2deg" }}><Button text="Save" icon="save" color="white" widthPx={385} bottom={k.saveSub} /></div>
        <div style={{ scale: String(pop(t, 31, 9)), rotate: "2deg" }}><Button text="Follow" icon="plus" color="pink" widthPx={385} bottom={k.followSub} /></div>
      </div>
      <div style={{ marginTop: 30, scale: String(pop(t, 40, 9)), display: "flex", alignItems: "center", gap: 14, background: P.teal, border: `5px solid ${P.night}`, borderRadius: 18, padding: "10px 24px", boxShadow: neon(P.teal, 0.4) }}>
        <Icon name="question" size={50} />
        <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 38, color: P.night, whiteSpace: "nowrap" }}>{k.question}</div>
      </div>
    </div>
  );
};

// ---------- Main component ----------
export const MapList: React.FC<{ data: ListData }> = ({ data: v }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ready = useFontReady();
  const z = listTimeline(v);

  // locations and overflow check
  const errors: string[] = [];
  const locations = v.items.map((m, i) => {
    const k = placeLocation(m.place, m.location);
    if (!k) errors.push(`item ${i + 1}: "${m.place}" is not in the map table; give location: [x, y] or add it to LeonidaMap PLACES`);
    if (m.tabs.length < 1 || m.tabs.length > 3) errors.push(`item ${i + 1}: needs 1-3 tabs`);
    return k ?? { x: 560, y: 470, county: "" };
  });
  const metricList = v.items.map((m, i) => {
    const heading = fitSize(upper(m.heading), FONT.heading, 900, 92, 840);
    if (ready && heading < 66) errors.push(`item ${i + 1}: heading "${m.heading}" doesn't fit at 66 px; shorten it`);
    const chipWidth = (m.chipList ?? []).reduce((a, c) => a + textWidth(c.text, FONT.heading, 800, 30) + 40 + 12, 0);
    if (ready && chipWidth > 840) errors.push(`item ${i + 1}: chips don't fit on one line; shorten them`);
    const placeWidth = textWidth(m.place + " · " + (m.county ?? PLACES[m.place]?.county ?? ""), FONT.heading, 900, 34) + 60;
    if (ready && placeWidth > 720) errors.push(`item ${i + 1}: place chip "${m.place}" is too long`);
    const lines = m.tabs.map((s, j) => {
      const sat = wrapLines(s.text, FONT.text, 800, 44, 820);
      if (ready && sat.length > 1) errors.push(`item ${i + 1}, tab ${j + 1}: sentence doesn't fit on one line; shorten it (lesson from the reference: short text)`);
      if (ready && textWidth(s.name, FONT.heading, 900, 34, 2) > 840 / m.tabs.length - 30) errors.push(`item ${i + 1}: tab name "${s.name}" doesn't fit`);
      return sat;
    });
    return { heading, lines, place: fitSize(m.place, FONT.heading, 900, 64, 760) };
  });
  const hookSize = fitSize(v.hook.main, FONT.heading, 900, 150, 900);
  if (ready && hookSize < 100) errors.push(`opening: "${v.hook.main}" doesn't fit at 100 px; shorten it`);
  if (ready && textWidth(v.topTitle, FONT.heading, 900, 46, 2) > 700) errors.push(`top bar: "${v.topTitle}" doesn't fit; shorten it`);
  if (ready && textWidth(v.closing.question, FONT.text, 800, 38) > 760) errors.push(`closing question doesn't fit; shorten it`);
  v.closing.heading.forEach((s) => {
    if (ready && textWidth(upper(s), FONT.heading, 900, 150) > 900) errors.push(`closing heading "${s}" doesn't fit at 150 px; shorten it`);
  });
  if (ready && errors.length) throw new Error(`Map list check failed:\n- ${errors.join("\n- ")}`);

  // scene
  const current = z.items.findIndex((m) => f >= m.start && f < m.end);
  const inClosing = f >= z.closingStart;
  let cam: Camera;
  if (f < HOOK) cam = { ...CAMERA_OVERVIEW, focusY: 0.5, z: 1.0 + 0.05 * (f / HOOK) };
  else if (inClosing) {
    const end = locations[locations.length - 1];
    cam = blendCamera(itemCamera(end.x, end.y), { ...CAMERA_OVERVIEW, focusY: 0.5 }, ease(f, z.closingStart, z.closingStart + 24));
  } else {
    const m = z.items[current];
    const target = itemCamera(locations[current].x, locations[current].y);
    const previous = current === 0 ? { ...CAMERA_OVERVIEW, focusY: 0.5, z: 1.05 } : itemCamera(locations[current - 1].x, locations[current - 1].y);
    const general = { ...CAMERA_OVERVIEW, z: 1.15 };
    const tl = f - m.start;
    if (tl < 13) cam = blendCamera(previous, general, ease(tl, 0, 13));
    else if (tl < TRANSITION) cam = blendCamera(general, target, ease(tl, 13, TRANSITION));
    else cam = { ...target, z: target.z * (1 + 0.04 * ((tl - TRANSITION) / (m.end - m.cardStart))) };
  }
  const pins = (mini: boolean): MapPin[] =>
    locations.map((k, i) => {
      const m = z.items[i];
      const status: MapPin["status"] = f < HOOK ? "current" : inClosing || f >= m.end ? "past" : i === current ? "current" : "future";
      const visibility = f < HOOK ? pop(f, 8 + i * 6, 9) : 1;
      return { x: k.x, y: k.y, no: i + 1, status: mini && f < HOOK ? "future" : status, visibility: mini ? 1 : visibility };
    });
  const cardOpen = current >= 0 && f >= z.items[current].cardStart - 4;
  const dimming = current >= 0 ? interpolate(f, [z.items[current].cardStart - 6, z.items[current].cardStart + 6], [0, 0.55], clampOpts) : inClosing ? interpolate(f, [z.closingStart + 10, z.closingStart + 30], [0, 0.45], clampOpts) : 0;
  const hookTop = f < HOOK ? Math.min(fadeIn(f, 2, 10), interpolate(f, [HOOK - 8, HOOK], [1, 0], clampOpts)) : 0;
  const vibration = f < 8 ? (rand(f * 3.3) > 0.4 ? 1 : 0.6) : 1;

  return (
    <AbsoluteFill style={{ background: "#0A0520" }}>
      {/* map (full screen) */}
      <AbsoluteFill style={{ opacity: vibration }}>
        <LeonidaMap
          w={1080}
          h={1920}
          cam={cam}
          t={f}
          pins={pins(false)}
          countyLabels={f < HOOK ? 0.5 : current >= 0 ? 0 : 1}
          placeLabels={current >= 0 && !cardOpen ? [] : []}
          light={current >= 0 ? { x: locations[current].x, y: locations[current].y, power: fadeIn(f, z.items[current].start + 14, 10) } : undefined}
          idPrefix="main"
        />
      </AbsoluteFill>
      {/* top and bottom darkening (text readability) */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,5,32,0.92) 0%, rgba(10,5,32,0.0) 22%, rgba(10,5,32,0) 60%, rgba(10,5,32,0.9) 70%)" }} />
      <AbsoluteFill style={{ background: "#0A0520", opacity: dimming }} />

      {/* opening */}
      {f < HOOK ? (
        <>
          <BadgeRow verdict={v.verdict} note={v.verdictNote} opacityK={hookTop} />
          <div style={{ position: "absolute", left: LEFT, top: 384, width: WIDTH, display: "flex", flexDirection: "column", alignItems: "center", opacity: hookTop }}>
            <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 46, color: P.teal, textShadow: "0 4px 0 #0A0520", translate: `0 ${(1 - fadeIn(f, 2, 10)) * 30}px` }}>{v.hook.top}</div>
            <div style={{ scale: String(pop(f, 6, 12)), fontFamily: FONT.heading, fontWeight: 900, fontSize: hookSize, lineHeight: 1.02, color: "#FFE3F1", WebkitTextStroke: `5px ${P.pink}`, textShadow: neon(P.pink, 1), whiteSpace: "nowrap" }}>{v.hook.main}</div>
            {v.hook.bottom ? <div style={{ marginTop: 6, opacity: fadeIn(f, 22, 10), fontFamily: FONT.heading, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: P.yellow }}>{v.hook.bottom}</div> : null}
          </div>
        </>
      ) : null}

      {/* transition: neon number + region name */}
      {current >= 0 && f < z.items[current].cardStart + 6 ? (
        <>
          <NeonNumber no={current + 1} t={f - z.items[current].start} />
          <RegionLabel place={v.items[current].place} county={v.items[current].county ?? locations[current].county} t={f - z.items[current].start} size={metricList[current].place} />
        </>
      ) : null}

      {/* item card */}
      {cardOpen ? <ItemCard m={v.items[current]} no={current + 1} t={f - z.items[current].cardStart} tabStart={z.items[current].tabStart.map((s) => s - z.items[current].cardStart)} metrics={metricList[current]} /> : null}

      {inClosing ? <Closing v={v} t={f - z.closingStart} /> : null}

      {!cardOpen ? <IllustrativeStamp opacityK={inClosing ? 0 : 1} /> : null}
      <TopBar v={v} z={z} f={f} />
      <BottomPanel v={v} z={z} f={f} pins={pins} current={current} />

      <MusicLayer music={v.music} vol={v.musicVolume ?? SFX_MUSIC_VOLUME} />
      <SoundLayer plan={soundPlan(v, z, fps)} />
    </AbsoluteFill>
  );
};
