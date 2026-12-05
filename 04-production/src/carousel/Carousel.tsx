import React from "react";
import { MusicLayer } from "../shared/Music";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, COLORS, VARIANTS } from "../brand/tokens";
import type { CarouselData } from "../types";
import { SeriesLabel } from "../shared/components";
import { SAFE, SAFE_W, SAFE_SCALE, SafeGuides } from "../shared/safeArea";
import { CarouselCard } from "./CarouselCard";
import { ScrollCardIllVideo } from "./ScrollCardIllustration";

// 1) Card images: each frame is one card (frame 0 = card 1). Exported as PNG with --frames.
export const CarouselCards: React.FC<{ data: CarouselData }> = ({ data }) => {
  const frame = useCurrentFrame();
  return <CarouselCard data={data} index={Math.min(frame, data.cardList.length - 1)} />;
};

// 2) Vertical scroll-card video for YouTube Shorts (1080x1920). Each card is visible for CARD_SEC.
export const CARD_SEC = 2.8;
const TRANSITION_SEC = 0.4;

export const ScrollCardVideo: React.FC<{ data: CarouselData }> = ({ data }) =>
  // Illustration style: separate component (durations from reading speed, whip transition, sound effects); old look below unchanged.
  data.styleObj === "illustration" ? <ScrollCardIllVideo data={data} /> : <ScrollCardClassicVideo data={data} />;

const ScrollCardClassicVideo: React.FC<{ data: CarouselData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = VARIANTS[data.variant];
  const D = Math.round(CARD_SEC * fps);
  const T = Math.round(TRANSITION_SEC * fps);
  const n = data.cardList.length;

  const k = Math.floor(frame / D);
  const local = frame - k * D;
  const e = k < n - 1
    ? interpolate(local, [D - T, D], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.65, 0, 0.35, 1) })
    : 0;
  const p = k + e;

  if (data.safeArea === true) {
    // Safe-area variant: everything inside x 40-940, y 200-1580. The card is scaled to 900 px wide.
    const CARD_AREA_TOP = SAFE.top + 135;
    const CARD_AREA_H = Math.round(1350 * SAFE_SCALE);
    const middle = { position: "absolute" as const, left: SAFE.left, width: SAFE_W, display: "flex", flexDirection: "column" as const, alignItems: "center" };
    return (
      <AbsoluteFill style={{ background: COLORS.night900 }}>
        <MusicLayer music={data.music} vol={data.musicVolume} />
        <div style={{ ...middle, top: SAFE.top, gap: 14 }}>
          <SeriesLabel series={data.series} section={data.section} v={v} size={38} />
          <div style={{ fontFamily: FONT.text, fontWeight: 600, fontSize: 28, color: COLORS.textSecondary }}>@leonidaguide · Not an official account</div>
        </div>
        <div style={{ position: "absolute", top: CARD_AREA_TOP, left: SAFE.left, width: SAFE_W, height: CARD_AREA_H, overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 0, left: 0, width: 1080, height: 1350, scale: String(SAFE_SCALE), transformOrigin: "0 0" }}>
            {data.cardList.map((_, i) =>
              Math.abs(i - p) < 1.05 ? (
                <div key={i} style={{ position: "absolute", inset: 0, translate: `${(i - p) * 1080}px 0px` }}>
                  <CarouselCard data={data} index={i} />
                </div>
              ) : null,
            )}
          </div>
        </div>
        <div style={{ ...middle, top: CARD_AREA_TOP + CARD_AREA_H + 22, gap: 16 }}>
          <div style={{ display: "flex", gap: 14 }}>
            {data.cardList.map((_, i) => (
              <div key={i} style={{ width: Math.round(p) === i ? 44 : 16, height: 16, borderRadius: 999, background: Math.round(p) === i ? v.accent : COLORS.night500 }} />
            ))}
          </div>
          <div style={{ fontFamily: FONT.heading, fontWeight: 800, fontSize: 38, letterSpacing: 2, color: COLORS.text }}>
            SAVE <span style={{ fontFamily: FONT.text, fontWeight: 500, fontSize: 30, letterSpacing: 0, color: COLORS.textSecondary }}>· open while playing</span>
          </div>
        </div>
        {data.safeAreaLine ? <SafeGuides /> : null}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ background: COLORS.night900 }}>
      <MusicLayer music={data.music} vol={data.musicVolume} />
      {/* top strip */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 285, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <SeriesLabel series={data.series} section={data.section} v={v} size={40} />
        <div style={{ fontFamily: FONT.text, fontWeight: 600, fontSize: 30, color: COLORS.textSecondary }}>@leonidaguide · Not an official account</div>
      </div>

      {/* cardList */}
      <div style={{ position: "absolute", top: 285, left: 0, width: 1080, height: 1350, overflow: "hidden" }}>
        {data.cardList.map((_, i) =>
          Math.abs(i - p) < 1.05 ? (
            <div key={i} style={{ position: "absolute", inset: 0, translate: `${(i - p) * 1080}px 0px` }}>
              <CarouselCard data={data} index={i} />
            </div>
          ) : null,
        )}
      </div>

      {/* bottom strip: dots */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 285, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
        <div style={{ display: "flex", gap: 14 }}>
          {data.cardList.map((_, i) => (
            <div key={i} style={{ width: Math.round(p) === i ? 44 : 16, height: 16, borderRadius: 999, background: Math.round(p) === i ? v.accent : COLORS.night500 }} />
          ))}
        </div>
        <div style={{ fontFamily: FONT.heading, fontWeight: 800, fontSize: 40, letterSpacing: 2, color: COLORS.text }}>
          SAVE <span style={{ fontFamily: FONT.text, fontWeight: 500, fontSize: 32, letterSpacing: 0, color: COLORS.textSecondary }}>· open while playing</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
