// Illustration-style drawing library: hand-coded flat vector objects.
// Rule: thick dark outline (K = 7), flat fill + one-tone shadow, synthwave palette, light perspective.
// Every drawing is parametric (color, size) and split into parts for animation (t = frame within the scene).
// No brands, logos or real game characters. Text comes from the template.
import React, { useId } from "react";
import { FONT } from "../brand/tokens";
import { K, P, gearPath, rand, sway } from "./base";

const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");
type Svg = { size: number; style?: React.CSSProperties };
const svgStyle = (style?: React.CSSProperties): React.CSSProperties => ({ overflow: "visible", display: "block", ...style });

// ---------- Controller (no brand logo) ----------
// pressed: which face button 0-3 is pressed (animation), body: body color
export const Gamepad: React.FC<Svg & { t: number; body?: string; shade?: string }> = ({ size, t, body = P.purplePastel, shade = "#6A49B8", style }) => {
  const pressed = Math.floor(t / 9) % 4;
  const colorList = [P.yellow, P.pink, P.teal, P.money];
  const face = [[455, 130], [505, 178], [455, 226], [405, 178]];
  const bodyPath = "M160,70 C230,52 370,52 440,70 C530,84 572,150 590,262 C604,350 566,386 524,374 C484,362 462,312 430,290 L170,290 C138,312 116,362 76,374 C34,386 -4,350 10,262 C28,150 70,84 160,70 Z";
  return (
    <svg viewBox="0 0 600 390" width={size} style={svgStyle(style)}>
      <path d={bodyPath} fill={body} />
      {/* one-tone shadow: bottom grips */}
      <path d="M10,262 C28,200 60,230 120,250 L170,290 C138,312 116,362 76,374 C34,386 -4,350 10,262 Z" fill={shade} />
      <path d="M590,262 C572,200 540,230 480,250 L430,290 C462,312 484,362 524,374 C566,386 604,350 590,262 Z" fill={shade} />
      <path d="M150,84 C230,68 370,68 450,84" fill="none" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={10} strokeLinecap="round" />
      <path d={bodyPath} fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      {/* d-pad */}
      <path d="M128,140 h36 v28 h28 v36 h-28 v28 h-36 v-28 h-28 v-36 h28 Z" fill={P.nightLight} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
      {/* face buttons (colored circles without symbols) */}
      {face.map(([x, y], i) => (
        <g key={i} transform={`translate(0 ${pressed === i ? 4 : 0})`}>
          <circle cx={x} cy={y + 5} r={25} fill={P.night} />
          <circle cx={x} cy={y} r={25} fill={colorList[i]} stroke={P.night} strokeWidth={5} />
          <circle cx={x - 8} cy={y - 8} r={6} fill="#FFFFFF" opacity={0.6} />
        </g>
      ))}
      {/* sticks */}
      {[[230, 232], [370, 232]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={40} fill={P.nightLight} stroke={P.night} strokeWidth={5} />
          <circle cx={x + sway(t, 45, 5, i * 2)} cy={y + sway(t, 60, 4, i)} r={25} fill={P.gray} stroke={P.night} strokeWidth={5} />
        </g>
      ))}
      {/* middle light strip */}
      <rect x={270} y={110} width={60} height={14} rx={7} fill={P.teal} stroke={P.night} strokeWidth={4} opacity={0.7 + sway(t, 30, 0.3)} />
    </svg>
  );
};

// ---------- Phone + notification ----------
// notification: 0-1 the notification sliding down; vibration: 0-1
// headingSize: notification text size (viewBox units; multiplied by size/360 on screen)
// wall: "sunset" (old) or "guide" (Leonida Guide: pink/teal duo + dot pattern); hideCard: the in-phone notification card is not drawn
export const Phone: React.FC<Svg & { t: number; notification?: number; heading?: string; progress?: number; vibration?: number; headingSize?: number; wall?: "sunset" | "guide"; hideCard?: boolean }> = ({ size, t, notification = 1, heading = "NEW PATCH", progress = 0.5, vibration = 0, headingSize = 38, wall = "sunset", hideCard = false, style }) => {
  const id = useUid();
  const tremble = vibration * Math.sin(t * 2.6) * 4;
  const by = -160 + 260 * notification;
  return (
    <svg viewBox="0 0 360 660" width={size} style={svgStyle(style)}>
      <g transform={`rotate(${tremble} 180 330)`}>
        <defs>
          <linearGradient id={`phone-screen-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2A0E4A" />
            <stop offset="0.6" stopColor="#8A1F78" />
            <stop offset="1" stopColor="#FF8A4A" />
          </linearGradient>
          <clipPath id={`phone-crop-${id}`}>
            <rect x={36} y={60} width={288} height={540} rx={30} />
          </clipPath>
        </defs>
        <rect x={14} y={14} width={332} height={632} rx={54} fill="#3B2466" />
        <rect x={14} y={330} width={332} height={316} rx={54} fill="#2A1748" />
        <rect x={14} y={14} width={332} height={632} rx={54} fill="none" stroke={P.night} strokeWidth={K} />
        <rect x={36} y={60} width={288} height={540} rx={30} fill={`url(#phone-screen-${id})`} stroke={P.night} strokeWidth={5} />
        <g clipPath={`url(#phone-crop-${id})`}>
          {wall === "guide" ? (
            <>
              {/* wallpaper: Leo pink / Nida teal duo + dot pattern */}
              <rect x={36} y={60} width={288} height={540} fill="#14A89D" />
              <path d="M36,60 L324,60 L324,300 C240,360 140,300 36,420 Z" fill="#D81E73" />
              {Array.from({ length: 48 }).map((_, i) => <circle key={i} cx={52 + (i % 8) * 38 + (Math.floor(i / 8) % 2) * 19} cy={90 + Math.floor(i / 8) * 90} r={5} fill="#FFFFFF" opacity={0.18} />)}
              <path d="M36,420 C140,300 240,360 324,300" fill="none" stroke={P.paper} strokeWidth={10} />
            </>
          ) : (
            <>
              {/* wallpaper: small sun and grid */}
              <circle cx={180} cy={470} r={90} fill={P.yellow} opacity={0.9} />
              {[0, 1, 2, 3].map((i) => <rect key={i} x={80} y={470 + i * 20} width={200} height={4 + i * 2} fill="#8A1F78" />)}
              <rect x={36} y={540} width={288} height={70} fill="#2A0E4A" />
            </>
          )}
          {/* notification card */}
          <g transform={`translate(0 ${by})`} opacity={hideCard ? 0 : 1}>
            <rect x={52} y={0} width={256} height={124} rx={22} fill="#FFFFFF" stroke={P.night} strokeWidth={5} />
            <rect x={68} y={18} width={58} height={58} rx={14} fill={P.teal} stroke={P.night} strokeWidth={4} />
            <path d={gearPath(97, 47, 20, 14, 8)} fill="#FFFFFF" stroke={P.night} strokeWidth={3} transform={`rotate(${t * 4} 97 47)`} />
            <circle cx={97} cy={47} r={6} fill={P.teal} stroke={P.night} strokeWidth={3} />
            <text x={136} y={58 + (headingSize - 38) * 0.36} fontFamily={FONT.heading} fontWeight={900} fontSize={headingSize} fill={P.night}>{heading}</text>
            <rect x={68} y={92} width={224} height={14} rx={7} fill={P.whiteShade} stroke={P.night} strokeWidth={3} />
            <rect x={68} y={92} width={224 * Math.min(1, progress)} height={14} rx={7} fill={P.money} stroke={P.night} strokeWidth={3} />
          </g>
        </g>
        {/* notch and button */}
        <rect x={140} y={28} width={80} height={16} rx={8} fill={P.night} />
        <rect x={346} y={170} width={10} height={70} rx={4} fill={P.night} />
      </g>
    </svg>
  );
};

// ---------- TV / monitor (normal, glitch, black screen, broken) ----------
// screen: "sunset" (old) or "guide" (Leonida coast: pastel sky, sea, sand, flag pin; no synthwave sun)
export const Monitor: React.FC<Svg & { t: number; glitch?: number; black?: number; broken?: number; loading?: number; screen?: "sunset" | "guide"; safeBox?: string; safeShade?: string }> = ({ size, t, glitch = 0, black = 0, broken = 0, loading = 0, screen = "sunset", safeBox = "#4A2D80", safeShade = "#33205E", style }) => {
  const id = useUid();
  const slices = Array.from({ length: 7 }).map((_, i) => {
    const r = rand(i * 17 + Math.floor(t / 2));
    return { y: 50 + rand(i * 5 + Math.floor(t / 3)) * 330, h: 10 + r * 40, dx: (r - 0.5) * 120 * glitch };
  });
  return (
    <svg viewBox="0 0 640 560" width={size} style={svgStyle(style)}>
      <defs>
        <clipPath id={`mon-screen-${id}`}>
          <rect x={52} y={52} width={536} height={330} rx={14} />
        </clipPath>
        <linearGradient id={`mon-sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A0F5C" />
          <stop offset="0.7" stopColor="#E0457A" />
          <stop offset="1" stopColor="#FF9A4A" />
        </linearGradient>
      </defs>
      {/* stand */}
      <path d="M270,420 L370,420 L392,500 L248,500 Z" fill="#3B2466" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <rect x={190} y={496} width={260} height={34} rx={14} fill="#2A1748" stroke={P.night} strokeWidth={K} />
      {/* safeBox */}
      <rect x={20} y={20} width={600} height={410} rx={34} fill={safeBox} />
      <rect x={20} y={380} width={600} height={50} rx={20} fill={safeShade} />
      <rect x={20} y={20} width={600} height={410} rx={34} fill="none" stroke={P.night} strokeWidth={K} />
      <circle cx={584} cy={404} r={8} fill={black > 0.5 ? P.red : P.money} stroke={P.night} strokeWidth={3} />
      {/* screen */}
      <g clipPath={`url(#mon-screen-${id})`}>
        {screen === "guide" ? (
          <>
            {/* Leonida coast postcard: pastel sky, two clouds, sea, sand, flag pin */}
            <rect x={52} y={52} width={536} height={330} fill="#BDEFE8" />
            <rect x={52} y={52} width={536} height={120} fill="#8EDFD5" />
            <path d="M120,120 q20,-26 48,-10 q22,-20 44,4 q22,4 14,22 l-112,0 q-16,-6 6,-16 Z" fill="#FFFFFF" stroke={P.night} strokeWidth={4} />
            <path d="M420,150 q16,-20 38,-8 q18,-16 36,4 q18,4 10,18 l-90,0 q-12,-4 6,-14 Z" fill="#FFFFFF" stroke={P.night} strokeWidth={4} />
            <path d="M52,250 C200,230 400,262 588,238 L588,382 L52,382 Z" fill={P.sea} />
            <path d="M52,250 C200,230 400,262 588,238" fill="none" stroke={P.seaShade} strokeWidth={6} />
            <path d="M52,330 C220,300 380,340 588,300 L588,382 L52,382 Z" fill={P.sand} />
            <path d="M52,330 C220,300 380,340 588,300" fill="none" stroke={P.sandShade} strokeWidth={6} />
            <line x1={430} y1={318} x2={430} y2={232} stroke={P.night} strokeWidth={7} strokeLinecap="round" />
            <path d="M434,234 L496,252 L434,272 Z" fill={P.pink} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
            <path d="M434,256 L470,262 L434,272 Z" fill={P.teal} />
          </>
        ) : (
          <>
            <rect x={52} y={52} width={536} height={330} fill={`url(#mon-sky-${id})`} />
            <circle cx={320} cy={250} r={78} fill={P.yellow} />
            <path d="M52,300 L588,300 L588,382 L52,382 Z" fill="#2A0E4A" />
            <path d="M290,300 L350,300 L470,382 L170,382 Z" fill="#3F2A6A" />
            <path d="M316,310 L324,310 L332,340 L308,340 Z" fill={P.yellow} />
            <path d="M310,350 L330,350 L340,382 L300,382 Z" fill={P.yellow} />
            <g fill="#2A0E4A">
              <rect x={90} y={240} width={40} height={60} />
              <rect x={136} y={210} width={34} height={90} />
              <rect x={480} y={225} width={44} height={75} />
              <rect x={530} y={250} width={30} height={50} />
            </g>
          </>
        )}
        {/* glitch: shifted RGB slices */}
        {glitch > 0
          ? slices.map((d, i) => (
              <g key={i}>
                <rect x={52 + d.dx} y={d.y} width={536} height={d.h} fill={i % 2 ? P.teal : P.pink} opacity={0.55 * glitch} />
                <rect x={52 - d.dx * 0.6} y={d.y + d.h * 0.4} width={536} height={d.h * 0.3} fill="#FFFFFF" opacity={0.35 * glitch} />
              </g>
            ))
          : null}
        {/* black screen */}
        <rect x={52} y={52} width={536} height={330} fill="#06030C" opacity={black} />
        {black > 0.6 ? <rect x={300} y={206} width={40} height={10} fill="#FFFFFF" opacity={Math.floor(t / 12) % 2 ? 0.8 : 0} /> : null}
        {/* loading ring */}
        {loading > 0 ? (
          <g opacity={loading}>
            <circle cx={320} cy={217} r={46} fill="none" stroke={screen === "guide" ? P.night : "#FFFFFF"} strokeOpacity={0.25} strokeWidth={12} />
            <circle cx={320} cy={217} r={46} fill="none" stroke={screen === "guide" ? P.night : "#FFFFFF"} strokeWidth={12} strokeLinecap="round" strokeDasharray="70 220" transform={`rotate(${t * 12} 320 217)`} />
          </g>
        ) : null}
        {/* scan lines */}
        {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={52} y={52 + i * 15} width={536} height={3} fill="#000" opacity={0.08} />)}
        {/* broken glass */}
        {broken > 0 ? (
          <g stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={broken} strokeLinejoin="round">
            <path d="M400,130 L360,200 L420,240 L380,320 M360,200 L280,190 L230,250 M420,240 L520,260 M400,130 L470,80 M400,130 L380,60" />
          </g>
        ) : null}
        <path d="M120,52 L170,52 L80,382 L30,382 Z" fill="#FFFFFF" opacity={0.07} />
      </g>
      <rect x={52} y={52} width={536} height={330} rx={14} fill="none" stroke={P.night} strokeWidth={5} />
    </svg>
  );
};

// ---------- Warning triangle ----------
export const WarningTriangle: React.FC<Svg & { color?: string; shade?: string }> = ({ size, color = P.yellow, shade = P.yellowShade, style }) => (
  <svg viewBox="0 0 300 270" width={size} style={svgStyle(style)}>
    <path d="M150,22 L282,248 L18,248 Z" fill={color} stroke={color} strokeWidth={22} strokeLinejoin="round" />
    <path d="M18,248 L282,248 L258,206 L42,206 Z" fill={shade} stroke={shade} strokeWidth={10} strokeLinejoin="round" />
    <path d="M150,10 L294,256 L6,256 Z" fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <rect x={134} y={84} width={32} height={96} rx={14} fill={P.night} />
    <circle cx={150} cy={210} r={18} fill={P.night} />
  </svg>
);

// ---------- KeyIcon and screwdriver (patch icon) ----------
export const KeyIcon: React.FC<Svg & { color?: string; shade?: string }> = ({ size, color = P.metal, shade = P.metalShade, style }) => {
  const road = "M40,400 L40,98 C8,86 2,38 24,10 L46,44 L74,44 L96,10 C118,38 112,86 80,98 L80,400 Q80,418 60,418 Q40,418 40,400 Z";
  return (
    <svg viewBox="0 0 120 430" width={size} style={svgStyle(style)}>
      <path d={road} fill={color} />
      <path d="M62,98 L80,98 L80,400 Q80,418 62,418 Z" fill={shade} />
      <path d={road} fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <circle cx={60} cy={380} r={11} fill={P.night} />
    </svg>
  );
};
export const Screwdriver: React.FC<Svg & { handle?: string }> = ({ size, handle = P.pink, style }) => (
  <svg viewBox="0 0 110 430" width={size} style={svgStyle(style)}>
    <path d="M47,200 L63,200 L63,380 L55,410 L47,380 Z" fill={P.metal} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <rect x={22} y={14} width={66} height={196} rx={30} fill={handle} />
    <rect x={58} y={14} width={30} height={196} rx={15} fill={P.pinkShade} />
    <rect x={22} y={14} width={66} height={196} rx={30} fill="none" stroke={P.night} strokeWidth={K} />
    {[60, 100, 140].map((y) => <line key={y} x1={40} y1={y} x2={40} y2={y + 26} stroke={P.night} strokeWidth={5} strokeLinecap="round" />)}
  </svg>
);
// Gear (spinning)
export const Gear: React.FC<Svg & { t: number; color?: string; speed?: number }> = ({ size, t, color = P.yellow, speed = 2, style }) => (
  <svg viewBox="0 0 200 200" width={size} style={svgStyle(style)}>
    <g transform={`rotate(${t * speed} 100 100)`}>
      <path d={gearPath(100, 100, 92, 72, 10)} fill={color} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <circle cx={100} cy={100} r={52} fill={color === P.yellow ? P.yellowShade : P.grayShade} stroke={P.night} strokeWidth={5} />
      <circle cx={100} cy={100} r={22} fill={P.night} />
    </g>
  </svg>
);
// Patch box: box in light perspective, gear in front, lid can open (open 0-1)
export const PatchBox: React.FC<Svg & { t: number; open?: number; color?: string; shade?: string }> = ({ size, t, open = 0, color = P.teal, shade = P.tealShade, style }) => (
  <svg viewBox="0 0 440 420" width={size} style={svgStyle(style)}>
    {/* side face */}
    <path d="M330,160 L410,110 L410,330 L330,390 Z" fill={shade} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    {/* front face */}
    <path d="M40,160 L330,160 L330,390 L40,390 Z" fill={color} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <rect x={160} y={160} width={50} height={230} fill={P.yellow} stroke={P.night} strokeWidth={5} />
    {/* top (lid) */}
    <g transform={`rotate(${-open * 28} 40 160)`}>
      <path d="M40,160 L120,110 L410,110 L330,160 Z" fill={P.tealLight} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <path d="M160,160 L240,110 L290,110 L210,160 Z" fill={P.yellow} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
    </g>
    {/* label: gear */}
    <g transform={`translate(92 236) scale(0.5) rotate(${t * 2} 100 100)`}>
      <path d={gearPath(100, 100, 92, 72, 10)} fill="#FFFFFF" stroke={P.night} strokeWidth={12} strokeLinejoin="round" />
      <circle cx={100} cy={100} r={30} fill={P.night} />
    </g>
  </svg>
);

// ---------- Save icon: floppy or cloud ----------
export const Floppy: React.FC<Svg & { color?: string; shade?: string }> = ({ size, color = P.teal, shade = P.tealShade, style }) => (
  <svg viewBox="0 0 300 300" width={size} style={svgStyle(style)}>
    <path d="M24,40 Q24,20 44,20 L232,20 L280,68 L280,256 Q280,280 256,280 L44,280 Q24,280 24,256 Z" fill={color} />
    <path d="M24,200 L280,200 L280,256 Q280,280 256,280 L44,280 Q24,280 24,256 Z" fill={shade} />
    <path d="M24,40 Q24,20 44,20 L232,20 L280,68 L280,256 Q280,280 256,280 L44,280 Q24,280 24,256 Z" fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <rect x={80} y={20} width={140} height={86} fill={P.metal} stroke={P.night} strokeWidth={6} />
    <rect x={170} y={34} width={30} height={58} rx={4} fill={P.metalShade} stroke={P.night} strokeWidth={4} />
    <rect x={62} y={150} width={176} height={130} rx={10} fill="#FFFFFF" stroke={P.night} strokeWidth={6} />
    <line x1={86} y1={190} x2={214} y2={190} stroke={P.whiteShade} strokeWidth={8} strokeLinecap="round" />
    <line x1={86} y1={228} x2={190} y2={228} stroke={P.whiteShade} strokeWidth={8} strokeLinecap="round" />
  </svg>
);
export const CloudSave: React.FC<Svg & { t: number }> = ({ size, t, style }) => {
  const road = "M80,230 Q20,230 20,170 Q20,112 82,108 Q96,40 168,40 Q236,40 254,104 Q320,106 320,170 Q320,230 258,230 Z";
  const ok = sway(t, 30, 8);
  return (
    <svg viewBox="0 0 340 260" width={size} style={svgStyle(style)}>
      <path d={road} fill="#FFFFFF" />
      <path d="M20,170 Q20,230 80,230 L258,230 Q320,230 320,170 Q290,200 230,196 L100,196 Q40,200 20,170 Z" fill={P.whiteShade} />
      <path d={road} fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <path d={`M170,${190 + ok} L170,${110 + ok} M134,${146 + ok} L170,${108 + ok} L206,${146 + ok}`} fill="none" stroke={P.teal} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
// Autosave spinning arrows (ring)
export const RecordRing: React.FC<Svg & { t: number; color?: string }> = ({ size, t, color = P.yellow, style }) => (
  <svg viewBox="0 0 200 200" width={size} style={svgStyle(style)}>
    <g transform={`rotate(${t * 6} 100 100)`}>
      {[0, 180].map((a) => (
        <g key={a} transform={`rotate(${a} 100 100)`}>
          <path d="M100,22 A78,78 0 0 1 139,167.5" fill="none" stroke={P.night} strokeWidth={28} strokeLinecap="round" />
          <path d="M100,22 A78,78 0 0 1 139,167.5" fill="none" stroke={color} strokeWidth={15} strokeLinecap="round" />
          <path d="M118,180 L156,184 L136,146 Z" fill={color} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
        </g>
      ))}
    </g>
  </svg>
);

// ---------- Task list card (ticked / locked rows and progress bar) ----------
// a row without text is drawn as a neutral placeholder bar that claims no information (bar: 0-1 width ratio)
export type TaskRow = { text?: string; bar?: number; status: "tick" | "lock" | "empty"; opening?: number; flicker?: number };
export const TaskList: React.FC<{ widthPx: number; lines: TaskRow[]; progress: number; heading?: string; t: number; progressColor?: string }> = ({ widthPx, lines, progress, heading = "MISSIONS", t, progressColor = P.money }) => (
  <div style={{ width: widthPx, background: "#FFFFFF", border: `${K}px solid ${P.night}`, borderRadius: 26, boxShadow: `0 12px 0 ${P.night}`, overflow: "hidden" }}>
    <div style={{ background: P.purple, borderBottom: `${K}px solid ${P.night}`, padding: "14px 26px", fontFamily: FONT.heading, fontWeight: 900, fontSize: 44, letterSpacing: 2, color: "#FFFFFF" }}>{heading}</div>
    <div style={{ padding: "8px 26px 22px" }}>
      {lines.map((s, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 0", borderBottom: i < lines.length - 1 ? `4px dashed ${P.whiteShade}` : undefined, translate: `${(s.flicker ?? 0) * Math.sin(t * 2.4) * 8}px 0px` }}>
          <StatusIcon status={s.status} opening={s.opening ?? 0} size={66} />
          {s.text !== undefined ? (
            <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 44, color: s.status === "lock" && (s.opening ?? 0) < 1 ? P.grayShade : P.night }}>{s.text}</div>
          ) : (
            <div style={{ height: 30, width: `${Math.round((s.bar ?? 0.7) * 100)}%`, maxWidth: widthPx - 160, minWidth: 120, flex: "0 0 auto", borderRadius: 15, border: `5px solid ${P.night}`, background: s.status === "lock" && (s.opening ?? 0) < 1 ? P.whiteShade : s.status === "tick" ? P.gray : P.metal }} />
          )}
        </div>
      ))}
      <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ fontFamily: FONT.heading, fontWeight: 800, fontSize: 32, color: P.night, letterSpacing: 1 }}>PROGRESS</div>
        <div style={{ flex: 1, height: 34, borderRadius: 17, background: P.whiteShade, border: `5px solid ${P.night}`, overflow: "hidden" }}>
          <div style={{ width: `${Math.round(progress * 100)}%`, height: "100%", background: progressColor, borderRight: progress > 0.02 ? `5px solid ${P.night}` : undefined }} />
        </div>
      </div>
    </div>
  </div>
);
// Row status icon: green tick, lock (opens with opening 0-1), empty ring
export const StatusIcon: React.FC<{ status: "tick" | "lock" | "empty"; opening?: number; size: number }> = ({ status, opening = 0, size }) => {
  if (status === "tick" || (status === "lock" && opening >= 1))
    return (
      <svg viewBox="0 0 70 70" width={size} style={{ flexShrink: 0, display: "block" }}>
        <circle cx={35} cy={35} r={30} fill={P.money} stroke={P.night} strokeWidth={5} />
        <path d="M20,36 L31,47 L51,24" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (status === "empty")
    return (
      <svg viewBox="0 0 70 70" width={size} style={{ flexShrink: 0, display: "block" }}>
        <circle cx={35} cy={35} r={30} fill={P.whiteShade} stroke={P.night} strokeWidth={5} />
      </svg>
    );
  return (
    <svg viewBox="0 0 70 70" width={size} style={{ flexShrink: 0, display: "block", overflow: "visible" }}>
      <circle cx={35} cy={35} r={30} fill={P.red} stroke={P.night} strokeWidth={5} />
      <path d={`M25,${32 - opening * 8} L25,${24 - opening * 8} Q25,${13 - opening * 8} 35,${13 - opening * 8} Q45,${13 - opening * 8} 45,${24 - opening * 8} L45,${28 - opening * 14}`} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
      <rect x={20} y={31} width={30} height={22} rx={5} fill="#FFFFFF" />
      <circle cx={35} cy={42} r={3.5} fill={P.red} />
    </svg>
  );
};

// ---------- Weather: sun, cloud, rain ----------
export const Sun: React.FC<Svg & { t: number }> = ({ size, t, style }) => (
  <svg viewBox="0 0 240 240" width={size} style={svgStyle(style)}>
    <g transform={`rotate(${t * 1.5} 120 120)`}>
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={i} x={112} y={4} width={16} height={44} rx={8} fill={P.yellow} stroke={P.night} strokeWidth={5} transform={`rotate(${i * 36} 120 120)`} />
      ))}
    </g>
    <circle cx={120} cy={120} r={66} fill={P.yellow} />
    <path d="M60,140 A66,66 0 0 0 180,140 Q120,170 60,140 Z" fill={P.yellowShade} />
    <circle cx={120} cy={120} r={66} fill="none" stroke={P.night} strokeWidth={K} />
    <circle cx={98} cy={98} r={12} fill="#FFFFFF" opacity={0.6} />
  </svg>
);
export const Cloud: React.FC<Svg & { color?: string; shade?: string }> = ({ size, color = "#FFFFFF", shade = P.whiteShade, style }) => {
  const road = "M70,190 Q14,190 14,140 Q14,92 66,88 Q78,30 140,30 Q198,30 214,84 Q270,86 270,138 Q270,190 216,190 Z";
  return (
    <svg viewBox="0 0 284 204" width={size} style={svgStyle(style)}>
      <path d={road} fill={color} />
      <path d="M14,140 Q14,190 70,190 L216,190 Q270,190 270,138 Q246,168 196,162 L96,162 Q40,168 14,140 Z" fill={shade} />
      <path d={road} fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    </svg>
  );
};
export const Rain: React.FC<Svg & { t: number }> = ({ size, t, style }) => (
  <div style={{ position: "relative", width: size, height: size * 1.05, ...style }}>
    <svg viewBox="0 0 284 300" width={size} style={{ position: "absolute", top: 0, left: 0, overflow: "visible" }}>
      {Array.from({ length: 6 }).map((_, i) => {
        const y = 176 + ((t * 4 + i * 41) % 110);
        const x = 58 + i * 34;
        return <path key={i} d={`M${x},${y} q-16,30 0,40 q16,-10 0,-40 Z`} fill={P.cam} stroke={P.night} strokeWidth={5} strokeLinejoin="round" opacity={Math.min(1, (286 - y) / 40)} />;
      })}
    </svg>
    <Cloud size={size} color={P.gray} shade={P.grayShade} style={{ position: "absolute", top: 0, left: 0 }} />
  </div>
);

// ---------- Pedestrian / NPC figure (faceless, stylized) ----------
export const Pedestrian: React.FC<Svg & { t: number; body?: string; shade?: string; pants?: string; skin?: string; walk?: number; phaseOffset?: number; hand?: number }> = ({
  size, t, body = P.teal, shade = P.tealShade, pants = P.purple, skin = "#F2C9E0", walk = 1, phaseOffset = 0, hand = 0, style,
}) => {
  const a = Math.sin(t / 5 + phaseOffset) * 24 * walk;
  const jump = Math.abs(Math.sin(t / 5 + phaseOffset)) * 6 * walk;
  const limb = (x: number, y: number, angle: number, uz: number, color: string, stay = 22) => (
    <g transform={`rotate(${angle} ${x} ${y})`}>
      <line x1={x} y1={y} x2={x} y2={y + uz} stroke={P.night} strokeWidth={stay + K * 2 - 4} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x} y2={y + uz} stroke={color} strokeWidth={stay} strokeLinecap="round" />
    </g>
  );
  return (
    <svg viewBox="0 0 180 380" width={size} style={svgStyle(style)}>
      <ellipse cx={90} cy={368} rx={56} ry={10} fill={P.night} opacity={0.35} />
      <g transform={`translate(0 ${-jump})`}>
        {limb(74, 230, a, 120, pants, 26)}
        {limb(106, 230, -a, 120, pants, 26)}
        {limb(56, 136, 14 - a * 0.6, 96, body)}
        <rect x={50} y={116} width={80} height={130} rx={34} fill={body} />
        <rect x={92} y={116} width={38} height={130} rx={19} fill={shade} />
        <rect x={50} y={116} width={80} height={130} rx={34} fill="none" stroke={P.night} strokeWidth={K} />
        {limb(124, 136, hand ? -150 + sway(t, 12, 20) : -14 + a * 0.6, 96, body)}
        {/* head: faceless circle, simple hair/hat block on top */}
        <circle cx={90} cy={68} r={42} fill={skin} stroke={P.night} strokeWidth={K} />
        <path d="M48,62 Q52,24 90,22 Q130,24 132,62 Q112,48 90,50 Q66,48 48,62 Z" fill={pants} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
      </g>
    </svg>
  );
};

// ---------- Hourglass ----------
export const Hourglass: React.FC<Svg & { t: number; progress: number }> = ({ size, t, progress, style }) => {
  const p = Math.min(1, Math.max(0, progress));
  return (
    <svg viewBox="0 0 220 340" width={size} style={svgStyle(style)}>
      <path d="M50,40 L170,40 Q170,120 118,170 Q170,220 170,300 L50,300 Q50,220 102,170 Q50,120 50,40 Z" fill={P.tealLight} opacity={0.55} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      {/* top sand */}
      <path d={`M${60 + p * 40},${50 + p * 100} L${160 - p * 40},${50 + p * 100} Q140,140 112,166 L108,166 Q80,140 ${60 + p * 40},${50 + p * 100} Z`} fill={P.yellow} />
      {/* flow */}
      {p < 1 ? <line x1={110} y1={166} x2={110} y2={296 - p * 80} stroke={P.yellow} strokeWidth={6} strokeDasharray="10 8" strokeDashoffset={-t * 3} /> : null}
      {/* bottom pile */}
      <path d={`M54,296 Q110,${296 - p * 100} 166,296 Z`} fill={P.yellow} stroke={P.yellowShade} strokeWidth={3} />
      <rect x={26} y={14} width={168} height={32} rx={12} fill={P.orange} stroke={P.night} strokeWidth={K} />
      <rect x={26} y={294} width={168} height={32} rx={12} fill={P.orange} stroke={P.night} strokeWidth={K} />
      <path d="M70,60 Q72,110 96,140" fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
    </svg>
  );
};

// ---------- Cash stack, diamond, safeBox (for nextItem content) ----------
// without color/shade the old green is used; band color optional (e.g. the Leonida Guide stack: teal bill + pink band)
export const CashStack: React.FC<Svg & { tiers?: number; color?: string; shade?: string; band?: string }> = ({ size, tiers = 3, color = P.money, shade = P.moneyShade, band = P.cream, style }) => (
  <svg viewBox={`0 0 300 ${120 + tiers * 26}`} width={size} style={svgStyle(style)}>
    {Array.from({ length: tiers }).map((_, i) => {
      const y = (tiers - 1 - i) * 26;
      return (
        <g key={i}>
          <rect x={10} y={y + 20} width={280} height={110} rx={12} fill={shade} stroke={P.night} strokeWidth={K} />
          <rect x={10} y={y + 10} width={280} height={100} rx={12} fill={color} stroke={P.night} strokeWidth={K} />
          <rect x={120} y={y + 10} width={60} height={100} fill={band} stroke={P.night} strokeWidth={5} />
          <circle cx={60} cy={y + 60} r={26} fill="none" stroke={shade} strokeWidth={6} />
          <circle cx={240} cy={y + 60} r={26} fill="none" stroke={shade} strokeWidth={6} />
        </g>
      );
    })}
  </svg>
);
export const Diamond: React.FC<Svg & { t: number }> = ({ size, t, style }) => (
  <svg viewBox="0 0 260 230" width={size} style={svgStyle(style)}>
    <path d="M60,20 L200,20 L250,80 L130,214 L10,80 Z" fill={P.teal} />
    <path d="M10,80 L250,80 L130,214 Z" fill={P.tealShade} />
    <path d="M60,20 L90,80 L130,20 L170,80 L200,20 M90,80 L130,214 L170,80" fill="none" stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
    <path d="M60,20 L200,20 L250,80 L130,214 L10,80 Z" fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <path d="M78,34 L110,34 L92,66 Z" fill="#FFFFFF" opacity={0.7} />
    <g transform={`translate(214 30) scale(${0.6 + Math.abs(sway(t, 30, 0.5))})`}>
      <path d="M0,-22 L6,-6 L22,0 L6,6 L0,22 L-6,6 L-22,0 L-6,-6 Z" fill="#FFFFFF" stroke={P.night} strokeWidth={3} />
    </g>
  </svg>
);
export const Safe: React.FC<Svg & { t: number; open?: number }> = ({ size, t, open = 0, style }) => (
  <svg viewBox="0 0 300 320" width={size} style={svgStyle(style)}>
    <rect x={20} y={20} width={260} height={260} rx={22} fill={P.gray} />
    <rect x={20} y={220} width={260} height={60} rx={20} fill={P.grayShade} />
    <rect x={20} y={20} width={260} height={260} rx={22} fill="none" stroke={P.night} strokeWidth={K} />
    <rect x={50} y={50} width={200} height={200} rx={14} fill={P.metal} stroke={P.night} strokeWidth={6} />
    <g transform={`rotate(${t * 3 + open * 180} 150 150)`}>
      <circle cx={150} cy={150} r={56} fill={P.metalShade} stroke={P.night} strokeWidth={6} />
      {[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1={150} y1={104} x2={150} y2={118} stroke={P.night} strokeWidth={5} transform={`rotate(${a} 150 150)`} />)}
      <circle cx={150} cy={150} r={18} fill={P.night} />
    </g>
    <rect x={44} y={280} width={40} height={24} rx={6} fill={P.night} />
    <rect x={216} y={280} width={40} height={24} rx={6} fill={P.night} />
  </svg>
);

// ---------- Car (no brand look-alike, side view) ----------
export const Car: React.FC<Svg & { t: number; color?: string; shade?: string; speed?: number }> = ({ size, t, color = P.pink, shade = P.pinkShade, speed = 1, style }) => {
  const body = "M40,200 L40,160 Q40,140 66,136 L150,128 L214,74 Q226,64 246,64 L420,64 Q440,64 452,76 L520,134 L590,144 Q612,148 612,170 L612,200 Q612,214 598,214 L54,214 Q40,214 40,200 Z";
  const wheel = (x: number) => (
    <g transform={`rotate(${t * 14 * speed} ${x} 214)`}>
      <circle cx={x} cy={214} r={52} fill={P.night} />
      <circle cx={x} cy={214} r={28} fill={P.metal} stroke={P.night} strokeWidth={5} />
      {[0, 72, 144, 216, 288].map((a) => <line key={a} x1={x} y1={214} x2={x} y2={192} stroke={P.night} strokeWidth={5} transform={`rotate(${a} ${x} 214)`} />)}
    </g>
  );
  return (
    <svg viewBox="0 0 650 280" width={size} style={svgStyle(style)}>
      <ellipse cx={325} cy={266} rx={290} ry={12} fill={P.night} opacity={0.35} />
      <path d={body} fill={color} />
      <path d="M40,180 L612,180 L612,200 Q612,214 598,214 L54,214 Q40,214 40,200 Z" fill={shade} />
      <path d={body} fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <path d="M176,128 L226,86 Q234,80 248,80 L318,80 L318,128 Z" fill={P.cam} stroke={P.night} strokeWidth={6} strokeLinejoin="round" />
      <path d="M338,80 L414,80 Q428,80 438,90 L478,128 L338,128 Z" fill={P.cam} stroke={P.night} strokeWidth={6} strokeLinejoin="round" />
      <path d="M200,118 L232,90" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      <line x1={330} y1={80} x2={330} y2={204} stroke={P.night} strokeWidth={5} />
      <rect x={350} y={146} width={34} height={10} rx={5} fill={P.night} />
      <rect x={586} y={152} width={26} height={22} rx={6} fill={P.yellow} stroke={P.night} strokeWidth={5} />
      <rect x={40} y={152} width={20} height={20} rx={5} fill={P.red} stroke={P.night} strokeWidth={5} />
      {wheel(160)}
      {wheel(490)}
    </svg>
  );
};

// ---------- Building ----------
// windowPane: "frameNo" (old, 3 columns of lit windows), "strip" (one long strip window per tier, with mullions), "vertical" (2 arched windows + shutters)
// awning: striped awning on the ground floor (color pair). glassColor: glass of the strip/vertical windows. Roof: triangular eaves for "strip"/"vertical".
export const Building: React.FC<Svg & { t: number; color?: string; shade?: string; tiers?: number; windowPane?: "frameNo" | "strip" | "vertical"; glassColor?: string; awning?: [string, string]; doorColor?: string }> = ({
  size, t, color = P.pink, shade = P.pinkShade, tiers = 6, windowPane = "frameNo", glassColor = P.cam, awning, doorColor = P.teal, style,
}) => {
  const h = 60 + tiers * 70;
  if (windowPane !== "frameNo") {
    return (
      <svg viewBox={`0 0 260 ${h + 20}`} width={size} style={svgStyle(style)}>
        <rect x={20} y={40} width={220} height={h - 30} fill={color} />
        <rect x={196} y={40} width={44} height={h - 30} fill={shade} />
        {Array.from({ length: tiers }).map((_, j) => <rect key={`b${j}`} x={20} y={52 + j * 70} width={220} height={6} fill={shade} opacity={0.6} />)}
        <rect x={20} y={40} width={220} height={h - 30} fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
        <path d="M4,44 L130,8 L256,44 Z" fill={shade} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
        {Array.from({ length: tiers - 1 }).map((_, j) =>
          windowPane === "strip" ? (
            <g key={j}>
              <rect x={38} y={70 + j * 70} width={184} height={36} rx={6} fill={glassColor} stroke={P.night} strokeWidth={5} />
              {[84, 130, 176].map((x) => <line key={x} x1={x} y1={70 + j * 70} x2={x} y2={106 + j * 70} stroke={P.night} strokeWidth={4} />)}
              <rect x={44} y={76 + j * 70} width={30} height={8} rx={4} fill="#FFFFFF" opacity={0.6 + sway(t + j * 9, 50, 0.3)} />
            </g>
          ) : (
            <g key={j}>
              {[50, 150].map((x) => (
                <g key={x}>
                  <rect x={x - 14} y={68 + j * 70} width={12} height={44} fill={P.tealShade} stroke={P.night} strokeWidth={3} />
                  <path d={`M${x},${112 + j * 70} L${x},${84 + j * 70} Q${x + 30},${60 + j * 70} ${x + 60},${84 + j * 70} L${x + 60},${112 + j * 70} Z`} fill={glassColor} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
                  <line x1={x + 30} y1={74 + j * 70} x2={x + 30} y2={112 + j * 70} stroke={P.night} strokeWidth={4} />
                  <rect x={x + 62} y={68 + j * 70} width={12} height={44} fill={P.tealShade} stroke={P.night} strokeWidth={3} />
                </g>
              ))}
            </g>
          ),
        )}
        {awning ? (
          <g>
            <path d={`M30,${h - 76} L230,${h - 76} L244,${h - 44} L16,${h - 44} Z`} fill={awning[0]} />
            {[1, 3, 5].map((i) => <path key={i} d={`M${16 + i * 38},${h - 44} L${30 + i * 33.3},${h - 76} L${30 + (i + 1) * 33.3},${h - 76} L${16 + (i + 1) * 38},${h - 44} Z`} fill={awning[1]} />)}
            <path d={`M30,${h - 76} L230,${h - 76} L244,${h - 44} L16,${h - 44} Z`} fill="none" stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
          </g>
        ) : null}
        <rect x={104} y={h - 40} width={52} height={50} rx={6} fill={doorColor} stroke={P.night} strokeWidth={5} />
      </svg>
    );
  }
  return (
    <svg viewBox={`0 0 260 ${h + 20}`} width={size} style={svgStyle(style)}>
      <rect x={20} y={40} width={220} height={h - 30} fill={color} />
      <rect x={180} y={40} width={60} height={h - 30} fill={shade} />
      <rect x={20} y={40} width={220} height={h - 30} fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <rect x={10} y={18} width={240} height={30} rx={6} fill={shade} stroke={P.night} strokeWidth={K} />
      {Array.from({ length: tiers }).map((_, j) =>
        [0, 1, 2].map((i) => {
          const burnt = rand(j * 3 + i + Math.floor(t / 40)) > 0.4;
          return <rect key={`${j}${i}`} x={44 + i * 64} y={70 + j * 70} width={44} height={44} rx={4} fill={burnt ? P.yellow : P.nightLight} stroke={P.night} strokeWidth={5} />;
        }),
      )}
      <rect x={100} y={h - 60} width={60} height={70} fill={P.teal} stroke={P.night} strokeWidth={5} />
    </svg>
  );
};

// ---------- Location pin (separate for the drop) ----------
export const Pin: React.FC<Svg & { color?: string; ring?: number }> = ({ size, color = P.pink, ring = 0, style }) => (
  <svg viewBox="0 0 140 190" width={size} style={svgStyle(style)}>
    <ellipse cx={70} cy={176} rx={26 + ring * 30} ry={8 + ring * 8} fill="none" stroke={color} strokeWidth={5} opacity={1 - ring * 0.8} />
    <ellipse cx={70} cy={176} rx={20} ry={7} fill={P.night} opacity={0.5} />
    <path d="M70,170 C40,120 14,96 14,64 A56,56 0 0 1 126,64 C126,96 100,120 70,170 Z" fill={color} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <path d="M96,26 A56,56 0 0 1 126,64 C126,96 100,120 70,170 C88,120 110,96 96,26 Z" fill={P.pinkShade} opacity={0.6} />
    <circle cx={70} cy={62} r={22} fill="#FFFFFF" stroke={P.night} strokeWidth={5} />
  </svg>
);

// ---------- Leonida Guide pin: flagpole (pink/teal duo flag) + ground ring ----------
export const FlagPin: React.FC<Svg & { t: number; ring?: number }> = ({ size, t, ring = 0, style }) => {
  const wave = sway(t, 20, 8);
  const flag = `M54,34 C90,${24 + wave} 120,${48 - wave} 152,40 L152,112 C120,${120 - wave} 90,${96 + wave} 54,106 Z`;
  return (
    <svg viewBox="0 0 160 220" width={size} style={svgStyle(style)}>
      <ellipse cx={46} cy={204} rx={24 + ring * 34} ry={8 + ring * 10} fill="none" stroke={P.pink} strokeWidth={5} opacity={1 - ring * 0.8} />
      <ellipse cx={46} cy={204} rx={26} ry={9} fill={P.night} opacity={0.35} />
      <rect x={38} y={20} width={16} height={186} rx={8} fill={P.paper} stroke={P.night} strokeWidth={K} />
      <path d={flag} fill={P.pink} />
      <path d={`M54,72 C90,${66 + wave} 120,${84 - wave} 152,78 L152,112 C120,${120 - wave} 90,${96 + wave} 54,106 Z`} fill={P.teal} />
      <path d={flag} fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <circle cx={46} cy={18} r={14} fill={P.yellow} stroke={P.night} strokeWidth={6} />
    </svg>
  );
};

// ---------- Big notification card (spilling out of the phone; text from the template) ----------
// App icon: Leonida Guide badge icon (pink/teal duo frame + paper bookmark), no logo.
export const NotificationCard: React.FC<{ widthPx: number; heading: string; top: string; progress: number; t: number }> = ({ widthPx, heading, top, progress, t }) => (
  <div style={{ width: widthPx, background: "#FFFFFF", border: `${K}px solid ${P.night}`, borderRadius: 34, boxShadow: `0 12px 0 ${P.night}`, padding: "20px 26px 22px", display: "flex", gap: 22, alignItems: "center" }}>
    <svg viewBox="0 0 100 100" width={104} style={{ flexShrink: 0, display: "block", overflow: "visible" }}>
      <rect x={4} y={4} width={92} height={92} rx={24} fill={P.teal} />
      <path d="M4,28 Q4,4 28,4 L96,4 L96,40 C70,60 40,40 4,70 Z" fill={P.pink} />
      <rect x={4} y={4} width={92} height={92} rx={24} fill="none" stroke={P.night} strokeWidth={6} />
      <path d={`M36,24 L64,24 L64,${78 + sway(t, 30, 2)} L50,66 L36,${78 + sway(t, 30, 2)} Z`} fill={P.paper} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
    </svg>
    <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
      <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 28, color: P.grayShade, letterSpacing: 1 }}>{top}</div>
      <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 76, lineHeight: 0.95, color: P.night }}>{heading}</div>
      <div style={{ height: 18, borderRadius: 9, background: P.whiteShade, border: `4px solid ${P.night}`, overflow: "hidden", marginTop: 6 }}>
        <div style={{ width: `${Math.round(Math.min(1, progress) * 100)}%`, height: "100%", background: P.teal }} />
      </div>
    </div>
  </div>
);

// ---------- Road barrier ----------
export const Barrier: React.FC<Svg> = ({ size, style }) => (
  <svg viewBox="0 0 360 200" width={size} style={svgStyle(style)}>
    <rect x={50} y={60} width={26} height={130} fill={P.gray} stroke={P.night} strokeWidth={K} />
    <rect x={284} y={60} width={26} height={130} fill={P.gray} stroke={P.night} strokeWidth={K} />
    <defs>
      <clipPath id="barrier-crop"><rect x={14} y={40} width={332} height={64} rx={12} /></clipPath>
    </defs>
    <rect x={14} y={40} width={332} height={64} rx={12} fill="#FFFFFF" />
    <g clipPath="url(#barrier-crop)">
      {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${i * 60 - 20},104 L${i * 60 + 20},40 L${i * 60 + 50},40 L${i * 60 + 10},104 Z`} fill={P.red} />)}
    </g>
    <rect x={14} y={40} width={332} height={64} rx={12} fill="none" stroke={P.night} strokeWidth={K} />
    <circle cx={63} cy={28} r={14} fill={P.yellow} stroke={P.night} strokeWidth={5} />
    <circle cx={297} cy={28} r={14} fill={P.yellow} stroke={P.night} strokeWidth={5} />
  </svg>
);

// ---------- Browser window (generic web page, no logo) and magnifier ----------
export const Scanner: React.FC<Svg & { t: number; empty?: number }> = ({ size, t, empty = 1, style }) => (
  <svg viewBox="0 0 600 460" width={size} style={svgStyle(style)}>
    <rect x={14} y={14} width={572} height={432} rx={28} fill="#FFFFFF" />
    <rect x={14} y={14} width={572} height={74} rx={28} fill={P.purple} />
    <rect x={14} y={60} width={572} height={28} fill={P.purple} />
    <rect x={14} y={14} width={572} height={432} rx={28} fill="none" stroke={P.night} strokeWidth={K} />
    <line x1={14} y1={88} x2={586} y2={88} stroke={P.night} strokeWidth={K} />
    {[52, 88, 124].map((x, i) => <circle key={x} cx={x} cy={51} r={13} fill={[P.red, P.yellow, P.money][i]} stroke={P.night} strokeWidth={4} />)}
    <rect x={160} y={32} width={400} height={38} rx={19} fill={P.nightLight} stroke={P.night} strokeWidth={4} />
    {/* empty page skeleton */}
    <rect x={56} y={126} width={300} height={36} rx={10} fill={P.whiteShade} />
    {[190, 230, 270].map((y, i) => <rect key={y} x={56} y={y} width={[480, 420, 450][i]} height={20} rx={10} fill={P.whiteShade} opacity={0.8} />)}
    <rect x={56} y={318} width={488} height={96} rx={16} fill="none" stroke={P.whiteShade} strokeWidth={6} strokeDasharray="18 12" />
    <text x={300} y={384} textAnchor="middle" fontFamily={FONT.heading} fontWeight={900} fontSize={64} fill={P.grayShade} opacity={empty * (0.6 + sway(t, 24, 0.4))}>?</text>
  </svg>
);
export const Magnifier: React.FC<Svg & { color?: string }> = ({ size, color = P.yellow, style }) => (
  <svg viewBox="0 0 260 280" width={size} style={svgStyle(style)}>
    <line x1={168} y1={168} x2={236} y2={248} stroke={P.night} strokeWidth={48} strokeLinecap="round" />
    <line x1={168} y1={168} x2={236} y2={248} stroke={P.pink} strokeWidth={30} strokeLinecap="round" />
    <circle cx={110} cy={110} r={88} fill={P.cam} fillOpacity={0.45} stroke={color} strokeWidth={26} />
    <circle cx={110} cy={110} r={101} fill="none" stroke={P.night} strokeWidth={K} />
    <circle cx={110} cy={110} r={75} fill="none" stroke={P.night} strokeWidth={K} />
    <path d="M62,86 Q74,58 104,52" fill="none" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" opacity={0.8} />
  </svg>
);

// ---------- Guide game controller (cheat sheet illustration; illTheme "guide") ----------
// Generic, logo-free controller: not a copy of any specific console (PS5/Xbox is told apart by the button icons).
// Cream body, Leo pink left grip / Nida teal right grip, shoulder (L1/R1) and trigger (L2/R2) buttons visible on top.
// accent: which part glows (pink ring + press), g 0-1. Face buttons have no symbols.
export type GamepadPart = "L1" | "L2" | "R1" | "R2" | "top" | "right" | "bottom" | "left" | "leftBar" | "rightBar";
// arm part from a button name like "ps5/L2", "xbox/LT", "ps5/square"
export const gamepadPart = (keyCap?: string): GamepadPart | undefined => {
  if (!keyCap) return undefined;
  const name = keyCap.split("/")[1] ?? "";
  const table: Record<string, GamepadPart> = {
    L1: "L1", LB: "L1", L2: "L2", LT: "L2", R1: "R1", RB: "R1", R2: "R2", RT: "R2",
    triangle: "top", Y: "top", circleShape: "right", B: "right", cross: "bottom", A: "bottom", frameNo: "left", X: "left",
    "left-bar": "leftBar", L3: "leftBar", "right-bar": "rightBar", R3: "rightBar",
  };
  return table[name];
};
export const GuideGamepad: React.FC<Svg & { t: number; accent?: GamepadPart; g?: number; auto?: boolean }> = ({ size, t, accent, g = 0, auto = false, style }) => {
  // auto: in the hook the buttons are pressed in turn (every 7 frames)
  const order: GamepadPart[] = ["L2", "R2", "left", "L1", "R1", "bottom", "top", "right"];
  const v = auto ? order[Math.floor(t / 7) % order.length] : accent;
  const gg = auto ? 1 : g;
  const face: [GamepadPart, number, number, string][] = [["top", 455, 182, P.teal], ["right", 507, 230, P.pink], ["bottom", 455, 278, P.tealLight], ["left", 403, 230, P.pinkLight]];
  const pulse = 1 + 0.12 * Math.sin(t / 3);
  const start = (p: GamepadPart) => (v === p && gg > 0.5 ? 5 : 0);
  const ring = (p: GamepadPart) => (v === p ? gg : 0);
  const body = "M160,120 C230,102 370,102 440,120 C530,134 572,200 590,312 C604,400 566,436 524,424 C484,412 462,362 430,340 L170,340 C138,362 116,412 76,424 C34,436 -4,400 10,312 C28,200 70,134 160,120 Z";
  const trigger = (p: "L2" | "R2", x: number) => (
    <g transform={`translate(0 ${start(p)})`}>
      {ring(p) > 0 ? <rect x={x - 14} y={24 - 8 * pulse} width={146} height={112} rx={38} fill="none" stroke={P.pink} strokeWidth={12} opacity={ring(p)} /> : null}
      <rect x={x} y={34} width={118} height={92} rx={30} fill={ring(p) > 0.5 ? "#FFFFFF" : P.nightLight} stroke={P.night} strokeWidth={K} />
      <rect x={x + 20} y={46} width={78} height={12} rx={6} fill="#FFFFFF" opacity={0.35} />
    </g>
  );
  const shoulder = (p: "L1" | "R1", x: number) => (
    <g transform={`translate(0 ${start(p)})`}>
      {ring(p) > 0 ? <rect x={x - 12} y={84 - 6 * pulse} width={160} height={58} rx={29} fill="none" stroke={P.pink} strokeWidth={12} opacity={ring(p)} /> : null}
      <rect x={x} y={94} width={136} height={38} rx={19} fill={ring(p) > 0.5 ? "#FFFFFF" : P.gray} stroke={P.night} strokeWidth={K} />
    </g>
  );
  return (
    <svg viewBox="0 0 600 440" width={size} style={svgStyle(style)}>
      {trigger("L2", 92)}
      {trigger("R2", 390)}
      {shoulder("L1", 96)}
      {shoulder("R1", 368)}
      <path d={body} fill={P.paper} />
      {/* grips: Leo pink / Nida teal */}
      <path d="M10,312 C28,250 64,280 124,300 L170,340 C138,362 116,412 76,424 C34,436 -4,400 10,312 Z" fill={P.pink} />
      <path d="M590,312 C572,250 536,280 476,300 L430,340 C462,362 484,412 524,424 C566,436 604,400 590,312 Z" fill={P.teal} />
      <path d="M170,340 L430,340 C420,326 400,318 380,318 L220,318 C200,318 180,326 170,340 Z" fill={P.paperShade} />
      <path d="M150,134 C230,118 370,118 450,134" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
      <path d={body} fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      {/* d-pad */}
      <path d="M128,190 h36 v28 h28 v36 h-28 v28 h-36 v-28 h-28 v-36 h28 Z" fill={P.nightLight} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
      {/* small middle buttons (no symbols) */}
      <rect x={262} y={176} width={30} height={16} rx={8} fill={P.gray} stroke={P.night} strokeWidth={4} />
      <rect x={308} y={176} width={30} height={16} rx={8} fill={P.gray} stroke={P.night} strokeWidth={4} />
      {/* face buttons (colored circles without symbols) */}
      {face.map(([p, x, y, color]) => (
        <g key={p} transform={`translate(0 ${start(p)})`}>
          {ring(p) > 0 ? <circle cx={x} cy={y} r={38 * pulse} fill="none" stroke={P.pink} strokeWidth={10} opacity={ring(p)} /> : null}
          <circle cx={x} cy={y + 5} r={24} fill={P.night} />
          <circle cx={x} cy={y} r={24} fill={ring(p) > 0.5 ? "#FFFFFF" : color} stroke={P.night} strokeWidth={5} />
          <circle cx={x - 8} cy={y - 8} r={6} fill="#FFFFFF" opacity={0.7} />
        </g>
      ))}
      {/* sticks */}
      {([["leftBar", 230, 282], ["rightBar", 370, 282]] as const).map(([p, x, y], i) => (
        <g key={p}>
          {ring(p) > 0 ? <circle cx={x} cy={y} r={54 * pulse} fill="none" stroke={P.pink} strokeWidth={10} opacity={ring(p)} /> : null}
          <circle cx={x} cy={y} r={40} fill={P.nightLight} stroke={P.night} strokeWidth={5} />
          <circle cx={x + sway(t, 45, 5, i * 2)} cy={y + sway(t, 60, 4, i)} r={25} fill={P.gray} stroke={P.night} strokeWidth={5} />
        </g>
      ))}
    </svg>
  );
};

// ---------- Library list (for reports and checks) ----------
export const DRAWING_LIST = [
  "SynthwaveBackground", "RadialBackground", "GridBackground", "MapBackground", "PalmTree", "CitySkyline", "Gamepad", "Phone", "Monitor", "WarningTriangle",
  "KeyIcon", "Screwdriver", "Gear", "PatchBox", "Floppy", "CloudSave", "RecordRing", "TaskList", "StatusIcon", "Sun", "Cloud", "Rain",
  "Pedestrian", "Hourglass", "CashStack", "Diamond", "Safe", "Car", "Building", "Pin", "FlagPin", "NotificationCard", "Barrier", "Scanner", "Magnifier", "GuideGamepad",
  "DuoBackground", "DottedBackground", "DotPattern", "PaperMapBackground", "StreetBackground",
] as const;
