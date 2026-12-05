// Leonida Guide drawings (4): hell and UFO objects for "Leonida's Mysteries" (first used 04.12.2026).
// Rules: flat vector, thick dark outline, one-tone shadow, channel palette. NO weapons, blood, wounded figures or game characters;
// no devils or demons (only an empty horned throne, fire, portal). The alien is cute and stylized; no text.
import React, { useId } from "react";
import { K, P } from "./base";

type Svg = { size: number; style?: React.CSSProperties };
const svgStyle = (style?: React.CSSProperties): React.CSSProperties => ({ overflow: "visible", display: "block", ...style });
const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

const FLAME = { outer: "#FF5A1F", middle: "#FF8A3D", inner: "#FFD93B" };
const LAVA = { dark: "#7A1230", middle: "#B0203E" };
const GREEN = { light: "#7CFF6B", middle: "#3FD27A", dark: "#1F9A52" };

// Flame tongue (single)
const Flame: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,0 C-46,-20 -40,-80 -8,-120 C-14,-80 10,-74 14,-104 C44,-70 50,-20 0,0 Z" fill={FLAME.outer} stroke={P.night} strokeWidth={K / s} strokeLinejoin="round" />
    <path d="M0,-8 C-24,-20 -20,-56 -2,-76 C0,-52 14,-50 16,-66 C28,-44 26,-16 0,-8 Z" fill={FLAME.middle} />
    <path d="M0,-14 C-10,-22 -8,-38 2,-48 C4,-36 12,-34 12,-42 C16,-30 12,-18 0,-14 Z" fill={FLAME.inner} />
  </g>
);

// ---------- Campfire (logs + flames) ----------
export const Campfire: React.FC<Svg> = ({ size, style }) => (
  <svg viewBox="0 0 400 320" width={size} style={svgStyle(style)}>
    <ellipse cx={200} cy={300} rx={180} ry={14} fill={P.night} opacity={0.35} />
    <circle cx={200} cy={190} r={150} fill={FLAME.inner} opacity={0.18} />
    <path d="M80,250 L320,290" stroke={P.night} strokeWidth={44} strokeLinecap="round" />
    <path d="M70,290 L330,250" stroke={P.night} strokeWidth={44} strokeLinecap="round" />
    <path d="M80,250 L320,290" stroke={P.wood} strokeWidth={30} strokeLinecap="round" />
    <path d="M70,290 L330,250" stroke={P.woodShade} strokeWidth={30} strokeLinecap="round" />
    {[[96, 252], [314, 288], [86, 290], [324, 252]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill={P.sand} stroke={P.night} strokeWidth={4} />)}
    <Flame x={200} y={262} s={1.5} />
    <Flame x={140} y={262} s={0.9} />
    <Flame x={262} y={264} s={0.95} />
    {[[120, 60], [290, 40], [250, 90]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill={FLAME.inner} stroke={P.night} strokeWidth={3} />)}
  </svg>
);

// ---------- Empty horned throne (no figure) ----------
export const HornedThrone: React.FC<Svg> = ({ size, style }) => (
  <svg viewBox="0 0 360 440" width={size} style={svgStyle(style)}>
    <ellipse cx={180} cy={424} rx={160} ry={13} fill={P.night} opacity={0.35} />
    {/* horns */}
    <path d="M78,110 C40,80 30,30 52,0 C60,40 86,60 114,80 Z" fill={P.sand} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <path d="M282,110 C320,80 330,30 308,0 C300,40 274,60 246,80 Z" fill={P.sand} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    {/* back */}
    <path d="M70,250 L70,120 Q70,70 180,62 Q290,70 290,120 L290,250 Z" fill={LAVA.middle} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <path d="M110,240 L110,130 Q110,104 180,98 Q250,104 250,130 L250,240 Z" fill={LAVA.dark} />
    <path d="M180,118 L190,146 L220,146 L196,164 L206,192 L180,174 L154,192 L164,164 L140,146 L170,146 Z" fill={FLAME.inner} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
    {/* seat and armrests */}
    <rect x={40} y={236} width={280} height={64} rx={18} fill={LAVA.middle} stroke={P.night} strokeWidth={K} />
    <rect x={20} y={200} width={60} height={110} rx={20} fill={LAVA.dark} stroke={P.night} strokeWidth={K} />
    <rect x={280} y={200} width={60} height={110} rx={20} fill={LAVA.dark} stroke={P.night} strokeWidth={K} />
    {/* feet */}
    <path d="M60,300 L50,410 L110,410 L118,300 Z" fill={P.nightLight} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <path d="M300,300 L310,410 L250,410 L242,300 Z" fill={P.nightLight} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <rect x={118} y={300} width={124} height={40} fill={P.nightLight} stroke={P.night} strokeWidth={K} />
  </svg>
);

// ---------- Green portal (arched door) ----------
export const GreenPortal: React.FC<Svg> = ({ size, style }) => {
  const id = useUid();
  return (
    <svg viewBox="0 0 300 400" width={size} style={svgStyle(style)}>
      <defs>
        <radialGradient id={`yp-${id}`} cx="0.5" cy="0.6" r="0.6">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="0.35" stopColor={GREEN.light} />
          <stop offset="1" stopColor={GREEN.dark} />
        </radialGradient>
      </defs>
      <ellipse cx={150} cy={386} rx={140} ry={12} fill={P.night} opacity={0.35} />
      <circle cx={150} cy={220} r={150} fill={GREEN.light} opacity={0.15} />
      <path d="M20,380 L20,150 Q20,20 150,20 Q280,20 280,150 L280,380 Z" fill={P.nightLight} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = Math.PI - (i * Math.PI) / 6;
        return <line key={i} x1={150 + Math.cos(a) * 112} y1={150 - Math.sin(a) * 112} x2={150 + Math.cos(a) * 130} y2={150 - Math.sin(a) * 130} stroke={P.night} strokeWidth={6} />;
      })}
      <path d="M54,380 L54,160 Q54,54 150,54 Q246,54 246,160 L246,380 Z" fill={`url(#yp-${id})`} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <path d="M100,330 Q150,250 200,330" fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
      <path d="M90,260 Q150,170 210,260" fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.45} strokeLinecap="round" />
    </svg>
  );
};

// ---------- Painted van (no brand, flame pattern on the side) ----------
export const Minibus: React.FC<Svg & { color?: string; shade?: string }> = ({ size, color = P.nightLight, shade = P.night, style }) => (
  <svg viewBox="0 0 650 300" width={size} style={svgStyle(style)}>
    <ellipse cx={325} cy={286} rx={296} ry={12} fill={P.night} opacity={0.35} />
    <path d="M40,230 L40,60 Q40,36 64,36 L470,36 Q500,36 516,60 L586,150 L606,156 Q620,160 620,180 L620,230 Q620,244 604,244 L56,244 Q40,244 40,230 Z" fill={P.purpleLight} />
    <path d="M40,206 L620,206 L620,230 Q620,244 604,244 L56,244 Q40,244 40,230 Z" fill={P.purple} />
    {/* flame pattern on the side */}
    <path d="M60,200 C120,180 150,150 190,170 C170,140 220,120 250,150 C250,120 300,110 320,140 C340,120 380,140 370,170 C400,160 420,180 430,200 Z" fill={FLAME.outer} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
    <path d="M100,200 C150,186 170,168 200,182 C200,160 240,150 260,172 C270,156 300,156 310,176 C330,170 350,184 356,200 Z" fill={FLAME.inner} />
    <path d="M40,230 L40,60 Q40,36 64,36 L470,36 Q500,36 516,60 L586,150 L606,156 Q620,160 620,180 L620,230 Q620,244 604,244 L56,244 Q40,244 40,230 Z" fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <path d="M470,56 L502,56 L560,140 L470,140 Z" fill={P.cam} stroke={P.night} strokeWidth={6} strokeLinejoin="round" />
    <path d="M486,130 L520,70" stroke="#FFFFFF" strokeWidth={8} opacity={0.6} strokeLinecap="round" />
    <line x1={456} y1={40} x2={456} y2={240} stroke={P.night} strokeWidth={5} />
    <rect x={590} y={170} width={24} height={20} rx={6} fill={P.yellow} stroke={P.night} strokeWidth={5} />
    {[150, 500].map((x) => (
      <g key={x}>
        <circle cx={x} cy={244} r={52} fill={P.night} />
        <circle cx={x} cy={244} r={28} fill={P.metal} stroke={P.night} strokeWidth={5} />
        <circle cx={x} cy={244} r={9} fill={P.night} />
      </g>
    ))}
  </svg>
);

// ---------- Speaker + note (metal music) ----------
export const Speaker: React.FC<Svg> = ({ size, style }) => (
  <svg viewBox="0 0 260 340" width={size} style={svgStyle(style)}>
    <rect x={30} y={60} width={200} height={270} rx={20} fill={P.nightLight} stroke={P.night} strokeWidth={K} />
    <circle cx={130} cy={130} r={40} fill={P.gray} stroke={P.night} strokeWidth={K} />
    <circle cx={130} cy={130} r={14} fill={P.night} />
    <circle cx={130} cy={250} r={58} fill={P.gray} stroke={P.night} strokeWidth={K} />
    <circle cx={130} cy={250} r={20} fill={P.night} />
    <path d="M200,40 L200,-10 L250,-24 L250,26" fill="none" stroke={P.night} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    <ellipse cx={190} cy={42} rx={16} ry={12} fill={P.pink} stroke={P.night} strokeWidth={5} />
    <ellipse cx={240} cy={28} rx={16} ry={12} fill={P.pink} stroke={P.night} strokeWidth={5} />
  </svg>
);

// ---------- Health bar (black part + red part, heart) ----------
export const HealthBar: React.FC<Svg & { red?: number }> = ({ size, red = 0.45, style }) => (
  <svg viewBox="0 0 640 140" width={size} style={svgStyle(style)}>
    <rect x={110} y={38} width={510} height={64} rx={32} fill={P.night} />
    <rect x={120} y={46} width={490} height={48} rx={24} fill="#3A2A44" />
    <rect x={120} y={46} width={490 * red} height={48} rx={24} fill={P.red} />
    <rect x={130} y={52} width={490 * red - 24} height={12} rx={6} fill="#FFFFFF" opacity={0.4} />
    <path d="M70,118 C10,74 6,30 38,18 C56,12 68,24 70,34 C72,24 84,12 102,18 C134,30 130,74 70,118 Z" fill={P.red} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <path d="M36,40 Q40,28 52,28" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.8} fill="none" />
  </svg>
);

// ---------- Permanent boost badge (heart/bolt/eye + up arrow) ----------
export const BoostBadge: React.FC<Svg & { icon?: "heart" | "bolt" | "eye"; color?: string }> = ({ size, icon = "heart", color = P.red, style }) => (
  <svg viewBox="0 0 220 240" width={size} style={svgStyle(style)}>
    <circle cx={110} cy={120} r={96} fill={P.paper} stroke={P.night} strokeWidth={K} />
    {icon === "heart" ? <path d="M110,176 C50,132 46,86 78,74 C96,68 108,80 110,90 C112,80 124,68 142,74 C174,86 170,132 110,176 Z" fill={color} stroke={P.night} strokeWidth={6} strokeLinejoin="round" /> : null}
    {icon === "bolt" ? <path d="M124,54 L74,130 L106,130 L94,186 L148,104 L114,104 Z" fill={color} stroke={P.night} strokeWidth={6} strokeLinejoin="round" /> : null}
    {icon === "eye" ? (
      <>
        <path d="M40,120 Q110,50 180,120 Q110,190 40,120 Z" fill="#FFFFFF" stroke={P.night} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={110} cy={120} r={28} fill={color} stroke={P.night} strokeWidth={6} />
        <circle cx={110} cy={120} r={11} fill={P.night} />
      </>
    ) : null}
    <circle cx={178} cy={44} r={34} fill={P.money} stroke={P.night} strokeWidth={6} />
    <path d="M178,64 L178,26 M162,40 L178,24 L194,40" fill="none" stroke={P.night} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------- T-shirt ----------
export const TShirt: React.FC<Svg & { color?: string }> = ({ size, color = P.nightLight, style }) => (
  <svg viewBox="0 0 300 280" width={size} style={svgStyle(style)}>
    <path d="M100,20 Q150,50 200,20 L280,60 L250,120 L220,104 L220,260 L80,260 L80,104 L50,120 L20,60 Z" fill={color} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <path d="M100,20 Q150,64 200,20" fill="none" stroke={P.night} strokeWidth={6} />
    <Flame x={150} y={200} s={0.6} />
  </svg>
);

// ---------- UFO (domed flying saucer + light beam) ----------
export const Ufo: React.FC<Svg & { beam?: boolean }> = ({ size, beam = true, style }) => {
  const id = useUid();
  return (
    <svg viewBox="0 0 500 460" width={size} style={svgStyle(style)}>
      <defs>
        <linearGradient id={`uh-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={P.tealLight} stopOpacity="0.85" />
          <stop offset="1" stopColor={P.tealLight} stopOpacity="0.1" />
        </linearGradient>
      </defs>
      {beam ? <path d="M190,170 L310,170 L430,450 L70,450 Z" fill={`url(#uh-${id})`} /> : null}
      <path d="M160,110 Q160,30 250,30 Q340,30 340,110 Z" fill={P.cam} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <path d="M190,96 Q196,56 236,48" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={0.8} />
      <ellipse cx={250} cy={130} rx={230} ry={58} fill={P.metal} stroke={P.night} strokeWidth={K} />
      <ellipse cx={250} cy={146} rx={200} ry={34} fill={P.metalShade} />
      <ellipse cx={250} cy={118} rx={170} ry={18} fill="#FFFFFF" opacity={0.35} />
      {[80, 150, 250, 350, 420].map((x, i) => <circle key={x} cx={x} cy={i === 2 ? 168 : 152 + Math.abs(2 - i) * -6} r={14} fill={i % 2 ? P.pink : P.yellow} stroke={P.night} strokeWidth={5} />)}
      <ellipse cx={250} cy={176} rx={60} ry={14} fill={P.teal} stroke={P.night} strokeWidth={6} />
    </svg>
  );
};

// ---------- Alien (cute, gray, big black eyes) ----------
export const Alien: React.FC<Svg & { hand?: boolean; groundShadow?: boolean }> = ({ size, hand = true, groundShadow = true, style }) => (
  <svg viewBox="0 0 260 400" width={size} style={svgStyle(style)}>
    {groundShadow ? <ellipse cx={130} cy={388} rx={90} ry={10} fill={P.night} opacity={0.35} /> : null}
    {/* body */}
    <path d="M90,220 Q80,300 96,380 L120,380 L126,320 L134,320 L140,380 L164,380 Q180,300 170,220 Z" fill={P.gray} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    {/* arms */}
    <path d="M92,236 Q52,280 56,322" fill="none" stroke={P.night} strokeWidth={22} strokeLinecap="round" />
    <path d="M92,236 Q52,280 56,322" fill="none" stroke={P.gray} strokeWidth={10} strokeLinecap="round" />
    {hand ? (
      <>
        <path d="M168,236 Q214,200 220,150" fill="none" stroke={P.night} strokeWidth={22} strokeLinecap="round" />
        <path d="M168,236 Q214,200 220,150" fill="none" stroke={P.gray} strokeWidth={10} strokeLinecap="round" />
        <circle cx={220} cy={142} r={14} fill={P.gray} stroke={P.night} strokeWidth={5} />
      </>
    ) : (
      <>
        <path d="M168,236 Q208,280 204,322" fill="none" stroke={P.night} strokeWidth={22} strokeLinecap="round" />
        <path d="M168,236 Q208,280 204,322" fill="none" stroke={P.gray} strokeWidth={10} strokeLinecap="round" />
      </>
    )}
    {/* kafa */}
    <path d="M130,24 C210,24 236,90 220,140 C206,186 160,226 130,226 C100,226 54,186 40,140 C24,90 50,24 130,24 Z" fill={P.gray} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <path d="M70,60 Q100,36 140,36" fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
    <path d="M58,118 C64,92 96,90 112,112 C120,128 108,156 86,154 C66,152 54,138 58,118 Z" fill={P.night} />
    <path d="M202,118 C196,92 164,90 148,112 C140,128 152,156 174,154 C194,152 206,138 202,118 Z" fill={P.night} />
    <circle cx={82} cy={116} r={8} fill="#FFFFFF" />
    <circle cx={172} cy={116} r={8} fill="#FFFFFF" />
    <path d="M118,186 Q130,194 142,186" fill="none" stroke={P.night} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

// ---------- Crescent moon ----------
export const Moon: React.FC<Svg> = ({ size, style }) => (
  <svg viewBox="0 0 200 200" width={size} style={svgStyle(style)}>
    <path d="M130,20 A84,84 0 1 0 180,150 A70,70 0 1 1 130,20 Z" fill={P.cream} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <circle cx={70} cy={120} r={9} fill={P.paperShade} />
    <circle cx={96} cy={160} r={6} fill={P.paperShade} />
  </svg>
);

// ---------- Sleep "Z" bubble (dream) ----------
export const SleepZ: React.FC<Svg> = ({ size, style }) => (
  <svg viewBox="0 0 200 200" width={size} style={svgStyle(style)}>
    {[[20, 140, 50], [80, 80, 70], [140, 10, 90]].map(([x, y, s], i) => (
      <path key={i} d={`M${x},${y} L${x + s},${y} L${x},${y + s} L${x + s},${y + s}`} fill="none" stroke={P.night} strokeWidth={K + 8} strokeLinecap="round" strokeLinejoin="round" />
    ))}
    {[[20, 140, 50], [80, 80, 70], [140, 10, 90]].map(([x, y, s], i) => (
      <path key={`i${i}`} d={`M${x},${y} L${x + s},${y} L${x},${y + s} L${x + s},${y + s}`} fill="none" stroke={P.tealLight} strokeWidth={K} strokeLinecap="round" strokeLinejoin="round" />
    ))}
  </svg>
);

// ---------- Lab examination table (an alien can lie on it) ----------
export const ExamTable: React.FC<Svg> = ({ size, style }) => (
  <svg viewBox="0 0 520 260" width={size} style={svgStyle(style)}>
    <ellipse cx={260} cy={248} rx={240} ry={10} fill={P.night} opacity={0.35} />
    <rect x={30} y={90} width={460} height={44} rx={16} fill={P.metal} stroke={P.night} strokeWidth={K} />
    <rect x={40} y={98} width={440} height={10} rx={5} fill="#FFFFFF" opacity={0.5} />
    <rect x={110} y={134} width={30} height={106} fill={P.metalShade} stroke={P.night} strokeWidth={K} />
    <rect x={380} y={134} width={30} height={106} fill={P.metalShade} stroke={P.night} strokeWidth={K} />
    <rect x={80} y={226} width={360} height={18} rx={9} fill={P.metalShade} stroke={P.night} strokeWidth={6} />
  </svg>
);

export const DRAWING_LIST_MYSTERY = [
  "Campfire", "HornedThrone", "GreenPortal", "Minibus", "Speaker", "HealthBar", "BoostBadge", "TShirt", "Ufo", "Alien", "Moon", "SleepZ", "ExamTable",
] as const;
