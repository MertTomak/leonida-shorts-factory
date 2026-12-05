// Leonida Guide drawings (2): new objects for mystery and money content (carousel illustration style, first used 03.12.2026).
// Same rules: flat vector, thick dark outline (K = 7), one-tone shadow, channel palette (Leo pink / Nida teal, paper-sand-wood-concrete).
// NO brands, logos, real car models, game characters, masked figures or weapons. Text (price, number) comes from the template.
// All parametric (size, color, status) and can move lightly with t (frame); in the carousel t is fixed.
import React, { useId } from "react";
import { FONT, upper } from "../brand/tokens";
import { K, P, sway } from "./base";

const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");
type Svg = { size: number; style?: React.CSSProperties };
const svgStyle = (style?: React.CSSProperties): React.CSSProperties => ({ overflow: "visible", display: "block", ...style });

// Leaf cluster (ivy / bush): decoration for the hidden door and the workshop
const Leaf: React.FC<{ x: number; y: number; r: number; a?: number; color?: string }> = ({ x, y, r, a = 0, color = P.park }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <path d={`M${-r},0 Q${-r * 0.2},${-r * 0.75} ${r},0 Q${-r * 0.2},${r * 0.75} ${-r},0 Z`} fill={color} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M${-r * 0.7},0 L${r * 0.6},0`} stroke={P.parkShade} strokeWidth={3} strokeLinecap="round" />
  </g>
);

// ---------- Hidden garage door ----------
// open 0-1: the sliding door rolls up, warm light shines from inside. hidden: edges covered with ivy and bushes.
export const GarageDoor: React.FC<Svg & { t: number; open?: number; hidden?: boolean; wall?: string; wallShade?: string; door?: string; doorShade?: string }> = ({
  size, t, open = 0, hidden = true, wall = P.concrete, wallShade = P.concreteShade, door = P.tealLight, doorShade = P.tealShade, style,
}) => {
  const id = useUid();
  const doorTop = 150;
  const doorBottom = 420;
  const h = (doorBottom - doorTop) * (1 - Math.min(1, open) * 0.86);
  return (
    <svg viewBox="0 0 560 460" width={size} style={svgStyle(style)}>
      <defs>
        <clipPath id={`gk-inner-${id}`}><rect x={110} y={doorTop} width={340} height={doorBottom - doorTop} /></clipPath>
        <linearGradient id={`gk-light-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={P.yellow} stopOpacity="0.15" />
          <stop offset="1" stopColor={P.yellow} stopOpacity="0.75" />
        </linearGradient>
      </defs>
      {/* wall + eaves */}
      <rect x={20} y={60} width={520} height={370} fill={wall} />
      <rect x={20} y={360} width={520} height={70} fill={wallShade} opacity={0.6} />
      {[110, 170, 230, 290].map((y, i) => <line key={y} x1={i % 2 ? 40 : 470} y1={y} x2={i % 2 ? 90 : 520} y2={y} stroke={wallShade} strokeWidth={6} strokeLinecap="round" />)}
      <rect x={20} y={60} width={520} height={370} fill="none" stroke={P.night} strokeWidth={K} />
      <rect x={6} y={40} width={548} height={34} rx={8} fill={P.woodShade} stroke={P.night} strokeWidth={K} />
      {/* door opening (inside) */}
      <g clipPath={`url(#gk-inner-${id})`}>
        <rect x={110} y={doorTop} width={340} height={doorBottom - doorTop} fill={P.nightLight} />
        <rect x={110} y={doorTop} width={340} height={60} fill={P.night} opacity={0.5} />
        {open > 0 ? (
          <>
            <path d={`M200,${doorTop + 20} L360,${doorTop + 20} L450,${doorBottom} L110,${doorBottom} Z`} fill={`url(#gk-light-${id})`} opacity={Math.min(1, open * 1.4)} />
            <rect x={262} y={doorTop + 8} width={36} height={14} rx={6} fill={P.yellow} stroke={P.night} strokeWidth={4} opacity={Math.min(1, open * 1.4)} />
          </>
        ) : null}
        {/* sliding door (slatted) */}
        <rect x={110} y={doorTop} width={340} height={h} fill={door} />
        {Array.from({ length: 9 }).map((_, i) => {
          const y = doorTop + h - 30 - i * 30;
          return y > doorTop ? <line key={i} x1={110} y1={y} x2={450} y2={y} stroke={doorShade} strokeWidth={6} /> : null;
        })}
        <rect x={110} y={doorTop + h - 22} width={340} height={22} fill={doorShade} />
        <rect x={250} y={doorTop + h - 46} width={60} height={14} rx={7} fill={P.night} />
        <line x1={110} y1={doorTop + h} x2={450} y2={doorTop + h} stroke={P.night} strokeWidth={K} />
      </g>
      <rect x={110} y={doorTop} width={340} height={doorBottom - doorTop} fill="none" stroke={P.night} strokeWidth={K} />
      {/* door frame and roller box */}
      <rect x={96} y={doorTop - 30} width={368} height={32} rx={8} fill={P.gray} stroke={P.night} strokeWidth={K} />
      {/* small wall lamp */}
      <rect x={480} y={128} width={34} height={44} rx={10} fill={open > 0 ? P.yellow : P.paper} stroke={P.night} strokeWidth={5} />
      <rect x={490} y={116} width={14} height={14} fill={P.night} />
      {/* ground line */}
      <rect x={0} y={424} width={560} height={24} rx={6} fill={P.sand} stroke={P.night} strokeWidth={K} />
      {hidden ? (
        <g>
          {/* ivy stem (curly branch) + leaves: left edge and top eaves */}
          <path d="M96,300 C60,250 120,210 84,160 C56,120 120,96 150,70 C200,52 260,84 310,66 C360,50 420,84 470,72 C500,66 500,120 480,210" fill="none" stroke={P.night} strokeWidth={14} strokeLinecap="round" />
          <path d="M96,300 C60,250 120,210 84,160 C56,120 120,96 150,70 C200,52 260,84 310,66 C360,50 420,84 470,72 C500,66 500,120 480,210" fill="none" stroke={P.parkShade} strokeWidth={6} strokeLinecap="round" />
          {[[118, 70, -30], [80, 96, 20], [130, 120, -10], [76, 150, 30], [104, 180, -40], [70, 214, 10], [96, 250, 40], [72, 290, -20], [180, 64, 10], [240, 70, -20], [300, 62, 30], [440, 70, -10], [492, 84, 20], [476, 210, -30]].map(([x, y, a], i) => (
            <Leaf key={i} x={x} y={y + sway(t + i * 7, 80, 2)} r={i % 3 ? 20 : 26} a={a} color={i % 2 ? P.park : P.parkShade} />
          ))}
          {/* bushes: in front of the door */}
          <path d="M70,428 Q60,360 120,356 Q140,318 190,342 Q230,326 248,368 Q270,400 250,428 Z" fill={P.parkShade} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
          <path d="M330,428 Q320,380 370,372 Q400,340 440,368 Q490,360 496,428 Z" fill={P.park} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
        </g>
      ) : null}
    </svg>
  );
};

// ---------- Question mark (bold, outlined, hard shadow) ----------
export const QuestionMark: React.FC<Svg & { color?: string }> = ({ size, color = P.teal, style }) => {
  const road = "M58,98 Q58,34 112,34 Q170,34 170,92 Q170,130 128,148 Q112,156 112,190";
  return (
    <svg viewBox="0 0 220 300" width={size} style={svgStyle(style)}>
      <g transform="translate(0 10)">
        <path d={road} fill="none" stroke={P.night} strokeWidth={62} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={112} cy={252} r={30} fill={P.night} />
      </g>
      <path d={road} fill="none" stroke={P.night} strokeWidth={62} strokeLinecap="round" strokeLinejoin="round" />
      <path d={road} fill="none" stroke={color} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M74,86 Q80,52 110,50" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
      <circle cx={112} cy={252} r={30} fill={color} stroke={P.night} strokeWidth={K + 2} />
    </svg>
  );
};

// ---------- Flashlight + light cone ----------
// light 0-1: cone intensity. The cone opens to the right.
export const Flashlight: React.FC<Svg & { t: number; light?: number; body?: string; shade?: string }> = ({ size, t, light = 1, body = P.pink, shade = P.pinkShade, style }) => {
  const id = useUid();
  const tremble = 0.92 + sway(t, 9, 0.08);
  return (
    <svg viewBox="0 0 620 280" width={size} style={svgStyle(style)}>
      <defs>
        <linearGradient id={`ef-cone-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFF4B8" stopOpacity={0.95 * light * tremble} />
          <stop offset="1" stopColor="#FFF4B8" stopOpacity={0.12 * light} />
        </linearGradient>
      </defs>
      {/* light cone + light spot at the end */}
      <path d="M262,96 L620,0 L620,280 L262,184 Z" fill={`url(#ef-cone-${id})`} />
      <path d="M262,96 L620,0 M262,184 L620,280" stroke={P.yellow} strokeWidth={5} strokeDasharray="14 12" opacity={0.9 * light} />
      {/* body */}
      <rect x={20} y={104} width={180} height={72} rx={30} fill={body} />
      <rect x={20} y={146} width={180} height={30} rx={15} fill={shade} />
      <rect x={20} y={104} width={180} height={72} rx={30} fill="none" stroke={P.night} strokeWidth={K} />
      {[60, 84, 108].map((x) => <line key={x} x1={x} y1={116} x2={x} y2={164} stroke={P.night} strokeWidth={5} strokeLinecap="round" opacity={0.55} />)}
      <rect x={140} y={92} width={36} height={20} rx={8} fill={P.teal} stroke={P.night} strokeWidth={5} />
      {/* head */}
      <path d="M196,108 L262,84 L262,196 L196,172 Z" fill={P.paper} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <rect x={252} y={80} width={24} height={120} rx={10} fill={P.yellow} stroke={P.night} strokeWidth={K} />
    </svg>
  );
};

// ---------- Covered frame / painting (abstract inside; no figure) ----------
// tarp 0-1: how much of the painting the cover hides (1 fully covered, 0 open).
export const CoveredFrame: React.FC<Svg & { t: number; tarp?: number; tarpColor?: string; tarpShade?: string }> = ({ size, t, tarp = 0.7, tarpColor = P.purplePastel, tarpShade = "#6A49B8", style }) => {
  const id = useUid();
  const bottomY = 70 + 380 * Math.min(1, Math.max(0, tarp));
  const d = sway(t, 70, 6);
  const tarpPath = `M36,52 L404,52 L404,${bottomY - 10} Q360,${bottomY + 26 + d} 320,${bottomY} Q270,${bottomY - 22} 226,${bottomY + 14} Q170,${bottomY + 40 - d} 120,${bottomY + 6} Q78,${bottomY - 16} 36,${bottomY + 18} Z`;
  return (
    <svg viewBox="0 0 440 520" width={size} style={svgStyle(style)}>
      <defs><clipPath id={`oc-canvas-${id}`}><rect x={70} y={86} width={300} height={360} /></clipPath></defs>
      {/* hanging string and nail */}
      <path d="M120,62 L220,14 L320,62" fill="none" stroke={P.night} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={220} cy={14} r={10} fill={P.metal} stroke={P.night} strokeWidth={5} />
      {/* frame */}
      <rect x={36} y={52} width={368} height={428} rx={14} fill={P.wood} stroke={P.night} strokeWidth={K} />
      <rect x={36} y={430} width={368} height={50} rx={14} fill={P.woodShade} />
      <rect x={36} y={52} width={368} height={428} rx={14} fill="none" stroke={P.night} strokeWidth={K} />
      {/* abstract canvas: sun, wave, triangle (no figure) */}
      <g clipPath={`url(#oc-canvas-${id})`}>
        <rect x={70} y={86} width={300} height={360} fill={P.paper} />
        <circle cx={270} cy={170} r={54} fill={P.yellow} stroke={P.night} strokeWidth={5} />
        <path d="M70,330 Q130,290 190,330 T310,330 T430,330 L430,446 L70,446 Z" fill={P.teal} stroke={P.night} strokeWidth={5} />
        <path d="M90,300 L170,190 L240,300 Z" fill={P.pink} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
      </g>
      <rect x={70} y={86} width={300} height={360} fill="none" stroke={P.night} strokeWidth={5} />
      {/* cover */}
      {tarp > 0 ? (
        <g>
          <path d={tarpPath} fill={tarpColor} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
          {[110, 200, 300].map((x, i) => <path key={x} d={`M${x},60 Q${x + 14 + i * 4},${(60 + bottomY) / 2} ${x + 6},${bottomY - 4}`} fill="none" stroke={tarpShade} strokeWidth={8} strokeLinecap="round" />)}
          <rect x={24} y={42} width={392} height={26} rx={10} fill={tarpShade} stroke={P.night} strokeWidth={5} />
        </g>
      ) : null}
    </svg>
  );
};

// ---------- Coins ----------
// edgePx: if true, seen from the side (for a stack); star embossed (no symbol/brand)
export const Coin: React.FC<Svg & { t?: number }> = ({ size, t = 0, style }) => {
  const spinCos = Math.abs(Math.cos(t / 20));
  const sx = 0.35 + 0.65 * spinCos;
  return (
    <svg viewBox="0 0 160 160" width={size} style={svgStyle(style)}>
      <g transform={`translate(80 80) scale(${sx} 1) translate(-80 -80)`}>
        <circle cx={80} cy={86} r={66} fill={P.yellowShade} stroke={P.night} strokeWidth={K} />
        <circle cx={80} cy={78} r={66} fill={P.yellow} stroke={P.night} strokeWidth={K} />
        <circle cx={80} cy={78} r={46} fill="none" stroke={P.yellowShade} strokeWidth={7} />
        <path d="M80,50 L88,70 L110,71 L93,84 L99,105 L80,93 L61,105 L67,84 L50,71 L72,70 Z" fill={P.yellowShade} stroke={P.night} strokeWidth={4} strokeLinejoin="round" />
        <path d="M40,58 Q50,36 74,30" fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      </g>
    </svg>
  );
};
// Coin stack seen from the side
export const MoneyPile: React.FC<Svg & { count?: number }> = ({ size, count = 5, style }) => (
  <svg viewBox={`0 0 160 ${60 + count * 22}`} width={size} style={svgStyle(style)}>
    {Array.from({ length: count }).map((_, i) => {
      const y = 30 + (count - 1 - i) * 22;
      return (
        <g key={i}>
          <path d={`M14,${y} L14,${y + 22} A66,18 0 0 0 146,${y + 22} L146,${y} Z`} fill={P.yellowShade} stroke={P.night} strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={80} cy={y} rx={66} ry={18} fill={P.yellow} stroke={P.night} strokeWidth={6} />
        </g>
      );
    })}
  </svg>
);

// ---------- Price tag (hanging label; text from the template) ----------
export const PriceTag: React.FC<Svg & { text?: string; color?: string; textSize?: number; ip?: boolean }> = ({ size, text, color = P.paper, textSize = 64, ip = true, style }) => (
  <svg viewBox="0 0 360 170" width={size} style={svgStyle(style)}>
    {ip ? <path d="M40,85 C10,40 -10,20 -40,10" fill="none" stroke={P.night} strokeWidth={6} strokeLinecap="round" /> : null}
    <path d="M14,85 L74,22 L340,22 Q352,22 352,34 L352,136 Q352,148 340,148 L74,148 Z" fill={P.night} transform="translate(6 8)" />
    <path d="M14,85 L74,22 L340,22 Q352,22 352,34 L352,136 Q352,148 340,148 L74,148 Z" fill={color} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <circle cx={60} cy={85} r={12} fill={P.night} />
    <line x1={96} y1={40} x2={96} y2={130} stroke={P.paperShade} strokeWidth={5} strokeDasharray="10 8" />
    {text ? (
      <text x={222} y={85 + textSize * 0.34} textAnchor="middle" fontFamily={FONT.heading} fontWeight={900} fontSize={textSize} fill={P.night}>{text}</text>
    ) : null}
  </svg>
);

// ---------- "No tracker" icon: signal + red ban line ----------
export const NoTracking: React.FC<Svg> = ({ size, style }) => (
  <svg viewBox="0 0 220 220" width={size} style={svgStyle(style)}>
    <circle cx={110} cy={116} r={96} fill={P.night} />
    <circle cx={110} cy={110} r={96} fill="#FFFFFF" stroke={P.night} strokeWidth={K} />
    {/* tracker: small box + light, signal arcs on top */}
    <rect x={80} y={112} width={60} height={56} rx={14} fill={P.pink} stroke={P.night} strokeWidth={6} />
    <circle cx={110} cy={140} r={9} fill={P.yellow} stroke={P.night} strokeWidth={4} />
    {[26, 48].map((r) => (
      <path key={r} d={`M${110 - r},${104 - r * 0.15} A${r * 1.05},${r * 1.05} 0 0 1 ${110 + r},${104 - r * 0.15}`} fill="none" stroke={P.tealShade} strokeWidth={9} strokeLinecap="round" />
    ))}
    {/* ban ring */}
    <circle cx={110} cy={110} r={80} fill="none" stroke={P.red} strokeWidth={20} />
    <line x1={54} y1={54} x2={166} y2={166} stroke={P.red} strokeWidth={20} strokeLinecap="round" />
  </svg>
);

// ---------- Spray paint can (paint shop; a can instead of a gun: doesn't look like a weapon) ----------
export const SprayCan: React.FC<Svg & { t: number; color?: string; shade?: string; mist?: boolean }> = ({ size, t, color = P.pink, shade = P.pinkShade, mist = true, style }) => (
  <svg viewBox="0 0 300 340" width={size} style={svgStyle(style)}>
    {mist
      ? [0, 1, 2, 3, 4].map((i) => {
          const f = ((t * 0.8 + i * 9) % 45) / 45;
          return <circle key={i} cx={170 + f * 120} cy={70 - f * 30 + (i % 2 ? 10 : -10) * f} r={10 + f * 26} fill={i % 2 ? P.tealLight : P.pinkLight} stroke={P.night} strokeWidth={4} opacity={1 - f * 0.6} />;
        })
      : null}
    {/* cap */}
    <rect x={92} y={36} width={56} height={40} rx={8} fill={P.paper} stroke={P.night} strokeWidth={K} />
    <rect x={146} y={48} width={22} height={14} rx={4} fill={P.night} />
    <path d="M70,100 Q70,76 120,76 Q170,76 170,100 Z" fill={P.metal} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    {/* body */}
    <rect x={60} y={98} width={120} height={226} rx={22} fill={color} />
    <rect x={136} y={98} width={44} height={226} rx={18} fill={shade} />
    <rect x={60} y={160} width={120} height={84} fill={P.paper} />
    <path d="M86,214 Q100,186 120,204 Q140,222 154,190" fill="none" stroke={P.teal} strokeWidth={10} strokeLinecap="round" />
    <rect x={60} y={98} width={120} height={226} rx={22} fill="none" stroke={P.night} strokeWidth={K} />
    <line x1={60} y1={160} x2={180} y2={160} stroke={P.night} strokeWidth={5} />
    <line x1={60} y1={244} x2={180} y2={244} stroke={P.night} strokeWidth={5} />
    <path d="M74,116 L74,146" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
  </svg>
);

// ---------- Paint shop (neutral; sign without text, no brand) ----------
// Workshop with open door, half-painted car silhouette inside, paint mist, paint-drop sign over the door, paint buckets in front.
export const PaintShop: React.FC<Svg & { t: number; progress?: number }> = ({ size, t, progress = 0.55, style }) => {
  const id = useUid();
  const cut = 150 + 300 * progress;
  return (
    <svg viewBox="0 0 640 470" width={size} style={svgStyle(style)}>
      <defs>
        <clipPath id={`ba-inner-${id}`}><rect x={120} y={170} width={400} height={250} /></clipPath>
        <clipPath id={`ba-new-${id}`}><rect x={0} y={0} width={cut} height={470} /></clipPath>
      </defs>
      {/* building */}
      <path d="M30,120 L320,40 L610,120 L610,440 L30,440 Z" fill={P.sand} />
      <rect x={30} y={360} width={580} height={80} fill={P.sandShade} opacity={0.6} />
      <path d="M30,120 L320,40 L610,120 L610,440 L30,440 Z" fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <path d="M14,126 L320,28 L626,126" fill="none" stroke={P.night} strokeWidth={K + 6} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14,126 L320,28 L626,126" fill="none" stroke={P.teal} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      {/* sign: paint-drop icon (no text) */}
      <rect x={250} y={74} width={140} height={74} rx={14} fill={P.paper} stroke={P.night} strokeWidth={K} />
      <path d="M300,88 Q284,112 284,122 Q284,136 300,136 Q316,136 316,122 Q316,112 300,88 Z" fill={P.pink} stroke={P.night} strokeWidth={4} />
      <path d="M342,88 Q326,112 326,122 Q326,136 342,136 Q358,136 358,122 Q358,112 342,88 Z" fill={P.teal} stroke={P.night} strokeWidth={4} />
      {/* door opening */}
      <rect x={120} y={170} width={400} height={250} fill={P.nightLight} />
      <g clipPath={`url(#ba-inner-${id})`}>
        <rect x={120} y={170} width={400} height={40} fill={P.night} opacity={0.45} />
        {/* car silhouette: old color gray, new color pink (painted from the left) */}
        <g transform="translate(150 290)">
          <path d="M0,90 L0,60 Q0,46 18,44 L80,38 L124,6 Q132,0 146,0 L246,0 Q260,0 268,8 L310,40 L330,46 Q344,50 344,64 L344,90 Z" fill={P.gray} stroke={P.night} strokeWidth={6} strokeLinejoin="round" />
        </g>
        <g clipPath={`url(#ba-new-${id})`} transform="translate(150 290)">
          <path d="M0,90 L0,60 Q0,46 18,44 L80,38 L124,6 Q132,0 146,0 L246,0 Q260,0 268,8 L310,40 L330,46 Q344,50 344,64 L344,90 Z" fill={P.pink} stroke={P.night} strokeWidth={6} strokeLinejoin="round" />
        </g>
        <g transform="translate(150 290)">
          <path d="M100,38 L134,12 L184,12 L184,38 Z M198,12 L244,12 L276,38 L198,38 Z" fill={P.cam} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={74} cy={92} r={28} fill={P.night} />
          <circle cx={272} cy={92} r={28} fill={P.night} />
        </g>
        {/* paint mist */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const f = ((t * 0.6 + i * 8) % 48) / 48;
          return <circle key={i} cx={cut + 10 + (i % 3) * 18} cy={250 - f * 50 + i * 6} r={14 + f * 22} fill={i % 2 ? P.pinkLight : P.tealLight} opacity={0.75 * (1 - f)} />;
        })}
      </g>
      <rect x={120} y={170} width={400} height={250} fill="none" stroke={P.night} strokeWidth={K} />
      {/* rolled-up door */}
      <rect x={108} y={150} width={424} height={30} rx={10} fill={P.gray} stroke={P.night} strokeWidth={K} />
      {/* paint buckets in front */}
      {[[40, P.pink], [96, P.teal]].map(([x, color], i) => (
        <g key={i} transform={`translate(${x} ${360 + i * 10})`}>
          <path d="M0,10 L56,10 L50,74 L6,74 Z" fill={color as string} stroke={P.night} strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={28} cy={10} rx={28} ry={9} fill={P.paper} stroke={P.night} strokeWidth={6} />
          <path d="M4,12 Q28,-24 52,12" fill="none" stroke={P.night} strokeWidth={5} />
        </g>
      ))}
      <rect x={0} y={432} width={640} height={24} rx={6} fill={P.concrete} stroke={P.night} strokeWidth={K} />
    </svg>
  );
};

// ---------- Duffel bag ----------
export const Bag: React.FC<Svg & { color?: string; shade?: string }> = ({ size, color = P.pink, shade = P.pinkShade, style }) => (
  <svg viewBox="0 0 280 180" width={size} style={svgStyle(style)}>
    <ellipse cx={140} cy={166} rx={120} ry={10} fill={P.night} opacity={0.35} />
    <path d="M90,60 Q90,14 140,14 Q190,14 190,60" fill="none" stroke={P.night} strokeWidth={26} strokeLinecap="round" />
    <path d="M90,60 Q90,14 140,14 Q190,14 190,60" fill="none" stroke={P.teal} strokeWidth={13} strokeLinecap="round" />
    <path d="M30,80 Q30,52 70,52 L210,52 Q250,52 250,80 L250,132 Q250,160 220,160 L60,160 Q30,160 30,132 Z" fill={color} />
    <path d="M30,120 L250,120 L250,132 Q250,160 220,160 L60,160 Q30,160 30,132 Z" fill={shade} />
    <path d="M30,80 Q30,52 70,52 L210,52 Q250,52 250,80 L250,132 Q250,160 220,160 L60,160 Q30,160 30,132 Z" fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
    <line x1={56} y1={76} x2={224} y2={76} stroke={P.night} strokeWidth={5} strokeDasharray="10 7" />
    <rect x={208} y={70} width={20} height={16} rx={4} fill={P.metal} stroke={P.night} strokeWidth={4} />
    <rect x={40} y={88} width={34} height={56} rx={10} fill={P.paper} stroke={P.night} strokeWidth={5} />
    <rect x={206} y={88} width={34} height={56} rx={10} fill={P.paper} stroke={P.night} strokeWidth={5} />
  </svg>
);

// ---------- Store back door (no violence: door + step + lamp + bag) ----------
export const BackDoor: React.FC<Svg & { t: number; open?: number; bag?: boolean }> = ({ size, t, open = 0.25, bag = true, style }) => {
  const doorW = 170 * (1 - open * 0.7);
  return (
    <svg viewBox="0 0 520 470" width={size} style={svgStyle(style)}>
      {/* plaster wall, a few exposed bricks */}
      <rect x={10} y={20} width={500} height={410} fill={P.paper} />
      <rect x={10} y={20} width={500} height={410} fill="none" stroke={P.night} strokeWidth={K} />
      {[[40, 70], [80, 96], [400, 300], [440, 326], [56, 330]].map(([x, y], i) => <rect key={i} x={x} y={y} width={52} height={22} rx={4} fill={P.wood} stroke={P.night} strokeWidth={4} />)}
      {/* pipe */}
      <rect x={452} y={20} width={22} height={300} fill={P.concreteShade} stroke={P.night} strokeWidth={5} />
      {/* lamp + light */}
      <path d={`M190,112 L330,112 L370,${380} L150,${380} Z`} fill={P.yellow} opacity={0.18 + sway(t, 30, 0.04)} />
      <rect x={236} y={84} width={48} height={30} rx={10} fill={P.yellow} stroke={P.night} strokeWidth={5} />
      <rect x={252} y={68} width={16} height={18} fill={P.night} />
      {/* door frame + inside */}
      <rect x={175} y={130} width={170} height={270} fill={P.nightLight} stroke={P.night} strokeWidth={K} />
      {/* door leaf (wood) */}
      <rect x={175} y={130} width={doorW} height={270} fill={P.wood} />
      <rect x={175 + doorW - 26} y={130} width={26} height={270} fill={P.woodShade} />
      <rect x={175} y={130} width={doorW} height={270} fill="none" stroke={P.night} strokeWidth={K} />
      <rect x={175 + doorW * 0.18} y={156} width={doorW * 0.64} height={74} rx={8} fill={P.cam} stroke={P.night} strokeWidth={5} />
      <circle cx={175 + doorW - 24} cy={278} r={9} fill={P.metal} stroke={P.night} strokeWidth={4} />
      {/* step */}
      <rect x={150} y={398} width={220} height={30} rx={6} fill={P.concrete} stroke={P.night} strokeWidth={K} />
      {/* palm sapling in a pot */}
      <g transform="translate(46 296)">
        <path d="M10,56 L70,56 L62,116 L18,116 Z" fill={P.orange} stroke={P.night} strokeWidth={6} strokeLinejoin="round" />
        <path d="M40,56 L40,8" stroke={P.woodShade} strokeWidth={10} strokeLinecap="round" />
        {[-60, -20, 20, 60].map((a, i) => <ellipse key={i} cx={40 + Math.sin((a * Math.PI) / 180) * 28} cy={8 - Math.cos((a * Math.PI) / 180) * 14} rx={30} ry={11} fill={P.parkShade} stroke={P.night} strokeWidth={5} transform={`rotate(${a} ${40 + Math.sin((a * Math.PI) / 180) * 28} ${8 - Math.cos((a * Math.PI) / 180) * 14})`} />)}
      </g>
      <rect x={0} y={424} width={520} height={26} rx={6} fill={P.concrete} stroke={P.night} strokeWidth={K} />
      {bag ? (
        <g transform="translate(330 330) scale(0.62)">
          <ellipse cx={140} cy={166} rx={120} ry={10} fill={P.night} opacity={0.35} />
          <path d="M90,60 Q90,14 140,14 Q190,14 190,60" fill="none" stroke={P.night} strokeWidth={26} strokeLinecap="round" />
          <path d="M90,60 Q90,14 140,14 Q190,14 190,60" fill="none" stroke={P.teal} strokeWidth={13} strokeLinecap="round" />
          <path d="M30,80 Q30,52 70,52 L210,52 Q250,52 250,80 L250,132 Q250,160 220,160 L60,160 Q30,160 30,132 Z" fill={P.pink} stroke={P.night} strokeWidth={K + 2} strokeLinejoin="round" />
          <line x1={56} y1={78} x2={224} y2={78} stroke={P.night} strokeWidth={6} strokeDasharray="10 7" />
        </g>
      ) : null}
    </svg>
  );
};

// ---------- Jewelry display case ----------
export const JewelCase: React.FC<Svg & { t: number }> = ({ size, t, style }) => {
  const sparkle = (x: number, y: number, f: number) => (
    <g transform={`translate(${x} ${y}) scale(${0.5 + Math.abs(sway(t + f, 28, 0.5))})`}>
      <path d="M0,-20 L5,-5 L20,0 L5,5 L0,20 L-5,5 L-20,0 L-5,-5 Z" fill="#FFFFFF" stroke={P.night} strokeWidth={3} />
    </g>
  );
  return (
    <svg viewBox="0 0 520 420" width={size} style={svgStyle(style)}>
      {/* cabinet body */}
      <rect x={40} y={250} width={440} height={150} rx={14} fill={P.wood} />
      <rect x={40} y={350} width={440} height={50} rx={12} fill={P.woodShade} />
      <rect x={40} y={250} width={440} height={150} rx={14} fill="none" stroke={P.night} strokeWidth={K} />
      <rect x={90} y={290} width={150} height={60} rx={8} fill="none" stroke={P.woodShade} strokeWidth={6} />
      <rect x={280} y={290} width={150} height={60} rx={8} fill="none" stroke={P.woodShade} strokeWidth={6} />
      {/* cushions + jewelry */}
      <rect x={70} y={198} width={120} height={52} rx={18} fill={P.pink} stroke={P.night} strokeWidth={6} />
      <rect x={200} y={182} width={120} height={68} rx={18} fill={P.teal} stroke={P.night} strokeWidth={6} />
      <rect x={330} y={198} width={120} height={52} rx={18} fill={P.purplePastel} stroke={P.night} strokeWidth={6} />
      {/* ring */}
      <circle cx={130} cy={196} r={24} fill="none" stroke={P.night} strokeWidth={16} />
      <circle cx={130} cy={196} r={24} fill="none" stroke={P.yellow} strokeWidth={8} />
      <path d="M118,168 L130,150 L142,168 L130,178 Z" fill={P.tealLight} stroke={P.night} strokeWidth={4} strokeLinejoin="round" />
      {/* necklace */}
      <path d="M220,120 Q260,200 300,120" fill="none" stroke={P.night} strokeWidth={12} />
      <path d="M220,120 Q260,200 300,120" fill="none" stroke={P.yellow} strokeWidth={6} />
      <path d="M248,158 L272,158 L260,184 Z" fill={P.pink} stroke={P.night} strokeWidth={4} strokeLinejoin="round" />
      {/* small diamond */}
      <g transform="translate(350 128) scale(0.42)">
        <path d="M60,20 L200,20 L250,80 L130,214 L10,80 Z" fill={P.teal} />
        <path d="M10,80 L250,80 L130,214 Z" fill={P.tealShade} />
        <path d="M60,20 L200,20 L250,80 L130,214 L10,80 Z" fill="none" stroke={P.night} strokeWidth={14} strokeLinejoin="round" />
      </g>
      {/* glass dome */}
      <rect x={56} y={60} width={408} height={196} rx={16} fill={P.cam} fillOpacity={0.28} stroke={P.night} strokeWidth={K} />
      <path d="M86,80 L136,80 L96,236 L56,236 Z" fill="#FFFFFF" opacity={0.35} />
      <path d="M404,80 L424,80 L404,150 L384,150 Z" fill="#FFFFFF" opacity={0.35} />
      <rect x={46} y={44} width={428} height={24} rx={8} fill={P.woodShade} stroke={P.night} strokeWidth={6} />
      {sparkle(110, 120, 0)}
      {sparkle(318, 96, 9)}
      {sparkle(440, 200, 17)}
    </svg>
  );
};

// ---------- Checkered flag (waving) ----------
export const RaceFlag: React.FC<Svg & { t: number }> = ({ size, t, style }) => {
  const id = useUid();
  const d = sway(t, 24, 10);
  const flag = `M40,30 C100,${10 + d} 160,${50 - d} 230,${26 + d * 0.5} L230,${156 + d * 0.5} C160,${180 - d} 100,${140 + d} 40,160 Z`;
  const frameNo = 26;
  return (
    <svg viewBox="0 0 260 380" width={size} style={svgStyle(style)}>
      <defs><clipPath id={`yb-${id}`}><path d={flag} /></clipPath></defs>
      <rect x={24} y={14} width={20} height={356} rx={10} fill={P.paper} stroke={P.night} strokeWidth={K} />
      <path d={flag} fill="#FFFFFF" />
      <g clipPath={`url(#yb-${id})`}>
        {Array.from({ length: 9 }).map((_, i) =>
          Array.from({ length: 8 }).map((__, j) =>
            (i + j) % 2 ? <rect key={`${i}-${j}`} x={40 + i * frameNo} y={j * frameNo + Math.sin(i * 0.9 + t / 6) * 8} width={frameNo} height={frameNo} fill={P.night} /> : null,
          ),
        )}
      </g>
      <path d={flag} fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <circle cx={34} cy={14} r={14} fill={P.pink} stroke={P.night} strokeWidth={6} />
    </svg>
  );
};

// ---------- Race car (unbranded, low body, number roundel) ----------
export const RaceCar: React.FC<Svg & { t: number; color?: string; shade?: string; strip?: string; no?: string; speed?: number }> = ({ size, t, color = P.teal, shade = P.tealShade, strip = P.pink, no = "7", speed = 1, style }) => {
  const body = "M30,176 L30,150 Q30,132 52,128 L170,116 L236,80 Q250,72 270,72 L380,72 Q400,72 414,84 L470,118 L592,132 Q620,136 620,160 L620,176 Q620,190 604,190 L46,190 Q30,190 30,176 Z";
  const wheel = (x: number) => (
    <g transform={`rotate(${t * 16 * speed} ${x} 190)`}>
      <circle cx={x} cy={190} r={46} fill={P.night} />
      {/* filled disk rim (no spokes, no brand hints): yellow disk + inner ring + hub + shine */}
      <circle cx={x} cy={190} r={24} fill={P.yellow} stroke={P.night} strokeWidth={5} />
      <circle cx={x} cy={190} r={13} fill="none" stroke={P.night} strokeWidth={4} opacity={0.55} />
      <circle cx={x} cy={190} r={6} fill={P.night} />
      <path d={`M${x - 15},${182} A17,17 0 0 1 ${x - 3},${174}`} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.75} />
    </g>
  );
  return (
    <svg viewBox="0 0 650 250" width={size} style={svgStyle(style)}>
      <ellipse cx={325} cy={238} rx={300} ry={11} fill={P.night} opacity={0.35} />
      {/* speed lines */}
      {[110, 150].map((y, i) => <line key={y} x1={-80 - i * 30} y1={y} x2={-10} y2={y} stroke={P.paper} strokeWidth={10} strokeLinecap="round" opacity={0.8} />)}
      {/* back wing */}
      <path d="M36,128 L22,74 L92,74 L96,118" fill={shade} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <path d={body} fill={color} />
      <path d="M30,160 L620,160 L620,176 Q620,190 604,190 L46,190 Q30,190 30,176 Z" fill={shade} />
      <path d="M100,140 L600,140" stroke={strip} strokeWidth={14} />
      <path d={body} fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <path d="M250,116 L284,90 Q292,86 302,86 L380,86 Q392,86 400,92 L436,116 Z" fill={P.night} opacity={0.85} />
      <path d="M296,96 L320,96 L300,112 L278,112 Z" fill="#FFFFFF" opacity={0.6} />
      {/* number roundel */}
      <circle cx={340} cy={150} r={30} fill="#FFFFFF" stroke={P.night} strokeWidth={6} />
      <text x={340} y={166} textAnchor="middle" fontFamily={FONT.heading} fontWeight={900} fontSize={44} fill={P.night}>{no}</text>
      <rect x={596} y={140} width={22} height={16} rx={5} fill={P.yellow} stroke={P.night} strokeWidth={4} />
      {wheel(150)}
      {wheel(510)}
    </svg>
  );
};

// ---------- Airdrop crate (safeBox with parachute) ----------
export const Airdrop: React.FC<Svg & { t: number }> = ({ size, t, style }) => {
  const s = sway(t, 60, 4);
  const slice = ["M40,170 Q40,40 120,24 L150,170 Z", "M150,170 L120,24 Q200,8 280,24 L250,170 Z", "M250,170 L280,24 Q360,40 360,170 Z"];
  return (
    <svg viewBox="0 0 400 560" width={size} style={svgStyle(style)}>
      <g transform={`rotate(${s} 200 360)`}>
        {/* parachute */}
        {slice.map((d, i) => <path key={i} d={d} fill={[P.pink, P.paper, P.teal][i]} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />)}
        <path d="M40,170 Q95,196 150,170 Q200,196 250,170 Q305,196 360,170" fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
        {/* ropes */}
        {[[48, 172], [150, 176], [250, 176], [352, 172]].map(([x, y], i) => <line key={i} x1={x} y1={y} x2={i < 2 ? 140 : 260} y2={360} stroke={P.night} strokeWidth={5} />)}
        {/* safeBox */}
        <rect x={110} y={350} width={180} height={170} rx={10} fill={P.wood} />
        <rect x={110} y={470} width={180} height={50} rx={10} fill={P.woodShade} />
        {[392, 434, 476].map((y) => <line key={y} x1={110} y1={y} x2={290} y2={y} stroke={P.woodShade} strokeWidth={6} />)}
        <path d="M110,350 L290,520 M290,350 L110,520" stroke={P.woodShade} strokeWidth={10} />
        <rect x={110} y={350} width={180} height={170} rx={10} fill="none" stroke={P.night} strokeWidth={K} />
        {[[110, 350], [266, 350], [110, 496], [266, 496]].map(([x, y], i) => <rect key={i} x={x} y={y} width={24} height={24} rx={4} fill={P.metal} stroke={P.night} strokeWidth={4} />)}
        {/* marker band: channel colors */}
        <rect x={110} y={414} width={180} height={34} fill={P.teal} stroke={P.night} strokeWidth={5} />
        <circle cx={200} cy={431} r={11} fill={P.pink} stroke={P.night} strokeWidth={4} />
      </g>
    </svg>
  );
};

// ---------- Stopwatch ----------
// progress 0-1: filled slice and needle angle
export const Stopwatch: React.FC<Svg & { t: number; progress?: number }> = ({ size, t, progress = 0.35, style }) => {
  const a = progress * Math.PI * 2;
  const r = 104;
  const cx = 150;
  const cy = 196;
  const tipPoint = [cx + Math.sin(a) * r, cy - Math.cos(a) * r];
  const slice = `M${cx},${cy} L${cx},${cy - r} A${r},${r} 0 ${progress > 0.5 ? 1 : 0} 1 ${tipPoint[0].toFixed(1)},${tipPoint[1].toFixed(1)} Z`;
  const needle = progress * 360 + sway(t, 30, 1);
  return (
    <svg viewBox="0 0 300 360" width={size} style={svgStyle(style)}>
      <rect x={126} y={18} width={48} height={30} rx={8} fill={P.pink} stroke={P.night} strokeWidth={K} />
      <rect x={140} y={44} width={20} height={24} fill={P.gray} stroke={P.night} strokeWidth={5} />
      <rect x={236} y={64} width={34} height={22} rx={6} fill={P.teal} stroke={P.night} strokeWidth={6} transform="rotate(40 253 75)" />
      <circle cx={cx} cy={cy + 8} r={132} fill={P.night} />
      <circle cx={cx} cy={cy} r={132} fill={P.paper} stroke={P.night} strokeWidth={K} />
      <circle cx={cx} cy={cy} r={r + 10} fill="#FFFFFF" stroke={P.night} strokeWidth={5} />
      <path d={slice} fill={P.pinkLight} opacity={0.8} />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={cx} y1={cy - r - 4} x2={cx} y2={cy - r + (i % 3 ? 12 : 24)} stroke={P.night} strokeWidth={i % 3 ? 5 : 8} strokeLinecap="round" transform={`rotate(${i * 30} ${cx} ${cy})`} />)}
      <line x1={cx} y1={cy + 16} x2={cx} y2={cy - r + 20} stroke={P.pink} strokeWidth={10} strokeLinecap="round" transform={`rotate(${needle} ${cx} ${cy})`} />
      <circle cx={cx} cy={cy} r={14} fill={P.night} />
    </svg>
  );
};

// ---------- Paper map piece (island / coast; illustrative, not to scale) ----------
// Coordinates 0-1 (relative to map width/height). Not the real game map; region names are not written (verdicts come from data and are optional).
// coast: the sea edge. islands: small islands in the sea. route: pink route (dark outline + white dashed center line), flag pin at the end.
export type MapOptions = {
  coast?: "left" | "right" | "bottom";
  islands?: boolean;
  pin?: [number, number];
  route?: [number, number][];
  beginning?: boolean; // teal "you" dot at the start of the route
  verdicts?: { text: string; x: number; y: number }[]; // faded region labels (names verified by a source)
  star?: [number, number][]; // small "mystery" marks (rings with question marks)
  // mode "island": only sea + one main island + two islets (no street grid, park or other buildings). building: the ONE building icon on the main island (0-1).
  // The main island's north tip is at y≈0.28 (x 0.6); for the dot in the north, building ≈ [0.6, 0.33].
  mod?: "city" | "island";
  building?: [number, number];
};
export const PaperMapPiece: React.FC<{ widthPx: number; heightPx: number; t: number; settings: MapOptions }> = ({ widthPx: W, heightPx: H, t, settings }) => {
  const id = useUid();
  const coast = settings.coast ?? "left";
  const d = sway(t, 60, 4);
  // land border
  const land =
    coast === "left"
      ? `M${W * 0.3},-20 C${W * 0.22},${H * 0.25} ${W * 0.34},${H * 0.45} ${W * 0.26},${H * 0.62} C${W * 0.2},${H * 0.8} ${W * 0.3},${H * 0.92} ${W * 0.24},${H + 20} L${W + 20},${H + 20} L${W + 20},-20 Z`
      : coast === "right"
        ? `M${W * 0.7},-20 C${W * 0.78},${H * 0.25} ${W * 0.66},${H * 0.45} ${W * 0.74},${H * 0.62} C${W * 0.8},${H * 0.8} ${W * 0.7},${H * 0.92} ${W * 0.76},${H + 20} L-20,${H + 20} L-20,-20 Z`
        : `M-20,${H * 0.72} C${W * 0.2},${H * 0.64} ${W * 0.4},${H * 0.8} ${W * 0.6},${H * 0.7} C${W * 0.78},${H * 0.62} ${W * 0.9},${H * 0.76} ${W + 20},${H * 0.68} L${W + 20},-20 L-20,-20 Z`;
  const islands =
    coast === "left"
      ? [[0.1, 0.3, 0.07], [0.12, 0.78, 0.05]]
      : coast === "right"
        ? [[0.9, 0.28, 0.07], [0.88, 0.8, 0.05]]
        : [[0.25, 0.88, 0.06], [0.72, 0.9, 0.05]];
  const island = (x: number, y: number, r: number, i: number) => {
    const cx = x * W;
    const cy = y * H;
    const rr = r * W;
    return <path key={i} d={`M${cx - rr},${cy} C${cx - rr},${cy - rr * 0.8} ${cx + rr * 0.6},${cy - rr} ${cx + rr},${cy - rr * 0.2} C${cx + rr * 1.2},${cy + rr * 0.6} ${cx - rr * 0.2},${cy + rr * 0.9} ${cx - rr},${cy} Z`} fill={P.sand} stroke={P.night} strokeWidth={6} />;
  };
  const route = (settings.route ?? []).map(([x, y]) => [x * W, y * H] as const);
  const routePath = route.length > 1 ? route.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ") : "";
  const pin = settings.pin ?? (route.length ? [route[route.length - 1][0] / W, route[route.length - 1][1] / H] : undefined);
  const pinSize = Math.round(Math.min(W, H) * 0.2);
  const islandMode = settings.mod === "island";
  // island mode: main island (north tip y 0.3) + two small islets (below the north tip)
  const mainIsland = `M${W * 0.6},${H * 0.28} C${W * 0.68},${H * 0.27} ${W * 0.7},${H * 0.36} ${W * 0.68},${H * 0.42} C${W * 0.7},${H * 0.44} ${W * 0.76},${H * 0.47} ${W * 0.75},${H * 0.55} C${W * 0.74},${H * 0.62} ${W * 0.8},${H * 0.66} ${W * 0.77},${H * 0.74} C${W * 0.74},${H * 0.84} ${W * 0.64},${H * 0.88} ${W * 0.56},${H * 0.86} C${W * 0.5},${H * 0.85} ${W * 0.44},${H * 0.88} ${W * 0.4},${H * 0.82} C${W * 0.36},${H * 0.76} ${W * 0.42},${H * 0.7} ${W * 0.44},${H * 0.64} C${W * 0.46},${H * 0.56} ${W * 0.4},${H * 0.5} ${W * 0.46},${H * 0.44} C${W * 0.5},${H * 0.4} ${W * 0.54},${H * 0.38} ${W * 0.55},${H * 0.34} C${W * 0.53},${H * 0.31} ${W * 0.54},${H * 0.28} ${W * 0.6},${H * 0.28} Z`;
  const islet = (x: number, y: number, rx: number, ry: number, i: number) => (
    <path key={i} d={`M${W * (x - rx)},${H * y} C${W * (x - rx)},${H * (y - ry)} ${W * (x + rx * 0.7)},${H * (y - ry * 1.1)} ${W * (x + rx)},${H * (y - ry * 0.1)} C${W * (x + rx * 1.1)},${H * (y + ry)} ${W * (x - rx * 0.3)},${H * (y + ry * 1.1)} ${W * (x - rx)},${H * y} Z`} fill={P.paper} stroke={P.night} strokeWidth={6} />
  );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ display: "block", overflow: "visible" }}>
      <defs>
        <pattern id={`pmap-texture-${id}`} width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.3" fill={P.paperShade} opacity="0.7" /></pattern>
        <clipPath id={`pmap-land-${id}`}><path d={land} /></clipPath>
        <clipPath id={`pmap-island-${id}`}><path d={mainIsland} /></clipPath>
        <clipPath id={`pmap-frameBox-${id}`}><rect x={0} y={0} width={W} height={H} rx={22} /></clipPath>
      </defs>
      <g clipPath={`url(#pmap-frameBox-${id})`}>
        <rect width={W} height={H} fill={P.sea} />
        {Array.from({ length: 10 }).map((_, i) => (
          <path key={i} d={`M${((i * 173) % W) + (i % 2) * 30},${40 + ((i * 97) % (H - 60)) + d} q18,-12 36,0 t36,0`} fill="none" stroke={P.seaShade} strokeWidth={5} strokeLinecap="round" />
        ))}
        {islandMode ? (
          <g>
            {/* shallow water halo + dashed outer coastline (characterful coast, illustrative) */}
            <path d={mainIsland} fill="none" stroke="#FFFFFF" strokeWidth={54} strokeLinejoin="round" opacity={0.35} />
            <path d={mainIsland} fill="none" stroke={P.seaShade} strokeWidth={30} strokeLinejoin="round" strokeDasharray="4 16" strokeLinecap="round" opacity={0.9} />
            {/* small pier in the west */}
            <g transform={`translate(${W * 0.44} ${H * 0.6})`}>
              <rect x={-74} y={-9} width={80} height={18} rx={4} fill={P.wood} stroke={P.night} strokeWidth={5} />
              {[-62, -40, -18].map((x) => <line key={x} x1={x} y1={-9} x2={x} y2={9} stroke={P.woodShade} strokeWidth={4} />)}
            </g>
            <path d={mainIsland} fill={P.paper} />
            <path d={mainIsland} fill={`url(#pmap-texture-${id})`} />
            <g clipPath={`url(#pmap-island-${id})`}>
              {/* beach strip (along the coast, inside) */}
              <path d={mainIsland} fill="none" stroke={P.sand} strokeWidth={34} strokeLinejoin="round" />
              {/* soft green patches (away from the building and the label) */}
              <ellipse cx={W * 0.68} cy={H * 0.5} rx={W * 0.03} ry={H * 0.035} fill={P.park} stroke={P.parkShade} strokeWidth={4} />
              <ellipse cx={W * 0.53} cy={H * 0.79} rx={W * 0.04} ry={H * 0.03} fill={P.park} stroke={P.parkShade} strokeWidth={4} />
            </g>
            <path d={mainIsland} fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
            {islet(0.86, 0.66, 0.045, 0.05, 0)}
            {islet(0.36, 0.9, 0.04, 0.04, 1)}
            {settings.building ? (
              <g transform={`translate(${settings.building[0] * W} ${settings.building[1] * H}) scale(1.25)`}>
                <rect x={-44} y={-30} width={88} height={56} rx={6} fill={P.concrete} stroke={P.night} strokeWidth={6} />
                <rect x={-52} y={-40} width={104} height={16} rx={5} fill={P.woodShade} stroke={P.night} strokeWidth={6} />
                <rect x={-26} y={-6} width={52} height={32} fill={P.tealLight} stroke={P.night} strokeWidth={5} />
                <line x1={-26} y1={6} x2={26} y2={6} stroke={P.tealShade} strokeWidth={4} />
                <line x1={-26} y1={16} x2={26} y2={16} stroke={P.tealShade} strokeWidth={4} />
              </g>
            ) : null}
          </g>
        ) : null}
        {!islandMode && settings.islands !== false ? islands.map(([x, y, r], i) => island(x, y, r, i)) : null}
        {islandMode ? null : <>
        <g clipPath={`url(#pmap-land-${id})`}>
          <rect width={W} height={H} fill={P.paper} />
          <rect width={W} height={H} fill={`url(#pmap-texture-${id})`} />
          <path d={`M${W * 0.55},${H * 0.12} C${W * 0.62},${H * 0.06} ${W * 0.74},${H * 0.1} ${W * 0.74},${H * 0.2} C${W * 0.74},${H * 0.3} ${W * 0.6},${H * 0.32} ${W * 0.55},${H * 0.26} C${W * 0.5},${H * 0.2} ${W * 0.5},${H * 0.16} ${W * 0.55},${H * 0.12} Z`} fill={P.park} stroke={P.parkShade} strokeWidth={5} />
          <path d={`M${W * 0.4},${H * 0.7} C${W * 0.46},${H * 0.64} ${W * 0.56},${H * 0.68} ${W * 0.55},${H * 0.76} C${W * 0.54},${H * 0.84} ${W * 0.44},${H * 0.84} ${W * 0.4},${H * 0.8} C${W * 0.37},${H * 0.76} ${W * 0.37},${H * 0.73} ${W * 0.4},${H * 0.7} Z`} fill={P.park} stroke={P.parkShade} strokeWidth={5} />
          <g transform={`rotate(-6 ${W / 2} ${H / 2})`} stroke={P.street} strokeLinecap="round" fill="none" opacity={0.5}>
            {Array.from({ length: 7 }).map((_, i) => <line key={`y${i}`} x1={-60} y1={H * 0.08 + i * H * 0.15} x2={W + 60} y2={H * 0.08 + i * H * 0.15} strokeWidth={i % 3 === 1 ? 9 : 4} />)}
            {Array.from({ length: 8 }).map((_, i) => <line key={`x${i}`} x1={W * 0.12 + i * W * 0.13} y1={-60} x2={W * 0.12 + i * W * 0.13} y2={H + 60} strokeWidth={i % 3 === 2 ? 9 : 4} />)}
          </g>
        </g>
        <path d={land} fill="none" stroke={P.night} strokeWidth={K} />
        </>}
        {/* fold marks */}
        <g opacity={0.45}>
          <line x1={W / 3} y1={0} x2={W / 3} y2={H} stroke={P.paperShade} strokeWidth={6} />
          <line x1={(W * 2) / 3} y1={0} x2={(W * 2) / 3} y2={H} stroke={P.paperShade} strokeWidth={6} />
          <line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke={P.paperShade} strokeWidth={6} />
        </g>
        {(settings.verdicts ?? []).map((e, i) => (
          islandMode ? (
            // in island mode the label is written above the island; words below (the island is narrow)
            <text key={i} x={e.x * W} y={e.y * H} textAnchor="middle" fontFamily={FONT.text} fontWeight={900} fontSize={34} letterSpacing={4} fill={P.night} stroke={P.paper} strokeWidth={10} strokeLinejoin="round" style={{ paintOrder: "stroke" }}>
              {upper(e.text).split(" ").map((k, j) => <tspan key={j} x={e.x * W} dy={j ? 40 : 0}>{k}</tspan>)}
            </text>
          ) : (
            <text key={i} x={e.x * W} y={e.y * H} textAnchor="middle" fontFamily={FONT.text} fontWeight={800} fontSize={30} letterSpacing={6} fill={P.street} opacity={0.85}>{upper(e.text)}</text>
          )
        ))}
        {(settings.star ?? []).map(([x, y], i) => (
          <g key={i}>
            <circle cx={x * W} cy={y * H} r={30} fill={P.paper} stroke={P.night} strokeWidth={5} strokeDasharray="10 7" />
            <text x={x * W} y={y * H + 15} textAnchor="middle" fontFamily={FONT.heading} fontWeight={900} fontSize={44} fill={P.pink}>?</text>
          </g>
        ))}
        {routePath ? (
          <g>
            <path d={routePath} fill="none" stroke={P.night} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
            <path d={routePath} fill="none" stroke={P.pink} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
            <path d={routePath} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="14 14" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : null}
        {settings.beginning !== false && route.length ? (
          <g>
            <circle cx={route[0][0]} cy={route[0][1]} r={22} fill={P.teal} stroke={P.night} strokeWidth={K} />
            <circle cx={route[0][0]} cy={route[0][1]} r={8} fill={P.night} />
          </g>
        ) : null}
        {/* compass (N = north) */}
        <g transform={`translate(${coast === "right" ? W - 74 : coast === "bottom" ? W - 74 : 74} ${coast === "bottom" ? H - 74 : 100})`}>
          <circle r={40} fill={P.paper} stroke={P.night} strokeWidth={5} />
          <path d="M0,-30 L10,0 L0,30 L-10,0 Z" fill={P.teal} stroke={P.night} strokeWidth={4} strokeLinejoin="round" />
          <path d="M0,-30 L10,0 L-10,0 Z" fill={P.pink} stroke={P.night} strokeWidth={4} strokeLinejoin="round" />
          <text y={-46} textAnchor="middle" fontFamily={FONT.heading} fontWeight={900} fontSize={30} fill={P.night}>N</text>
        </g>
      </g>
      <rect x={0} y={0} width={W} height={H} rx={22} fill="none" stroke={P.night} strokeWidth={K} />
      {/* flag pin (Leonida Guide) */}
      {pin ? (
        <g transform={`translate(${pin[0] * W - pinSize * 0.29} ${pin[1] * H - pinSize * 1.28}) scale(${pinSize / 160})`}>
          <ellipse cx={46} cy={204} rx={44} ry={14} fill="none" stroke={P.pink} strokeWidth={6} opacity={0.8} />
          <ellipse cx={46} cy={204} rx={26} ry={9} fill={P.night} opacity={0.35} />
          <rect x={38} y={20} width={16} height={186} rx={8} fill={P.paper} stroke={P.night} strokeWidth={K} />
          <path d={`M54,34 C90,${24 + d} 120,${48 - d} 152,40 L152,112 C120,${120 - d} 90,${96 + d} 54,106 Z`} fill={P.pink} />
          <path d={`M54,72 C90,${66 + d} 120,${84 - d} 152,78 L152,112 C120,${120 - d} 90,${96 + d} 54,106 Z`} fill={P.teal} />
          <path d={`M54,34 C90,${24 + d} 120,${48 - d} 152,40 L152,112 C120,${120 - d} 90,${96 + d} 54,106 Z`} fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
          <circle cx={46} cy={18} r={14} fill={P.yellow} stroke={P.night} strokeWidth={6} />
        </g>
      ) : null}
    </svg>
  );
};

export const DRAWING_LIST_GUIDE = [
  "GarageDoor", "QuestionMark", "Flashlight", "CoveredFrame", "Coin", "MoneyPile", "PriceTag", "NoTracking", "SprayCan", "PaintShop",
  "Bag", "BackDoor", "JewelCase", "RaceFlag", "RaceCar", "Airdrop", "Stopwatch", "PaperMapPiece",
] as const;
