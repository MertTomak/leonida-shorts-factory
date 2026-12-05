// Cheat sheet · illustration style (data.styleObj === "illustration", illTheme "guide").
// Channel identity "guide notebook": dotted dark background, spiral cream notebook page, PS5/XBOX notebook tabs,
// rows with numbered badges (alternating Leo pink / Nida teal), "Basic controls" and "Tip" as sticky notes,
// our own gamepad drawing in the heading area (no photo, no "Image: Rockstar Games" credit), small Leo and Nida.
// Readability floors: item explanation 44 px, body 30 px, button icons 56-60 px (letters ~45 px).
// Reels: 0-1.5 sec hook (duo background + big gamepad + heading + sticker + SAVE button), then the notebook arrives,
// items arrive in order (1.6 sec apart) with a short highlight, then the notes; last 3 sec SAVE / FOLLOW buttons.
// Info stays inside x 40-880 and y 200-1580 (Reels safe area).
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, COLORS, BADGE, upper, type Verdict } from "../brand/tokens";
import type { CheatData, KeyCombo } from "../types";
import { Icon, OutlineText, useFontReady, type MiniIcon } from "../illustration/components";
import { GuideGamepad, gamepadPart } from "../illustration/drawings";
import { Leo2D, Nida2D, type MascotPose } from "../illustration/mascots";
import { DuoBackground, DottedBackground } from "../illustration/backgrounds";
import { K, P, clampOpts, pop, sway } from "../illustration/base";
import { MusicLayer } from "../shared/Music";
import { SoundLayer } from "../shared/Sounds";
import { SFX_MUSIC_VOLUME, cheatIllSoundPlan } from "../shared/soundPlan";

export const CHEAT_ILL_FULL_CARD_MIN = 5; // sec: the card stays fully visible at least this long

const ICON = /^(ps5|xbox|general)\//;
const texts = (t: KeyCombo) => t.filter((x) => !ICON.test(x) && x !== "+");
const SHADOW = (n = 8) => `0 ${n}px 0 ${P.night}`;

// ---------- small pieces ----------
export const PaperLabel: React.FC<{ text: string }> = ({ text }) => (
  <span style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 30, lineHeight: 1.1, color: P.night, background: P.sand, border: `3px solid ${P.night}`, borderRadius: 10, padding: "0px 12px 2px", whiteSpace: "nowrap" }}>{text}</span>
);

// Button icons (visual-kit/icons) with hard shadow; plain text ("hold") sits on a paper label below
const KeyCell: React.FC<{ keyCaps: KeyCombo; size: number; hideText?: boolean }> = ({ keyCaps, size, hideText }) => {
  const y = texts(keyCaps);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {keyCaps.filter((x) => ICON.test(x) || x === "+").map((x, i) =>
          x === "+" ? (
            <span key={i} style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: Math.round(size * 0.6), color: P.night }}>+</span>
          ) : (
            <Img key={i} src={staticFile(`kit/icons/${x}.svg`)} style={{ height: size, filter: `drop-shadow(0px 5px 0px ${P.night})` }} />
          ),
        )}
      </div>
      {!hideText && y.length ? <PaperLabel text={y.join(" ")} /> : null}
    </div>
  );
};

const Tick: React.FC<{ size: number }> = ({ size }) => (
  <svg viewBox="0 0 60 60" width={size} height={size} style={{ display: "block", flexShrink: 0 }}>
    <circle cx={30} cy={30} r={26} fill="#FFFFFF" stroke={P.night} strokeWidth={5} />
    <path d="M17,31 L26,40 L43,21" fill="none" stroke={BADGE["CONFIRMED"].bg} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Accuracy badge (sticker): not tilted
export const BadgeSticker: React.FC<{ verdict: Verdict; size?: number; note?: string; noteColor?: string }> = ({ verdict, size = 38, note, noteColor = P.paper }) => {
  const r = BADGE[verdict];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: r.bg, color: r.textLabel, border: `5px solid ${P.night}`, borderRadius: 12, boxShadow: SHADOW(6), padding: "3px 16px 1px 8px", fontFamily: FONT.heading, fontWeight: 900, fontSize: size, letterSpacing: 1, lineHeight: 1.08 }}>
        {verdict === "CONFIRMED" ? <Tick size={Math.round(size * 0.8)} /> : <Icon name="warning" size={Math.round(size * 0.75)} />}
        {verdict}
      </div>
      {note ? <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 30, color: noteColor, whiteSpace: "nowrap" }}>{note}</div> : null}
    </div>
  );
};

// Series strip (teal, slightly tilted)
export const SeriesStrip: React.FC<{ text: string; size: number }> = ({ text, size }) => (
  <div style={{ display: "inline-block", rotate: "-1.5deg", background: P.teal, border: `6px solid ${P.night}`, borderRadius: 14, boxShadow: SHADOW(8), padding: "5px 20px 1px", fontFamily: FONT.heading, fontWeight: 900, fontSize: size, lineHeight: 1.05, color: P.night, letterSpacing: 0.5, whiteSpace: "nowrap" }}>
    {upper(text)}
  </div>
);

// Big heading: first part white, accent word teal; thick outline + hard shadow
export const Heading: React.FC<{ text: string; accent?: string; size: number }> = ({ text, accent, size }) => {
  const top = upper(text);
  const v = accent ? upper(accent) : "";
  const i = v ? top.indexOf(v) : -1;
  const styleObj = { display: "inline" } as const;
  if (i < 0) return <OutlineText text={top} size={size} styleObj={{ whiteSpace: "nowrap" }} />;
  return (
    <div style={{ display: "flex", whiteSpace: "pre" }}>
      {i > 0 ? <OutlineText text={top.slice(0, i)} size={size} styleObj={styleObj} /> : null}
      <OutlineText text={v} size={size} color={P.teal} styleObj={styleObj} />
      {i + v.length < top.length ? <OutlineText text={top.slice(i + v.length)} size={size} styleObj={styleObj} /> : null}
    </div>
  );
};

// Pill button (same family as the patch closing): "filled" teal + dark text, "outline" dark background + pink frame
export const Pill: React.FC<{ text: string; icon: MiniIcon; type: "filled" | "outline"; size: number; bottom?: string; bottomSize?: number }> = ({ text, icon, type, size, bottom, bottomSize = 30 }) => {
  const filled = type === "filled";
  const textLabel = filled ? P.night : P.pink;
  return (
    <div style={{ minHeight: Math.round(size * 1.75), background: filled ? P.teal : P.night, border: `${K}px solid ${filled ? P.night : P.pink}`, borderRadius: 999, boxShadow: SHADOW(10), display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: `${bottom ? 7 : 0}px ${Math.round(size * 0.6)}px ${bottom ? 9 : 0}px`, boxSizing: "border-box", whiteSpace: "nowrap" }}>
      <Icon name={icon} size={Math.round(size * 0.8)} color={textLabel} />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: size, lineHeight: 0.95, color: textLabel }}>{upper(text)}</div>
        {bottom ? <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: bottomSize, lineHeight: 1.2, color: filled ? P.night : P.paper }}>{bottom}</div> : null}
      </div>
    </div>
  );
};

// Sticky note: colored paper + band on top + hard shadow, slightly tilted
export const StickyNote: React.FC<{ bg: string; band: string; tilt: number; heading: string; icon: MiniIcon; children: React.ReactNode; styleObj?: React.CSSProperties }> = ({ bg, band, tilt, heading, icon, children, styleObj }) => (
  <div style={{ position: "relative", rotate: `${tilt}deg`, background: bg, border: `6px solid ${P.night}`, borderRadius: 14, boxShadow: `7px 10px 0 ${P.night}`, padding: "18px 20px 16px", boxSizing: "border-box", ...styleObj }}>
    <div style={{ position: "absolute", top: -20, left: "50%", translate: "-50% 0px", rotate: `${-tilt * 2 - 3}deg`, width: 132, height: 34, background: band, border: `3px solid ${P.night}`, opacity: 0.92 }} />
    <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONT.heading, fontWeight: 900, fontSize: 38, lineHeight: 1, color: P.night, letterSpacing: 0.5, marginBottom: 10, whiteSpace: "nowrap" }}>
      <Icon name={icon} size={38} />
      {upper(heading)}
    </div>
    {children}
  </div>
);

// Comment question (Reels closing): teal-edged paper note, slightly tilted; not an information claim
export const CommentNote: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8, rotate: "-1.5deg", background: P.paper, border: `5px solid ${P.teal}`, borderRadius: 14, boxShadow: `5px 8px 0 ${P.night}`, padding: "5px 14px 5px 9px", whiteSpace: "nowrap" }}>
    <Icon name="question" size={34} />
    <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 28, lineHeight: 1.1, color: P.night }}>{text}</div>
  </div>
);

// ---------- Notebook page ----------
export type NotebookMetrics = { col: number; colGap: number; keyCap: number; line: number; leftMargin: number; rightMargin: number; badge: number; heading: number; explanation: number };
const NOTEBOOK_IMAGE: NotebookMetrics = { col: 132, colGap: 12, keyCap: 54, line: 92, leftMargin: 46, rightMargin: 18, badge: 62, heading: 48, explanation: 44 };
const NOTEBOOK_REELS: NotebookMetrics = { col: 118, colGap: 10, keyCap: 56, line: 104, leftMargin: 44, rightMargin: 14, badge: 58, heading: 46, explanation: 44 };

const Notebook: React.FC<{
  data: CheatData; widthPx: number; o: NotebookMetrics; t: number; arrivals?: number[]; accent?: { i: number; g: number }; progress: number; badgeNote?: string;
}> = ({ data, widthPx, o, t, arrivals, accent, progress, badgeNote }) => {
  const items = data.items.slice(0, 5);
  const n = items.length;
  const visible = arrivals ? arrivals.filter((g) => t >= g).length : n;
  return (
    <div style={{ position: "relative", width: widthPx }}>
      {/* top row: accuracy badge (left), pink bookmark, PS5 / XBOX notebook tabs (above the columns) */}
      <div style={{ position: "relative", height: 58, display: "flex", alignItems: "flex-end", justifyContent: "flex-end", gap: o.colGap, paddingRight: o.rightMargin + K }}>
        <div style={{ position: "absolute", left: 4, bottom: 4 }}>
          <BadgeSticker verdict={data.verdict} size={42} note={badgeNote} />
        </div>
        {[["PS5", COLORS.ps5, "#FFFFFF"], ["XBOX", COLORS.xbox, P.night]].map(([name, bg, textLabel]) => (
          <div key={name} style={{ width: o.col, height: 50, marginBottom: -K, background: bg, border: `${K}px solid ${P.night}`, borderBottom: "none", borderRadius: "16px 16px 0 0", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.heading, fontWeight: 900, fontSize: 36, lineHeight: 1, color: textLabel, letterSpacing: 1, boxSizing: "border-box", position: "relative", zIndex: 2 }}>
            {name}
          </div>
        ))}
      </div>
      {/* page */}
      <div style={{ position: "relative", background: P.paper, border: `${K}px solid ${P.night}`, borderRadius: 24, boxShadow: SHADOW(12), padding: `4px ${o.rightMargin}px 12px ${o.leftMargin}px` }}>
        {/* spiral rings (left edge) */}
        <div style={{ position: "absolute", left: -22, top: 30, bottom: 30, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ width: 52, height: 22, borderRadius: 11, border: `6px solid ${P.night}`, background: P.metal, boxSizing: "border-box" }} />
          ))}
        </div>
        {/* bookmark: pink ribbon hanging from the top edge of the page (save metaphor), left of the button columns */}
        <svg viewBox="0 0 60 130" width={46} style={{ position: "absolute", right: o.rightMargin + 2 * o.col + o.colGap + 22, top: -16, display: "block", overflow: "visible", zIndex: 1 }}>
          <path d="M4,0 L56,0 L56,124 L30,100 L4,124 Z" fill={P.pink} stroke={P.night} strokeWidth={6} strokeLinejoin="round" />
        </svg>
        {/* margin line */}
        <div style={{ position: "absolute", left: o.leftMargin + o.badge + 12, top: 0, bottom: 50, width: 4, background: P.pinkLight }} />
        {items.map((m, i) => {
          const d = arrivals ? pop(t, arrivals[i], 9) : 1;
          const inner = arrivals ? interpolate(t, [arrivals[i], arrivals[i] + 8], [0, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) }) : 1;
          const pink = i % 2 === 0;
          const g = accent && accent.i === i ? accent.g : 0;
          const shared = texts(m.ps5).join(" ") === texts(m.xbox).join(" ") ? texts(m.ps5).join(" ") : "";
          return (
            <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", minHeight: o.line, borderBottom: i < n - 1 ? `4px solid ${P.paperLine}` : "none", padding: "3px 0" }}>
              {/* the item that just arrived: highlighter mark (behind the text) */}
              {g > 0 ? <div style={{ position: "absolute", left: -o.leftMargin + 26, right: -o.rightMargin + 6, top: -3, bottom: -3, borderRadius: 14, background: pink ? "rgba(255,140,192,0.42)" : "rgba(46,211,198,0.36)", border: `4px solid ${pink ? P.pink : P.tealShade}`, opacity: g }} /> : null}
              <div style={{ width: o.badge, height: o.badge, flexShrink: 0, position: "relative" }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `5px dashed ${P.paperShade}` }} />
                {d > 0 ? (
                  <div style={{ position: "absolute", inset: 0, scale: String(d * (1 + 0.14 * g)), borderRadius: "50%", background: pink ? P.pink : P.teal, border: `6px solid ${P.night}`, boxShadow: SHADOW(5), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.heading, fontWeight: 900, fontSize: Math.round(o.badge * 0.66), color: pink ? "#FFFFFF" : P.night, lineHeight: 1, boxSizing: "border-box" }}>
                    {i + 1}
                  </div>
                ) : null}
              </div>
              <div style={{ width: 30, flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0, opacity: inner, translate: `${(1 - inner) * 40}px 0px` }}>
                <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: o.heading, lineHeight: 1, color: P.night, letterSpacing: 0.5 }}>{upper(m.heading)}</div>
                <div style={{ marginTop: 2, fontFamily: FONT.text, fontWeight: 700, fontSize: o.explanation, lineHeight: 1.08, color: P.nightLight, letterSpacing: -0.5 }}>{m.explanation}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: inner, scale: String(0.85 + 0.15 * inner) }}>
                <div style={{ display: "flex", gap: o.colGap }}>
                  <div style={{ width: o.col, display: "flex", justifyContent: "center" }}><KeyCell keyCaps={m.ps5} size={o.keyCap} hideText={!!shared} /></div>
                  <div style={{ width: o.col, display: "flex", justifyContent: "center" }}><KeyCell keyCaps={m.xbox} size={o.keyCap} hideText={!!shared} /></div>
                </div>
                {shared ? <PaperLabel text={shared} /> : null}
              </div>
            </div>
          );
        })}
        {/* counter + progress bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 8 }}>
          <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 32, lineHeight: 1, color: P.night, minWidth: 44 }}>{visible}/{n}</div>
          <div style={{ flex: 1, height: 18, borderRadius: 999, border: `4px solid ${P.night}`, background: P.paperShade, overflow: "hidden", boxSizing: "border-box" }}>
            <div style={{ width: `${Math.round(progress * 100)}%`, height: "100%", background: `linear-gradient(90deg, ${P.pink}, ${P.teal})` }} />
          </div>
        </div>
      </div>
    </div>
  );
};

// Basic controls + Tip notes
const Notes: React.FC<{ data: CheatData; t: number; noteStart?: number; tipStart?: number; keyCapSize: number }> = ({ data, t, noteStart, tipStart, keyCapSize }) => {
  const a = noteStart === undefined ? 1 : pop(t, noteStart, 9);
  const b = tipStart === undefined ? 1 : pop(t, tipStart, 9);
  return (
    <div style={{ display: "flex", gap: 22, alignItems: "flex-start" }}>
      <div style={{ flex: "0 0 45%", scale: String(a), opacity: a > 0 ? 1 : 0 }}>
        <StickyNote bg={P.tealLight} band={P.pinkLight} tilt={-1.5} heading="Basic controls" icon="lockOpen">
          {data.basicControls.slice(0, 2).map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: i ? 10 : 0 }}>
              <span style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 30, lineHeight: 1.1, color: P.night }}>{s.action}</span>
              <span style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
                <KeyCell keyCaps={s.ps5} size={keyCapSize} />
                <span style={{ fontFamily: FONT.heading, fontWeight: 900, color: P.nightLight, fontSize: 32 }}>/</span>
                <KeyCell keyCaps={s.xbox} size={keyCapSize} />
              </span>
            </div>
          ))}
        </StickyNote>
      </div>
      <div style={{ flex: 1, scale: String(b), opacity: b > 0 ? 1 : 0 }}>
        <StickyNote bg="#FFD6E8" band={P.tealLight} tilt={1.5} heading="Tip" icon="bulb">
          {data.tips.slice(0, 2).map((x, i) => (
            <div key={i} style={{ display: "flex", gap: 10, marginTop: i ? 8 : 0 }}>
              <span style={{ width: 14, height: 14, borderRadius: "50%", background: P.pink, border: `3px solid ${P.night}`, flexShrink: 0, marginTop: 11 }} />
              <span style={{ fontFamily: FONT.text, fontWeight: 700, fontSize: 30, lineHeight: 1.18, color: P.night }}>{x}</span>
            </div>
          ))}
        </StickyNote>
      </div>
    </div>
  );
};

// Magnifier note (Reels): the buttons of the item that just arrived, big; in the empty area under the notebook until the notes arrive
const KeyBubble: React.FC<{ data: CheatData; i: number; t: number; start: number; end: number }> = ({ data, i, t, start, end }) => {
  const m = data.items[i];
  const g = Math.min(pop(t, start + 2, 9), interpolate(t, [end - 5, end], [1, 0], clampOpts));
  if (g <= 0) return null;
  const pink = i % 2 === 0;
  const shared = texts(m.ps5).join(" ") === texts(m.xbox).join(" ") ? texts(m.ps5).join(" ") : "";
  return (
    <div style={{ position: "absolute", left: 40, width: 840, top: 1112, display: "flex", justifyContent: "center", scale: String(g), rotate: `${pink ? -1.5 : 1.5}deg`, transformOrigin: "50% 0%" }}>
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 26, background: P.paper, border: `${K}px solid ${P.night}`, borderRadius: 26, boxShadow: `8px 12px 0 ${P.night}`, padding: "22px 34px" }}>
        {/* bubble tail: points at the row above */}
        <svg viewBox="0 0 60 40" width={60} style={{ position: "absolute", top: -36, left: 90, overflow: "visible" }}>
          <path d="M6,40 L30,4 L54,40" fill={P.paper} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
        </svg>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 84, height: 84, borderRadius: "50%", background: pink ? P.pink : P.teal, border: `7px solid ${P.night}`, boxShadow: SHADOW(6), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.heading, fontWeight: 900, fontSize: 58, color: pink ? "#FFFFFF" : P.night, boxSizing: "border-box" }}>{i + 1}</div>
          <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 76, lineHeight: 1, color: P.night }}>{upper(m.heading)}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <KeyCell keyCaps={m.ps5} size={96} hideText={!!shared} />
            <span style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 60, color: P.nightLight }}>/</span>
            <KeyCell keyCaps={m.xbox} size={96} hideText={!!shared} />
          </div>
          {shared ? <PaperLabel text={shared} /> : null}
        </div>
      </div>
    </div>
  );
};

// Mascot (2D): idle jump, blinking, optional pointing
export const Mascot: React.FC<{ who: "leo" | "nida"; x: number; y: number; size: number; dir: 1 | -1; t: number; pointer?: [number, number]; pointerW?: number; jump?: number }> = ({ who, x, y, size, dir, t, pointer, pointerW = 0, jump = 0 }) => {
  const vb = who === "leo" ? { w: 320, root: [168, 204] } : { w: 340, root: [228, 258] };
  const phaseOffset = who === "leo" ? 0 : 47;
  const p = (t + phaseOffset) % 100;
  const crop = p < 3 ? 1 - Math.abs(p - 1.5) / 1.5 : 0;
  const base = who === "nida" ? -0.05 * 110 : -0.05 * 70;
  let angle = base;
  if (pointer && pointerW > 0) {
    const o = size / vb.w;
    const px = x + (dir === 1 ? vb.root[0] : vb.w - vb.root[0]) * o;
    const py = y + vb.root[1] * o;
    const a = (Math.atan2(pointer[1] - py, (pointer[0] - px) * dir) * 180) / Math.PI;
    const target = who === "nida" ? Math.max(-30, Math.min(60, a)) - 61 : Math.max(-40, Math.min(50, a)) - 162.6;
    angle = base + (target + Math.sin(t / 7) * 3 - base) * pointerW;
  }
  const pose: MascotPose = { mouth: jump > 0 ? 0.4 * jump : 0, crop, arm: 0.05, armAngle: angle, extend: pointerW };
  const hop = Math.abs(sway(t, 46, 3, who === "leo" ? 0 : 1.5)) + 18 * jump;
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: `0px ${-hop}px`, rotate: `${sway(t, 80, 1.2, who === "leo" ? 0 : 2)}deg`, transformOrigin: "50% 100%" }}>
      <div style={{ scale: `${dir} 1`, filter: `drop-shadow(0px 7px 0px ${P.night})` }}>
        {who === "leo" ? <Leo2D size={size} pose={pose} /> : <Nida2D size={size} pose={pose} />}
      </div>
    </div>
  );
};

// ---------- 1080x1350 image ----------
export const CheatIllImage: React.FC<{ data: CheatData }> = ({ data }) => {
  useFontReady();
  const settings = data.cheatIll ?? {};
  const saveX: [number, number] = [380, 1256];
  return (
    <AbsoluteFill style={{ background: P.night, overflow: "hidden" }}>
      <DottedBackground t={0} color={settings.bg ?? "navy"} />
      {/* gamepad drawing (heading area, top right) */}
      <div style={{ position: "absolute", left: 766, top: 26, rotate: "8deg", filter: `drop-shadow(0px 10px 0px ${P.night})` }}>
        <GuideGamepad size={286} t={14} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 24, width: 1000, display: "flex", flexDirection: "column" }}>
        <div><SeriesStrip text={data.series} size={36} /></div>
        <div style={{ marginTop: 10, marginLeft: 4 }}><Heading text={data.heading} accent={data.accent} size={104} /></div>
        <div style={{ marginTop: 8, marginLeft: 6, width: 730, fontFamily: FONT.text, fontWeight: 700, fontSize: 30, lineHeight: 1.2, color: P.paper, letterSpacing: -0.3, whiteSpace: "nowrap" }}>{data.promise}</div>
        <div style={{ marginTop: 6 }}>
          <Notebook data={data} widthPx={1000} o={NOTEBOOK_IMAGE} t={0} progress={1} badgeNote={settings.badgeNote} />
        </div>
        <div style={{ marginTop: 26, padding: "0 6px" }}>
          <Notes data={data} t={0} keyCapSize={50} />
        </div>
      </div>
      {/* CTA: SAVE + SEND buttons; Nida points at SAVE, Leo on the right */}
      <div style={{ position: "absolute", left: 150, width: 780, top: 1204, display: "flex", justifyContent: "center", gap: 24 }}>
        <Pill text="Save" icon="download" type="filled" size={46} bottom={settings.saveSub} />
        {settings.send ? <Pill text={settings.send.text} icon="send" type="outline" size={46} bottom={settings.send.bottom} /> : null}
      </div>
      <Mascot who="nida" x={40} y={1178} size={110} dir={1} t={0} pointer={saveX} pointerW={1} />
      <Mascot who="leo" x={932} y={1174} size={104} dir={-1} t={20} />
      {data.sample ? <SampleStamp /> : null}
    </AbsoluteFill>
  );
};

const SampleStamp: React.FC = () => (
  <div style={{ position: "absolute", top: 140, left: 300, background: P.yellow, color: P.night, fontFamily: FONT.heading, fontWeight: 800, fontSize: 28, padding: "4px 14px", border: `4px solid ${P.night}`, zIndex: 20 }}>SAMPLE · CONTENT NOT VERIFIED</div>
);

// ---------- 1080x1920 Reels ----------
export const cheatIllTimes = (data: CheatData, fps: number, total: number) => {
  const a = data.cheatIll ?? {};
  const s = (x: number) => Math.round(x * fps);
  const hook = s(a.hookSec ?? 1.5);
  const n = Math.min(5, data.items.length);
  const arrivals = Array.from({ length: n }, (_, i) => s(a.itemStart ?? 2) + i * s(a.itemGap ?? 1.6));
  const noteStart = arrivals[n - 1] + s(a.noteGap ?? 0.8);
  const tipStart = noteStart + s(0.4);
  const fullCard = tipStart + 9; // the tip note's pop is done
  const button = total - s(a.buttonSec ?? 3);
  return { hook, arrivals, noteStart, tipStart, fullCard, button };
};

// Reels bottom area (quality-bar §13.3): no watermark (owner's decision, 03.12.2026); buttons and the comment note moved 30 px down into the old watermark band
const BUTTON_Y = 1415;
const COMMENT_X = 46;
const COMMENT_Y = 1344;

export const CheatIllVideo: React.FC<{ data: CheatData }> = ({ data }) => {
  useFontReady();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const settings = data.cheatIll ?? {};
  const z = cheatIllTimes(data, fps, durationInFrames);
  const fullDuration = (durationInFrames - z.fullCard) / fps;
  if (fullDuration < CHEAT_ILL_FULL_CARD_MIN) throw new Error(`Cheat Reels: card stays fully visible for only ${fullDuration.toFixed(2)} sec (at least ${CHEAT_ILL_FULL_CARD_MIN} sec). Lower itemStart / itemGap.`);
  if (z.button < z.fullCard) throw new Error("Cheat Reels: buttons arrive before the card is complete; lower buttonSec.");
  const items = data.items.slice(0, 5);
  const H = z.hook;

  // the item that just arrived: highlighted from its arrival until the next one (opens in 4 frames, closes in 6)
  let accent: { i: number; g: number } | undefined;
  z.arrivals.forEach((g0, i) => {
    const end = z.arrivals[i + 1] ?? z.noteStart;
    if (frame >= g0 && frame < end) accent = { i, g: Math.min(interpolate(frame, [g0, g0 + 4], [0, 1], clampOpts), interpolate(frame, [end - 6, end], [1, 0], clampOpts)) };
  });
  const progress = z.arrivals.filter((g) => frame >= g + 4).length / items.length;

  // vol
  const soundPlan = cheatIllSoundPlan({
    fps,
    pops: [2, 8, H + 2, ...z.arrivals],
    blips: [z.noteStart, z.tipStart, z.button + 5],
    whooshes: [H - 3],
    dings: [12, z.button],
    settings: data.sounds,
  });
  const musicVolume = data.musicVolume ?? (data.sounds?.sfx ? SFX_MUSIC_VOLUME : undefined);

  // transition (whip): hook leaves to the left, card enters from the right
  const exit = interpolate(frame, [H - 4, H + 4], [0, -1080], { ...clampOpts, easing: Easing.in(Easing.cubic) });
  const entry = interpolate(frame, [H - 4, H + 4], [1080, 0], { ...clampOpts, easing: Easing.out(Easing.cubic) });
  const whip = (x: number): React.CSSProperties => ({ transform: `translateX(${x}px) skewX(${(-x / 1080) * 10}deg)` });

  // gamepad: big in the hook (center), then flies to the card's top right while shrinking
  const k = interpolate(frame, [H - 4, H + 10], [0, 1], { ...clampOpts, easing: Easing.inOut(Easing.cubic) });
  const arm = { x: 160 + (706 - 160) * k, y: 770 + (204 - 770) * k, size: 660 + (226 - 660) * k, angle: -4 + 12 * k };
  const armEntry = pop(frame, 0, 10);
  const currentKeyCap = accent ? gamepadPart(items[accent.i].ps5.find((x) => ICON.test(x))) : undefined;

  // SAVE targets (Nida's pointer)
  const saveCenter: [number, number] = [320, BUTTON_Y + 48];
  const hookLines = settings.hookLines;
  const hookParts = upper(data.reelsHook ?? "").split("·").map((x) => x.trim()).filter(Boolean);
  const lines = hookLines?.length ? hookLines : hookParts.slice(0, 1);
  const hookSave = settings.hookSave ?? hookParts[1] ?? "Save";

  // mascots: big in the hook (corners), small on the card (bottom area); Leo jumps every time an item arrives
  const m = interpolate(frame, [H - 2, H + 12], [0, 1], { ...clampOpts, easing: Easing.inOut(Easing.cubic) });
  const mEntry = (start: number) => interpolate(frame, [start, start + 10], [0, 1], { ...clampOpts, easing: Easing.out(Easing.back(1.8)) });
  const leoJump = Math.max(0, ...z.arrivals.map((g) => (frame >= g && frame < g + 10 ? Math.sin(((frame - g) / 10) * Math.PI) : 0)));
  const nidaPoint = interpolate(frame, [z.button + 6, z.button + 14], [0, 1], clampOpts);

  return (
    <AbsoluteFill style={{ background: P.night, overflow: "hidden" }}>
      <MusicLayer music={data.music} vol={musicVolume} />
      <SoundLayer plan={soundPlan} />

      {/* ---- card scene ---- */}
      {frame >= H - 4 ? (
        <AbsoluteFill style={whip(entry)}>
          <DottedBackground t={frame} color={settings.bg ?? "navy"} />
          <div style={{ position: "absolute", left: 40, top: 206, width: 840, display: "flex", flexDirection: "column" }}>
            <div style={{ scale: String(pop(frame, H + 2, 9)), transformOrigin: "0% 50%" }}><SeriesStrip text={data.series} size={33} /></div>
            <div style={{ marginTop: 14, marginLeft: 4, scale: String(pop(frame, H + 5, 9)), transformOrigin: "0% 50%" }}><Heading text={data.heading} accent={data.accent} size={112} /></div>
            <div style={{ marginTop: 4, scale: String(interpolate(frame, [H, H + 10], [0.92, 1], { ...clampOpts, easing: Easing.out(Easing.back(1.6)) })), opacity: interpolate(frame, [H, H + 6], [0, 1], clampOpts), transformOrigin: "50% 0%" }}>
              <Notebook data={data} widthPx={840} o={NOTEBOOK_REELS} t={frame} arrivals={z.arrivals} accent={accent} progress={progress} badgeNote={settings.badgeNote} />
            </div>
            <div style={{ marginTop: 26, padding: "0 4px" }}>
              <Notes data={data} t={frame} noteStart={z.noteStart} tipStart={z.tipStart} keyCapSize={50} />
            </div>
          </div>
          {/* magnifier note: the buttons of the item that just arrived, big (until the notes arrive) */}
          {z.arrivals.map((g0, i) => (frame >= g0 && frame < (z.arrivals[i + 1] ?? z.noteStart) ? <KeyBubble key={i} data={data} i={i} t={frame} start={g0} end={z.arrivals[i + 1] ?? z.noteStart} /> : null))}
          {/* closing (last ~3 sec): comment question note (under the Basic controls note) + SAVE / FOLLOW buttons; no watermark */}
          {settings.commentQuestion ? (
            <div style={{ position: "absolute", left: COMMENT_X, top: COMMENT_Y, scale: String(pop(frame, z.button + 10, 9)), transformOrigin: "0% 50%" }}><CommentNote text={settings.commentQuestion} /></div>
          ) : null}
          <div style={{ position: "absolute", left: 176, width: 570, top: BUTTON_Y, display: "flex", justifyContent: "center", alignItems: "flex-start", gap: 16 }}>
            <div style={{ scale: String(pop(frame, z.button, 9) * (frame > z.button + 12 ? 1 + 0.035 * Math.sin((frame - z.button) / 5) : 1)) }}><Pill text="Save" icon="download" type="filled" size={46} bottom={settings.saveSub} bottomSize={26} /></div>
            <div style={{ scale: String(pop(frame, z.button + 5, 9)) }}><Pill text="Follow" icon="bell" type="outline" size={46} bottom={settings.followSub} bottomSize={26} /></div>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* ---- hook scene ---- */}
      {frame < H + 4 ? (
        <AbsoluteFill style={whip(exit)}>
          <DuoBackground t={frame} />
          <div style={{ position: "absolute", top: 214, left: 0, width: 920, display: "flex", justifyContent: "center", scale: String(pop(frame, 0, 8)) }}>
            <div style={{ background: "rgba(26,11,46,0.88)", border: `4px solid ${P.night}`, borderRadius: 16, padding: "6px 20px 6px 6px" }}>
              <BadgeSticker verdict={data.verdict} size={42} note={settings.hookNote} noteColor="#FFFFFF" />
            </div>
          </div>
          <div style={{ position: "absolute", left: 70, top: 322, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            {settings.hookSeries ? <div style={{ scale: String(pop(frame, 1, 9)), transformOrigin: "0% 50%", marginBottom: 14 }}><SeriesStrip text={settings.hookSeries} size={56} /></div> : null}
            {lines.map((s, i) => (
              <div key={i} style={{ scale: String(pop(frame, 3 + i * 3, 9)), transformOrigin: "0% 50%" }}>
                <OutlineText text={s} size={i === 0 ? 170 : 134} color={i === 0 ? "#FFFFFF" : P.paper} styleObj={{ whiteSpace: "nowrap" }} />
              </div>
            ))}
          </div>
          {settings.hookStickerData ? (
            <div style={{ position: "absolute", left: 540, top: 726, scale: String(pop(frame, 8, 9)), rotate: "6deg", zIndex: 4 }}>
              <div style={{ background: settings.hookStickerData.color === "teal" ? P.teal : settings.hookStickerData.color === "white" ? "#FFFFFF" : P.pink, border: `6px solid ${P.night}`, borderRadius: 18, boxShadow: `6px 10px 0 ${P.night}`, padding: "8px 24px 4px", fontFamily: FONT.heading, fontWeight: 900, fontSize: 62, lineHeight: 1, color: (settings.hookStickerData.color ?? "pink") === "pink" ? "#FFFFFF" : P.night, whiteSpace: "nowrap" }}>
                {upper(settings.hookStickerData.text)}
              </div>
            </div>
          ) : null}
          <div style={{ position: "absolute", left: 0, width: 960, top: 1262, display: "flex", justifyContent: "center", zIndex: 4, scale: String(pop(frame, 12, 9) * (frame > 22 ? 1 + 0.04 * Math.sin((frame - 22) / 4) : 1)) }}>
            <Pill text={hookSave} icon="download" type="filled" size={72} />
          </div>
        </AbsoluteFill>
      ) : null}

      {/* gamepad: flies between the two scenes (independent of the transition) */}
      <div style={{ position: "absolute", left: arm.x, top: arm.y, rotate: `${arm.angle + sway(frame, 90, 1.2)}deg`, scale: String(armEntry), filter: `drop-shadow(0px ${Math.round(10 - 3 * k)}px 0px ${P.night})`, zIndex: 3 }}>
        <GuideGamepad size={arm.size} t={frame} auto={frame < H} accent={currentKeyCap} g={accent?.g ?? 0} />
      </div>

      {/* Leo and Nida */}
      <Mascot who="nida" x={44 - 6 * m} y={1250 + (1396 - 1250) * m + (1 - mEntry(4)) * 400} size={176 + (120 - 176) * m} dir={1} t={frame} pointer={saveCenter} pointerW={nidaPoint} />
      <Mascot who="leo" x={720 + (770 - 720) * m} y={1262 + (1392 - 1262) * m + (1 - mEntry(7)) * 400} size={160 + (108 - 160) * m} dir={-1} t={frame} jump={leoJump} />

      {data.sample ? <SampleStamp /> : null}
    </AbsoluteFill>
  );
};
