// Scene compositions: each "drawing" name is one main object layout (one scene = one idea = one main object).
// t: frame within the scene, duration: scene length (frames), v: hit frames ("hits" in the data, relative to the scene start).
// Layout: main object y 450-1270, x 60-920 (right column and bottom info area empty). The mascots' position and role per scene
// is in the MASCOT_LAYOUT table inside IllustrationAnimation.tsx (the engine moves stickers that collide with the mascots).
import React from "react";
import { interpolate } from "remotion";
import { KeyIcon, Barrier, FlagPin, NotificationCard, Building, Cloud, Magnifier, Floppy, Gear, Gamepad, TaskList, Sun, RecordRing, Hourglass, Monitor, Pin, Scanner, Phone, WarningTriangle, Rain, Pedestrian } from "./drawings";
import { Icon, OutlineText } from "./components";
import { MapBackground, PaperMapBackground } from "./backgrounds";
import { FONT, upper } from "../brand/tokens";
import { P, HARD_SHADOW, drop, fadeIn, clampOpts, breathe, pop, sway } from "./base";

// theme: "classic" (first pilot look) or "guide" (Leonida Guide identity: monitor/phone screens show our own Leonida coast, no synthwave)
export type SceneProps = { t: number; duration: number; v: number[]; bigHeading?: string[]; theme?: "classic" | "guide" };
const screenType = (theme?: string) => (theme === "guide" ? "guide" : "sunset") as "guide" | "sunset";
const box = (left: number, top: number, extra?: React.CSSProperties): React.CSSProperties => ({ position: "absolute", left, top, ...extra });
const hit = (v: number[], i: number, backup: number) => v[i] ?? backup;

// 1) Hook: phone notification + controller, synthwave world (the scene engine draws the background)
const PhoneNotification: React.FC<SceneProps> = ({ t, duration, v, bigHeading }) => {
  const b0 = hit(v, 0, 8);
  const entry = fadeIn(t, 0, 12);
  return (
    <>
      {bigHeading ? (
        <div style={box(40, 300, { width: 900, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 })}>
          {bigHeading.map((s, i) => (
            <div key={i} style={{ scale: String(pop(t, 1 + i * 4, 9)) }}>
              <OutlineText text={s} size={i === 0 ? 112 : 158} color={i === 0 ? P.yellow : "#FFFFFF"} />
            </div>
          ))}
        </div>
      ) : null}
      {/* notification text on screen >= 36 px: phone 330 px, text 41 units (41 x 330/360 = 37.6 px) */}
      <div style={box(325, 600 + (1 - entry) * 500 + sway(t, 70, 8), { rotate: `${4 + sway(t, 90, 1.5)}deg`, filter: HARD_SHADOW })}>
        <Phone size={330} headingSize={41} t={t} notification={drop(t, b0, 14)} vibration={t >= b0 && t < b0 + 16 ? 1 : 0} progress={interpolate(t, [b0 + 10, duration], [0.15, 0.85], clampOpts)} />
      </div>
      <div style={box(275, 1060 + sway(t, 60, 6, 1), { scale: String(pop(t, 5, 10)), rotate: `${-7 + sway(t, 80, 1.5)}deg`, filter: HARD_SHADOW })}>
        <Gamepad size={420} t={t} />
      </div>
    </>
  );
};

// 2) Controller + hourglass
const GamepadHourglass: React.FC<SceneProps> = ({ t, duration }) => (
  <>
    <div style={box(150, 690 + sway(t, 70, 12), { rotate: `${sway(t, 110, 3)}deg`, scale: String(pop(t, 0, 10) * breathe(t, 50, 0.015)), filter: HARD_SHADOW })}>
      <Gamepad size={680} t={t} />
    </div>
    <div style={box(110, 450, { rotate: `${interpolate(t, [0, 10], [-180, 12], clampOpts)}deg`, scale: String(pop(t, 3, 10)), filter: HARD_SHADOW })}>
      <Hourglass size={150} t={t} progress={t / duration} />
    </div>
    {/* question marks: "what did it fix?" curiosity */}
    {[[330, 520, 6, -10], [560, 640, 11, 8], [760, 900, 16, -6]].map(([x, y, b, a], i) => (
      <div key={i} style={box(x, y + sway(t, 40, 8, i * 2), { rotate: `${a}deg`, scale: String(pop(t, b, 9)), filter: HARD_SHADOW })}>
        <Icon name="question" size={i === 1 ? 110 : 86} />
      </div>
    ))}
  </>
);

// 3) Frozen screen + warning triangle
const MonitorFrozen: React.FC<SceneProps> = ({ t, theme }) => {
  const tremble = sway(t, 4, 3);
  return (
    <>
      <div style={box(140 + tremble, 540, { scale: String(pop(t, 0, 10)), filter: HARD_SHADOW })}>
        <Monitor size={660} t={t} glitch={0.55 + 0.45 * Math.abs(Math.sin(t / 3))} loading={1} screen={screenType(theme)} />
      </div>
      <div style={box(640, 440, { rotate: "8deg", scale: String(pop(t, 6, 10) * breathe(t, 16, 0.06)), filter: HARD_SHADOW })}>
        <WarningTriangle size={230} />
      </div>
    </>
  );
};

// 4) Patch wrench touches the screen: glitch fades
const PatchRepair: React.FC<SceneProps> = ({ t, v, theme }) => {
  const touch = hit(v, 0, 30);
  const glitch = t < touch ? 0.7 + 0.3 * Math.abs(Math.sin(t / 3)) : interpolate(t, [touch, touch + 14], [0.8, 0], clampOpts);
  const angle = interpolate(t, [0, touch - 8, touch, touch + 6, touch + 14], [70, 10, -22, -8, -12], clampOpts) + (t > touch + 14 ? sway(t, 40, 4) : 0);
  const spark = interpolate(t, [touch, touch + 4, touch + 16], [0, 1.2, 0], clampOpts);
  return (
    <>
      <div style={box(60, 500, { scale: String(pop(t, 3, 10)), filter: HARD_SHADOW })}>
        <Gear size={190} t={t} color={P.yellow} speed={3} />
      </div>
      <div style={box(160, 600, { scale: String(fadeIn(t, 0, 8) * 0.12 + 0.88), filter: HARD_SHADOW })}>
        <Monitor size={600} t={t} glitch={glitch} screen={screenType(theme)} />
      </div>
      {/* keyName: rotation axis at the bottom tip; even at a right angle the top tip stays below the title strip (y 300-420) */}
      <div style={box(690, 470, { rotate: `${angle}deg`, transformOrigin: "50% 92%", translate: `${interpolate(t, [0, 10], [300, 0], clampOpts)}px 0px`, filter: HARD_SHADOW })}>
        <KeyIcon size={100} />
      </div>
      {spark > 0 ? (
        <div style={box(600, 560, { scale: String(spark) })}>
          {[[-60, -30], [40, -70], [70, 20], [-40, 50]].map(([x, y], i) => (
            <div key={i} style={{ position: "absolute", left: x, top: y }}><Icon name="star" size={56} /></div>
          ))}
        </div>
      ) : null}
    </>
  );
};

// 5) Source search: empty page + magnifier
const SourceSearch: React.FC<SceneProps> = ({ t }) => (
  <>
    <div style={box(150, 520, { scale: String(pop(t, 0, 10)), rotate: "-2deg", filter: HARD_SHADOW })}>
      <Scanner size={660} t={t} />
    </div>
    <div style={box(420 + Math.cos(t / 14) * 150, 700 + Math.sin(t / 14) * 90, { scale: String(pop(t, 5, 10)), rotate: `${sway(t, 50, 6)}deg`, filter: HARD_SHADOW })}>
      <Magnifier size={250} />
    </div>
  </>
);

// 6) Illustrative map: the route stops at a barrier (the bug blocking progress)
const MapBlocker: React.FC<SceneProps> = ({ t }) => {
  const route = interpolate(t, [4, 42], [0, 0.53], clampOpts);
  const stopped = t > 42;
  return (
    <>
      <MapBackground t={t} route={route} cam={{ x: -60, y: 120, scaleK: 1 }} />
      <div style={box(300, 400 - (1 - drop(t, 8, 14)) * 400, { filter: HARD_SHADOW })}>
        <Pin size={116} ring={(t % 30) / 30} />
      </div>
      <div style={box(446, 990, { scale: String(pop(t, 2, 10)), rotate: "-6deg", filter: HARD_SHADOW })}>
        <Barrier size={260} />
      </div>
      {stopped ? (
        <div style={box(560, 880, { scale: String(pop(t, 43, 9) * breathe(t, 14, 0.08)), filter: HARD_SHADOW })}>
          <WarningTriangle size={120} color={P.red} shade={P.redShade} />
        </div>
      ) : null}
      {/* illustrative map note (brand guide rule) */}
      <div style={box(640, 440, { opacity: fadeIn(t, 6, 10) })}>
        <div style={{ background: "#FFFFFF", border: `5px solid ${P.night}`, borderRadius: 12, padding: "2px 14px", fontFamily: FONT.text, fontWeight: 800, fontSize: 28, color: P.night, rotate: "-3deg", boxShadow: `4px 6px 0 ${P.night}` }}>ILLUSTRATIVE · NOT TO SCALE</div>
      </div>
    </>
  );
};

// 7) Task list: the locked row opens, the progress bar fills
const TaskListScene: React.FC<SceneProps> = ({ t, v }) => {
  const ac = hit(v, 0, 40);
  const opening = interpolate(t, [ac, ac + 10], [0, 1], clampOpts);
  return (
    <div style={box(130, 470, { scale: String(pop(t, 0, 10)), rotate: "-1.5deg" })}>
      {/* rows are neutral placeholder bars: no claim about any specific mission or game info */}
      <TaskList
        widthPx={720}
        t={t}
        heading="MISSION LIST"
        lines={[
          { bar: 0.78, status: "tick" },
          { bar: 0.6, status: "lock", opening, flicker: t < ac ? 1 : 0 },
          { bar: 0.7, status: "empty" },
        ]}
        progress={interpolate(t, [ac + 4, ac + 22], [0.34, 0.67], clampOpts)}
      />
    </div>
  );
};

// 8) Crash → black screen → autosave warning
const MonitorCrashRecord: React.FC<SceneProps> = ({ t, v, theme }) => {
  const blackMoment = hit(v, 0, 30);
  const recordMoment = hit(v, 1, 70);
  const glitch = t < blackMoment ? 0.6 + 0.4 * Math.abs(Math.sin(t / 2.5)) : 0;
  const black = interpolate(t, [blackMoment - 3, blackMoment + 3], [0, 1], clampOpts);
  const jolt = t < blackMoment ? sway(t, 5, 6) : 0;
  return (
    <>
      <div style={box(100 + jolt, 520, { scale: String(pop(t, 0, 10)), filter: HARD_SHADOW })}>
        <Monitor size={610} t={t} glitch={glitch} black={black} screen={screenType(theme)} />
      </div>
      <div style={box(600, 470, { scale: String(pop(t, recordMoment, 10)), filter: HARD_SHADOW })}>
        <RecordRing size={150} t={t} color={P.yellow} />
      </div>
      <div style={box(590, 760, { rotate: "8deg", scale: String(pop(t, recordMoment + 3, 10)), filter: HARD_SHADOW })}>
        <Floppy size={200} />
      </div>
      <div style={box(740, 730, { scale: String(pop(t, recordMoment + 8, 9) * breathe(t, 14, 0.08)) })}>
        <Icon name="warning" size={90} />
      </div>
    </>
  );
};

// 9) Weather (sun, cloud, rain) and faceless pedestrians
const WeatherNpc: React.FC<SceneProps> = ({ t, v }) => {
  const npc = hit(v, 0, 16);
  return (
    <>
      <div style={box(120, 862, { filter: HARD_SHADOW, scale: String(fadeIn(t, 0, 10)), transformOrigin: "50% 100%" })}><Building size={150} t={t} color={P.purpleLight} shade={P.purple} tiers={4} /></div>
      <div style={box(610, 803, { filter: HARD_SHADOW, scale: String(fadeIn(t, 2, 10)), transformOrigin: "50% 100%" })}><Building size={160} t={t + 20} color={P.pink} shade={P.pinkShade} tiers={5} /></div>
      <div style={box(90, 470 + sway(t, 60, 6), { scale: String(pop(t, 0, 10)), filter: HARD_SHADOW })}><Sun size={220} t={t} /></div>
      <div style={box(340 + sway(t, 90, 18), 520, { scale: String(pop(t, 4, 10)), filter: HARD_SHADOW })}><Cloud size={250} /></div>
      <div style={box(620, 470 + sway(t, 70, 6, 2), { scale: String(pop(t, 8, 10)), filter: HARD_SHADOW })}><Rain size={230} t={t} /></div>
      <div style={box(300 + t * 0.9, 960, { scale: String(pop(t, npc, 10)), filter: HARD_SHADOW })}><Pedestrian size={128} t={t} body={P.teal} shade={P.tealShade} pants={P.purple} /></div>
      <div style={box(560 - t * 0.7, 980, { scale: `${-pop(t, npc + 4, 10)} ${pop(t, npc + 4, 10)}`, filter: HARD_SHADOW })}><Pedestrian size={122} t={t} body={P.yellow} shade={P.yellowShade} pants={P.pinkShade} phaseOffset={1.4} /></div>
    </>
  );
};

// ---------- Leonida Guide identity scenes (illTheme "guide") ----------

// 1b) Hook: big phone notification + notification waves on the duo background (Leo pink / Nida teal).
// Heading aligned left: teal series strip + two-line big heading (first line white, second paper color). No controller (one main object).
const NotificationWave: React.FC<SceneProps> = ({ t, duration, v, bigHeading }) => {
  const b0 = hit(v, 0, 8);
  const entry = fadeIn(t, 0, 12);
  const [series, ...lines] = bigHeading ?? [];
  const card = drop(t, b0, 14);
  return (
    <>
      <div style={box(70, 318, { width: 810, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 0 })}>
        {series ? (
          <div style={{ scale: String(pop(t, 1, 9)), transformOrigin: "0% 50%", rotate: "-2deg", background: P.teal, border: `6px solid ${P.night}`, borderRadius: 14, boxShadow: `0 8px 0 ${P.night}`, padding: "6px 22px 2px", fontFamily: FONT.heading, fontWeight: 900, fontSize: 58, lineHeight: 1, color: P.night, letterSpacing: 1, marginBottom: 10 }}>
            {upper(series)}
          </div>
        ) : null}
        {lines.map((s, i) => (
          <div key={i} style={{ scale: String(pop(t, 4 + i * 4, 9)), transformOrigin: "0% 50%" }}>
            <OutlineText text={s} size={160} color={i === 0 ? "#FFFFFF" : P.paper} />
          </div>
        ))}
      </div>
      {/* notification waves: rings spreading from the phone's top corner */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((i) => {
          const f = ((t - b0 + i * 14) % 42) / 42;
          if (t < b0) return null;
          return <circle key={i} cx={690} cy={860} r={80 + f * 300} fill="none" stroke={P.paper} strokeWidth={10 * (1 - f) + 2} opacity={0.9 * (1 - f)} />;
        })}
      </svg>
      <div style={box(460, 820 + (1 - entry) * 600 + sway(t, 70, 6), { rotate: `${6 + sway(t, 90, 1.5)}deg`, filter: HARD_SHADOW })}>
        <Phone size={265} t={t} wall="guide" hideCard vibration={t >= b0 && t < b0 + 16 ? 1 : 0} />
      </div>
      {/* big notification spilling out of the phone (text from the template) */}
      <div style={box(80, 760 + (1 - card) * -260, { opacity: Math.min(1, card * 2), rotate: `${-3 + sway(t, 80, 0.8)}deg`, filter: HARD_SHADOW })}>
        <NotificationCard widthPx={600} t={t} top="NOTIFICATION · NOW" heading="NEW PATCH" progress={interpolate(t, [b0 + 10, duration], [0.15, 0.85], clampOpts)} />
      </div>
    </>
  );
};

// 6b) Paper map: coast on the left, street line grid, pink route (dark outline + white dashed center line) stops at the barrier;
// target is the Leonida Guide flag pin; past the barrier it is faded and dotted. The "ILLUSTRATIVE · NOT TO SCALE" note is in the scene.
// in the caption area (y 1300-1490) the route stays at x > 860: it doesn't pass under the captions
const ROUTE_PAPER = "M980,1820 C975,1560 940,1380 860,1270 C760,1150 610,1150 586,1070";
const ROUTE_CONT = "M586,1030 C560,860 380,800 300,700 C250,630 240,600 240,580";
const PaperMapBlocker: React.FC<SceneProps> = ({ t }) => {
  const route = interpolate(t, [4, 40], [0, 1], clampOpts);
  const stopped = t > 40;
  return (
    <>
      <PaperMapBackground t={t} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={ROUTE_CONT} fill="none" stroke={P.street} strokeWidth={10} strokeLinecap="round" strokeDasharray="2 24" opacity={fadeIn(t, 30, 12) * 0.9} />
        <path d={ROUTE_PAPER} fill="none" stroke={P.night} strokeWidth={30} strokeLinecap="round" pathLength={1} strokeDasharray={`${route} 1`} />
        <path d={ROUTE_PAPER} fill="none" stroke={P.pink} strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray={`${route} 1`} />
        <path d={ROUTE_PAPER} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={`${route} 1`} opacity={0.85} />
      </svg>
      <div style={box(176, 420 - (1 - drop(t, 8, 14)) * 400, { filter: HARD_SHADOW })}>
        <FlagPin size={140} t={t} ring={(t % 30) / 30} />
      </div>
      <div style={box(456, 1000, { scale: String(pop(t, 2, 10)), rotate: "-4deg", filter: HARD_SHADOW })}>
        <Barrier size={260} />
      </div>
      {stopped ? (
        <div style={box(500, 880, { scale: String(pop(t, 41, 9) * breathe(t, 14, 0.08)), filter: HARD_SHADOW })}>
          <WarningTriangle size={120} color={P.red} shade={P.redShade} />
        </div>
      ) : null}
      {/* illustrative map note (brand guide rule): over the sea, left */}
      <div style={box(470, 450, { opacity: fadeIn(t, 6, 10) })}>
        <div style={{ background: P.paper, border: `5px solid ${P.night}`, borderRadius: 12, padding: "2px 14px", fontFamily: FONT.text, fontWeight: 800, fontSize: 28, color: P.night, rotate: "3deg", boxShadow: `4px 6px 0 ${P.night}` }}>ILLUSTRATIVE · NOT TO SCALE</div>
      </div>
    </>
  );
};

// 9b) Weather and NPCs, pastel street: arched windows + shutters on the sand/wood building, strip windows + striped awning on the concrete one.
const WeatherNpcStreet: React.FC<SceneProps> = ({ t, v }) => {
  const npc = hit(v, 0, 16);
  return (
    <>
      {/* buildings sit on the pavement (horizon 1070); roofs at y >= 815, the sticker strip (y ~720-800) stays empty */}
      <div style={box(110, 878, { filter: HARD_SHADOW, scale: String(fadeIn(t, 0, 10)), transformOrigin: "50% 100%" })}>
        <Building size={170} t={t} color={P.wood} shade={P.woodShade} tiers={3} windowPane="vertical" glassColor={P.tealLight} doorColor={P.pink} />
      </div>
      <div style={box(600, 819, { filter: HARD_SHADOW, scale: String(fadeIn(t, 2, 10)), transformOrigin: "50% 100%" })}>
        <Building size={180} t={t + 20} color={P.concrete} shade={P.concreteShade} tiers={4} windowPane="strip" glassColor={P.cam} awning={[P.paper, P.pink]} doorColor={P.teal} />
      </div>
      <div style={box(90, 470 + sway(t, 60, 6), { scale: String(pop(t, 0, 10)), filter: HARD_SHADOW })}><Sun size={200} t={t} /></div>
      <div style={box(340 + sway(t, 90, 18), 520, { scale: String(pop(t, 4, 10)), filter: HARD_SHADOW })}><Cloud size={230} /></div>
      <div style={box(630, 470 + sway(t, 70, 6, 2), { scale: String(pop(t, 8, 10)), filter: HARD_SHADOW })}><Rain size={220} t={t} /></div>
      <div style={box(300 + t * 0.9, 950, { scale: String(pop(t, npc, 10)), filter: HARD_SHADOW })}><Pedestrian size={128} t={t} body={P.teal} shade={P.tealShade} pants={P.purple} /></div>
      <div style={box(560 - t * 0.7, 970, { scale: `${-pop(t, npc + 4, 10)} ${pop(t, npc + 4, 10)}`, filter: HARD_SHADOW })}><Pedestrian size={122} t={t} body={P.yellow} shade={P.yellowShade} pants={P.pinkShade} phaseOffset={1.4} /></div>
    </>
  );
};

export const SCENE_DRAWINGS: Record<string, React.FC<SceneProps>> = {
  "phone-notification": PhoneNotification,
  "gamepad-hourglass": GamepadHourglass,
  "monitor-frozen": MonitorFrozen,
  "patch-repair": PatchRepair,
  "source-search": SourceSearch,
  "map-blocker": MapBlocker,
  "task-list": TaskListScene,
  "monitor-crash-record": MonitorCrashRecord,
  "weather-npc": WeatherNpc,
  "notification-wave": NotificationWave,
  "paper-map-blocker": PaperMapBlocker,
  "weather-npc-street": WeatherNpcStreet,
};
