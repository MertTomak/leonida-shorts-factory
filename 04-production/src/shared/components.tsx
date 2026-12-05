import React from "react";
import { Img, staticFile } from "remotion";
import { FONT, CHANNEL, COLORS, BADGE, upper, type Verdict, type Variant } from "../brand/tokens";
import type { Photo, KeyCombo, KeyRow } from "../types";
import "../brand/fonts";

// ---------- Buttons ----------
const ICON_PATTERN = /^(ps5|xbox|general)\/[\w-]+$/;

export const KeySequence: React.FC<{ keyCaps: KeyCombo; size?: number; textSizePx?: number }> = ({ keyCaps, size = 54, textSizePx = 30 }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
    {keyCaps.map((t, i) =>
      ICON_PATTERN.test(t) ? (
        <Img key={i} src={staticFile(`kit/icons/${t}.svg`)} style={{ height: size }} />
      ) : t === "+" ? (
        <span key={i} style={{ color: COLORS.textMuted, fontWeight: 700, fontSize: textSizePx }}>+</span>
      ) : (
        <span key={i} style={{ fontFamily: FONT.text, fontWeight: 600, fontSize: textSizePx, color: COLORS.text }}>{t}</span>
      ),
    )}
  </span>
);

// ---------- Verdict badge ----------
export const Badge: React.FC<{ verdict: Verdict; note?: string; size?: number }> = ({ verdict, note, size = 27 }) => {
  const r = BADGE[verdict];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div
        style={{
          background: r.bg, color: r.textLabel, fontFamily: FONT.heading, fontWeight: 800, fontSize: size,
          letterSpacing: 1.5, padding: "7px 16px 5px", borderRadius: 10, display: "flex", alignItems: "center", gap: 10,
        }}
      >
        <span style={{ width: size * 0.45, height: size * 0.45, borderRadius: "50%", background: r.textLabel }} />
        {verdict}
      </div>
      <span style={{ fontFamily: FONT.text, fontWeight: 500, fontSize: size * 0.9, color: COLORS.textSecondary }}>
        {note ?? r.defaultNote}
      </span>
    </div>
  );
};

// ---------- Heading (with the highlighted word) ----------
export const Heading: React.FC<{ text: string; accent?: string; color: string; size: number; alignment?: "left" | "center"; lineGap?: number }> = ({
  text, accent, color, size, alignment = "left", lineGap = 0.95,
}) => {
  const top = upper(text);
  const v = accent ? upper(accent) : undefined;
  const i = v ? top.indexOf(v) : -1;
  return (
    <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: size, lineHeight: lineGap, letterSpacing: -1, color: COLORS.text, textAlign: alignment }}>
      {i < 0 || !v ? top : (<>{top.slice(0, i)}<span style={{ color: color }}>{v}</span>{top.slice(i + v.length)}</>)}
    </div>
  );
};

// ---------- Series label and counter ----------
export const SeriesLabel: React.FC<{ series: string; section?: number; v: Variant; size?: number }> = ({ series, section, v, size = 32 }) => (
  <div style={{ background: v.seriesBg, color: v.seriesText, fontFamily: FONT.heading, fontWeight: 800, fontSize: size, letterSpacing: 1, padding: "8px 24px 6px", borderRadius: 999, whiteSpace: "nowrap" }}>
    {upper(series)}{section ? ` · ${upper("Part")} ${section}` : ""}
  </div>
);

export const Counter: React.FC<{ no: number; total: number; v: Variant }> = ({ no, total, v }) => (
  <div style={{ fontFamily: FONT.heading, fontWeight: 800, fontSize: 34, letterSpacing: 2, color: v.accent }}>
    {String(no).padStart(2, "0")}<span style={{ color: COLORS.textMuted }}>/{String(total).padStart(2, "0")}</span>
  </div>
);

// ---------- Watermark strip (horizontal, never crosses text) ----------
export const Watermark: React.FC<{ edgePx?: number; opacityValue?: number; single?: boolean }> = ({ edgePx = 72, opacityValue = 0.16, single = false }) => (
  <div
    style={{
      margin: `0 -${edgePx}px`, height: 40, display: "flex", alignItems: "center", justifyContent: "center",
      whiteSpace: "nowrap", overflow: "hidden", fontFamily: FONT.text, fontWeight: 600, fontSize: 22,
      letterSpacing: 3, color: COLORS.text, opacity: opacityValue, flexShrink: 0,
    }}
  >
    {Array(single ? 1 : 5).fill(`${upper(CHANNEL.name)} · ${CHANNEL.user}`).join("   ◆   ")}
  </div>
);

// ---------- Progress bar and bottom strip ----------
export const BottomStrip: React.FC<{ ratio: number; v: Variant; save?: boolean; gapSize?: number; credit?: string; pulse?: number }> = ({ ratio, v, save = true, gapSize = 26, credit, pulse = 0 }) => (
  <div style={{ flexShrink: 0 }}>
    {save ? (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginBottom: gapSize, transform: pulse ? `scale(${1 + 0.06 * pulse})` : undefined, filter: pulse ? `brightness(${1 + 0.25 * pulse})` : undefined }}>
        <Img src={staticFile("kit/icons/general/save.svg")} style={{ height: 40 }} />
        <span style={{ fontFamily: FONT.heading, fontWeight: 800, fontSize: 34, letterSpacing: 2, color: COLORS.text }}>SAVE</span>
        <span style={{ fontFamily: FONT.text, fontWeight: 500, fontSize: 28, color: COLORS.textSecondary }}>· open it while playing</span>
      </div>
    ) : null}
    <div style={{ height: 10, borderRadius: 999, background: COLORS.night500, overflow: "hidden" }}>
      <div style={{ width: `${Math.round(ratio * 100)}%`, height: "100%", background: v.accent, borderRadius: 999 }} />
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontFamily: FONT.text, fontWeight: 600, fontSize: 26, color: COLORS.textSecondary }}>
      <span>{CHANNEL.name}</span>
      {credit ? <span style={{ fontSize: 24, fontWeight: 500, color: COLORS.textSecondary }}>{credit}</span> : null}
      <span>{CHANNEL.user}</span>
    </div>
  </div>
);

// ---------- Sample stamp ----------
export const SampleStamp: React.FC<{ location?: "corner" | "middle" }> = ({ location = "corner" }) => (
  <div
    style={{
      position: "absolute",
      ...(location === "corner" ? { top: 150, right: -70, rotate: "35deg", padding: "8px 90px" } : { top: 60, left: "50%", translate: "-50% 0px", padding: "6px 18px", borderRadius: 8 }), zIndex: 10, background: BADGE["RUMOR"].bg,
      color: COLORS.night900, fontFamily: FONT.heading, fontWeight: 800, fontSize: 22, letterSpacing: 2, whiteSpace: "nowrap",
    }}
  >
    SAMPLE · CONTENT NOT VERIFIED
  </div>
);

// ---------- Mascot ----------
export const Mascot: React.FC<{ name: "leo" | "nida" | "both"; size: number; style?: React.CSSProperties }> = ({ name, size, style }) => (
  <Img src={staticFile(`kit/mascots/${name === "both" ? "leo-and-nida" : name}.svg`)} style={{ height: size, ...style }} />
);

// ---------- PS5 / Xbox button table ----------
export const KeyTable: React.FC<{ lines: KeyRow[]; v: Variant; size?: "normal" | "small" }> = ({ lines, v, size = "normal" }) => {
  const k = size === "small";
  const icon = k ? 44 : 54;
  const textLabel = k ? 27 : 31;
  const heading = (r: string, color: string) => (
    <div style={{ fontFamily: FONT.heading, fontWeight: 800, fontSize: k ? 26 : 30, letterSpacing: 2, color: color }}>{r}</div>
  );

  if (v.tableStyle === "cardList") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: k ? 10 : 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "34% 33% 33%", padding: "0 28px" }}>
          {heading("ACTION", COLORS.textMuted)}{heading("PS5", COLORS.ps5)}{heading("XBOX", COLORS.xbox)}
        </div>
        {lines.map((s, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "34% 33% 33%", alignItems: "center", background: v.box, border: `2px solid ${v.boxEdge}`, borderLeft: `8px solid ${v.accent}`, borderRadius: 18, padding: k ? "12px 26px" : "16px 26px" }}>
            <div style={{ fontFamily: FONT.text, fontWeight: 600, fontSize: textLabel, color: COLORS.text }}>{s.action}</div>
            <KeySequence keyCaps={s.ps5} size={icon} textSizePx={textLabel - 2} />
            <KeySequence keyCaps={s.xbox} size={icon} textSizePx={textLabel - 2} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ background: v.box, border: `2px solid ${v.boxEdge}`, borderRadius: 28, overflow: "hidden" }}>
      <div style={{ display: "grid", gridTemplateColumns: "34% 33% 33%", padding: k ? "14px 28px 10px" : "18px 28px 14px", background: "rgba(0,0,0,.18)" }}>
        {heading("ACTION", COLORS.text)}{heading("PS5", COLORS.ps5)}{heading("XBOX", COLORS.xbox)}
      </div>
      {lines.map((s, i) => (
        <div key={i} style={{ display: "grid", gridTemplateColumns: "34% 33% 33%", alignItems: "center", padding: k ? "12px 28px" : "18px 28px", borderTop: `2px solid ${v.boxEdge}` }}>
          <div style={{ fontFamily: FONT.text, fontWeight: 500, fontSize: textLabel, color: COLORS.textSecondary }}>{s.action}</div>
          <KeySequence keyCaps={s.ps5} size={icon} textSizePx={textLabel} />
          <KeySequence keyCaps={s.xbox} size={icon} textSizePx={textLabel} />
        </div>
      ))}
    </div>
  );
};

// ---------- Tip box ----------
export const TipBox: React.FC<{ text: string; v: Variant; mascot?: "leo" | "nida" }> = ({ text, v, mascot }) => (
  <div style={{ position: "relative", background: `${v.tip}14`, borderLeft: `8px solid ${v.tip}`, borderRadius: 14, padding: mascot ? "24px 200px 24px 28px" : "24px 28px", minHeight: mascot ? 150 : undefined }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT.heading, fontWeight: 800, fontSize: 30, letterSpacing: 2, color: v.tip }}>
      <Img src={staticFile("kit/icons/general/tip.svg")} style={{ height: 36 }} />
      TIP
    </div>
    <div style={{ marginTop: 8, fontFamily: FONT.text, fontWeight: 500, fontSize: 30, lineHeight: 1.35, color: COLORS.text }}>{text}</div>
    {mascot ? <Mascot name={mascot} size={210} style={{ position: "absolute", right: 6, bottom: -14 }} /> : null}
  </div>
);

// ---------- Official game photo ----------
export const PHOTO_CREDIT = "Image: Rockstar Games";
export const photoCredit = (f?: Photo) => (f ? f.credit ?? PHOTO_CREDIT : undefined);
const FOCUS = { center: "50% 50%", top: "50% 15%", bottom: "50% 85%", left: "15% 50%", right: "85% 50%" } as const;

// Photo layer: sits at the top, blends into the background at the bottom (mask), a dark layer makes room for text.
// The file comes from public/kit/game-images (produce.mjs downsizes it).
export const PhotoLayer: React.FC<{ photo: Photo; heightPx: number; dimming: number; fade?: number; topDark?: number }> = ({ photo, heightPx, dimming, fade = 0.45, topDark = 0 }) => {
  const mask = `linear-gradient(to bottom, #000 ${Math.round(fade * 100)}%, transparent 100%)`;
  const k = photo.dimming ?? dimming;
  return (
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: heightPx, WebkitMaskImage: mask, maskImage: mask, overflow: "hidden", zIndex: -1 }}>
      <Img src={staticFile(`kit/game-images/${photo.file}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: FOCUS[photo.focus ?? "center"] }} />
      <div style={{ position: "absolute", inset: 0, background: `rgba(18,10,34,${k})` }} />
      {topDark > 0 ? <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to bottom, rgba(18,10,34,${topDark}) 0%, rgba(18,10,34,0) 30%)` }} /> : null}
    </div>
  );
};
