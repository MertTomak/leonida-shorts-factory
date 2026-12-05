// Drawing library catalog (one image for checking): npx remotion still IllustrationCatalog catalog.png
import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../brand/tokens";
import { KeyIcon, Car, Barrier, Building, Cloud, CloudSave, Magnifier, Floppy, Gear, Diamond, Gamepad, TaskList, Sun, Safe, RecordRing, Hourglass, Monitor, CashStack, Pin, Scanner, Phone, Screwdriver, WarningTriangle, Rain, Pedestrian, PatchBox } from "./drawings";
import { Sticker } from "./components";
import { Leo2D, Nida2D } from "./mascots";
import { RadialBackground, DottedBackground } from "./backgrounds";
import { BackDoor, PaintShop, SprayCan, Bag, Flashlight, PriceTag, GarageDoor, Airdrop, PaperMapPiece, Stopwatch, Coin, JewelCase, CoveredFrame, MoneyPile, QuestionMark, NoTracking, RaceCar, RaceFlag } from "./drawingsGuide";
import { P, HARD_SHADOW } from "./base";
import "../brand/fonts";

const Cell: React.FC<{ x: number; y: number; name: string; children: React.ReactNode }> = ({ x, y, name, children }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
    <div style={{ filter: HARD_SHADOW }}>{children}</div>
    <div style={{ fontFamily: FONT.text, fontWeight: 700, fontSize: 20, color: "#FFF", background: "rgba(0,0,0,.5)", padding: "1px 8px", borderRadius: 6 }}>{name}</div>
  </div>
);

export const IllustrationCatalog: React.FC = () => {
  const t = 20;
  return (
    <AbsoluteFill>
      <RadialBackground t={0} color="purple" />
      <Cell x={20} y={20} name="Gamepad"><Gamepad size={300} t={t} /></Cell>
      <Cell x={350} y={20} name="Phone"><Phone size={150} t={t} /></Cell>
      <Cell x={530} y={20} name="Monitor (glitch)"><Monitor size={260} t={t} glitch={0.8} /></Cell>
      <Cell x={810} y={20} name="Monitor (broken)"><Monitor size={240} t={t} broken={1} /></Cell>
      <Cell x={20} y={330} name="Warning"><WarningTriangle size={150} /></Cell>
      <Cell x={200} y={300} name="KeyIcon"><KeyIcon size={50} /></Cell>
      <Cell x={270} y={300} name="Screwdriver"><Screwdriver size={50} /></Cell>
      <Cell x={340} y={330} name="Gear"><Gear size={140} t={t} /></Cell>
      <Cell x={500} y={320} name="Patch box"><PatchBox size={200} t={t} open={0.6} /></Cell>
      <Cell x={730} y={330} name="Floppy"><Floppy size={130} /></Cell>
      <Cell x={880} y={330} name="Cloud save"><CloudSave size={170} t={t} /></Cell>
      <Cell x={20} y={560} name="Record ring"><RecordRing size={130} t={t} /></Cell>
      <Cell x={170} y={560} name="Task list"><div style={{ scale: "0.6", transformOrigin: "0 0", width: 430, height: 300 }}><TaskList widthPx={700} t={t} lines={[{ text: "Main mission", status: "tick" }, { text: "Side mission", status: "lock", opening: 0.4 }, { text: "Next mission", status: "empty" }]} progress={0.5} /></div></Cell>
      <Cell x={620} y={560} name="Sun"><Sun size={130} t={t} /></Cell>
      <Cell x={770} y={570} name="Cloud"><Cloud size={140} /></Cell>
      <Cell x={920} y={560} name="Rain"><Rain size={140} t={t} /></Cell>
      <Cell x={20} y={880} name="Pedestrian (NPC)"><Pedestrian size={90} t={t} /></Cell>
      <Cell x={130} y={880} name="Hourglass"><Hourglass size={110} t={t} progress={0.4} /></Cell>
      <Cell x={260} y={900} name="Cash stack"><CashStack size={180} /></Cell>
      <Cell x={470} y={900} name="Diamond"><Diamond size={150} t={t} /></Cell>
      <Cell x={650} y={880} name="Safe"><Safe size={150} t={t} /></Cell>
      <Cell x={830} y={880} name="Pin"><Pin size={90} ring={0.3} /></Cell>
      <Cell x={20} y={1150} name="Car"><Car size={360} t={t} /></Cell>
      <Cell x={410} y={1120} name="Building"><Building size={110} t={t} /></Cell>
      <Cell x={560} y={1150} name="Barrier"><Barrier size={200} /></Cell>
      <Cell x={800} y={1130} name="Magnifier"><Magnifier size={130} /></Cell>
      <Cell x={20} y={1420} name="Scanner"><Scanner size={300} t={t} /></Cell>
      <Cell x={360} y={1400} name="Leo"><Leo2D size={200} pose={{ mouth: 0.6, crop: 0, arm: 0.6 }} /></Cell>
      <Cell x={590} y={1400} name="Nida"><Nida2D size={210} pose={{ mouth: 0.6, crop: 0, arm: 0.8 }} /></Cell>
      <div style={{ position: "absolute", left: 0, top: 0 }}>
        <Sticker s={{ text: "Sticker", bottom: "second line", color: "pink", icon: "star", x: 930, y: 1700, tilt: -5, size: 56 }} t={30} start={0} />
      </div>
    </AbsoluteFill>
  );
};

// Guide drawings catalog (2): additions for the mystery and money content (03.12.2026).
// npx remotion still IllustrationCatalog2 katalog2.png
export const IllustrationCatalog2: React.FC = () => {
  const t = 14;
  return (
    <AbsoluteFill>
      <DottedBackground t={0} color="navy" />
      <Cell x={20} y={20} name="GarageDoor (closed, hidden)"><GarageDoor size={300} t={t} open={0} /></Cell>
      <Cell x={350} y={20} name="GarageDoor (open)"><GarageDoor size={300} t={t} open={1} hidden={false} /></Cell>
      <Cell x={690} y={20} name="QuestionMark"><QuestionMark size={110} /></Cell>
      <Cell x={840} y={20} name="CoveredFrame"><CoveredFrame size={200} t={t} tarp={0.65} /></Cell>
      <Cell x={20} y={330} name="Flashlight"><Flashlight size={360} t={t} /></Cell>
      <Cell x={420} y={330} name="Coin"><Coin size={110} /></Cell>
      <Cell x={560} y={320} name="MoneyPile"><MoneyPile size={110} count={5} /></Cell>
      <Cell x={700} y={330} name="PriceTag"><PriceTag size={300} text="$1,000" /></Cell>
      <Cell x={20} y={560} name="NoTracking"><NoTracking size={170} /></Cell>
      <Cell x={230} y={560} name="SprayCan"><SprayCan size={150} t={t} /></Cell>
      <Cell x={430} y={560} name="PaintShop"><PaintShop size={380} t={t} /></Cell>
      <Cell x={840} y={600} name="Bag"><Bag size={200} /></Cell>
      <Cell x={20} y={870} name="BackDoor"><BackDoor size={330} t={t} /></Cell>
      <Cell x={380} y={890} name="JewelCase"><JewelCase size={330} t={t} /></Cell>
      <Cell x={750} y={860} name="Airdrop"><Airdrop size={200} t={t} /></Cell>
      <Cell x={20} y={1220} name="RaceCar"><RaceCar size={420} t={t} no="7" /></Cell>
      <Cell x={490} y={1180} name="RaceFlag"><RaceFlag size={130} t={t} /></Cell>
      <Cell x={660} y={1190} name="Stopwatch"><Stopwatch size={150} t={t} /></Cell>
      <Cell x={20} y={1430} name="PaperMapPiece"><PaperMapPiece widthPx={560} heightPx={340} t={t} settings={{ coast: "left", route: [[0.42, 0.9], [0.55, 0.6], [0.72, 0.55], [0.78, 0.3]], star: [[0.88, 0.72]] }} /></Cell>
      <Cell x={650} y={1480} name="Car + Pin"><Car size={380} t={t} color={P.teal} shade={P.tealShade} /></Cell>
    </AbsoluteFill>
  );
};
