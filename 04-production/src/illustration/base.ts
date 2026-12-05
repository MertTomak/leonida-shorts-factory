// Illustration style: shared palette, outline and motion helpers.
// Colors are the tokens from 07-reports/quality-bar.md section 13.5 (Leo pink and Nida teal included).
import { Easing, interpolate } from "remotion";

export const P = {
  night: "#1A0B2E", // every outline and hard shadow
  nightLight: "#2A1748",
  purple: "#3B1A7A",
  purpleLight: "#5A2FA0",
  purplePastel: "#8E6BD8",
  petrol: "#0B4F55",
  green: "#12512F",
  yellow: "#FFD93B",
  yellowShade: "#E8A91C",
  pink: "#FF2E88", // Leo
  pinkShade: "#C41B66",
  pinkLight: "#FF8CC0",
  teal: "#2ED3C6", // Nida
  tealShade: "#17978F",
  tealLight: "#A6F2EA",
  money: "#5BE89A",
  moneyShade: "#2BAE66",
  red: "#E0173C",
  redShade: "#A10E2A",
  orange: "#FF8A3D",
  orangeShade: "#D9611C",
  white: "#FFFFFF",
  whiteShade: "#D8CFEF",
  cream: "#FFF3DE",
  gray: "#B9AED6",
  grayShade: "#8576AE",
  metal: "#CFD6F2",
  metalShade: "#8C97C4",
  cam: "#9FE8FF",
  glassShade: "#5DB8E0",
  // Leonida Guide identity ("guide notebook"): paper, sand, wood, concrete tones (illTheme: "guide")
  paper: "#FFF6E6", // notebook page, paper map background
  paperShade: "#EADBC0",
  paperLine: "#B9E6E0", // notebook ruling (light teal)
  sand: "#F3D9A8",
  sandShade: "#DDB879",
  wood: "#E9B57E",
  woodShade: "#C98E55",
  concrete: "#C9D6D8",
  concreteShade: "#9DB0B4",
  park: "#BFE3B0",
  parkShade: "#93C887",
  sea: "#9EE3DC",
  seaShade: "#5CC4BA",
  street: "#8C6A8F", // street lines on the paper map (faded purple ink)
} as const;

// Channel identity duo background colors (Leo pink / Nida teal, darkened so white text reads)
export const DUO = { pink: "#D81E73", pinkDark: "#A8155A", teal: "#14A89D", tealDark: "#0D7A72" } as const;

export const K = 7; // outline thickness (at 1080 wide)
export const HARD_SHADOW = `drop-shadow(0px 10px 0px ${P.night})`; // hard shadow without blur
export const HARD_SHADOW_SMALL = `drop-shadow(0px 6px 0px ${P.night})`;

// Radial background color pairs: [light ray, dark ray, edge vignette]
export const BG_COLORS = {
  purple: ["#5A2FA0", "#3B1A7A", "#160826"],
  petrol: ["#13868B", "#0B4F55", "#04201F"],
  green: ["#1F7E4A", "#12512F", "#06200F"],
  pink: ["#A8277A", "#62134D", "#22061E"],
  red: ["#9C1B3C", "#5A0E26", "#22050F"],
  navy: ["#24578A", "#14324A", "#081521"],
  orange: ["#C4562A", "#7A2A1E", "#2A0A0E"],
  teal: ["#17A79C", "#0D7A72", "#04302D"], // Nida teal (darkened so white text reads)
} as const;
export type BackgroundColor = keyof typeof BG_COLORS;

export const clampOpts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Label and object entry: scale 0 → 112% → 100% (duration in frames)
export const pop = (t: number, start = 0, duration = 9) =>
  t < start ? 0 : interpolate(t, [start, start + duration * 0.62, start + duration], [0, 1.12, 1], { ...clampOpts, easing: Easing.out(Easing.quad) });
// Soft 0 → 1
export const fadeIn = (t: number, start = 0, duration = 10) => interpolate(t, [start, start + duration], [0, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) });
export const fadeOut = (t: number, start = 0, duration = 10) => interpolate(t, [start, start + duration], [1, 0], { ...clampOpts, easing: Easing.in(Easing.cubic) });
// Drop: falls from above and bounces into place (0 → 1 position, with overshoot)
export const drop = (t: number, start = 0, duration = 14) =>
  t < start ? 0 : interpolate(t, [start, start + duration * 0.55, start + duration * 0.78, start + duration], [0, 1.06, 0.97, 1], { ...clampOpts, easing: Easing.out(Easing.quad) });
// Constant light motion
export const sway = (t: number, period = 60, amplitude = 1, phaseOffset = 0) => Math.sin((t / period) * Math.PI * 2 + phaseOffset) * amplitude;
export const breathe = (t: number, period = 50, amplitude = 0.012) => 1 + sway(t, period, amplitude);

// Deterministic pseudo-random (glitch, stars, etc.)
export const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Gear path (centered at cx, cy; r outer radius, inner tooth root, count number of teeth)
export const gearPath = (cx: number, cy: number, r: number, inner: number, count: number) => {
  const p: string[] = [];
  for (let i = 0; i < count; i++) {
    const a0 = (i / count) * Math.PI * 2;
    const d = (Math.PI * 2) / count;
    const points = [
      [inner, a0],
      [inner, a0 + d * 0.18],
      [r, a0 + d * 0.28],
      [r, a0 + d * 0.62],
      [inner, a0 + d * 0.72],
    ];
    for (const [rr, a] of points) p.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${p.join(" L")} Z`;
};
