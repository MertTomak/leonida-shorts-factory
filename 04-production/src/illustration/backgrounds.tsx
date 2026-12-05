// Illustration-style backgrounds (1080x1920, full-screen SVG). All our own drawings; no real brands, logos or game map.
import React from "react";
import { DUO, K, P, BG_COLORS, rand, sway, type BackgroundColor } from "./base";

const G = 1080;
const Y = 1920;

// ---------- PalmTree (silhouette or outlined) ----------
export const PalmTree: React.FC<{ x: number; y: number; size: number; t: number; dir?: 1 | -1; color?: string; phaseOffset?: number }> = ({ x, y, size, t, dir = 1, color = P.night, phaseOffset = 0 }) => {
  const s = size / 600;
  const tilt = sway(t, 110, 2.2, phaseOffset);
  // leaf: filled shape coming out of the trunk tip, thick in the middle, tip drooping with gravity
  const leaf = (a: number, uz: number) => {
    const r = (a * Math.PI) / 180;
    const top: string[] = [];
    const bottom: string[] = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const sag = u * u * uz * 0.45;
      const x = Math.cos(r) * uz * u;
      const y = Math.sin(r) * uz * u + sag;
      const spread = Math.sin(Math.PI * Math.min(1, u * 1.15)) * 34 * (1 - u * 0.4);
      const nx = -Math.sin(r);
      const ny = Math.cos(r);
      top.push(`${(x - nx * spread).toFixed(1)},${(y - ny * spread).toFixed(1)}`);
      bottom.unshift(`${(x + nx * spread * 0.6).toFixed(1)},${(y + ny * spread * 0.6).toFixed(1)}`);
    }
    return `M${top.join(" L")} L${bottom.join(" L")} Z`;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s}) rotate(${tilt})`}>
      {/* trunk */}
      <path d="M-14,0 C-30,-200 10,-420 40,-560 L62,-556 C34,-420 6,-200 14,0 Z" fill={color} />
      <g transform="translate(50 -560)">
        {[-170, -135, -100, -70, -40, -8, 25].map((a, i) => (
          <path key={i} d={leaf(a + sway(t, 70, 4, i + phaseOffset), 250 - Math.abs(a + 85) * 0.6)} fill={color} />
        ))}
      </g>
    </g>
  );
};

// ---------- City skyline ----------
const BUILDINGS = [
  [0, 220], [70, 300], [130, 180], [190, 380], [260, 260], [330, 440], [400, 300], [470, 520], [540, 360], [610, 470], [680, 280], [750, 400], [820, 230], [890, 340], [960, 260], [1020, 320],
];
export const CitySkyline: React.FC<{ horizon: number; t: number; color?: string; windowPane?: string; scaleK?: number; shift?: number }> = ({ horizon, t, color = "#3A1258", windowPane = P.pink, scaleK = 1, shift = 0 }) => (
  <g transform={`translate(${shift} 0)`}>
    {BUILDINGS.map(([x, h], i) => {
      const hScaled = h * scaleK;
      const spread = 64 + (i % 3) * 10;
      return (
        <g key={i}>
          <rect x={x} y={horizon - hScaled} width={spread} height={hScaled} fill={color} />
          {i % 4 === 1 ? <rect x={x + spread / 2 - 3} y={horizon - hScaled - 40} width={6} height={40} fill={color} /> : null}
          {Array.from({ length: Math.floor(hScaled / 46) }).map((_, j) =>
            [0, 1].map((k) => {
              const n = i * 31 + j * 7 + k;
              const burnt = rand(n) > 0.55;
              const crop = rand(n + Math.floor(t / 45)) > 0.92;
              return burnt && !crop ? <rect key={`${j}-${k}`} x={x + 14 + k * 24} y={horizon - hScaled + 18 + j * 46} width={12} height={18} fill={windowPane} opacity={0.75} /> : null;
            }),
          )}
        </g>
      );
    })}
  </g>
);

// ---------- Synthwave sun + palms + city + grid ----------
export const SynthwaveBackground: React.FC<{ t: number; horizon?: number; sunY?: number; palm?: boolean }> = ({ t, horizon = 1180, sunY = 860, palm = true }) => {
  const sparkle = 0.55 + sway(t, 40, 0.15);
  const stripShift = (t * 0.6) % 34;
  return (
    <svg width={G} height={Y} viewBox={`0 0 ${G} ${Y}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="sw-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14062A" />
          <stop offset="0.3" stopColor="#3A0F5C" />
          <stop offset="0.5" stopColor="#8A1F78" />
          <stop offset="0.6" stopColor="#E0457A" />
          <stop offset="0.66" stopColor="#FF8A4A" />
        </linearGradient>
        <linearGradient id="sw-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF07A" />
          <stop offset="0.45" stopColor={P.yellow} />
          <stop offset="1" stopColor="#FF6A3D" />
        </linearGradient>
        <linearGradient id="sw-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A0F5C" />
          <stop offset="1" stopColor="#12061F" />
        </linearGradient>
        <mask id="sw-strip">
          <rect x="0" y="0" width={G} height={Y} fill="#fff" />
          {Array.from({ length: 9 }).map((_, i) => {
            const yy = sunY + 20 + i * 34 + stripShift;
            return <rect key={i} x="0" y={yy} width={G} height={4 + i * 2.2} fill="#000" />;
          })}
        </mask>
      </defs>
      <rect width={G} height={Y} fill="url(#sw-sky)" />
      {/* stars */}
      {Array.from({ length: 40 }).map((_, i) => (
        <circle key={i} cx={rand(i) * G} cy={rand(i + 99) * 700 + 60} r={1.5 + rand(i + 7) * 2.5} fill="#FFF" opacity={0.25 + 0.5 * Math.abs(Math.sin(t / 20 + i))} />
      ))}
      {/* sun glow */}
      <circle cx={540} cy={sunY} r={400} fill="#FF7A9A" opacity={0.18 * sparkle} />
      <circle cx={540} cy={sunY} r={350} fill="#FFB36A" opacity={0.22 * sparkle} />
      <circle cx={540} cy={sunY} r={310} fill="url(#sw-sun)" mask="url(#sw-strip)" />
      {/* city: back (faded) and front layer, light parallax */}
      <CitySkyline horizon={horizon} t={t} color="#6A1F72" windowPane="#FFB0D8" scaleK={0.75} shift={sway(t, 240, 8) - 20} />
      <CitySkyline horizon={horizon} t={t + 17} color="#2C0B45" windowPane={P.pink} scaleK={0.5} shift={sway(t, 240, 16) + 30} />
      {/* ground + perspective grid */}
      <rect x="0" y={horizon} width={G} height={Y - horizon} fill="url(#sw-ground)" />
      <GridLines horizon={horizon} t={t} color="#FF3D9A" />
      <rect x="0" y={horizon - 3} width={G} height={6} fill="#FF7AC0" />
      {palm ? (
        <>
          <PalmTree x={70} y={horizon + 60} size={760} t={t} color="#12051F" />
          <PalmTree x={190} y={horizon + 20} size={520} t={t} color="#12051F" phaseOffset={1.3} />
          <PalmTree x={1010} y={horizon + 60} size={700} t={t} dir={-1} color="#12051F" phaseOffset={2.1} />
        </>
      ) : null}
    </svg>
  );
};

// Perspective grid lines (below the horizon; horizontal lines flow toward the viewer)
export const GridLines: React.FC<{ horizon: number; t: number; color?: string; opacityValue?: number }> = ({ horizon, t, color = "#FF3D9A", opacityValue = 0.75 }) => {
  const depth = Y - horizon;
  const stream = (t / 40) % 1;
  return (
    <g stroke={color} opacity={opacityValue} fill="none">
      {Array.from({ length: 23 }).map((_, i) => {
        const x = -1100 + i * 150;
        return <line key={`d${i}`} x1={540 + (x - 540) * 0.04} y1={horizon} x2={x} y2={Y} strokeWidth={3} />;
      })}
      {Array.from({ length: 12 }).map((_, i) => {
        const z = (i + stream) / 12; // 0 horizon, 1 nearest
        const yy = horizon + depth * z * z;
        return <line key={`y${i}`} x1={0} y1={yy} x2={G} y2={yy} strokeWidth={2 + z * 4} />;
      })}
    </g>
  );
};

// ---------- Radial sunburst (color parameter) ----------
export const RadialBackground: React.FC<{ t: number; color?: BackgroundColor; centerY?: number; ray?: number }> = ({ t, color = "purple", centerY = 820, ray = 28 }) => {
  const [open, dark, edgePx] = BG_COLORS[color];
  const spinCos = t * 0.12;
  const r = 2600;
  return (
    <svg width={G} height={Y} viewBox={`0 0 ${G} ${Y}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id={`ray-v-${color}`} cx="540" cy={centerY} r="1250" gradientUnits="userSpaceOnUse">
          <stop offset="0.25" stopColor={edgePx} stopOpacity="0" />
          <stop offset="1" stopColor={edgePx} stopOpacity="0.92" />
        </radialGradient>
        <radialGradient id={`ray-m-${color}`} cx="540" cy={centerY} r="520" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={G} height={Y} fill={dark} />
      <g transform={`translate(540 ${centerY}) rotate(${spinCos})`}>
        {Array.from({ length: ray }).map((_, i) => {
          if (i % 2) return null;
          const a0 = (i / ray) * Math.PI * 2;
          const a1 = ((i + 1) / ray) * Math.PI * 2;
          return <path key={i} d={`M0,0 L${r * Math.cos(a0)},${r * Math.sin(a0)} L${r * Math.cos(a1)},${r * Math.sin(a1)} Z`} fill={open} />;
        })}
      </g>
      <rect width={G} height={Y} fill={`url(#ray-m-${color})`} />
      <rect width={G} height={Y} fill={`url(#ray-v-${color})`} />
    </svg>
  );
};

// ---------- Grid ground (flat color sky + perspective grid, no sun) ----------
export const GridBackground: React.FC<{ t: number; horizon?: number; color?: BackgroundColor }> = ({ t, horizon = 1060, color = "purple" }) => {
  const [open, dark, edgePx] = BG_COLORS[color];
  return (
    <svg width={G} height={Y} viewBox={`0 0 ${G} ${Y}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id={`grid-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={edgePx} />
          <stop offset="0.55" stopColor={dark} />
          <stop offset="1" stopColor={open} />
        </linearGradient>
      </defs>
      <rect width={G} height={horizon} fill={`url(#grid-${color})`} />
      <rect y={horizon} width={G} height={Y - horizon} fill={edgePx} />
      <GridLines horizon={horizon} t={t} color={open === BG_COLORS.purple[0] ? "#FF3D9A" : P.teal} opacityValue={0.6} />
      <rect x="0" y={horizon - 3} width={G} height={6} fill={P.pinkLight} opacity={0.8} />
    </svg>
  );
};

// ---------- Illustrative map (roads, blocks, park, coast; not the real game map) ----------
// route: 0-1, how much of the dashed pink route is drawn. cam: { x, y, scaleK } map pan.
export const MapBackground: React.FC<{ t: number; route?: number; cam?: { x: number; y: number; scaleK: number } }> = ({ t, route = 0, cam = { x: 0, y: 0, scaleK: 1 } }) => {
  const blocks: [number, number, number, number, string][] = [];
  for (let i = 0; i < 7; i++)
    for (let j = -2; j < 12; j++) {
      const x = 40 + i * 150;
      const y = 120 + j * 150;
      const n = i * 13 + j + 40;
      if ((i === 3 && j > 1) || j === 6) continue; // main roads
      const park = rand(n) > 0.86;
      blocks.push([x, y, 118, 118, park ? "#2E8B57" : rand(n + 3) > 0.5 ? "#1E4A66" : "#1A3F5A"]);
    }
  return (
    <svg width={G} height={Y} viewBox={`0 0 ${G} ${Y}`} style={{ position: "absolute", inset: 0 }}>
      <rect width={G} height={Y} fill="#10283C" />
      <g transform={`translate(${540 + cam.x} ${960 + cam.y}) scale(${cam.scaleK}) translate(-540 -960)`}>
        {/* water and coast */}
        <path d={`M${G},-400 L${G},${Y} L880,${Y} C820,1500 940,1200 860,900 C800,640 900,360 840,0 L840,-400 Z`} fill="#0B4A6E" />
        <path d={`M880,${Y} C820,1500 940,1200 860,900 C800,640 900,360 840,0 L840,-400`} fill="none" stroke="#4FC3F7" strokeWidth={8} opacity={0.6 + sway(t, 50, 0.3)} />
        {blocks.map(([x, y, w, h, color], i) => (x + w > 860 ? null : <rect key={i} x={x} y={y} width={w} height={h} rx={18} fill={color} stroke="#0A1C2C" strokeWidth={4} />))}
        {/* main roads: yellow dashed */}
        <g stroke={P.yellow} strokeWidth={6} strokeDasharray="26 20" fill="none" opacity={0.85}>
          <line x1={0} y1={1047} x2={860} y2={1047} />
          <line x1={526} y1={300} x2={526} y2={Y} />
          <path d="M0,520 C200,480 360,600 526,560" />
        </g>
        {/* side roads: thin, light */}
        <g stroke="#2F6A8A" strokeWidth={5} fill="none" opacity={0.9}>
          <line x1={0} y1={397} x2={860} y2={397} />
          <line x1={0} y1={1497} x2={860} y2={1497} />
          <line x1={226} y1={-300} x2={226} y2={Y} />
          <line x1={676} y1={-300} x2={676} y2={Y} />
        </g>
        {/* route: pink dashed, drawn progressively */}
        <path
          d="M150,1600 C150,1300 300,1120 526,1047 C700,990 700,760 526,700 C400,660 380,520 420,420"
          fill="none" stroke={P.night} strokeWidth={22} strokeLinecap="round" pathLength={1} strokeDasharray={`${route} 1`}
        />
        <path
          d="M150,1600 C150,1300 300,1120 526,1047 C700,990 700,760 526,700 C400,660 380,520 420,420"
          fill="none" stroke={P.pink} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={`${route} 1`}
        />
      </g>
    </svg>
  );
};

// ---------- Dot pattern (Leonida Guide texture; optional, on top of radial and flat backgrounds) ----------
export const DotPattern: React.FC<{ color?: string; opacityK?: number; interval?: number; r?: number; shift?: number }> = ({ color = "#FFFFFF", opacityK = 0.1, interval = 46, r = 5, shift = 0 }) => {
  const points: React.ReactNode[] = [];
  for (let j = 0; j * interval < Y + interval; j++)
    for (let i = 0; i * interval < G + interval; i++) {
      const x = i * interval + (j % 2 ? interval / 2 : 0) + (shift % interval);
      points.push(<circle key={`${i}-${j}`} cx={x} cy={j * interval} r={r} />);
    }
  return (
    <svg width={G} height={Y} viewBox={`0 0 ${G} ${Y}`} style={{ position: "absolute", inset: 0 }}>
      <g fill={color} opacity={opacityK}>{points}</g>
    </svg>
  );
};

// ---------- Duo background: Leo pink / Nida teal, wavy diagonal split + dot pattern + confetti ----------
// The channel's hook background (no synthwave sun, palms, grid or city).
export const DuoBackground: React.FC<{ t: number; confetti?: boolean }> = ({ t, confetti = true }) => {
  const d = sway(t, 90, 14);
  // split line: wavy from bottom left to top right
  const separation = `M0,${1240 + d} C260,${1120 - d} 420,${980 + d} 600,${860} C780,${740 - d} 900,${640 + d} ${G},${560 - d}`;
  const colorList = [P.yellow, P.paper, P.pinkLight, P.tealLight];
  return (
    <svg width={G} height={Y} viewBox={`0 0 ${G} ${Y}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="duo-dot-p" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="5" fill="#FFFFFF" opacity="0.13" /><circle cx="33" cy="33" r="5" fill="#FFFFFF" opacity="0.13" /></pattern>
        <radialGradient id="duo-v" cx="540" cy="900" r="1250" gradientUnits="userSpaceOnUse">
          <stop offset="0.35" stopColor={P.night} stopOpacity="0" />
          <stop offset="1" stopColor={P.night} stopOpacity="0.55" />
        </radialGradient>
      </defs>
      <rect width={G} height={Y} fill={DUO.teal} />
      <path d={`${separation} L${G},0 L0,0 Z`} fill={DUO.pink} />
      <rect width={G} height={Y} fill="url(#duo-dot-p)" />
      {/* split strip: thin paper-colored band + dark outline */}
      <path d={separation} fill="none" stroke={P.night} strokeWidth={30} />
      <path d={separation} fill="none" stroke={P.paper} strokeWidth={16} />
      {confetti
        ? Array.from({ length: 26 }).map((_, i) => {
            const x = rand(i + 3) * G;
            const speed = 1.2 + rand(i + 11) * 1.6;
            const y = ((rand(i + 21) * Y + t * speed * 3) % (Y + 80)) - 40;
            const a = t * (2 + rand(i) * 4) + i * 40;
            const color = colorList[i % colorList.length];
            return i % 3 === 0 ? (
              <circle key={i} cx={x} cy={y} r={9} fill={color} stroke={P.night} strokeWidth={4} />
            ) : (
              <rect key={i} x={x - 8} y={y - 14} width={16} height={28} rx={4} fill={color} stroke={P.night} strokeWidth={4} transform={`rotate(${a} ${x} ${y})`} />
            );
          })
        : null}
      <rect width={G} height={Y} fill="url(#duo-v)" />
    </svg>
  );
};

// ---------- Flat background + dot pattern (calm scenes like the closing notebook) ----------
export const DottedBackground: React.FC<{ t: number; color?: BackgroundColor }> = ({ t, color = "petrol" }) => {
  const [open, dark, edgePx] = BG_COLORS[color];
  return (
    <>
      <svg width={G} height={Y} viewBox={`0 0 ${G} ${Y}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id={`dots-${color}`} cx="540" cy="800" r="1200" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={open} />
            <stop offset="0.55" stopColor={dark} />
            <stop offset="1" stopColor={edgePx} />
          </radialGradient>
        </defs>
        <rect width={G} height={Y} fill={`url(#dots-${color})`} />
      </svg>
      <DotPattern opacityK={0.09} shift={t * 0.4} />
    </>
  );
};

// ---------- Paper map (Leonida Guide illustrative map) ----------
// Light paper background, fold marks, coast on the LEFT edge, streets as a line grid (slightly tilted), parks as soft patches.
// The route/barrier is drawn in the scene (scenes.tsx · PaperMapBlocker). Not the real game map.
export const PaperMapBackground: React.FC<{ t: number }> = ({ t }) => {
  const wave = sway(t, 60, 6);
  const streetY = [180, 330, 470, 640, 800, 980, 1150, 1310, 1480, 1650, 1800];
  const streetX = [300, 430, 590, 740, 890, 1020];
  return (
    <svg width={G} height={Y} viewBox={`0 0 ${G} ${Y}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="pm-texture" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.3" fill={P.paperShade} opacity="0.7" /></pattern>
        <clipPath id="pm-land"><path d={`M260,-40 C200,240 300,520 230,760 C170,980 260,1240 200,1480 C170,1640 220,1820 200,${Y + 40} L${G + 40},${Y + 40} L${G + 40},-40 Z`} /></clipPath>
      </defs>
      {/* sea (left) */}
      <rect width={G} height={Y} fill={P.sea} />
      {Array.from({ length: 14 }).map((_, i) => (
        <path key={i} d={`M${20 + (i % 2) * 60},${80 + i * 135 + wave} q22,-14 44,0 t44,0`} fill="none" stroke={P.seaShade} strokeWidth={5} strokeLinecap="round" />
      ))}
      {/* land: paper */}
      <g clipPath="url(#pm-land)">
        <rect width={G} height={Y} fill={P.paper} />
        <rect width={G} height={Y} fill="url(#pm-texture)" />
        {/* parks: soft patches */}
        <path d="M640,520 C700,480 820,500 830,570 C840,640 740,680 680,650 C620,630 590,560 640,520 Z" fill={P.park} stroke={P.parkShade} strokeWidth={5} />
        <path d="M330,1180 C380,1140 470,1160 470,1220 C470,1290 380,1300 340,1270 C300,1240 290,1210 330,1180 Z" fill={P.park} stroke={P.parkShade} strokeWidth={5} />
        <path d="M820,1380 C880,1350 960,1390 950,1450 C940,1510 850,1520 820,1480 C790,1440 780,1400 820,1380 Z" fill={P.park} stroke={P.parkShade} strokeWidth={5} />
        {/* streets: line grid, slightly tilted (no blocks) */}
        <g transform="rotate(-6 620 960)" stroke={P.street} strokeLinecap="round" fill="none" opacity={0.55}>
          {streetY.map((y, i) => <line key={`y${i}`} x1={120} y1={y} x2={1160} y2={y} strokeWidth={i % 3 === 1 ? 9 : 4} />)}
          {streetX.map((x, i) => <line key={`x${i}`} x1={x} y1={-100} x2={x} y2={2050} strokeWidth={i % 3 === 2 ? 9 : 4} />)}
        </g>
        {/* diagonal boulevard */}
        <path d="M200,1700 C420,1500 700,1250 1120,900" stroke={P.street} strokeWidth={12} fill="none" opacity={0.45} strokeLinecap="round" />
      </g>
      {/* coastline */}
      <path d={`M260,-40 C200,240 300,520 230,760 C170,980 260,1240 200,1480 C170,1640 220,1820 200,${Y + 40}`} fill="none" stroke={P.night} strokeWidth={7} />
      {/* paper fold marks */}
      <g opacity={0.5}>
        <line x1={G / 2} y1={0} x2={G / 2} y2={Y} stroke={P.paperShade} strokeWidth={6} />
        <line x1={0} y1={Y / 3} x2={G} y2={Y / 3} stroke={P.paperShade} strokeWidth={6} />
        <line x1={0} y1={(Y * 2) / 3} x2={G} y2={(Y * 2) / 3} stroke={P.paperShade} strokeWidth={6} />
      </g>
    </svg>
  );
};

// ---------- Street ground: pastel sky + sand pavement (no grid) ----------
export const StreetBackground: React.FC<{ t: number; horizon?: number }> = ({ t, horizon = 1070 }) => (
  <svg width={G} height={Y} viewBox={`0 0 ${G} ${Y}`} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="street-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5FCFC4" />
        <stop offset="0.7" stopColor="#BDEFE8" />
        <stop offset="1" stopColor={P.paper} />
      </linearGradient>
    </defs>
    <rect width={G} height={horizon} fill="url(#street-sky)" />
    {/* distant hills */}
    <path d={`M0,${horizon - 60} C180,${horizon - 140} 340,${horizon - 40} 520,${horizon - 100} C700,${horizon - 160} 880,${horizon - 50} ${G},${horizon - 110} L${G},${horizon} L0,${horizon} Z`} fill="#8FD9C9" />
    {/* pavement: sand, tile lines, curb */}
    <rect y={horizon} width={G} height={Y - horizon} fill={P.sand} />
    {Array.from({ length: 9 }).map((_, i) => <line key={`k${i}`} x1={0} y1={horizon + 40 + i * 90} x2={G} y2={horizon + 40 + i * 90} stroke={P.sandShade} strokeWidth={5} />)}
    {Array.from({ length: 10 }).map((_, i) => <line key={`d${i}`} x1={(i * 140 + (t * 0.3) % 140) - 40} y1={horizon} x2={(i * 140 + (t * 0.3) % 140) - 40} y2={Y} stroke={P.sandShade} strokeWidth={4} opacity={0.6} />)}
    <rect y={horizon - 6} width={G} height={22} fill={P.paper} stroke={P.night} strokeWidth={6} />
  </svg>
);

// Background selector (data: { type, color, pattern })
// "paper-map" is drawn by the scene itself (the engine skips this background).
export type BackgroundData = { type: "synthwave" | "radial" | "gridSize" | "map" | "duo" | "dotted" | "paper-map" | "street"; color?: BackgroundColor; pattern?: "dot" };
export const Background: React.FC<{ bg: BackgroundData; t: number; route?: number; cam?: { x: number; y: number; scaleK: number } }> = ({ bg, t, route, cam }) => {
  if (bg.type === "synthwave") return <SynthwaveBackground t={t} />;
  if (bg.type === "gridSize") return <GridBackground t={t} color={bg.color} />;
  if (bg.type === "map") return <MapBackground t={t} route={route} cam={cam} />;
  if (bg.type === "duo") return <DuoBackground t={t} />;
  if (bg.type === "dotted") return <DottedBackground t={t} color={bg.color} />;
  if (bg.type === "paper-map") return <PaperMapBackground t={t} />;
  if (bg.type === "street") return <StreetBackground t={t} />;
  return (
    <>
      <RadialBackground t={t} color={bg.color} />
      {bg.pattern === "dot" ? <DotPattern opacityK={0.08} shift={t * 0.3} /> : null}
    </>
  );
};

export const OUTLINE = K;
