import React from "react";
import { AbsoluteFill } from "remotion";

// Reels safe area (1080x1920): the buttons on the right edge and the caption area at the bottom cover content.
// Only used when data.safeArea === true; the default templates don't change.
export const SAFE = { top: 200, right: 140, bottom: 340, left: 40, widthPx: 1080, heightPx: 1920 } as const;
export const SAFE_X0 = SAFE.left; // 40
export const SAFE_X1 = SAFE.widthPx - SAFE.right; // 940
export const SAFE_Y0 = SAFE.top; // 200
export const SAFE_Y1 = SAFE.heightPx - SAFE.bottom; // 1580
export const SAFE_W = SAFE_X1 - SAFE_X0; // 900
export const SAFE_CENTER_X = (SAFE_X0 + SAFE_X1) / 2; // 490

// scale that fits 1080-wide content into the safe area width (0.8333)
export const SAFE_SCALE = SAFE_W / 1080;

// red guide lines for checking (data.safeAreaLine: true; must be off when publishing)
export const SafeGuides: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", zIndex: 999 }}>
    <div style={{ position: "absolute", left: SAFE_X0, top: SAFE_Y0, width: SAFE_W, height: SAFE_Y1 - SAFE_Y0, border: "3px dashed #FF2D55", background: "rgba(255,45,85,.04)" }} />
    <div style={{ position: "absolute", left: SAFE_X1, top: 0, right: 0, bottom: 0, background: "rgba(255,45,85,.12)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: SAFE_Y1, bottom: 0, background: "rgba(255,45,85,.12)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: SAFE_Y0, background: "rgba(255,45,85,.12)" }} />
  </AbsoluteFill>
);
