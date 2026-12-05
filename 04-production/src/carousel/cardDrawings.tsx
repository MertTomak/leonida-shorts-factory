// Carousel illustration style: the card's main illustration (drawing name → artwork).
// Each artwork is drawn into a 984x600 design box; the card scales and centers it into the remaining area.
// Rule: one main object + at most 2 helper objects; no text (price/number come from drawingOptions, from the template). No weapons, masked figures or brands.
import React from "react";
import type { DrawingOptions } from "../types";
import { Car, Cloud, Safe, Monitor, CashStack, GuideGamepad, Phone, Magnifier, Diamond } from "../illustration/drawings";
import {
  BackDoor, PaintShop, SprayCan, Flashlight, PriceTag, GarageDoor, Airdrop, PaperMapPiece, Stopwatch, Coin, JewelCase,
  CoveredFrame, MoneyPile, QuestionMark, NoTracking, RaceCar, RaceFlag,
} from "../illustration/drawingsGuide";
import { HiddenCar, Confetti, CodeLock } from "../illustration/drawingsCars";
import { BoostBadge, Moon, HornedThrone, Speaker, Campfire, Minibus, ExamTable, HealthBar, TShirt, Ufo, Alien, SleepZ, GreenPortal } from "../illustration/drawingsMystery";
import { P, HARD_SHADOW } from "../illustration/base";
import { Mascot } from "../cheat/CheatIllustration";

export const DRAWING_BOX = { width: 984, size: 600 } as const;
const T = 14; // still frame: a fixed moment for slightly animated parts

const Y: React.FC<{ x: number; y: number; angle?: number; shade?: boolean; children: React.ReactNode }> = ({ x, y, angle = 0, shade = true, children }) => (
  <div style={{ position: "absolute", left: x, top: y, rotate: `${angle}deg`, filter: shade ? HARD_SHADOW : undefined }}>{children}</div>
);
// Sparkle (small four-pointed star)
const Sparkle: React.FC<{ x: number; y: number; r?: number; color?: string }> = ({ x, y, r = 22, color = "#FFFFFF" }) => (
  <svg width={r * 2} height={r * 2} viewBox="-24 -24 48 48" style={{ position: "absolute", left: x - r, top: y - r, overflow: "visible" }}>
    <path d="M0,-22 L6,-6 L22,0 L6,6 L0,22 L-6,6 L-22,0 L-6,-6 Z" fill={color} stroke={P.night} strokeWidth={3.5} strokeLinejoin="round" />
  </svg>
);

type Artwork = React.FC<{ a: DrawingOptions }>;

export const CARD_DRAWINGS: Record<string, Artwork> = {
  // ---------- mystery ----------
  "garage-hidden": () => (
    <>
      <Y x={150} y={50}><GarageDoor size={640} t={T} open={0} hidden /></Y>
      <Y x={70} y={20} angle={-10}><QuestionMark size={120} color={P.pink} /></Y>
      <Y x={760} y={330} angle={-14}><Magnifier size={210} /></Y>
    </>
  ),
  "garage-open": ({ a }) => (
    <>
      <Y x={172} y={50}><GarageDoor size={640} t={T} open={a.open ?? 1} hidden /></Y>
      <Sparkle x={420} y={230} r={26} color={P.yellow} />
      <Sparkle x={590} y={200} r={18} />
      <Sparkle x={500} y={300} r={14} color={P.yellow} />
    </>
  ),
  mystery: () => (
    <>
      <Y x={10} y={300}><Flashlight size={560} t={T} /></Y>
      <Y x={470} y={30} angle={8}><QuestionMark size={220} color={P.teal} /></Y>
      <Y x={720} y={250} angle={12}><Magnifier size={230} /></Y>
      <Sparkle x={420} y={80} r={20} color={P.yellow} />
    </>
  ),
  "flashlight": () => (
    <>
      <Y x={10} y={150}><Flashlight size={820} t={T} /></Y>
      <Y x={700} y={200} angle={6}><QuestionMark size={130} color={P.pink} /></Y>
    </>
  ),
  "covered-frame": ({ a }) => (
    <>
      <Y x={292} y={0}><CoveredFrame size={400} t={T} tarp={a.tarp ?? 0.72} /></Y>
      <Y x={720} y={340} angle={-12}><Magnifier size={190} /></Y>
      <Y x={110} y={120} angle={-8}><QuestionMark size={110} color={P.teal} /></Y>
    </>
  ),
  "island-map": ({ a }) => (
    <Y x={42} y={20} angle={-1.5}>
      <PaperMapPiece widthPx={900} heightPx={560} t={T} settings={a.map ?? { coast: "left", islands: true, route: [[0.42, 0.85], [0.55, 0.6], [0.7, 0.55], [0.78, 0.32]] }} />
    </Y>
  ),
  // hidden garage door left ajar; lantern light spilling out of the gap at the bottom (nothing inside is visible)
  "garage-ajar": () => (
    <>
      <Y x={212} y={0}><GarageDoor size={560} t={T} open={0.2} hidden /></Y>
      <svg width={984} height={600} viewBox="0 0 984 600" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="ga-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFF4B8" stopOpacity="0.95" />
            <stop offset="1" stopColor="#FFF4B8" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <path d="M322,376 L662,376 L940,600 L44,600 Z" fill="url(#ga-light)" />
        <path d="M322,376 L44,600 M662,376 L940,600" stroke={P.yellow} strokeWidth={5} strokeDasharray="14 12" opacity={0.9} />
      </svg>
      <Sparkle x={150} y={110} r={20} color={P.yellow} />
      <Sparkle x={850} y={80} r={16} />
    </>
  ),
  // frame fully covered with a cloth (inside not visible) + big question mark
  "covered-frame-question": () => (
    <>
      <Y x={150} y={0}><CoveredFrame size={420} t={T} tarp={1} /></Y>
      <Y x={640} y={60} angle={10}><QuestionMark size={250} color={P.teal} /></Y>
    </>
  ),
  // flashlight beam falls on a closed garage door; Leo holds the flashlight from the corner (small)
  "garage-lantern": () => (
    <>
      <Y x={540} y={150}><GarageDoor size={420} t={T} open={0} hidden /></Y>
      <Y x={200} y={250} shade={false}><Flashlight size={540} t={T} /></Y>
      <Mascot who="leo" x={20} y={250} size={250} dir={1} t={4} pointer={[300, 330]} pointerW={1} />
    </>
  ),
  // magnifier + question mark inside the lens
  "magnifier-question": () => (
    <>
      <Y x={10} y={0}><div style={{ scale: "-1 1" }}><Magnifier size={540} /></div></Y>
      <Y x={260} y={70} shade={false}><QuestionMark size={200} color={P.pink} /></Y>
    </>
  ),
  // ---------- money (Leonida Guide stack: teal banknote + pink band; no green money background) ----------
  "money-stack": () => (
    <>
      <Y x={172} y={40}><CashStack size={640} tiers={4} color={P.tealLight} shade={P.tealShade} band={P.pinkLight} /></Y>
      <Y x={10} y={330} angle={-12}><Coin size={200} /></Y>
      <Y x={790} y={20} angle={12}><Coin size={180} /></Y>
    </>
  ),
  "money-tick": () => (
    <>
      <Y x={322} y={40}><Coin size={340} /></Y>
      <svg width={200} height={200} viewBox="0 0 200 200" style={{ position: "absolute", left: 600, top: 250, overflow: "visible", filter: HARD_SHADOW }}>
        <circle cx={100} cy={100} r={86} fill={P.teal} stroke={P.night} strokeWidth={10} />
        <path d="M52,104 L88,140 L152,66" fill="none" stroke={P.night} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M52,104 L88,140 L152,66" fill="none" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  ),
  // unbranded car + empty price tag swinging on its door (amount goes on the sticker)
  "car-sale": () => (
    <>
      <Y x={90} y={200}><Car size={800} t={T} color={P.pink} shade={P.pinkShade} speed={0} /></Y>
      <Y x={574} y={372} angle={24}><PriceTag size={250} color={P.paper} /></Y>
    </>
  ),
  // crossed-out tracking device (big) + a neutral, sign-less paint shop and a spray can next to it
  "tracking-paint": () => (
    <>
      <Y x={30} y={60}><NoTracking size={380} /></Y>
      <Y x={440} y={110}><PaintShop size={480} t={T} progress={0.55} /></Y>
      <Y x={880} y={360} angle={12}><SprayCan size={110} t={T} mist={false} /></Y>
    </>
  ),
  // race flag + unbranded race car, slightly dented front bumper (no crash/fire)
  "demolition-derby": () => (
    <>
      <Y x={190} y={280}><RaceCar size={740} t={T} no="" speed={0} color={P.pink} shade={P.pinkShade} strip={P.teal} /></Y>
      <svg width={984} height={600} viewBox="0 0 984 600" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d="M858,430 L872,446 L860,458 L874,474" fill="none" stroke={P.night} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M842,440 L850,452" stroke={P.night} strokeWidth={5} strokeLinecap="round" />
      </svg>
      <Y x={30} y={0} angle={-6}><RaceFlag size={250} t={T} /></Y>
    </>
  ),
  "flag-stopwatch": ({ a }) => (
    <>
      <Y x={170} y={20} angle={-8}><RaceFlag size={300} t={T} /></Y>
      <Y x={500} y={110}><Stopwatch size={340} t={T} progress={a.progress ?? 0.6} /></Y>
    </>
  ),
  "money-pile": () => (
    <>
      <Y x={250} y={200}><MoneyPile size={190} count={6} /></Y>
      <Y x={470} y={260}><MoneyPile size={190} count={4} /></Y>
      <Y x={630} y={110} angle={12}><Coin size={150} /></Y>
    </>
  ),
  "money-corner": () => (
    <>
      <Y x={240} y={160}><CashStack size={520} tiers={3} color={P.tealLight} shade={P.tealShade} band={P.pinkLight} /></Y>
    </>
  ),
  // ---------- hidden cars (03.12.2026) ----------
  // cover: golden supercar nose peeking out of a half-open garage + question mark
  "car-garage": () => (
    <>
      <Y x={190} y={0}><GarageDoor size={600} t={T} open={0.55} hidden /></Y>
      <Y x={150} y={300}><HiddenCar size={700} kind="super" pattern="altin" /></Y>
      <Y x={40} y={40} angle={-10}><QuestionMark size={130} color={P.pink} /></Y>
      <Sparkle x={860} y={330} r={26} color={P.yellow} />
      <Sparkle x={110} y={360} r={18} />
    </>
  ),
  "car-penumbra": () => (
    <>
      <Y x={70} y={200}><HiddenCar size={840} kind="coupe" color="#3FD27A" shade="#1F9A52" pattern="strip" patternColor={P.paper} /></Y>
      <Y x={790} y={10} angle={8}><QuestionMark size={120} color={P.teal} /></Y>
    </>
  ),
  "car-growler": () => (
    <>
      <Y x={30} y={230}><HiddenCar size={760} kind="sport" color={P.pinkLight} shade={P.pink} /></Y>
      <Y x={790} y={60} angle={6}><CodeLock size={160} /></Y>
    </>
  ),
  "car-elegy": () => (
    <>
      <Y x={150} y={220}><HiddenCar size={800} kind="drift" color={P.teal} shade={P.tealShade} pattern="strip" patternColor={P.pink} /></Y>
      <Y x={20} y={0} angle={-6}><RaceFlag size={230} t={T} /></Y>
    </>
  ),
  "car-coquette": () => (
    <>
      <Y x={70} y={230}><HiddenCar size={820} kind="classic" color={P.purpleLight} shade={P.purple} pattern="web" patternColor={P.paper} /></Y>
      <Y x={680} y={20}><Confetti size={270} /></Y>
    </>
  ),
  "car-infernus": () => (
    <>
      <Y x={80} y={220}><HiddenCar size={820} kind="super" pattern="altin" /></Y>
      <Sparkle x={250} y={150} r={30} color={P.yellow} />
      <Sparkle x={520} y={110} r={22} />
      <Sparkle x={820} y={170} r={18} color={P.yellow} />
    </>
  ),
  "car-dubsta": () => (
    <>
      <Y x={60} y={180}><HiddenCar size={760} kind="suv" color={P.red} shade={P.redShade} /></Y>
      <Y x={790} y={40} angle={14}><Magnifier size={180} /></Y>
    </>
  ),
  "car-corner": () => (
    <>
      <Y x={160} y={200}><HiddenCar size={660} kind="coupe" color="#3FD27A" shade="#1F9A52" pattern="strip" patternColor={P.paper} /></Y>
    </>
  ),
  "car-magnifier": () => (
    <>
      <Y x={60} y={230}><HiddenCar size={720} kind="sport" color={P.pinkLight} shade={P.pink} /></Y>
      <Y x={660} y={40} angle={-12}><Magnifier size={250} /></Y>
    </>
  ),
  // ---------- hell (04.12.2026): no figures, weapons or blood ----------
  "hell-cover": () => (
    <>
      <Y x={90} y={40}><GreenPortal size={260} /></Y>
      <Y x={330} y={0}><HornedThrone size={330} /></Y>
      <Y x={680} y={250}><Campfire size={280} /></Y>
      <Sparkle x={70} y={420} r={18} color={P.yellow} />
    </>
  ),
  "hell-fire-question": () => (
    <>
      <Y x={300} y={120}><Campfire size={420} /></Y>
      <Y x={60} y={40} angle={-10}><QuestionMark size={150} color={P.teal} /></Y>
      <Y x={790} y={60}><Moon size={140} /></Y>
    </>
  ),
  "hell-garage": () => (
    <>
      <Y x={150} y={20}><GarageDoor size={560} t={T} open={0.8} hidden={false} /></Y>
      <Y x={720} y={180}><Speaker size={200} /></Y>
      <Y x={40} y={40}><Moon size={130} /></Y>
    </>
  ),
  "hell-minibus": () => (
    <>
      <Y x={20} y={220}><Minibus size={600} /></Y>
      <Y x={650} y={160}><Campfire size={300} /></Y>
      <Y x={780} y={0}><Moon size={110} /></Y>
    </>
  ),
  "hell-portal-throne": () => (
    <>
      <Y x={110} y={60}><GreenPortal size={330} /></Y>
      <Y x={540} y={40}><HornedThrone size={360} /></Y>
    </>
  ),
  "hell-bar": () => (
    <>
      <Y x={340} y={0}><HornedThrone size={300} /></Y>
      <Y x={150} y={420}><HealthBar size={690} red={0.45} /></Y>
    </>
  ),
  "hell-reward": () => (
    <>
      <Y x={110} y={110}><BoostBadge size={300} icon="heart" /></Y>
      <Y x={480} y={130}><TShirt size={340} /></Y>
      <Sparkle x={450} y={70} r={24} color={P.yellow} />
    </>
  ),
  "hell-corner": () => <Y x={330} y={120}><HornedThrone size={300} /></Y>,
  // ---------- UFO and alien (04.12.2026) ----------
  "ufo-cover": () => (
    <>
      <Y x={210} y={-10}><Ufo size={560} /></Y>
      <Y x={420} y={300}><Alien size={170} /></Y>
      <Y x={60} y={40}><Moon size={120} /></Y>
      <Sparkle x={900} y={90} r={20} />
      <Sparkle x={160} y={380} r={14} color={P.yellow} />
    </>
  ),
  "ufo-question": () => (
    <>
      <Y x={300} y={10}><Ufo size={460} beam={false} /></Y>
      <Y x={80} y={60} angle={-10}><QuestionMark size={150} color={P.pink} /></Y>
      <Y x={760} y={300} angle={12}><Magnifier size={200} /></Y>
    </>
  ),
  "ufo-car": () => (
    <>
      <Y x={20} y={330}><Car size={520} t={T} color={P.teal} shade={P.tealShade} speed={0} /></Y>
      <Sparkle x={430} y={420} r={30} color={P.yellow} />
      <Sparkle x={70} y={420} r={26} color={P.red} />
      <Y x={540} y={0}><Ufo size={420} /></Y>
    </>
  ),
  "ufo-dream": () => (
    <>
      <Y x={180} y={120}><Cloud size={620} /></Y>
      <Y x={340} y={90}><Ufo size={300} beam={false} /></Y>
      <Y x={60} y={20}><SleepZ size={170} /></Y>
      <Y x={800} y={20}><Moon size={130} /></Y>
    </>
  ),
  "ufo-lab": () => (
    <>
      <Y x={120} y={300}><ExamTable size={560} /></Y>
      <Y x={300} y={202} angle={-90} shade={false}><Alien size={170} hand={false} groundShadow={false} /></Y>
      <Y x={760} y={80}><CodeLock size={170} /></Y>
    </>
  ),
  "ufo-rescue": () => (
    <>
      <Y x={300} y={-20}><Ufo size={480} /></Y>
      <Y x={450} y={290}><Alien size={150} /></Y>
      <Sparkle x={160} y={200} r={22} color={P.yellow} />
      <Sparkle x={860} y={320} r={18} />
    </>
  ),
  "ufo-reward": () => (
    <>
      <Y x={60} y={140}><BoostBadge size={260} icon="heart" /></Y>
      <Y x={360} y={140}><BoostBadge size={260} icon="bolt" color={P.yellow} /></Y>
      <Y x={660} y={140}><BoostBadge size={260} icon="eye" color={P.teal} /></Y>
    </>
  ),
  "ufo-corner": () => <Y x={260} y={160}><Ufo size={460} beam={false} /></Y>,
  // ---------- money ----------
  money: () => (
    <>
      <Y x={250} y={170}><CashStack size={470} tiers={3} /></Y>
      <Y x={70} y={280}><MoneyPile size={160} count={6} /></Y>
      <Y x={760} y={330}><MoneyPile size={140} count={4} /></Y>
      <Y x={700} y={60} angle={10}><Coin size={130} /></Y>
      <Y x={170} y={60} angle={-12}><Coin size={100} /></Y>
    </>
  ),
  "car-price": ({ a }) => (
    <>
      <Y x={80} y={250}><Car size={780} t={T} color={P.teal} shade={P.tealShade} speed={0} /></Y>
      <Y x={540} y={30} angle={7}><PriceTag size={380} text={a.price} color={P.paper} /></Y>
    </>
  ),
  "no-tracking": () => (
    <>
      <Y x={40} y={270}><Car size={720} t={T} color={P.pink} shade={P.pinkShade} speed={0} /></Y>
      <Y x={660} y={0} angle={6}><NoTracking size={290} /></Y>
    </>
  ),
  "paint-shop": ({ a }) => (
    <>
      <Y x={120} y={20}><PaintShop size={700} t={T} progress={a.progress ?? 0.55} /></Y>
      <Y x={800} y={310} angle={12}><SprayCan size={160} t={T} mist={false} /></Y>
    </>
  ),
  "back-door": () => <Y x={172} y={10}><BackDoor size={640} t={T} /></Y>,
  "jewel-case": () => (
    <>
      <Y x={152} y={20}><JewelCase size={700} t={T} /></Y>
      <Y x={60} y={60} angle={-10}><div style={{ width: 150 }}><Diamond size={150} t={T} /></div></Y>
    </>
  ),
  race: ({ a }) => (
    <>
      <Y x={200} y={300}><RaceCar size={720} t={T} no={a.no ?? "7"} speed={0} /></Y>
      <Y x={40} y={20} angle={-6}><RaceFlag size={230} t={T} /></Y>
      <Y x={770} y={20} angle={6}><Stopwatch size={180} t={T} progress={a.progress ?? 0.35} /></Y>
    </>
  ),
  "airdrop": () => (
    <>
      <Y x={40} y={110} shade={false}><Cloud size={240} /></Y>
      <Y x={720} y={260} shade={false}><Cloud size={210} /></Y>
      <Y x={312} y={-10}><Airdrop size={360} t={T} /></Y>
    </>
  ),
  stopwatch: ({ a }) => (
    <>
      <Y x={287} y={0}><Stopwatch size={410} t={T} progress={a.progress ?? 0.35} /></Y>
      <Sparkle x={300} y={120} r={20} color={P.yellow} />
      <Sparkle x={700} y={420} r={16} />
    </>
  ),
  safeBox: () => (
    <>
      <Y x={320} y={60}><Safe size={340} t={T} /></Y>
      <Y x={120} y={330}><MoneyPile size={150} count={5} /></Y>
      <Y x={720} y={340}><Coin size={120} /></Y>
    </>
  ),
  // ---------- general (from the old library) ----------
  gamepad: () => <Y x={172} y={60}><GuideGamepad size={640} t={T} /></Y>,
  phone: () => <Y x={392} y={10}><Phone size={300} t={T} wall="guide" hideCard /></Y>,
  monitor: () => <Y x={222} y={20}><Monitor size={540} t={T} screen="guide" /></Y>,
};

export const cardDrawing = (name?: string): Artwork | undefined => (name ? CARD_DRAWINGS[name] : undefined);
