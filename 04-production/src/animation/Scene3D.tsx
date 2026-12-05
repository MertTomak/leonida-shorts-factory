import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { speechMotion } from "../shared/soundPlan";

// The camera moves backwards while the mascots walk towards it; barriers stay behind them ("no turning back").
// Low-poly city road with palm trees in sunset colors, and the mascots.
// Every motion is driven by useCurrentFrame() (useFrame is not used).

const SPEED = 0.075; // forward travel per frame (units)
const MASCOT_DISTANCE = 9.5;

type Metaphor = "barrier" | "countdown" | "none";

const Camera: React.FC<{ hookIn?: number; live?: boolean }> = ({ hookIn = 0, live }) => {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const z = frame * SPEED;
  // live mode: the camera sways sideways, bobs up and down and moves in and out slowly (relative position to the mascots is kept)
  const swing = live ? Math.sin(frame / 62) * 0.4 : Math.sin(frame / 45) * 0.25;
  if (live) {
    camera.position.set(swing, 1.9 + Math.sin(frame / 53) * 0.09, z + 0.5 - Math.sin(frame / 91) * 0.35);
  } else {
    camera.position.set(swing, 1.9, z + 0.5);
  }
  camera.lookAt(swing * 0.4, 2.35 + (hookIn ? interpolate(frame, [Math.round(hookIn * 0.8), hookIn + 20], [0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0), z - MASCOT_DISTANCE - 6);
  return null;
};

const Mat: React.FC<{ color: string; glowF?: string; density?: number }> = ({ color, glowF, density = 0 }) => (
  <meshStandardMaterial color={color} flatShading roughness={0.85} emissive={glowF ?? "#000000"} emissiveIntensity={density} />
);

const PalmTree: React.FC<{ x: number; z: number; tilt: number; size: number }> = ({ x, z, tilt, size }) => {
  const parts = 5;
  const partSize = size / parts;
  return (
    <group position={[x, 0, z]} rotation={[0, 0, tilt]}>
      {Array.from({ length: parts }).map((_, i) => (
        <mesh key={i} position={[Math.sin(i * 0.5) * 0.08 * i, partSize * (i + 0.5), 0]}>
          <cylinderGeometry args={[0.13 - i * 0.012, 0.16 - i * 0.012, partSize, 5]} />
          <Mat color={i % 2 ? "#6B3A4F" : "#7E4659"} />
        </mesh>
      ))}
      <group position={[Math.sin(4 * 0.5) * 0.32, size, 0]}>
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i} rotation={[0.9, (i / 7) * Math.PI * 2, 0]} position={[Math.sin((i / 7) * Math.PI * 2) * 0.7, -0.25, Math.cos((i / 7) * Math.PI * 2) * 0.7]}>
            <coneGeometry args={[0.32, 1.9, 3]} />
            <Mat color={i % 2 ? "#17A89B" : "#1FC9BA"} />
          </mesh>
        ))}
        <mesh>
          <icosahedronGeometry args={[0.28, 0]} />
          <Mat color="#118C81" />
        </mesh>
      </group>
    </group>
  );
};

const Building: React.FC<{ x: number; z: number; g: number; y: number; d: number; color: string; windowPane: string }> = ({ x, z, g, y, d, color, windowPane }) => (
  <group position={[x, y / 2, z]}>
    <mesh>
      <boxGeometry args={[g, y, d]} />
      <Mat color={color} />
    </mesh>
    {Array.from({ length: Math.floor(y / 1.6) }).map((_, i) => (
      <mesh key={i} position={[x > 0 ? -g / 2 - 0.01 : g / 2 + 0.01, -y / 2 + 1.2 + i * 1.6, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[d * 0.7, 0.35]} />
        <meshBasicMaterial color={windowPane} />
      </mesh>
    ))}
  </group>
);

const Barrier: React.FC<{ z: number }> = ({ z }) => (
  <group position={[0, 0, z]}>
    {[-3.2, 3.2].map((x) => (
      <mesh key={x} position={[x, 0.7, 0]}>
        <boxGeometry args={[0.3, 1.4, 0.3]} />
        <Mat color="#3C2264" />
      </mesh>
    ))}
    {Array.from({ length: 8 }).map((_, i) => (
      <mesh key={i} position={[-2.8 + i * 0.8, 1.15, 0]}>
        <boxGeometry args={[0.8, 0.45, 0.2]} />
        <Mat color={i % 2 ? "#FFF6EC" : "#FF3D8B"} glowF={i % 2 ? "#000000" : "#FF3D8B"} density={i % 2 ? 0 : 0.5} />
      </mesh>
    ))}
  </group>
);

// ---------- Mascots (3D, low poly) ----------
type Idle = { breathe: number; startZ: number; startX: number; tilt: number };
const ZERO: Idle = { breathe: 0, startZ: 0, startX: 0, tilt: 0 };

const Leo3D: React.FC<{ step: number; idle?: Idle }> = ({ step, idle = ZERO }) => {
  const s = Math.sin(step);
  return (
    <group scale={[1 - idle.breathe * 0.4, 1 + idle.breathe, 1 - idle.breathe * 0.4]} rotation={[idle.tilt, 0, 0]}>
      {/* legs */}
      {[-0.12, 0.12].map((x, i) => (
        <group key={x} position={[x, 1.25, 0]} rotation={[(i ? -s : s) * 0.5, 0, 0]}>
          <mesh position={[0, -0.6, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 1.2, 4]} />
            <Mat color="#D92E73" />
          </mesh>
        </group>
      ))}
      {/* body */}
      <mesh position={[0, 1.55, 0]} scale={[0.75, 0.55, 1]}>
        <icosahedronGeometry args={[0.6, 0]} />
        <Mat color="#FF3D8B" />
      </mesh>
      <mesh position={[0, 1.6, 0.45]} rotation={[0.6, 0, 0]}>
        <coneGeometry args={[0.18, 0.5, 4]} />
        <Mat color="#E8307C" />
      </mesh>
      {/* neck */}
      <mesh position={[0, 2.2, -0.35]} rotation={[0.35, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.1, 1.0, 5]} />
        <Mat color="#FF5C9E" />
      </mesh>
      {/* head */}
      <group position={[0, 2.75, -0.5]} rotation={[idle.startX, 0, idle.startZ]}>
        <mesh>
          <icosahedronGeometry args={[0.24, 0]} />
          <Mat color="#FF5C9E" />
        </mesh>
        <mesh position={[0, -0.05, -0.32]} rotation={[-1.9, 0, 0]}>
          <coneGeometry args={[0.09, 0.35, 4]} />
          <Mat color="#FFE3D1" />
        </mesh>
        {/* glasses */}
        <mesh position={[0, 0.04, -0.2]}>
          <boxGeometry args={[0.42, 0.09, 0.08]} />
          <Mat color="#FF9A3C" />
        </mesh>
        {/* backwards cap */}
        <mesh position={[0, 0.17, 0]} scale={[1, 0.6, 1]}>
          <icosahedronGeometry args={[0.22, 0]} />
          <Mat color="#FF9A3C" />
        </mesh>
        <mesh position={[0, 0.14, 0.28]}>
          <boxGeometry args={[0.28, 0.04, 0.26]} />
          <Mat color="#E27A1F" />
        </mesh>
      </group>
    </group>
  );
};

type ArmState = { a: number; b: number }; // arm angles (0 = at the side, ~1.6 = horizontal, ~2.6 = up)

const Nida3D: React.FC<{ step: number; idle?: Idle; arm?: ArmState }> = ({ step, idle = ZERO, arm }) => {
  const s = Math.sin(step + Math.PI / 2);
  return (
    <group scale={[1 - idle.breathe * 0.4, 1 + idle.breathe, 1 - idle.breathe * 0.4]} rotation={[idle.tilt, 0, 0]}>
      {/* legs */}
      {[-0.22, 0.22].map((x, i) => (
        <mesh key={x} position={[x, 0.25, 0]} rotation={[(i ? -s : s) * 0.5, 0, 0]}>
          <boxGeometry args={[0.2, 0.5, 0.24]} />
          <Mat color="#17A89B" />
        </mesh>
      ))}
      {/* tail */}
      <mesh position={[0, 0.35, 0.6]} rotation={[-1.25 + s * 0.08, 0, 0]}>
        <coneGeometry args={[0.2, 1.0, 4]} />
        <Mat color="#17A89B" />
      </mesh>
      {/* body */}
      <mesh position={[0, 0.85, 0]} scale={[0.85, 1, 0.8]}>
        <icosahedronGeometry args={[0.5, 0]} />
        <Mat color="#2EE6D6" />
      </mesh>
      <mesh position={[0, 0.82, -0.36]} scale={[0.55, 0.75, 0.2]}>
        <icosahedronGeometry args={[0.5, 0]} />
        <Mat color="#B8FFF6" />
      </mesh>
      {/* arms */}
      {arm
        ? [-1, 1].map((dir) => (
            <group key={dir} position={[dir * 0.42, 1.12, -0.1]} rotation={[0, 0, dir * (dir > 0 ? arm.a : arm.b)]}>
              <mesh position={[0, -0.2, 0]}>
                <boxGeometry args={[0.12, 0.42, 0.12]} />
                <Mat color="#1FC9BA" />
              </mesh>
            </group>
          ))
        : [-0.45, 0.45].map((x, i) => (
            <mesh key={x} position={[x, 0.95, -0.1]} rotation={[(i ? s : -s) * 0.4, 0, x > 0 ? -0.5 : 0.5]}>
              <boxGeometry args={[0.12, 0.38, 0.12]} />
              <Mat color="#1FC9BA" />
            </mesh>
          ))}
      {/* head and beak */}
      <group position={[0, 1.55, 0]} rotation={[idle.startX, 0, idle.startZ]}>
        <mesh scale={[1, 0.85, 1]}>
          <icosahedronGeometry args={[0.38, 0]} />
          <Mat color="#2EE6D6" />
        </mesh>
        <mesh position={[0, -0.08, -0.48]}>
          <boxGeometry args={[0.42, 0.2, 0.6]} />
          <Mat color="#5CF0E3" />
        </mesh>
        {/* eyes */}
        {[-0.15, 0.15].map((x) => (
          <group key={x} position={[x, 0.28, -0.18]}>
            <mesh>
              <icosahedronGeometry args={[0.1, 0]} />
              <Mat color="#FFF6EC" />
            </mesh>
            <mesh position={[0, 0, -0.08]}>
              <icosahedronGeometry args={[0.045, 0]} />
              <meshBasicMaterial color="#120A22" />
            </mesh>
          </group>
        ))}
        {/* headphones */}
        <mesh rotation={[0, Math.PI / 2, 0]} position={[0, 0.05, 0]}>
          <torusGeometry args={[0.42, 0.04, 4, 10, Math.PI]} />
          <Mat color="#FF9A3C" />
        </mesh>
        {[-0.42, 0.42].map((x) => (
          <mesh key={x} position={[x, 0.02, 0]}>
            <boxGeometry args={[0.1, 0.24, 0.2]} />
            <Mat color="#FF9A3C" />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// ---------- Live mode (multiple photos): pose per section, idle motion, light tone ----------
export type LiveSettings = {
  limits: number[]; // start frames of the sections (the first section starts at 0; listed from the 2nd section on)
  pose: number[]; // pose number per section (0 hook, 1 why it matters, 2-3 steps, 4 closing), length = limits.length + 1
  light: { light: string; ambient: string; shade: number }[]; // light tone per section, length = limits.length + 1
};

const smooth = (t: number) => {
  const k = Math.min(1, Math.max(0, t));
  return k * k * (3 - 2 * k);
};
// Picks a value with a soft transition at section boundaries: value[poseNo]
const TRANSITION = 14;
const transitionValue = (frame: number, settings: LiveSettings, value: number[]) => {
  let v = value[settings.pose[0]];
  for (let k = 0; k < settings.limits.length; k++) {
    v += (value[settings.pose[k + 1]] - value[settings.pose[k]]) * smooth((frame - (settings.limits[k] - TRANSITION)) / (2 * TRANSITION));
  }
  return v;
};
const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixColor = (a: string, b: string, t: number) => {
  const x = hexRgb(a);
  const y = hexRgb(b);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
};
const transitionColor = (frame: number, settings: LiveSettings, area: "light" | "ambient") => {
  let c = settings.light[0][area];
  for (let k = 0; k < settings.limits.length; k++) c = mixColor(c, settings.light[k + 1][area], smooth((frame - (settings.limits[k] - TRANSITION)) / (2 * TRANSITION)));
  return c;
};

// Pose tables: [hook, why it matters, step A, step B, closing]
const LEO_X = [-1.1, -1.25, -1.5, -0.95, -0.8];
const NIDA_X = [1.15, 1.2, 1.35, 1.55, 0.85];
const LEO_YON = [0.3, 0.45, 0.6, 0.2, 0.08];
const NIDA_DIR = [-0.3, -0.45, -0.3, -0.55, -0.08];
const LEO_TILT = [0, 0.04, 0.16, 0.0, 0]; // forward lean (push)
const LEO_JUMP = [0, 0, 0.04, 0.06, 0.1];
const NIDA_POINT = [-0.15, 1.5, 0.6, 1.6, 2.5]; // arm A: points / waves
const NIDA_WAVE = [-0.15, -0.15, -0.15, 0.6, 2.4]; // arm B
const NIDA_SWING = [0, 0.1, 0.1, 0.12, 0.45]; // hand-wave amplitude

export const Scene3D: React.FC<{ metaphor: Metaphor; showMascots: boolean; photo?: boolean; hookIn?: number; live?: LiveSettings; speech?: { frameNo: number; duration: number; who: "leo" | "nida"; envelope?: number[] }[] }> = ({ metaphor, showMascots, photo, hookIn, live, speech = [] }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const z = frame * SPEED;
  const step = live ? 0 : frame * 0.32;
  const jumping = live ? 0 : Math.abs(Math.sin(step)) * 0.08;

  // live mode values
  const g = (d: number[]) => (live ? transitionValue(frame, live, d) : 0);
  const leoX = live ? g(LEO_X) : -1.1;
  const nidaX = live ? g(NIDA_X) : 1.15;
  const leoDir = live ? g(LEO_YON) : 0.3;
  const nidaDir = live ? g(NIDA_DIR) : -0.3;
  // entry: both mascots spring in at the start of the hook (Leo first, Nida slightly after)
  const leoEntry = live ? spring({ frame: frame - 3, fps, config: { damping: 14, stiffness: 140, overshootClamping: true } }) : 1;
  const nidaEntry = live ? spring({ frame: frame - 12, fps, config: { damping: 14, stiffness: 140, overshootClamping: true } }) : 1;
  const leoJump = live ? Math.abs(Math.sin(frame / 7)) * g(LEO_JUMP) : 0;
  const nidaJump = live ? Math.abs(Math.sin(frame / 8 + 1)) * g(LEO_JUMP) * 0.6 : 0;
  // "talking" wobble during mumbles or voiceover (otherwise zero: the image matches the old one).
  // During voiceover the speaking mascot leans forward slightly (tilt), its head bobs with the voice amplitude, Nida moves her arm, Leo his body.
  const leoTalk = speechMotion(frame, speech, "leo");
  const nidaTalk = speechMotion(frame, speech, "nida");
  const leoIdle: Idle | undefined = live
    ? { breathe: Math.sin(frame / 13) * 0.018 + leoTalk.breathe, startZ: Math.sin(frame / 31) * 0.14 + Math.sin(frame / 11) * 0.03 + leoTalk.startZ, startX: Math.sin(frame / 23 + 1) * 0.09 + (frame > 8 ? 0 : 0) + leoTalk.startX, tilt: g(LEO_TILT) + leoTalk.tilt * 0.15 }
    : undefined;
  const nidaIdle: Idle | undefined = live
    ? { breathe: Math.sin(frame / 12 + 2) * 0.02 + nidaTalk.breathe, startZ: Math.sin(frame / 27 + 2) * -0.12 + nidaTalk.startZ, startX: Math.sin(frame / 19) * 0.07 + nidaTalk.startX, tilt: nidaTalk.tilt * 0.12 }
    : undefined;
  const shake = live ? g(NIDA_SWING) : 0;
  const nidaArm: ArmState | undefined = live
    ? { a: g(NIDA_POINT) + Math.sin(frame / 4.5) * shake + nidaTalk.hand * 0.28, b: g(NIDA_WAVE) + Math.sin(frame / 4.5 + 1.5) * shake + nidaTalk.hand * 0.1 }
    : undefined;
  const shadeSettings = live ? live.light.map((i) => i.shade) : [0.2];
  let shadeOpacity = shadeSettings[0];
  if (live) for (let k = 0; k < live.limits.length; k++) shadeOpacity += (shadeSettings[k + 1] - shadeSettings[k]) * smooth((frame - (live.limits[k] - TRANSITION)) / (2 * TRANSITION));
  const keyLight = live ? transitionColor(frame, live, "light") : "#FFE3F0";
  const ambientColor = live ? transitionColor(frame, live, "ambient") : "#C9B8E8";

  const palms = useMemo(
    () =>
      Array.from({ length: 34 }).flatMap((_, i) => [
        { x: -4.6 - (i % 3) * 0.3, z: 100 - i * 7, tilt: 0.08 + (i % 4) * 0.03, size: 4.2 + (i % 3) * 0.6 },
        { x: 4.6 + (i % 2) * 0.4, z: 96.5 - i * 7, tilt: -0.1 - (i % 3) * 0.03, size: 4.6 + (i % 2) * 0.5 },
      ]),
    [],
  );
  const buildings = useMemo(
    () =>
      Array.from({ length: 30 }).flatMap((_, i) => {
        const colorList = ["#2A1748", "#3C2264", "#33195A"];
        const windowPane = ["#FF9A3C", "#FF3D8B", "#2EE6D6"];
        return [
          { x: -11 - (i % 3), z: 100 - i * 8, g: 4, y: 5 + ((i * 7) % 9), d: 5, color: colorList[i % 3], windowPane: windowPane[i % 3] },
          { x: 11 + (i % 2), z: 96 - i * 8, g: 4, y: 6 + ((i * 5) % 8), d: 5, color: colorList[(i + 1) % 3], windowPane: windowPane[(i + 2) % 3] },
        ];
      }),
    [],
  );

  return (
    <ThreeCanvas width={width} height={height} gl={{ alpha: true, antialias: true }} camera={{ fov: 55, near: 0.1, far: 220, position: [0, 2.3, 0.5] }}>
      <Camera hookIn={hookIn} live={!!live} />
      {photo ? null : <fog attach="fog" args={["#C2417A", 25, 140]} />}
      <ambientLight intensity={live ? 0.7 : 0.55} color={ambientColor} />
      <directionalLight position={[-6, 8, -20]} intensity={1.6} color="#FFB070" />
      <hemisphereLight args={["#FF9A3C", "#1B0F33", 0.6]} />
      {/* front light on the mascots' faces (camera side) */}
      <directionalLight position={[2, 5, 10]} intensity={live ? 1.3 : 1.1} color={keyLight} />

      {photo ? null : (
        <>
      {/* ground and road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -20]}>
        <planeGeometry args={[80, 260]} />
        <Mat color="#2A1748" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]}>
        <planeGeometry args={[7, 260]} />
        <Mat color="#1B0F33" />
      </mesh>
      {[-3.75, 3.75].map((x) => (
        <mesh key={x} position={[x, 0.08, -20]}>
          <boxGeometry args={[0.6, 0.16, 260]} />
          <Mat color="#5A3A8C" />
        </mesh>
      ))}
      {Array.from({ length: 70 }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 100 - i * 3.5]}>
          <planeGeometry args={[0.18, 1.6]} />
          <meshBasicMaterial color="#FF9A3C" />
        </mesh>
      ))}

      {palms.map((p, i) => <PalmTree key={i} {...p} />)}
      {buildings.map((b, i) => <Building key={i} {...b} />)}
        </>
      )}
      {/* photo backdrop: no road, buildings or palms; only a soft ground shadow under the mascots */}
      {photo && showMascots ? (
        <>
          {[{ x: leoX, z: z - MASCOT_DISTANCE, r: 0.95 * (1 - leoJump * 0.35) * (live ? Math.min(1, leoEntry) : 1) }, { x: nidaX, z: z - MASCOT_DISTANCE + 0.3, r: 1.05 * (1 - nidaJump * 0.35) * (live ? Math.min(1, nidaEntry) : 1) }].map((gl, i) => (
            <group key={i} position={[gl.x, 0.02, gl.z]} rotation={[-Math.PI / 2, 0, 0]}>
              {[1, 0.7, 0.4].map((k, j) => (
                <mesh key={j} position={[0, 0, j * 0.002]}>
                  <circleGeometry args={[Math.max(0.01, gl.r * k), 28]} />
                  <meshBasicMaterial color="#05020C" transparent opacity={shadeOpacity} depthWrite={false} />
                </mesh>
              ))}
            </group>
          ))}
        </>
      ) : null}
      {metaphor === "barrier" && !photo ? <Barrier z={-14} /> : null}

      {/* mascots walk in front of the camera */}
      {showMascots ? (
        <>
          <group position={[leoX, jumping + leoJump, z - MASCOT_DISTANCE]} rotation={[0, Math.PI + leoDir + (live ? Math.sin(frame / 40) * 0.05 : 0), live ? Math.sin(frame / 34) * 0.025 + leoTalk.hand * 0.04 : 0]} scale={Math.max(0.001, leoEntry)}>
            <Leo3D step={step} idle={leoIdle} />
          </group>
          <group position={[nidaX, jumping * 0.7 + nidaJump, z - MASCOT_DISTANCE + 0.3]} rotation={[0, Math.PI + nidaDir + (live ? Math.sin(frame / 37 + 1) * 0.05 : 0), live ? Math.sin(frame / 29 + 1) * 0.025 : 0]} scale={Math.max(0.001, nidaEntry)}>
            <Nida3D step={step} idle={nidaIdle} arm={nidaArm} />
          </group>
        </>
      ) : null}
    </ThreeCanvas>
  );
};
