// Leonida Guide drawings (3): body types for hidden cars (first used 03.12.2026, the "Hidden cars" carousel).
// Same rules: flat vector, thick dark outline, one-tone shadow, channel palette. NO real car models, brands, logos or plate text;
// the bodies are illustrative silhouettes of a type (compact coupe, round sports, drift, open classic, wedge super, boxy SUV).
import React, { useId } from "react";
import { K, P } from "./base";

type Svg = { size: number; style?: React.CSSProperties };
const svgStyle = (style?: React.CSSProperties): React.CSSProperties => ({ overflow: "visible", display: "block", ...style });

export type BodyType = "coupe" | "sport" | "drift" | "classic" | "super" | "suv";
export type CarPattern = "none" | "strip" | "web" | "altin";

type Body = { road: string; windows: string[]; wheelX: [number, number]; wheelR: number; far: [number, number]; stop: [number, number]; door?: number; mirror?: [number, number]; extras?: (color: string, shade: string) => React.ReactNode };

const BODIES: Record<BodyType, Body> = {
  // compact coupe, rear spoiler
  coupe: {
    road: "M40,196 L40,158 Q42,138 70,134 L170,124 L236,76 Q248,68 266,68 L400,68 Q420,68 434,82 L500,128 L586,140 Q612,146 612,170 L612,196 Q612,212 596,212 L56,212 Q40,212 40,196 Z",
    windows: ["M190,124 L244,84 Q250,80 260,80 L318,80 L318,124 Z", "M338,80 L398,80 Q412,80 422,90 L470,124 L338,124 Z"],
    wheelX: [160, 494], wheelR: 50, far: [588, 152], stop: [40, 150], door: 328, mirror: [470, 118],
    extras: (_r, g) => <path d="M50,136 L34,104 L112,104 L118,130" fill={g} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />,
  },
  // round sports car (rear engine)
  sport: {
    road: "M40,196 L40,152 Q44,120 92,106 L210,78 Q262,64 330,64 Q402,66 452,94 L540,130 Q608,142 612,172 L612,196 Q612,212 596,212 L56,212 Q40,212 40,196 Z",
    windows: ["M198,110 Q248,82 318,80 L318,116 Z", "M338,80 Q398,84 436,116 L338,116 Z"],
    wheelX: [160, 494], wheelR: 50, far: [588, 150], stop: [42, 150], door: 328, mirror: [436, 110],
  },
  // drift: low, wide fenders, big wing
  drift: {
    road: "M36,196 L36,160 Q38,142 62,138 L180,126 L244,86 Q256,78 274,78 L392,78 Q410,78 424,90 L488,128 L590,142 Q616,146 616,170 L616,196 Q616,212 600,212 L52,212 Q36,212 36,196 Z",
    windows: ["M200,126 L250,92 Q256,88 266,88 L322,88 L322,126 Z", "M342,88 L392,88 Q404,88 414,96 L460,126 L342,126 Z"],
    wheelX: [158, 496], wheelR: 52, far: [592, 156], stop: [36, 154], door: 332, mirror: [460, 120],
    extras: (_r, g) => (
      <>
        <path d="M44,140 L24,84 L124,84 L126,130" fill={g} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
        <path d="M16,84 L132,84" stroke={P.night} strokeWidth={14} strokeLinecap="round" />
      </>
    ),
  },
  // long-hood open classic (convertible, windshield + headrest)
  classic: {
    road: "M40,196 L40,150 Q40,132 70,130 L240,124 L292,118 L560,128 Q612,134 612,166 L612,196 Q612,212 596,212 L56,212 Q40,212 40,196 Z",
    windows: [],
    wheelX: [150, 500], wheelR: 50, far: [590, 148], stop: [40, 148], door: 300,
    extras: () => (
      <>
        <path d="M206,124 Q206,92 236,92 Q258,92 258,122" fill={P.night} />
        <path d="M300,120 L276,70" stroke={P.night} strokeWidth={20} strokeLinecap="round" />
        <path d="M300,120 L276,70" stroke={P.cam} strokeWidth={9} strokeLinecap="round" />
      </>
    ),
  },
  // wedge supercar: very low, pointed nose, one-piece cabin, small wing
  super: {
    road: "M40,196 L40,164 Q40,146 62,140 L196,118 L292,88 Q304,82 320,82 L376,84 Q390,86 402,94 L612,164 Q626,170 624,184 L624,198 Q624,212 608,212 L56,212 Q40,212 40,196 Z",
    windows: ["M262,118 L302,96 Q310,92 320,92 L346,92 L346,118 Z", "M362,92 L376,94 Q388,96 398,102 L440,118 L362,118 Z"],
    wheelX: [158, 502], wheelR: 50, far: [590, 168], stop: [40, 156], door: 354, mirror: [440, 108],
    extras: (_r, g) => (
      <>
        <path d="M48,142 L40,118 L118,118 L122,136" fill={g} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
        <path d="M206,148 L268,132 L268,172 L220,172 Z" fill={P.night} opacity={0.85} />
      </>
    ),
  },
  // box SUV
  suv: {
    road: "M40,200 L40,124 Q40,106 58,104 L112,100 L152,42 Q160,30 174,30 L470,30 Q486,30 494,42 L540,104 L594,112 Q614,116 614,140 L614,200 Q614,214 598,214 L56,214 Q40,214 40,200 Z",
    windows: ["M168,46 L262,46 L262,100 L130,100 Z", "M282,46 L380,46 L380,100 L282,100 Z", "M398,46 L474,46 L516,100 L398,100 Z"],
    wheelX: [162, 492], wheelR: 56, far: [590, 124], stop: [40, 124], door: 272, mirror: [520, 96],
    extras: () => <path d="M176,24 L470,24" stroke={P.night} strokeWidth={10} strokeLinecap="round" />,
  },
};

const GOLD = { color: "#F6C84C", shade: "#C9921E" };

export const HiddenCar: React.FC<Svg & { kind: BodyType; color?: string; shade?: string; pattern?: CarPattern; patternColor?: string; rim?: string }> = ({
  size, kind, color = P.teal, shade = P.tealShade, pattern = "none", patternColor = P.white, rim = P.metal, style,
}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = BODIES[kind];
  const r = pattern === "altin" ? GOLD.color : color;
  const gl = pattern === "altin" ? GOLD.shade : shade;
  const bottomY = kind === "suv" ? 214 : 212;
  const wheel = (x: number) => (
    <g key={x}>
      <circle cx={x} cy={214} r={g.wheelR} fill={P.night} />
      <circle cx={x} cy={214} r={g.wheelR * 0.6} fill={pattern === "altin" ? P.yellow : rim} stroke={P.night} strokeWidth={5} />
      <path d={`M${x + g.wheelR * 0.2},${214 - g.wheelR * 0.5} A${g.wheelR * 0.5},${g.wheelR * 0.5} 0 0 1 ${x + g.wheelR * 0.5},${214 - g.wheelR * 0.15}`} fill="none" stroke={P.red} strokeWidth={8} strokeLinecap="round" />
      {[0, 72, 144, 216, 288].map((a) => (
        <line key={a} x1={x} y1={214} x2={x} y2={214 - g.wheelR * 0.56} stroke={P.night} strokeWidth={6} strokeLinecap="round" transform={`rotate(${a} ${x} 214)`} />
      ))}
      <circle cx={x} cy={214} r={g.wheelR * 0.18} fill={P.night} />
      <path d={`M${x - g.wheelR * 0.4},${214 - g.wheelR * 0.2} A${g.wheelR * 0.45},${g.wheelR * 0.45} 0 0 1 ${x - g.wheelR * 0.1},${214 - g.wheelR * 0.45}`} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
    </g>
  );
  const belt = (x: number) => <path key={`k${x}`} d={`M${x - g.wheelR - 10},${bottomY} A${g.wheelR + 10},${g.wheelR + 10} 0 0 1 ${x + g.wheelR + 10},${bottomY}`} fill={P.night} />;
  return (
    <svg viewBox="0 0 650 280" width={size} style={svgStyle(style)}>
      <defs>
        <clipPath id={`ga-${id}`}><path d={g.road} /></clipPath>
        <linearGradient id={`gp-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0.08" />
          <stop offset="0.46" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx={325} cy={268} rx={296} ry={12} fill={P.night} opacity={0.35} />
      {g.extras?.(r, gl)}
      <path d={g.road} fill={r} />
      <g clipPath={`url(#ga-${id})`}>
        <rect x={0} y={bottomY - 32} width={650} height={40} fill={gl} />
        {pattern === "strip" ? (
          <>
            <rect x={0} y={150} width={650} height={14} fill={patternColor} />
            <rect x={0} y={170} width={650} height={6} fill={patternColor} />
          </>
        ) : null}
        {pattern === "web" ? (() => {
          // spider web: centered on the hood, 9 spokes with straight rings between them
          const cx = 420, cy = 165, arms = [-180, -150, -120, -90, -60, -30, 0, 30, 60, 90].map((d) => (d * Math.PI) / 180);
          const dot = (r: number, a: number) => `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r * 0.75).toFixed(1)}`;
          return (
            <g stroke={patternColor} strokeWidth={5} fill="none" strokeLinejoin="round" opacity={0.95}>
              {arms.map((k, i) => <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(k) * 320} y2={cy + Math.sin(k) * 240} />)}
              {[45, 95, 150, 210, 270].map((r) => <polyline key={r} points={arms.map((k) => dot(r, k)).join(" ")} />)}
            </g>
          );
        })() : null}
        {pattern === "altin" ? (
          <g stroke="#FFFFFF" strokeLinecap="round" opacity={0.75}>
            <line x1={120} y1={150} x2={260} y2={136} strokeWidth={8} />
            <line x1={400} y1={136} x2={540} y2={150} strokeWidth={8} />
          </g>
        ) : null}
        {/* shine: light tone on top + two diagonal reflection strips */}
        <rect x={0} y={0} width={650} height={bottomY} fill={`url(#gp-${id})`} />
        <path d="M250,40 L290,40 L210,212 L170,212 Z" fill="#FFFFFF" opacity={0.16} />
        <path d="M306,40 L322,40 L242,212 L226,212 Z" fill="#FFFFFF" opacity={0.16} />
        {/* skirt line */}
        <line x1={0} y1={bottomY - 34} x2={650} y2={bottomY - 34} stroke={P.night} strokeWidth={4} opacity={0.35} />
      </g>
      <path d={g.road} fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      {g.windows.map((c, i) => (
        <g key={i}>
          <defs><clipPath id={`gc-${id}-${i}`}><path d={c} /></clipPath></defs>
          <path d={c} fill={P.cam} />
          <g clipPath={`url(#gc-${id}-${i})`}>
            <rect x={0} y={0} width={650} height={280} fill={P.glassShade} opacity={0.35} transform="translate(0 30)" />
            <path d="M200,140 L300,20 L324,20 L224,140 Z" fill="#FFFFFF" opacity={0.6} transform={`translate(${i * 120} 0)`} />
          </g>
          <path d={c} fill="none" stroke={P.night} strokeWidth={6} strokeLinejoin="round" />
        </g>
      ))}
      {g.mirror ? <path d={`M${g.mirror[0]},${g.mirror[1]} l18,-6 q10,-2 10,8 l0,6 q0,8 -10,8 l-18,0 z`} fill={gl} stroke={P.night} strokeWidth={5} strokeLinejoin="round" /> : null}
      {g.door ? <line x1={g.door} y1={kind === "suv" ? 46 : 88} x2={g.door} y2={bottomY - 10} stroke={P.night} strokeWidth={5} /> : null}
      {g.door ? <rect x={g.door + 18} y={kind === "suv" ? 116 : 140} width={34} height={10} rx={5} fill={P.night} /> : null}
      <circle cx={g.far[0] + 12} cy={g.far[1] + 10} r={22} fill={P.yellow} opacity={0.35} />
      <rect x={g.far[0]} y={g.far[1]} width={24} height={20} rx={6} fill={P.yellow} stroke={P.night} strokeWidth={5} />
      <rect x={g.far[0] + 5} y={g.far[1] + 4} width={8} height={6} rx={3} fill="#FFFFFF" />
      <rect x={g.stop[0]} y={g.stop[1]} width={20} height={20} rx={5} fill={P.red} stroke={P.night} strokeWidth={5} />
      {g.wheelX.map(belt)}
      {g.wheelX.map(wheel)}
    </svg>
  );
};

// Combination lock (keypad); writes no digits
export const CodeLock: React.FC<Svg & { color?: string; shade?: string }> = ({ size, color = P.metal, shade = P.metalShade, style }) => (
  <svg viewBox="0 0 200 280" width={size} style={svgStyle(style)}>
    <rect x={14} y={14} width={172} height={252} rx={24} fill={shade} stroke={P.night} strokeWidth={K} />
    <rect x={14} y={14} width={172} height={236} rx={24} fill={color} stroke={P.night} strokeWidth={K} />
    <rect x={38} y={38} width={124} height={44} rx={10} fill={P.money} stroke={P.night} strokeWidth={6} />
    {[0, 1, 2].flatMap((sat) => [0, 1, 2].map((milk) => (
      <rect key={`${sat}-${milk}`} x={38 + milk * 44} y={100 + sat * 44} width={34} height={34} rx={9} fill={P.paper} stroke={P.night} strokeWidth={5} />
    )))}
  </svg>
);

// Confetti / party leftovers (small strips and dots)
export const Confetti: React.FC<Svg> = ({ size, style }) => {
  const part: [number, number, number, string][] = [
    [20, 40, 20, P.pink], [90, 10, -30, P.teal], [150, 60, 40, P.yellow], [60, 110, -10, P.purple], [130, 130, 60, P.pinkLight], [200, 30, -50, P.money], [210, 110, 15, P.orange],
  ];
  return (
    <svg viewBox="0 0 240 160" width={size} style={svgStyle(style)}>
      {part.map(([x, y, a, c], i) => <rect key={i} x={x} y={y} width={30} height={12} rx={4} fill={c} stroke={P.night} strokeWidth={4} transform={`rotate(${a} ${x + 15} ${y + 6})`} />)}
      {[[40, 80], [120, 95], [180, 75], [100, 40]].map(([x, y], i) => <circle key={`n${i}`} cx={x} cy={y} r={8} fill={i % 2 ? P.yellow : P.teal} stroke={P.night} strokeWidth={4} />)}
    </svg>
  );
};

export const DRAWING_LIST_CARS = ["HiddenCar", "CodeLock", "Confetti"] as const;
