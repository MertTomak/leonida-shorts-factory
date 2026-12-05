import React from "react";
import { MusicLayer } from "../shared/Music";
import { SoundLayer } from "../shared/Sounds";
import { SPEECH_MUSIC_VOLUME, SFX_MUSIC_VOLUME, DEFAULT_SPEECH_VOLUME, animationSoundPlan, type Speech } from "../shared/soundPlan";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, COLORS, BADGE, VARIANTS, upper, type Variant } from "../brand/tokens";
import type { AnimationData, Photo } from "../types";
import { PHOTO_CREDIT, Watermark, Badge, SeriesLabel, KeySequence } from "../shared/components";
import { SAFE, SafeGuides } from "../shared/safeArea";
import { Scene3D, type LiveSettings } from "./Scene3D";
import { KineticCaption, VoicedKaraoke, voicedChunks } from "./KineticCaption";
import { IllustrationAnimation } from "../illustration/IllustrationAnimation";

// Timeline (seconds): hook 0-1.5 · why it matters 1.5-6 · steps from 6 · closing: last 5 sec
const HOOK = 1.5;
const WHY = 4.5;
const STEP_DEFAULT = 8;
const CLOSING = 5;

// Voiceover plan: when the data has dialogue, sounds.voiceover is on and produce.mjs added the timeline
const voiceover = (data: AnimationData) => (data.dialogue && data.sounds?.voiceover ? data.voiceoverPlan : undefined);

// Section durations: durations computed from the voiceover win; otherwise data.durations / stepList[].seconds, otherwise the old values
const hookSeconds = (data: AnimationData) => voiceover(data)?.durations.hook ?? data.durations?.hook ?? HOOK;
const whySec = (data: AnimationData) => voiceover(data)?.durations.whyItMatters ?? data.durations?.whyItMatters ?? WHY;
const closingSec = (data: AnimationData) => voiceover(data)?.durations.closing ?? data.durations?.closing ?? CLOSING;
const stepSec = (data: AnimationData, i: number) => voiceover(data)?.durations.stepList[i] ?? data.stepList[i].seconds ?? STEP_DEFAULT;

export const animationDuration = (data: AnimationData, fps: number) =>
  Math.round(hookSeconds(data) * fps) + Math.round(whySec(data) * fps) + data.stepList.reduce((t, _, i) => t + Math.round(stepSec(data, i) * fps), 0) + Math.round(closingSec(data) * fps);

// Photo list: "photos" if given, otherwise the single "photo" (old look)
const photoList = (data: AnimationData): Photo[] => (data.photos?.length ? data.photos : data.photo ? [data.photo] : []);
const TRANSITION_FRAMES = 21; // 0.7 sec cross-fade
const MOTION: Record<NonNullable<Photo["motion"]>, { z: [number, number]; x: [number, number]; y: [number, number] }> = {
  zoomIn: { z: [1.0, 1.12], x: [0, 0], y: [0, 0] },
  zoomOut: { z: [1.12, 1.0], x: [0, 0], y: [0, 0] },
  toLeft: { z: [1.02, 1.08], x: [110, -110], y: [0, 0] },
  toRight: { z: [1.08, 1.02], x: [-110, 110], y: [0, 0] },
  up: { z: [1.02, 1.08], x: [0, 0], y: [50, -50] },
  down: { z: [1.08, 1.02], x: [0, 0], y: [-50, 50] },
};

const PHOTO_FOCUS = { center: "50% 50%", top: "50% 15%", bottom: "50% 85%", left: "15% 50%", right: "85% 50%" } as const;
const entry = (frame: number, fps: number) => spring({ frame, fps, config: { damping: 14, stiffness: 140 } });

// Hook rule (every variant): white text with a thick dark outline, covering the top third of the screen.
// The color never matches the backdrop; it stays readable over the sun or the sky.
const HOOK_OUTLINE = "#120A22";
const hookSizePx = (text: string, widthPx = 960) => {
  const longest = Math.max(...upper(text).split(/\s+/).map((k) => k.length));
  return Math.min(240, Math.floor(widthPx / (longest * 0.5)));
};

const Hook: React.FC<{ data: AnimationData; v: Variant }> = ({ data, v }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = entry(frame, fps);
  const exit = interpolate(frame, [hookSeconds(data) * fps - 6, hookSeconds(data) * fps], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const safe = data.safeArea === true;
  const photoSafe = safe && photoList(data).length > 0;
  const size = photoSafe ? Math.round(hookSizePx(data.hook, 840) * 0.7) : safe ? Math.round(hookSizePx(data.hook, 840) * 0.82) : hookSizePx(data.hook, 960);
  const badgeBlock = (
    <div style={{ marginTop: photoSafe ? 0 : 22, opacity: g, background: "rgba(18,10,34,.8)", borderRadius: 16, padding: "6px 18px 6px 6px" }}>
      <Badge verdict={data.verdict} note={data.verdictNote} size={safe ? 34 : 28} />
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: safe ? SAFE.top : 130, paddingLeft: safe ? 60 : 0, paddingRight: safe ? SAFE.right : 0, opacity: exit }}>
      <SeriesLabel series={data.series} section={data.section} v={v} size={42} />
      {photoSafe ? (
        // photo + safe area: badge and watermark on top as in the other sections (dark background), the mascot's head stays free
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, marginTop: 20, marginBottom: 22 }}>
          {badgeBlock}
          <div style={{ width: 900, opacity: g, background: "rgba(18,10,34,0.6)", borderRadius: 12 }}><Watermark edgePx={0} opacityValue={0.7} single /></div>
        </div>
      ) : <div style={{ height: 24 }} />}
      {data.metaphor === "countdown" ? (
        <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: safe ? 166 : 200, lineHeight: 1, color: "#FFFFFF", WebkitTextStroke: `16px ${HOOK_OUTLINE}`, paintOrder: "stroke fill", scale: String(g) }}>
          {Math.max(1, 10 - Math.floor((frame / (HOOK * fps)) * 3))}
        </div>
      ) : null}
      <div
        style={{
          scale: String(0.7 + 0.3 * Math.min(g, 1)), padding: safe ? "0" : "0 60px", textAlign: "center", fontFamily: FONT.heading, fontWeight: 900,
          fontSize: size, lineHeight: 0.92, letterSpacing: -1, color: "#FFFFFF",
          WebkitTextStroke: `${Math.round(size * 0.09)}px ${HOOK_OUTLINE}`, paintOrder: "stroke fill",
          textShadow: `0 ${Math.round(size * 0.05)}px 0 ${HOOK_OUTLINE}`,
        }}
      >
        {upper(data.hook)}
      </div>
      {data.hookSub ? (
        <div style={{ marginTop: 22, opacity: g, fontFamily: FONT.text, fontWeight: 800, fontSize: safe ? 42 : 50, lineHeight: 1.2, color: "#FFFFFF", textAlign: "center", padding: safe ? "0" : "0 70px", WebkitTextStroke: `10px ${HOOK_OUTLINE}`, paintOrder: "stroke fill" }}>
          {data.hookSub}
        </div>
      ) : null}
      {photoSafe ? null : badgeBlock}
      {safe && !photoSafe ? <div style={{ marginTop: 20, width: 900, opacity: g }}><Watermark edgePx={0} opacityValue={0.55} single /></div> : null}
    </AbsoluteFill>
  );
};

const Panel: React.FC<{ children: React.ReactNode; v: Variant; length: number; safe?: boolean; photo?: boolean }> = ({ children, v, length, safe, photo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = entry(frame, fps);
  const exit = interpolate(frame, [length - 8, length], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill style={{ paddingTop: safe ? 450 : 360, paddingLeft: 60, paddingRight: safe ? SAFE.right : 60 }}>
      <div
        style={{
          translate: `${(1 - g) * 900 - exit * 900}px 0px`, opacity: 1 - exit, background: photo ? "rgba(18,10,34,0.78)" : "rgba(27,15,51,0.86)",
          border: `3px solid ${v.boxEdge}`, borderLeft: `12px solid ${v.accent}`, borderRadius: 32, padding: "36px 44px",
          boxShadow: "0 20px 60px rgba(0,0,0,.45)",
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

const AnimationClassic: React.FC<{ data: AnimationData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const v = VARIANTS[data.variant];
  const safe = data.safeArea === true;
  const photos = photoList(data);
  const hasPhoto = photos.length > 0;
  const multiPhoto = !!data.photos && data.photos.length > 1;

  // start frames of the sections
  const hookEnd = Math.round(hookSeconds(data) * fps);
  const whyEnd = hookEnd + Math.round(whySec(data) * fps);
  let t = whyEnd;
  const stepList = data.stepList.map((a, i) => {
    const length = Math.round(stepSec(data, i) * fps);
    const start = t;
    t += length;
    return { ...a, start, length };
  });
  const closingStart = t;

  const captions = [
    { start: 0, length: hookEnd, text: data.hookCaption },
    { start: hookEnd, length: whyEnd - hookEnd, text: data.whyItMatters.caption },
    ...stepList.map((a) => ({ start: a.start, length: a.length, text: a.caption })),
    { start: closingStart, length: durationInFrames - closingStart, text: data.closing.caption },
  ];

  const sun = interpolate(frame, [0, durationInFrames], [0, 40]);

  // photo sections: 1 hook + why it matters, then each step, last the closing
  const sections = [
    { start: 0, end: whyEnd, pose: 0 },
    ...stepList.map((a, i) => ({ start: a.start, end: a.start + a.length, pose: 2 + (i % 2) })),
    { start: closingStart, end: durationInFrames, pose: 4 },
  ];
  const live: LiveSettings | undefined = multiPhoto
    ? {
        limits: [hookEnd, ...sections.slice(1).map((b) => b.start)],
        pose: [0, 1, ...sections.slice(1).map((b) => b.pose)],
        light: [0, 0, ...sections.slice(1).map((_, i) => i + 1)].map((b) => {
          const f = photos[b % photos.length];
          return { light: f.light ?? "#FFE3F0", ambient: f.ambient ?? "#C9B8E8", shade: f.shade ?? 0.2 };
        }),
      }
    : undefined;

  // voiceover lines (in frames)
  const plan = voiceover(data);
  const speeches: Speech[] = plan
    ? plan.lines.map((s) => ({ frameNo: Math.round(s.start * fps), duration: Math.round(s.duration * fps), who: s.who, file: s.file, vol: data.sounds?.speechVolume ?? DEFAULT_SPEECH_VOLUME, envelope: s.envelope, note: `${s.no}. ${s.who === "leo" ? "Leo" : "Nida"}: ${s.text}` }))
    : [];

  // sound effects, mumbles and voiceover (turned on with data.sounds; otherwise an empty plan)
  const soundPlan = animationSoundPlan({
    fps,
    duration: durationInFrames,
    sections: [
      { start: 0, end: hookEnd, name: "hook" },
      { start: hookEnd, end: whyEnd, name: "why it matters" },
      ...stepList.map((a, i) => ({ start: a.start, end: a.start + a.length, name: `step ${i + 1}` })),
      { start: closingStart, end: durationInFrames, name: "closing" },
    ],
    photoBounds: multiPhoto ? sections.slice(1).map((b) => b.start) : [],
    live: live ? { limits: live.limits, pose: live.pose } : undefined,
    settings: data.sounds,
    speeches,
  });
  const hasSound = !!(data.sounds?.sfx || data.sounds?.mumbles || speeches.length);
  const musicVolume = data.musicVolume ?? (hasSound ? SFX_MUSIC_VOLUME : undefined);

  return (
    <AbsoluteFill style={{ background: COLORS.night900 }}>
      <MusicLayer music={data.music} vol={musicVolume} speeches={speeches} low={data.sounds?.musicLow ?? SPEECH_MUSIC_VOLUME} />
      <SoundLayer plan={soundPlan} />
      {hasPhoto ? (
        <>
          {/* official game photo: full screen, slow Ken Burns, behind the mascots and the panel */}
          {multiPhoto ? (
            photos.length > 1 && sections.map((b, i) => {
              const f = photos[i % photos.length];
              const start = i === 0 ? 0 : b.start - Math.round(TRANSITION_FRAMES / 2);
              const end = b.end + (i === sections.length - 1 ? 0 : Math.round(TRANSITION_FRAMES / 2));
              if (frame < start || frame > end) return null;
              const opacityK = interpolate(frame, [start, start + (i === 0 ? 1 : TRANSITION_FRAMES), end - TRANSITION_FRAMES, end], [i === 0 ? 1 : 0, 1, 1, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const h = MOTION[f.motion ?? "zoomIn"];
              const advance = interpolate(frame, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
              const lerp = (r: [number, number]) => r[0] + (r[1] - r[0]) * advance;
              return (
                <AbsoluteFill key={i} style={{ background: "#120A22", overflow: "hidden", opacity: opacityK }}>
                  {/* the box overflows the screen (150 px on the sides, 60 px top and bottom): no empty edge while it shifts */}
                  <Img
                    src={staticFile(`kit/game-images/${f.file}`)}
                    style={{
                      position: "absolute", left: -150, top: -60, width: 1380, height: 2040, objectFit: "cover", objectPosition: PHOTO_FOCUS[f.focus ?? "center"],
                      transform: `scale(${lerp(h.z)}) translate(${lerp(h.x)}px, ${lerp(h.y)}px)`,
                    }}
                  />
                  {/* dark top and bottom, open middle: the photo reads clearly; dimming is tuned per photo */}
                  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(18,10,34,0.78) 0%, rgba(18,10,34,0.55) 12%, rgba(18,10,34,${f.dimming ?? 0.15}) 30%, rgba(18,10,34,${f.dimming ?? 0.15}) 58%, rgba(18,10,34,0.6) 74%, rgba(18,10,34,0.88) 100%)` }} />
                </AbsoluteFill>
              );
            })
          ) : (
            <>
          <AbsoluteFill style={{ background: "#120A22", overflow: "hidden" }}>
            <Img
              src={staticFile(`kit/game-images/${photos[0].file}`)}
              style={{
                width: "100%", height: "100%", objectFit: "cover", objectPosition: PHOTO_FOCUS[photos[0].focus ?? "center"],
                transform: `scale(${interpolate(frame, [0, durationInFrames], [1.06, 1.16])}) translateX(${interpolate(frame, [0, durationInFrames], [-14, 14])}px)`,
              }}
            />
          </AbsoluteFill>
          {/* dark top and bottom, open middle: the photo reads clearly */}
          <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(18,10,34,0.78) 0%, rgba(18,10,34,0.55) 12%, rgba(18,10,34,${photos[0].dimming ?? 0.15}) 30%, rgba(18,10,34,${photos[0].dimming ?? 0.15}) 58%, rgba(18,10,34,0.6) 74%, rgba(18,10,34,0.88) 100%)` }} />
            </>
          )}
        </>
      ) : (
        <>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, #120A22 0%, #2A1748 22%, #5C1E5A 40%, #C2417A 52%, #FF7A5A 60%, #FF9A3C 66%)` }} />
      <div style={{ position: "absolute", left: 540 - 260, top: 520 + sun, width: 520, height: 520, borderRadius: "50%", background: "linear-gradient(180deg, #FFD27A 0%, #FF9A3C 45%, #FF3D8B 100%)", opacity: 0.9 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 300 + i * 42, height: 8 + i * 3, background: "#C2417A" }} />
        ))}
      </div>

        </>
      )}

      {/* 3D scene */}
      <AbsoluteFill>
        <Scene3D metaphor={data.metaphor} showMascots photo={hasPhoto} hookIn={hasPhoto && safe ? hookEnd : 0} live={live} speech={speeches.length ? speeches : soundPlan.mumbles} />
      </AbsoluteFill>

      {/* top and bottom dimming for readability */}
      {hasPhoto ? null : <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(18,10,34,.75) 0%, rgba(18,10,34,0) 22%, rgba(18,10,34,0) 62%, rgba(18,10,34,.7) 82%, rgba(18,10,34,.9) 100%)" }} />}

      {/* top info: series label, badge, watermark */}
      <div style={{ position: "absolute", top: safe ? SAFE.top : 150, left: safe ? SAFE.left : 60, right: safe ? SAFE.right : 60, display: "flex", flexDirection: "column", alignItems: "center", gap: safe ? 20 : 18 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: interpolate(frame, [hookEnd - 4, hookEnd + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <SeriesLabel series={data.series} section={data.section} v={v} size={42} />
          <div style={hasPhoto && safe ? { background: "rgba(18,10,34,.8)", borderRadius: 16, padding: "6px 18px 6px 6px" } : undefined}>
            <Badge verdict={data.verdict} note={data.verdictNote} size={safe ? 34 : 28} />
          </div>
        </div>
        {safe ? <div style={{ width: 900, opacity: interpolate(frame, [hookEnd - 4, hookEnd + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), background: hasPhoto ? "rgba(18,10,34,0.6)" : undefined, borderRadius: 12 }}><Watermark edgePx={0} opacityValue={hasPhoto ? 0.7 : 0.55} single /></div> : null}
      </div>
      {!safe ? (
        <div style={{ position: "absolute", top: 300, left: 0, right: 0, opacity: interpolate(frame, [hookEnd - 4, hookEnd + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <Watermark edgePx={0} opacityValue={0.22} />
        </div>
      ) : null}
      {data.sample ? (
        <div style={{ position: "absolute", top: 110, right: -80, rotate: "35deg", background: BADGE["RUMOR"].bg, color: COLORS.night900, fontFamily: FONT.heading, fontWeight: 800, fontSize: 24, letterSpacing: 2, padding: "8px 100px" }}>
          SAMPLE · NOT VERIFIED
        </div>
      ) : null}
      {safe && data.safeAreaLine ? <SafeGuides /> : null}

      {/* hook */}
      <Sequence durationInFrames={hookEnd} name="Hook">
        <Hook data={data} v={v} />
      </Sequence>

      {/* why it matters */}
      <Sequence from={hookEnd} durationInFrames={whyEnd - hookEnd} name="Why it matters">
        <Panel photo={hasPhoto} safe={safe} v={v} length={whyEnd - hookEnd}>
          <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: safe ? 76 : 92, lineHeight: 1, color: v.accent }}>WHY IT MATTERS</div>
          <div style={{ marginTop: 18, fontFamily: FONT.text, fontWeight: 600, fontSize: safe ? 37 : 44, lineHeight: 1.3, color: COLORS.text }}>{data.whyItMatters.text}</div>
        </Panel>
      </Sequence>

      {/* numbered steps */}
      {stepList.map((a, i) => (
        <Sequence key={i} from={a.start} durationInFrames={a.length} name={`Step ${i + 1}`}>
          <Panel photo={hasPhoto} safe={safe} v={v} length={a.length}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
              <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: safe ? 108 : 130, lineHeight: 0.9, color: v.accent2 }}>{String(i + 1).padStart(2, "0")}</div>
              <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: safe ? 70 : 84, lineHeight: 0.95, color: COLORS.text }}>{upper(a.heading)}</div>
            </div>
            <div style={{ marginTop: 18, fontFamily: FONT.text, fontWeight: 600, fontSize: safe ? 36 : 42, lineHeight: 1.3, color: COLORS.text }}>{a.text}</div>
            {a.ps5 || a.xbox ? (
              <div style={{ marginTop: 26, display: "flex", gap: 40 }}>
                {a.ps5 ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span style={{ fontFamily: FONT.heading, fontWeight: 800, fontSize: safe ? 30 : 34, color: COLORS.ps5 }}>PS5</span>
                    <KeySequence keyCaps={a.ps5} size={safe ? 60 : 70} textSizePx={safe ? 30 : 34} />
                  </div>
                ) : null}
                {a.xbox ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span style={{ fontFamily: FONT.heading, fontWeight: 800, fontSize: safe ? 30 : 34, color: COLORS.xbox }}>XBOX</span>
                    <KeySequence keyCaps={a.xbox} size={safe ? 60 : 70} textSizePx={safe ? 30 : 34} />
                  </div>
                ) : null}
              </div>
            ) : null}
          </Panel>
        </Sequence>
      ))}

      {/* closing */}
      <Sequence from={closingStart} name="Closing">
        <Panel photo={hasPhoto} safe={safe} v={v} length={durationInFrames - closingStart + 30}>
          <div style={{ fontFamily: FONT.text, fontWeight: 700, fontSize: safe ? 37 : 44, lineHeight: 1.3, color: COLORS.text, textWrap: safe ? "balance" : undefined }}>{data.closing.summary}</div>
          <div style={{ marginTop: 26, fontFamily: FONT.heading, fontWeight: 900, fontSize: safe ? 64 : 76, lineHeight: 1, color: v.accent, textWrap: safe ? "balance" : undefined }}>
            {upper(`Follow for part ${(data.section ?? 1) + 1}`)}
          </div>
          <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 18 }}>
            <Img src={staticFile("kit/icons/general/question.svg")} style={{ height: 60 }} />
            <div style={{ fontFamily: FONT.text, fontWeight: 700, fontSize: safe ? 34 : 40, color: COLORS.teal, textWrap: safe ? "balance" : undefined }}>{data.closing.question}</div>
          </div>
        </Panel>
      </Sequence>

      {/* kinetic captions: with voiceover + karaoke, from the dialogue lines in sync with the audio; otherwise the old per-section captions */}
      {plan && data.captionStyle === "karaoke" ? (
        <VoicedKaraoke
          chunks={voicedChunks(plan.lines, [hookEnd, whyEnd, ...stepList.map((a) => a.start + a.length), durationInFrames], fps)}
          safe={safe}
          photo={hasPhoto}
          tip={(data.speakerHint ?? "dot") === "dot"}
        />
      ) : captions.map((a, i) => (
        <Sequence key={i} from={a.start} durationInFrames={a.length} name={`Caption ${i + 1}`}>
          <KineticCaption text={a.text} safe={safe} photo={hasPhoto} slow={data.slowCaption} karaoke={data.captionStyle === "karaoke"} />
        </Sequence>
      ))}

      {/* photo credit: inside the safe area, just above the signature, for the whole video */}
      {hasPhoto ? (
        <div style={{ position: "absolute", bottom: SAFE.bottom + 44, left: 0, right: safe ? SAFE.right : 0, textAlign: "center", fontFamily: FONT.text, fontWeight: 600, fontSize: 26, color: COLORS.textSecondary, opacity: 0.9, textShadow: "0 2px 6px rgba(18,10,34,.9)" }}>
          {photos[0].credit ?? PHOTO_CREDIT}
        </div>
      ) : null}

      {/* bottom signature */}
      <div style={{ position: "absolute", bottom: safe ? SAFE.bottom : 70, left: 0, right: safe ? SAFE.right : 0, textAlign: "center", fontFamily: FONT.text, fontWeight: 600, fontSize: 28, color: COLORS.textSecondary, opacity: 0.85 }}>
        @leonidaguide · Not an official account
      </div>
    </AbsoluteFill>
  );
};

// Section starts (frames): hook, why it matters, steps, closing
const sectionStarts = (data: AnimationData, fps: number) => {
  const b = [0, Math.round(hookSeconds(data) * fps)];
  b.push(b[1] + Math.round(whySec(data) * fps));
  data.stepList.forEach((_, i) => b.push(b[b.length - 1] + Math.round(stepSec(data, i) * fps)));
  return b;
};

// Style choice: data.styleObj === "illustration" uses the flat vector scene engine, otherwise the old look unchanged.
export const Animation: React.FC<{ data: AnimationData }> = ({ data }) => {
  const { fps } = useVideoConfig();
  return data.styleObj === "illustration" && data.scenes?.length ? <IllustrationAnimation data={data} sectionStarts={sectionStarts(data, fps)} /> : <AnimationClassic data={data} />;
};
