import React from "react";
import { MusicLayer } from "../shared/Music";
import { SoundLayer } from "../shared/Sounds";
import { SFX_MUSIC_VOLUME, cheatSoundPlan } from "../shared/soundPlan";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, COLORS, VARIANTS, upper } from "../brand/tokens";
import type { Photo, CheatData } from "../types";
import { SAFE, SAFE_W, SAFE_CENTER_X, SafeGuides } from "../shared/safeArea";
import { BottomStrip, Heading, Watermark, PhotoLayer, SampleStamp, Badge, SeriesLabel, KeySequence, photoCredit } from "../shared/components";
import { CheatIllImage, CheatIllVideo } from "./CheatIllustration";

// data.styleObj === "illustration": guide notebook look (CheatIllustration.tsx). Otherwise the old cheat-sheet look unchanged.
const isIllustration = (data: CheatData) => data.styleObj === "illustration";

const EDGE = 56;

// One-screen cheat sheet (1080x1350).
// Readability rule: on a phone (~390 pt wide, about 0.36 scale) the smallest text never goes below 30 px.
// At most 5 items; each explanation one short sentence.
export const CHEAT_MAX_ITEMS = 5;

// reels: separate layout for the safe-area Reels (900 px wide, no shrinking, no promise line, big text).
export const CheatSheet: React.FC<{ data: CheatData; reels?: boolean; pulse?: number }> = (p) =>
  isIllustration(p.data) && !p.reels ? <CheatIllImage data={p.data} /> : <CheatSheetClassic {...p} />;

const CheatSheetClassic: React.FC<{ data: CheatData; reels?: boolean; pulse?: number }> = ({ data, reels = false, pulse = 0 }) => {
  const edgePx = reels ? 26 : EDGE;
  const v = VARIANTS[data.variant];
  const items = data.items.slice(0, CHEAT_MAX_ITEMS);
  const centered = v.headingAlign === "center";
  const explanationSize = 44;
  const keyCapSize = reels ? 50 : 54;
  const bodySize = reels ? 32 : 30;

  const boxHeading = (icon: string, text: string, color: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONT.heading, fontWeight: 800, fontSize: 32, letterSpacing: 1.5, color: color, marginBottom: 8 }}>
      <Img src={staticFile(`kit/icons/general/${icon}.svg`)} style={{ height: 36 }} />
      {upper(text)}
    </div>
  );
  const consoleIcon = (name: string, color: string) => (
    <span style={{ fontFamily: FONT.heading, fontWeight: 800, fontSize: 30, color: color, width: 66, flexShrink: 0 }}>{name}</span>
  );

  return (
    <AbsoluteFill style={{ background: v.bg, color: COLORS.text, padding: reels ? `14px ${edgePx}px 12px` : `26px ${edgePx}px 10px`, display: "flex", flexDirection: "column", overflow: "hidden", isolation: "isolate", textShadow: data.photo ? "0 2px 12px rgba(18,10,34,.85)" : undefined }}>
      {data.photo ? <PhotoLayer photo={data.photo} heightPx={reels ? 250 : 290} dimming={0.38} fade={0.4} topDark={0.35} /> : null}
      {data.sample ? <SampleStamp location="middle" /> : null}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <SeriesLabel series={data.series} section={data.section} v={v} size={32} />
        <Badge verdict={data.verdict} note="" size={30} />
      </div>

      <div style={{ marginTop: reels ? 8 : 18 }}><Heading text={data.heading} accent={data.accent} color={v.accent} size={reels ? 68 : 80} alignment={v.headingAlign} /></div>
      {reels ? (
        data.verdictNote ? <div style={{ marginTop: 6, fontFamily: FONT.text, fontWeight: 600, fontSize: bodySize, color: COLORS.textSecondary, textAlign: centered ? "center" : "left" }}>{data.verdictNote}</div> : null
      ) : (
        <div style={{ marginTop: 8, fontFamily: FONT.text, fontWeight: 600, fontSize: 32, color: COLORS.textSecondary, textAlign: centered ? "center" : "left" }}>
          {data.promise}{data.verdictNote ? ` · ${data.verdictNote}` : ""}
        </div>
      )}

      {/* items: full-width rows */}
      <div style={{ marginTop: reels ? 10 : 14, display: "flex", flexDirection: "column", gap: reels ? 6 : 7 }}>
        {items.map((m, i) => (
          <div key={i} style={{ background: v.box, border: `2px solid ${v.boxEdge}`, borderLeft: `8px solid ${v.accent}`, borderRadius: 20, padding: reels ? "4px 18px" : "5px 20px", display: "grid", gridTemplateColumns: "1fr auto", alignItems: "center", columnGap: 16 }}>
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                <span style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 46, color: v.accent2, lineHeight: 1 }}>{String(i + 1).padStart(2, "0")}</span>
                <span style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 46, lineHeight: 1, color: COLORS.text }}>{upper(m.heading)}</span>
              </div>
              <div style={{ marginTop: 4, fontFamily: FONT.text, fontWeight: 600, fontSize: explanationSize, lineHeight: 1.1, color: COLORS.textSecondary }}>{m.explanation}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: reels ? 4 : 6 }}>
              <div style={{ display: "flex", alignItems: "center" }}>{consoleIcon("PS5", COLORS.ps5)}<KeySequence keyCaps={m.ps5} size={keyCapSize} textSizePx={30} /></div>
              <div style={{ display: "flex", alignItems: "center" }}>{consoleIcon("XBOX", COLORS.xbox)}<KeySequence keyCaps={m.xbox} size={keyCapSize} textSizePx={30} /></div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: reels ? 6 : 6, textAlign: "center", fontFamily: FONT.text, fontWeight: 700, fontSize: 30, color: COLORS.textSecondary }}>Not an official account</div>
      <div style={{ marginTop: 4 }}><Watermark edgePx={edgePx} /></div>

      {/* basic controls + tip */}
      <div style={{ marginTop: reels ? 8 : 4, display: "grid", gridTemplateColumns: reels ? "1.15fr 1fr" : "1.2fr 1fr", gap: 12 }}>
        <div style={{ background: "rgba(0,0,0,.22)", borderRadius: 18, padding: reels ? "8px 18px" : "10px 18px" }}>
          {boxHeading("lock-open", "Basic controls", COLORS.teal)}
          {data.basicControls.slice(0, 2).map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: i ? 6 : 0 }}>
              <span style={{ fontFamily: FONT.text, fontWeight: 700, fontSize: bodySize, color: COLORS.text }}>{s.action}</span>
              <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <KeySequence keyCaps={s.ps5} size={46} textSizePx={28} />
                <span style={{ color: COLORS.textMuted, fontSize: 30 }}>/</span>
                <KeySequence keyCaps={s.xbox} size={46} textSizePx={28} />
              </span>
            </div>
          ))}
        </div>
        <div style={{ background: "rgba(0,0,0,.22)", borderRadius: 18, padding: reels ? "8px 18px" : "10px 18px" }}>
          {boxHeading("tip", "Tip", v.tip)}
          {data.tips.slice(0, 2).map((t, i) => (
            <div key={i} style={{ fontFamily: FONT.text, fontWeight: 600, fontSize: bodySize, lineHeight: 1.2, color: COLORS.text, marginTop: i ? 6 : 0 }}>• {t}</div>
          ))}
        </div>
      </div>

      <div style={{ flex: 1 }} />
      <BottomStrip ratio={1} v={v} gapSize={10} credit={photoCredit(data.photo)} pulse={pulse} />
    </AbsoluteFill>
  );
};

// Reels backdrop (safeArea + photos only): full-screen official photos, cross-fades and slow Ken Burns.
const BG_TRANSITION = 21; // 0,7 sec
const BG_MOTION: Record<NonNullable<Photo["motion"]>, { z: [number, number]; x: [number, number]; y: [number, number] }> = {
  zoomIn: { z: [1.0, 1.1], x: [0, 0], y: [0, 0] },
  zoomOut: { z: [1.1, 1.0], x: [0, 0], y: [0, 0] },
  toLeft: { z: [1.03, 1.08], x: [70, -70], y: [0, 0] },
  toRight: { z: [1.08, 1.03], x: [-70, 70], y: [0, 0] },
  up: { z: [1.03, 1.08], x: [0, 0], y: [40, -40] },
  down: { z: [1.08, 1.03], x: [0, 0], y: [-40, 40] },
};
const BG_FOCUS = { center: "50% 50%", top: "50% 15%", bottom: "50% 85%", left: "15% 50%", right: "85% 50%" } as const;

const PhotoBackdrop: React.FC<{ photos: Photo[] }> = ({ photos }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const n = photos.length;
  const crossSection = durationInFrames / n;
  return (
    <AbsoluteFill style={{ background: "#120A22", overflow: "hidden" }}>
      {photos.map((f, i) => {
        const start = i === 0 ? 0 : Math.round(crossSection * i) - Math.round(BG_TRANSITION / 2);
        const end = i === n - 1 ? durationInFrames : Math.round(crossSection * (i + 1)) + Math.round(BG_TRANSITION / 2);
        if (frame < start || frame > end) return null;
        const opacityK = i === 0 ? 1 : interpolate(frame, [start, start + BG_TRANSITION], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const h = BG_MOTION[f.motion ?? "zoomIn"];
        const advance = interpolate(frame, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
        const lerp = (r: [number, number]) => r[0] + (r[1] - r[0]) * advance;
        return (
          <AbsoluteFill key={i} style={{ overflow: "hidden", opacity: opacityK }}>
            <Img
              src={staticFile(`kit/game-images/${f.file}`)}
              style={{ position: "absolute", left: -150, top: -60, width: 1380, height: 2040, objectFit: "cover", objectPosition: BG_FOCUS[f.focus ?? "center"], transform: `scale(${lerp(h.z)}) translate(${lerp(h.x)}px, ${lerp(h.y)}px)` }}
            />
          </AbsoluteFill>
        );
      })}
      {/* overall dimming (about 60%) and a dark top gradient over the hook area */}
      <AbsoluteFill style={{ background: `rgba(18,10,34,${photos[0].dimming ?? 0.6})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(18,10,34,.85) 0%, rgba(18,10,34,.6) 14%, rgba(18,10,34,0) 32%)" }} />
    </AbsoluteFill>
  );
};

// 1080x1920 Reels slowly zooming into the same image
export const CHEAT_SEC = 15;
export const cheatDuration = (data: CheatData) => data.reelsSec ?? CHEAT_SEC;

export const CheatVideo: React.FC<{ data: CheatData }> = ({ data }) => (isIllustration(data) ? <CheatIllVideo data={data} /> : <CheatVideoClassic data={data} />);

const CheatVideoClassic: React.FC<{ data: CheatData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const v = VARIANTS[data.variant];
  const safe = data.safeArea === true;
  // no zoom in the safe area: content is never cropped
  const closeness = safe ? 1 : interpolate(frame, [0, durationInFrames], [1, 1.1], { easing: Easing.inOut(Easing.quad) });
  const saveOpacity = interpolate(frame, [0, 0.15 * fps, 1.2 * fps, 1.5 * fps], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // last 3 sec: the SAVE line under the card pulses gently (safe area only)
  const pulseStart = durationInFrames - 3 * fps;
  const pulse = safe && frame >= pulseStart ? (0.5 - 0.5 * Math.cos(((frame - pulseStart) / fps) * Math.PI * 2 * 1.2)) * interpolate(frame, [pulseStart, pulseStart + 0.4 * fps], [0, 1], { extrapolateRight: "clamp" }) : 0;
  const saveScale = interpolate(frame, [0, 0.3 * fps], [0.7, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  // sound effects (data.sounds.sfx): SAVE ding, whoosh on photo transitions, blip at each pulse. No mumbles.
  const soundPlan = cheatSoundPlan({ fps, duration: durationInFrames, photoCount: data.photos?.length ?? 0, pulseStart, safe, settings: data.sounds ? { ...data.sounds, mumbles: false } : undefined });
  const musicVolume = data.musicVolume ?? (data.sounds?.sfx ? SFX_MUSIC_VOLUME : undefined);

  if (safe) {
    // Safe-area variant: 200 px gap on top, hook, card (scaled to 900 px wide), 340 px gap at the bottom.
    // No top band and no bottom "SAVE" band: "Not an official account" and "SAVE · open while playing" appear once inside the card.
    // One-line hook: "GTA 6 BASIC CONTROLS · SAVE". Size starts at 72 px and drops if it doesn't fit 900 px (at least 64 px).
    const hookText = upper((data.reelsHook ?? "").trim());
    const hookParts = hookText.split("·").map((x) => x.trim()).filter(Boolean);
    const hookSize = Math.max(64, Math.min(72, Math.floor(SAFE_W / (Math.max(1, hookText.length) * 0.5))));
    const HOOK_AREA = 140;
    const CARD_TOP = SAFE.top + HOOK_AREA + 8;
    const CARD_H = 1580 - CARD_TOP;
    return (
      <AbsoluteFill style={{ background: v.bg }}>
        {data.photos?.length ? <PhotoBackdrop photos={data.photos} /> : null}
        <MusicLayer music={data.music} vol={musicVolume} />
        <SoundLayer plan={soundPlan} />
        <div style={{ position: "absolute", top: CARD_TOP, left: SAFE.left, width: SAFE_W, height: CARD_H, overflow: "hidden", borderRadius: 24 }}>
          <CheatSheet data={data} reels pulse={pulse} />
        </div>
        <AbsoluteFill style={{ paddingLeft: SAFE.left, paddingRight: 1080 - SAFE_CENTER_X * 2 + SAFE.left, alignItems: "center", justifyContent: "center", opacity: saveOpacity, background: "rgba(18,10,34,.35)" }}>
          <div style={{ scale: String(saveScale), display: "flex", alignItems: "center", gap: 20, background: v.accent, color: COLORS.night900, borderRadius: 32, padding: "20px 36px" }}>
            <Img src={staticFile("kit/icons/general/save.svg")} style={{ height: 86 }} />
            <span style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 106, lineHeight: 1 }}>SAVE</span>
          </div>
        </AbsoluteFill>
        {hookParts.length ? (
          <div style={{ position: "absolute", top: SAFE.top, left: SAFE.left, width: SAFE_W, height: HOOK_AREA, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", whiteSpace: "nowrap", fontFamily: FONT.heading, fontWeight: 900, fontSize: hookSize, lineHeight: 1, letterSpacing: -1, textShadow: "0 3px 0 rgba(18,10,34,.9), 0 0 18px rgba(18,10,34,.8)" }}>
            <span data-hook style={{ display: "inline-block" }}>
              <span style={{ color: COLORS.text }}>{hookParts[0]}</span>
              {hookParts.slice(1).map((x, i) => (
                <span key={i} style={{ color: v.accent }}>{" · "}{x}</span>
              ))}
            </span>
          </div>
        ) : null}
        {data.safeAreaLine ? <SafeGuides /> : null}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ background: v.bg }}>
      <MusicLayer music={data.music} vol={musicVolume} />
        <SoundLayer plan={soundPlan} />
      <div style={{ position: "absolute", top: 285, left: 0, width: 1080, height: 1350, scale: String(closeness), transformOrigin: "50% 40%" }}>
        <CheatSheet data={data} />
      </div>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 285, display: "flex", alignItems: "center", justifyContent: "center", background: `linear-gradient(${COLORS.night900}, ${COLORS.night900}cc 70%, transparent)` }}>
        <div style={{ fontFamily: FONT.text, fontWeight: 600, fontSize: 30, color: COLORS.textSecondary }}>@leonidaguide · Not an official account</div>
      </div>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 285, display: "flex", alignItems: "center", justifyContent: "center", background: `linear-gradient(transparent, ${COLORS.night900}cc 30%, ${COLORS.night900})` }}>
        <div style={{ fontFamily: FONT.heading, fontWeight: 800, fontSize: 44, letterSpacing: 2, color: COLORS.text }}>
          SAVE <span style={{ fontFamily: FONT.text, fontWeight: 500, fontSize: 34, letterSpacing: 0, color: COLORS.textSecondary }}>· open while playing</span>
        </div>
      </div>
      {/* first seconds: big SAVE */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: saveOpacity, background: "rgba(18,10,34,.55)" }}>
        <div style={{ scale: String(saveScale), display: "flex", alignItems: "center", gap: 28, background: v.accent, color: COLORS.night900, borderRadius: 36, padding: "26px 56px" }}>
          <Img src={staticFile("kit/icons/general/save.svg")} style={{ height: 120 }} />
          <span style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 150, lineHeight: 1 }}>SAVE</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
