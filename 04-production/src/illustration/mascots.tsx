// Leo (flamingo) and Nida (baby crocodile): 2D versions of the visual-kit/mascots SVGs adapted to the illustration language.
// Same colors and accessories (Leo: pink, backwards cap, glasses; Nida: teal, orange headphones), thick dark outline, one-tone shadow.
// Both are animal figures; they don't resemble the game's human characters.
// Parts: blinking (crop 0-1), mouth (mouth 0-1, voice amplitude), wing/arm (arm 0-1: 0 rest, 1 pointing/waving).
import React from "react";
import { K, P } from "./base";

// armAngle: if given, the wing/arm rotates to exactly this angle (degrees; the engine computes it for pointing). extend 0-1: the arm stretches while pointing.
export type MascotPose = { mouth: number; crop: number; arm: number; shaking?: number; armAngle?: number; extend?: number };

const THICK = (color: string, d: string, stay: number) => (
  <>
    <path d={d} fill="none" stroke={P.night} strokeWidth={stay + K * 2} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={stay} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

export const Leo2D: React.FC<{ size: number; pose: MascotPose }> = ({ size, pose }) => {
  const wing = pose.armAngle ?? -pose.arm * 70 + (pose.shaking ?? 0);
  const wingSpread = 1 + 0.22 * (pose.extend ?? 0);
  // wing (rotates from the shoulder)
  const drawWing = (
      <g transform={`rotate(${wing} 168 204) translate(168 204) scale(${wingSpread}) translate(-168 -204)`}>
        <path d="M168,204 C120,190 76,206 66,236 C110,256 150,246 176,222 Z" fill={P.pinkLight} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
        <path d="M84,232 C110,240 140,236 160,224" fill="none" stroke={P.pink} strokeWidth={6} strokeLinecap="round" />
      </g>
  );
  const eye = 1 - pose.crop * 0.9;
  return (
    <svg viewBox="0 0 320 420" width={size} style={{ overflow: "visible", display: "block" }}>
      <ellipse cx={150} cy={404} rx={86} ry={11} fill={P.night} opacity={0.4} />
      {/* legs */}
      {THICK(P.pinkShade, "M130,276 L126,340 L134,398", 11)}
      {THICK(P.pinkShade, "M162,276 L176,334 L158,360 L164,398", 11)}
      <path d="M112,398 L150,394 L152,404 L110,406 Z" fill={P.pinkShade} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
      <path d="M146,398 L184,394 L186,404 L144,406 Z" fill={P.pinkShade} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
      {/* tail */}
      <path d="M58,218 L12,196 L26,236 L64,246 Z" fill={P.pinkShade} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      {/* body */}
      <ellipse cx={140} cy={226} rx={92} ry={66} fill={P.pink} />
      <path d="M50,236 Q60,292 140,292 Q220,292 230,236 Q200,270 140,268 Q80,268 50,236 Z" fill={P.pinkShade} />
      <ellipse cx={140} cy={226} rx={92} ry={66} fill="none" stroke={P.night} strokeWidth={K} />
      {/* neck */}
      {THICK(P.pink, "M196,200 C236,176 222,138 200,120 C180,104 186,82 206,72", 34)}
      <path d="M210,196 C240,170 226,142 208,124" fill="none" stroke={P.pinkLight} strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      {(pose.extend ?? 0) > 0.01 ? null : drawWing}
      {/* head */}
      <circle cx={212} cy={66} r={50} fill={P.pink} />
      <path d="M166,82 A50,50 0 0 0 258,86 Q212,110 166,82 Z" fill={P.pinkShade} />
      <circle cx={212} cy={66} r={50} fill="none" stroke={P.night} strokeWidth={K} />
      <circle cx={196} cy={86} r={10} fill={P.pinkLight} opacity={0.8} />
      {/* eye */}
      <g transform={`translate(226 60) scale(1 ${eye}) translate(-226 -60)`}>
        <ellipse cx={226} cy={60} rx={15} ry={17} fill="#FFFFFF" stroke={P.night} strokeWidth={5} />
        <circle cx={231} cy={62} r={8} fill={P.night} />
        <circle cx={234} cy={58} r={3} fill="#FFFFFF" />
      </g>
      {/* beak: top fixed, bottom opens with the mouth */}
      <g transform={`rotate(${pose.mouth * 22} 250 84)`}>
        <path d="M250,84 L300,92 Q310,96 306,108 L290,112 Q266,100 250,96 Z" fill={P.night} stroke={P.night} strokeWidth={4} strokeLinejoin="round" />
      </g>
      <path d="M248,62 Q290,60 316,86 Q320,98 306,100 L292,92 Q270,84 252,88 Z" fill={P.cream} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <path d="M294,72 Q316,82 316,98 L304,98 Q300,86 288,80 Z" fill={P.night} />
      {/* backwards cap with glasses pushed up on it */}
      <path d="M166,46 Q172,8 216,8 Q252,10 258,40 Q214,30 166,46 Z" fill={P.orange} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <path d="M170,44 L124,52 Q120,62 130,64 L176,56 Z" fill={P.orangeShade} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <circle cx={214} cy={8} r={7} fill={P.teal} stroke={P.night} strokeWidth={4} />
      <g>
        <rect x={196} y={24} width={30} height={18} rx={8} fill={P.teal} stroke={P.night} strokeWidth={5} />
        <rect x={230} y={26} width={26} height={16} rx={7} fill={P.teal} stroke={P.night} strokeWidth={5} />
        <line x1={226} y1={32} x2={230} y2={32} stroke={P.night} strokeWidth={5} />
      </g>
      {/* while pointing the wing is drawn in front of the head and neck */}
      {(pose.extend ?? 0) > 0.01 ? drawWing : null}
    </svg>
  );
};

export const Nida2D: React.FC<{ size: number; pose: MascotPose }> = ({ size, pose }) => {
  const arm = pose.armAngle ?? -pose.arm * 110 + (pose.shaking ?? 0);
  // while pointing the arm straightens and stretches (outline thickness stays the same)
  const u = pose.extend ?? 0;
  const uz = 1 + 0.9 * u;
  const ux = 228 + 30 * uz;
  const uy = 258 + 54 * uz;
  const kx = 262 + ((228 + ux) / 2 - 262) * u;
  const ky = 280 + ((258 + uy) / 2 - 280) * u;
  const armPath = `M228,258 Q${kx},${ky} ${ux},${uy}`;
  // right arm (pointing / waving)
  const drawArm = (
    <g transform={`rotate(${arm} 228 258)`}>
      <path d={armPath} fill="none" stroke={P.night} strokeWidth={30 + K * 2} strokeLinecap="round" />
      <path d={armPath} fill="none" stroke={P.teal} strokeWidth={30} strokeLinecap="round" />
    </g>
  );

  const eye = 1 - pose.crop * 0.9;
  const jaw = pose.mouth * 16;
  return (
    <svg viewBox="0 0 340 420" width={size} style={{ overflow: "visible", display: "block" }}>
      <ellipse cx={160} cy={404} rx={110} ry={11} fill={P.night} opacity={0.4} />
      {/* tail */}
      <path d="M92,330 C40,344 14,372 4,400 C50,392 90,380 120,362 Z" fill={P.tealShade} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      {/* feet */}
      <rect x={106} y={350} width={50} height={52} rx={18} fill={P.tealShade} stroke={P.night} strokeWidth={K} />
      <rect x={176} y={350} width={50} height={52} rx={18} fill={P.tealShade} stroke={P.night} strokeWidth={K} />
      {/* body */}
      <path d="M86,300 Q84,206 166,200 Q246,206 244,300 Q240,372 166,372 Q90,372 86,300 Z" fill={P.teal} />
      <path d="M86,300 Q90,372 166,372 Q240,372 244,300 Q226,346 166,348 Q104,346 86,300 Z" fill={P.tealShade} />
      <path d="M86,300 Q84,206 166,200 Q246,206 244,300 Q240,372 166,372 Q90,372 86,300 Z" fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      {/* belly */}
      <path d="M126,250 Q166,236 206,250 Q214,310 196,346 Q166,356 136,346 Q118,310 126,250 Z" fill={P.cream} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />
      {[276, 302, 326].map((y) => <line key={y} x1={134} y1={y} x2={198} y2={y} stroke={P.tealLight} strokeWidth={5} strokeLinecap="round" />)}
      {/* left arm (fixed) */}
      <path d="M98,262 Q68,288 80,316" fill="none" stroke={P.night} strokeWidth={30 + K * 2} strokeLinecap="round" />
      <path d="M98,262 Q68,288 80,316" fill="none" stroke={P.teal} strokeWidth={30} strokeLinecap="round" />
      {(pose.extend ?? 0) > 0.01 ? null : drawArm}
      {/* back spikes */}
      {[[96, 190], [120, 176]].map(([x, y], i) => <path key={i} d={`M${x},${y} l14,-22 l14,22 Z`} fill={P.tealShade} stroke={P.night} strokeWidth={5} strokeLinejoin="round" />)}
      {/* lower jaw */}
      <path d="M120,168 Q120,214 170,214 L300,206 Q324,204 322,184 L318,168 Z" fill={P.tealShade} stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
      <path d="M150,172 L306,170 L304,186 Q250,196 160,194 Z" fill={P.red} opacity={pose.mouth > 0.05 ? 0.85 : 0} />
      {/* upper jaw + head (opens upward with the mouth) */}
      <g transform={`rotate(${-jaw} 132 160)`}>
        <path d="M100,150 Q92,70 170,62 Q230,58 246,104 L310,118 Q336,124 332,150 Q330,170 306,172 L130,174 Q104,172 100,150 Z" fill={P.teal} />
        <path d="M100,150 Q104,172 130,174 L306,172 Q330,170 332,150 Q300,160 200,158 Q130,160 100,150 Z" fill={P.tealShade} />
        <path d="M100,150 Q92,70 170,62 Q230,58 246,104 L310,118 Q336,124 332,150 Q330,170 306,172 L130,174 Q104,172 100,150 Z" fill="none" stroke={P.night} strokeWidth={K} strokeLinejoin="round" />
        {/* teeth */}
        {[200, 236, 272].map((x) => <path key={x} d={`M${x},172 l8,14 l8,-14 Z`} fill="#FFFFFF" stroke={P.night} strokeWidth={4} strokeLinejoin="round" />)}
        <circle cx={306} cy={130} r={5} fill={P.night} />
        <circle cx={290} cy={128} r={5} fill={P.night} />
        {/* eye bumps */}
        {[[150, 70], [196, 64]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={28} fill={P.teal} stroke={P.night} strokeWidth={K} />
            <g transform={`translate(${x} ${y}) scale(1 ${eye}) translate(${-x} ${-y})`}>
              <circle cx={x} cy={y} r={17} fill="#FFFFFF" stroke={P.night} strokeWidth={4} />
              <circle cx={x + 5} cy={y + 2} r={8} fill={P.night} />
              <circle cx={x + 8} cy={y - 2} r={3} fill="#FFFFFF" />
            </g>
          </g>
        ))}
        {/* headphones */}
        <path d="M116,120 Q108,28 176,26 Q236,26 238,90" fill="none" stroke={P.night} strokeWidth={16 + K * 2} strokeLinecap="round" />
        <path d="M116,120 Q108,28 176,26 Q236,26 238,90" fill="none" stroke={P.orange} strokeWidth={16} strokeLinecap="round" />
        <rect x={96} y={104} width={44} height={56} rx={16} fill={P.orange} stroke={P.night} strokeWidth={K} />
        <rect x={104} y={116} width={20} height={32} rx={8} fill={P.orangeShade} />
        <circle cx={128} cy={132} r={5} fill={P.pink} />
      </g>
      {/* while pointing the arm is drawn in front of the head */}
      {(pose.extend ?? 0) > 0.01 ? drawArm : null}
    </svg>
  );
};
