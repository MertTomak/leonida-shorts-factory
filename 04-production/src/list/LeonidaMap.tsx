// Leonida neon map: OUR OWN DRAWING, ILLUSTRATIVE AND NOT TO SCALE. Not the game's map or any other account's map.
// Region layout is inferred from the relative positions described in guides (07-reports and 01-research).
// Coordinates are map units of 0-1000. Camera {x, y, z}: target point, zoom. Text and pin sizes are screen pixels (they don't grow when zoomed in).
import React from "react";
import { FONT } from "../brand/tokens";
import { P, rand } from "../illustration/base";

// ---------- Place table (map units) ----------
// Names in uppercase, English spelling (pre-written to avoid the Turkish uppercase İ problem).
export const PLACES: Record<string, { x: number; y: number; county: string }> = {
  "PORT GELLHORN": { x: 292, y: 300, county: "KELLY" },
  "GELLHORN RACEWAY": { x: 330, y: 398, county: "KELLY" },
  GELLHORN: { x: 330, y: 398, county: "KELLY" },
  "KELLY COUNTY": { x: 395, y: 430, county: "KELLY" },
  "STARLET MOTEL": { x: 372, y: 352, county: "KELLY" },
  LUMMOX: { x: 430, y: 130, county: "LUMMOX" },
  "MOUNT KALAGA": { x: 552, y: 118, county: "LUMMOX" },
  LEONARD: { x: 640, y: 300, county: "LEONARD" },
  AMBROSIA: { x: 585, y: 362, county: "LEONARD" },
  "LAKE LEONIDA": { x: 622, y: 446, county: "LEONARD" },
  GRASSRIVERS: { x: 492, y: 640, county: "MARIANA" },
  MARIANA: { x: 520, y: 718, county: "MARIANA" },
  "VICE-DALE": { x: 728, y: 560, county: "VICE-DALE" },
  "VICE CITY": { x: 772, y: 662, county: "VICE-DALE" },
  "LA PERLE": { x: 780, y: 626, county: "VICE-DALE" },
  VCIA: { x: 722, y: 616, county: "VICE-DALE" },
  "VICE BEACH": { x: 884, y: 662, county: "VICE-DALE" },
  "LEAF LINKS": { x: 846, y: 600, county: "VICE-DALE" },
  "VESPUCCI ISLAND": { x: 843, y: 668, county: "VICE-DALE" },
  "STARFISH ISLAND": { x: 847, y: 707, county: "VICE-DALE" },
  "LEONIDA KEYS": { x: 560, y: 905, county: "MARIANA" },
  "KEY LENTO": { x: 650, y: 888, county: "MARIANA" },
};

// ---------- Coast shape ----------
type N = [number, number];
const MAINLAND: N[] = [
  [30, 70], [180, 54], [330, 48], [470, 40], [590, 46], [680, 82], [722, 150], [756, 240], [786, 330], [806, 420], [820, 500],
  [814, 570], [808, 640], [812, 700], [800, 760], [766, 798], [700, 812], [620, 802], [540, 790], [470, 772], [420, 736], [396, 682],
  [386, 612], [362, 540], [332, 470], [298, 406], [268, 346], [252, 292], [226, 252], [172, 224], [100, 214], [30, 216],
];

// add deterministic small jitter to the edge points (coast texture), then a smooth closed path with Catmull-Rom
const jitter = (n: N[], amplitude: number, seedN: number): N[] => {
  const out: N[] = [];
  n.forEach((a, i) => {
    const b = n[(i + 1) % n.length];
    out.push(a);
    for (let k = 1; k <= 2; k++) {
      const f = k / 3;
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      const j = (rand(seedN + i * 7 + k) - 0.5) * 2 * amplitude;
      out.push([a[0] + dx * f + (-dy / l) * j, a[1] + dy * f + (dx / l) * j]);
    }
  });
  return out;
};
const smoothPath = (n: N[], closed = true) => {
  const m = n.length;
  const p = (i: number) => n[closed ? (i + m) % m : Math.max(0, Math.min(m - 1, i))];
  let d = `M${n[0][0].toFixed(1)},${n[0][1].toFixed(1)}`;
  const end = closed ? m : m - 1;
  for (let i = 0; i < end; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return closed ? d + " Z" : d;
};
const COAST = smoothPath(jitter(MAINLAND, 7, 3));
// Barrier island (Vice Beach), bay islands, Keys chain
const BARRIER = smoothPath([[872, 540], [884, 548], [893, 640], [896, 752], [886, 770], [878, 752], [874, 640], [866, 552]]);
const ellipseShape = (x: number, y: number, rx: number, ry: number, a = 0) => ({ x, y, rx, ry, a });
const ISLANDS = [
  ellipseShape(846, 600, 11, 18, 8),
  ellipseShape(843, 668, 15, 9, -6),
  ellipseShape(848, 707, 10, 7, 10),
  ellipseShape(830, 636, 5, 4),
  // Keys chain (curves southwest)
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
    const f = i / 9;
    const x = 790 - f * 360;
    const y = 830 + Math.sin(f * Math.PI * 0.9) * 70 + f * 20;
    return ellipseShape(x, y, 22 - (i % 3) * 5, 7 + (i % 2) * 2, -12 + f * 18);
  }),
];
// County borders (illustrative, dashed)
const BORDERS: N[][] = [
  [[238, 264], [360, 250], [480, 236], [620, 226], [745, 208]],
  [[480, 236], [478, 380], [474, 540]],
  [[372, 566], [474, 540]],
  [[474, 540], [560, 532], [646, 520], [740, 500], [816, 478]],
  [[646, 520], [652, 640], [664, 800]],
];
const COUNTIES: { name: string; x: number; y: number }[] = [
  { name: "LUMMOX", x: 330, y: 150 },
  { name: "KELLY", x: 395, y: 470 },
  { name: "LEONARD", x: 640, y: 255 },
  { name: "VICE-DALE", x: 725, y: 530 },
  { name: "MARIANA", x: 545, y: 590 },
];
// Illustrative roads (neon): east coast road and diagonal highway
const ROADS: { n: N[]; color: string }[] = [
  { n: [[770, 690], [785, 560], [790, 430], [770, 300], [735, 190], [690, 110]], color: P.yellow },
  { n: [[760, 650], [660, 560], [560, 470], [440, 400], [330, 330], [290, 300]], color: P.pink },
  { n: [[740, 700], [640, 720], [540, 720], [440, 690]], color: P.yellow },
  { n: [[560, 470], [560, 330], [520, 200], [470, 100]], color: P.pink },
];

export type MapPin = { x: number; y: number; no?: number; status: "future" | "current" | "past"; visibility?: number };
export type Camera = { x: number; y: number; z: number; focusY?: number; focusX?: number };

// A place's map coordinate (from the place name if the data has no "location")
export const placeLocation = (name: string, location?: [number, number]) => {
  if (location) return { x: location[0], y: location[1], county: "" };
  return PLACES[name.trim()];
};

// Smooth transition between two cameras (logarithmic zoom)
export const blendCamera = (a: Camera, b: Camera, f: number): Camera => ({
  x: a.x + (b.x - a.x) * f,
  y: a.y + (b.y - a.y) * f,
  z: Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * f),
  focusY: (a.focusY ?? 0.5) + ((b.focusY ?? 0.5) - (a.focusY ?? 0.5)) * f,
  focusX: (a.focusX ?? 0.5) + ((b.focusX ?? 0.5) - (a.focusX ?? 0.5)) * f,
});

export const LeonidaMap: React.FC<{
  w: number;
  h: number;
  cam: Camera;
  t: number; // frame (pin pulse, light flicker)
  pins?: MapPin[];
  mini?: boolean; // for the HUD: no text, thin line
  countyLabels?: number; // opacity of county names
  placeLabels?: string[]; // places whose name is shown on screen
  light?: { x: number; y: number; power: number }; // region spotlight
  idPrefix: string;
}> = ({ w, h, cam, t, pins = [], mini = false, countyLabels = 1, placeLabels = [], light, idPrefix }) => {
  const vbW = (1080 / cam.z) * (mini ? 0.98 : 1);
  const vbH = (vbW * h) / w;
  const vx = cam.x - vbW * (cam.focusX ?? 0.5);
  const vy = cam.y - vbH * (cam.focusY ?? 0.5);
  const u = vbW / w; // 1 screen pixel = u map units
  const id = (s: string) => `${idPrefix}-${s}`;
  const flicker = 0.92 + 0.08 * Math.sin(t * 0.9) * Math.sin(t * 0.37);
  const gridSize = mini ? 0 : 50;
  const gx0 = Math.floor(vx / 50) * 50;
  const gy0 = Math.floor(vy / 50) * 50;
  return (
    <svg width={w} height={h} viewBox={`${vx} ${vy} ${vbW} ${vbH}`} style={{ position: "absolute", left: 0, top: 0, display: "block" }}>
      <defs>
        <filter id={id("glowF")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={(mini ? 2 : 7) * u} />
        </filter>
        <filter id={id("glowWide")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={(mini ? 5 : 22) * u} />
        </filter>
        <radialGradient id={id("land")} cx="0.6" cy="0.5" r="0.7">
          <stop offset="0" stopColor="#24124A" />
          <stop offset="1" stopColor="#140A30" />
        </radialGradient>
        <radialGradient id={id("vice")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={P.pink} stopOpacity={0.55} />
          <stop offset="0.5" stopColor={P.pink} stopOpacity={0.18} />
          <stop offset="1" stopColor={P.pink} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={id("spot")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={P.teal} stopOpacity={0.4} />
          <stop offset="1" stopColor={P.teal} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* sea */}
      <rect x={vx - 10} y={vy - 10} width={vbW + 20} height={vbH + 20} fill="#0A0520" />
      {gridSize
        ? Array.from({ length: Math.ceil(vbW / 50) + 2 }, (_, i) => (
            <line key={`gx${i}`} x1={gx0 + i * 50} y1={vy} x2={gx0 + i * 50} y2={vy + vbH} stroke="#3B1A7A" strokeOpacity={0.45} strokeWidth={1.5 * u} />
          )).concat(
            Array.from({ length: Math.ceil(vbH / 50) + 2 }, (_, i) => (
              <line key={`gy${i}`} x1={vx} y1={gy0 + i * 50} x2={vx + vbW} y2={gy0 + i * 50} stroke="#3B1A7A" strokeOpacity={0.45} strokeWidth={1.5 * u} />
            )),
          )
        : null}
      {/* land and coast glow */}
      <g opacity={flicker}>
        <path d={COAST} fill="none" stroke={P.teal} strokeWidth={(mini ? 4 : 10) * u} filter={`url(#${id("glowWide")})`} opacity={0.8} />
        <path d={BARRIER} fill="none" stroke={P.teal} strokeWidth={(mini ? 3 : 8) * u} filter={`url(#${id("glowWide")})`} opacity={0.7} />
      </g>
      <path d={COAST} fill={`url(#${id("land")})`} />
      <path d={BARRIER} fill="#24124A" />
      {ISLANDS.map((a, i) => (
        <ellipse key={`a${i}`} cx={a.x} cy={a.y} rx={a.rx} ry={a.ry} transform={`rotate(${a.a} ${a.x} ${a.y})`} fill="#24124A" stroke={P.teal} strokeWidth={(mini ? 1.2 : 2.5) * u} />
      ))}
      {/* Vice City light patch */}
      <ellipse cx={772} cy={650} rx={95} ry={80} fill={`url(#${id("vice")})`} opacity={flicker} />
      {/* lake, swamp dots, mountain */}
      <ellipse cx={622} cy={446} rx={44} ry={30} transform="rotate(-14 622 446)" fill="#0A0520" stroke={P.teal} strokeWidth={(mini ? 1.2 : 2.5) * u} />
      {!mini
        ? Array.from({ length: 34 }, (_, i) => (
            <circle key={`b${i}`} cx={430 + rand(i * 3.1) * 190} cy={600 + rand(i * 5.7 + 1) * 110} r={2.6 * u} fill={P.money} opacity={0.35 + 0.3 * rand(i)} />
          ))
        : null}
      {!mini ? (
        <g stroke={P.purplePastel} strokeWidth={2.5 * u} fill="none" opacity={0.85} strokeLinejoin="round">
          <path d="M515,140 L540,102 L556,124 L572,92 L600,140" />
          <path d="M556,124 L564,134" />
        </g>
      ) : null}
      {/* roads */}
      {ROADS.map((y, i) => (
        <path key={`y${i}`} d={smoothPath(y.n, false)} fill="none" stroke={y.color} strokeOpacity={mini ? 0.35 : 0.45} strokeWidth={(mini ? 1.2 : 3) * u} strokeLinecap="round" />
      ))}
      {/* coastline */}
      <path d={COAST} fill="none" stroke={P.teal} strokeWidth={(mini ? 1.6 : 3.5) * u} strokeLinejoin="round" />
      <path d={BARRIER} fill="none" stroke={P.teal} strokeWidth={(mini ? 1.2 : 2.5) * u} />
      {/* county borders */}
      {BORDERS.map((s, i) => (
        <path key={`s${i}`} d={smoothPath(s, false)} fill="none" stroke={P.purplePastel} strokeOpacity={mini ? 0.5 : 0.75} strokeWidth={(mini ? 1 : 2.5) * u} strokeDasharray={`${10 * u} ${8 * u}`} />
      ))}
      {/* spotlight */}
      {light && light.power > 0 ? <circle cx={light.x} cy={light.y} r={170 * u} fill={`url(#${id("spot")})`} opacity={light.power} /> : null}
      {/* county names */}
      {!mini && countyLabels > 0
        ? COUNTIES.map((c) => (
            <text key={c.name} x={c.x} y={c.y} textAnchor="middle" fontFamily={FONT.heading} fontWeight={800} fontSize={30 * u} letterSpacing={8 * u} fill={P.purplePastel} opacity={0.8 * countyLabels}>
              {c.name}
            </text>
          ))
        : null}
      {/* place names */}
      {!mini
        ? placeLabels.map((name) => {
            const y = PLACES[name];
            if (!y) return null;
            return (
              <g key={name}>
                <circle cx={y.x} cy={y.y} r={5 * u} fill={P.white} />
                <text x={y.x + 12 * u} y={y.y + 8 * u} fontFamily={FONT.heading} fontWeight={800} fontSize={24 * u} fill="#FFFFFF" stroke="#0A0520" strokeWidth={6 * u} paintOrder="stroke">
                  {name}
                </text>
              </g>
            );
          })
        : null}
      {/* pins */}
      {pins.map((p, i) => {
        const g = p.visibility ?? 1;
        if (g <= 0) return null;
        const size = (mini ? 13 : 46) * u * g;
        const color = p.status === "future" ? P.gray : p.status === "current" ? P.pink : P.teal;
        const pulse = p.status === "current" ? (t % 36) / 36 : -1;
        return (
          <g key={`p${i}`} opacity={p.status === "future" ? 0.75 : 1}>
            {pulse >= 0 ? (
              <circle cx={p.x} cy={p.y} r={size * (0.4 + pulse * 1.4)} fill="none" stroke={P.pink} strokeWidth={(mini ? 1.5 : 4) * u} opacity={1 - pulse} />
            ) : null}
            <ellipse cx={p.x} cy={p.y} rx={size * 0.28} ry={size * 0.1} fill="#000" opacity={0.45} />
            <path
              d={`M${p.x},${p.y} C${p.x - size * 0.18},${p.y - size * 0.42} ${p.x - size * 0.42},${p.y - size * 0.6} ${p.x - size * 0.42},${p.y - size * 0.86} A${size * 0.42},${size * 0.42} 0 1 1 ${p.x + size * 0.42},${p.y - size * 0.86} C${p.x + size * 0.42},${p.y - size * 0.6} ${p.x + size * 0.18},${p.y - size * 0.42} ${p.x},${p.y} Z`}
              fill={p.status === "future" ? "#2A1748" : color}
              stroke={p.status === "future" ? P.gray : "#0A0520"}
              strokeWidth={(mini ? 1.4 : 3.5) * u}
              filter={undefined}
            />
            {!mini && p.no !== undefined ? (
              <text x={p.x} y={p.y - size * 0.86 + size * 0.13} textAnchor="middle" fontFamily={FONT.heading} fontWeight={900} fontSize={size * 0.44} fill={p.status === "future" ? P.gray : "#0A0520"}>
                {String(p.no).padStart(2, "0")}
              </text>
            ) : mini ? (
              <circle cx={p.x} cy={p.y - size * 0.86} r={size * 0.16} fill="#0A0520" />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};
