// The carousel's vertical "scroll card" video · illustration style (data.styleObj === "illustration").
// YouTube Shorts, 1080x1920, 30 fps. Details: PRODUCTION.md · "Scroll-card video (illustration)".
// - Background: the channel's dotted navy background; the cover and CTA card use the duo (Leo pink / Nida teal) background.
// - On top (inside the safe area): teal series strip ("SERIES · TOPIC") + segmented progress bar and "3/10".
// - Card is 900 px wide (scale 0.833; 36 px body → 30 px), dark frame + hard shadow, x 40-940 (the whole safe area).
//   The card's own bottom-right counter is hidden in the video (the top strip shows "3/10"); the source strip stays. PNGs don't change.
// - Card duration follows reading speed (cardSeconds: 2 sec + characters/25), total at most ~75 sec; whip transition (horizontal slide + tilt),
//   1.5% slow zoom while the card holds (886 → 900 px).
// - Sound: music + whoosh on transitions, pop on the cover, ding on the CTA card (sounds.sfx).
// No channel name, handle, watermark or "not an official account" line (owner's decision, 03.12.2026).
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, upper } from "../brand/tokens";
import type { CarouselData, IllCard } from "../types";
import { OutlineText, textWidth, useFontReady } from "../illustration/components";
import { DuoBackground, DottedBackground } from "../illustration/backgrounds";
import { P, clampOpts, pop } from "../illustration/base";
import { MusicLayer } from "../shared/Music";
import { SoundLayer } from "../shared/Sounds";
import { SFX_MUSIC_VOLUME, cheatIllSoundPlan } from "../shared/soundPlan";
import { CarouselIllCard } from "./CarouselIllustration";

export const SCROLL_ILL_TRANSITION = 0.35; // sec: whip transition between cards
export const SCROLL_ILL_MAX_LEN = 75; // sec: target upper limit for the video (changed with scrollVideo.longest)
const CARD_W = 900; // on-screen card width (px): the whole safe area
const SCALE = CARD_W / 1080; // 0,833
const CARD_SIZE = Math.round(1350 * SCALE); // 1125
const CARD_X = 40; // x 40-940 (safe area: right 140)
const CARD_Y = 368; // y 368-1493
// 1.5% slow zoom while the card holds: 0.985 → 1 (886 → 900 px). The card never exceeds 900 px (x 40-940).
const BREATH = 0.015;
const STRIP_Y = 212;
const PROGRESS_Y = 304;
const AREA_LEFT = 40;
const AREA_W = 900; // x 40-940

// ---------- reading time ----------
const textLabel = (x: unknown): string => (Array.isArray(x) ? x.map(textLabel).join(" ") : typeof x === "string" ? x : "");
// Character count of the text to read on the card: heading (category, heading, top line), explanation (explanation, recipe, steps,
// items, footnote, promise, in-game name, source note), stickers and the source line
export const cardTextLength = (k: IllCard): number => {
  const a = k as unknown as Record<string, unknown>;
  const parts = [
    textLabel(a.heading), textLabel(a.category), textLabel(a.topLine),
    textLabel(a.explanation), textLabel(a.recipe), textLabel(a.items), textLabel(((a.stepList as { text: string }[] | undefined) ?? []).map((x) => x.text)),
    textLabel(a.footnote), textLabel(a.promise), textLabel(a.inGameName), textLabel(a.sourceNote),
    textLabel((k.stickers ?? []).map((s) => `${s.text} ${s.bottom ?? ""}`)),
    textLabel(a.source),
  ];
  return parts.join(" ").replace(/\s+/g, " ").trim().length;
};
// Reading formula: 2 sec to scan + characters / 25 (characters/sec; comfortable reading on a phone)
const readingSeconds = (k: IllCard) => 2 + cardTextLength(k) / 25;
export const CARD_TIME_LIMIT = {
  cover: 3.5,
  cta: 4,
  info: { bottom: 5, top: 10 },
  map: { bottom: 5.5, top: 10 },
  stepList: { bottom: 5.5, top: 10 },
  summary: { bottom: 9, top: 12, item: 0.8 },
} as const;
// ceiling: upper limit for info/map/steps (scrollIllDurations lowers it if the total limit is exceeded)
export const cardSeconds = (k: IllCard, ceiling: number = CARD_TIME_LIMIT.info.top): number => {
  const S = CARD_TIME_LIMIT;
  if (k.type === "cover") return S.cover;
  if (k.type === "cta") return S.cta;
  if (k.type === "summary") return Math.min(S.summary.top, Math.max(S.summary.bottom, readingSeconds(k) + S.summary.item * k.items.length));
  const { bottom } = S[k.type];
  return Math.max(bottom, Math.min(ceiling, S[k.type].top, readingSeconds(k)));
};
const frameNo = (s: number, fps: number) => Math.round(s * fps);
const totalFrames = (durations: number[], fps: number) => durations.reduce((a, s) => a + frameNo(s, fps), 0) + frameNo(SCROLL_ILL_TRANSITION, fps) * Math.max(0, durations.length - 1);
// Per-card durations (sec, rounded to 0.1). Manual duration: card.duration or scrollVideo.durations[i] (card.duration wins).
// If the total exceeds scrollVideo.longest (default 75 sec), the shared ceiling of info/map/steps cards is lowered in 0.1 sec steps;
// summary, manually timed cards and the longest-text card are kept (they keep their formula time). Lower limits are never crossed.
export const scrollIllDurations = (data: CarouselData, fps = 30): number[] => {
  const cardList = data.cardList as IllCard[];
  const manual = cardList.map((k, i) => k.duration ?? data.scrollVideo?.durations?.[i]);
  const round = (x: number) => Math.round(x * 10) / 10;
  const compute = (ceiling: number, kept: number) =>
    cardList.map((k, i) => round(manual[i] ?? cardSeconds(k, i === kept ? CARD_TIME_LIMIT.info.top : ceiling)));
  let durations = compute(CARD_TIME_LIMIT.info.top, -1);
  const target = (data.scrollVideo?.longest ?? SCROLL_ILL_MAX_LEN) * fps;
  if (totalFrames(durations, fps) <= target) return durations;
  let kept = -1;
  cardList.forEach((k, i) => {
    if (manual[i] !== undefined || !["info", "map", "stepList"].includes(k.type)) return;
    if (kept < 0 || cardTextLength(k) > cardTextLength(cardList[kept])) kept = i;
  });
  for (let t = CARD_TIME_LIMIT.info.top * 10; t >= CARD_TIME_LIMIT.info.bottom * 10; t--) {
    durations = compute(t / 10, kept);
    if (totalFrames(durations, fps) <= target) break;
  }
  return durations;
};
// Timeline in frames: card i is fully visible from start[i]; transition[i] is the first frame of the card i → i+1 transition
export const scrollIllTimes = (data: CarouselData, fps: number) => {
  const durations = scrollIllDurations(data, fps).map((s) => Math.round(s * fps));
  const T = Math.round(SCROLL_ILL_TRANSITION * fps);
  const start: number[] = [];
  const transition: number[] = [];
  let t = 0;
  durations.forEach((d, i) => {
    start.push(t);
    t += d;
    if (i < durations.length - 1) {
      transition.push(t);
      t += T;
    }
  });
  return { durations, T, start, transition, total: t };
};
export const scrollIllDuration = (data: CarouselData, fps: number) => scrollIllTimes(data, fps).total;

// ---------- top strip ----------
const topTitle = (data: CarouselData) => upper(data.scrollVideo?.topTitle ?? data.series);

const SeriesRibbon: React.FC<{ text: string; size: number }> = ({ text, size }) => (
  <div style={{ display: "inline-block", rotate: "-1.2deg", background: P.teal, border: `6px solid ${P.night}`, borderRadius: 14, boxShadow: `0 8px 0 ${P.night}`, padding: "5px 20px 1px", fontFamily: FONT.heading, fontWeight: 900, fontSize: size, lineHeight: 1.05, color: P.night, letterSpacing: 0.5, whiteSpace: "nowrap" }}>
    {text}
  </div>
);

// Segmented progress bar: past cards filled, the current card fills during its duration
const Progress: React.FC<{ n: number; current: number; fillRatio: number; widthPx: number }> = ({ n, current, fillRatio, widthPx }) => {
  const gapW = n > 6 ? 8 : 10;
  const part = (widthPx - gapW * (n - 1)) / n;
  return (
    <div style={{ display: "flex", gap: gapW, width: widthPx }}>
      {Array.from({ length: n }).map((_, i) => {
        const d = i < current ? 1 : i === current ? fillRatio : 0;
        return (
          <div key={i} style={{ width: part, height: 16, borderRadius: 999, background: "rgba(255,246,230,0.22)", border: `3px solid ${P.night}`, overflow: "hidden", boxSizing: "content-box" }}>
            <div style={{ width: `${d * 100}%`, height: "100%", background: i % 2 ? P.teal : P.pink }} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- video ----------
export const ScrollCardIllVideo: React.FC<{ data: CarouselData }> = ({ data }) => {
  const ready = useFontReady();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardList = data.cardList as IllCard[];
  const n = cardList.length;
  const z = scrollIllTimes(data, fps);
  const T = z.T;

  // current card and transition progress (p: 0..n-1, fractional part during a transition)
  let k = 0;
  for (let i = 0; i < n; i++) if (frame >= z.start[i]) k = i;
  let e = 0; // k → k+1 transition (0-1)
  let inTransition = -1;
  for (let i = 0; i < n - 1; i++) {
    if (frame >= z.transition[i] && frame < z.transition[i] + T) {
      inTransition = i;
      e = interpolate(frame, [z.transition[i], z.transition[i] + T], [0, 1], { ...clampOpts, easing: Easing.inOut(Easing.cubic) });
    }
  }
  const p = inTransition >= 0 ? inTransition + e : k;
  const visibleNo = Math.min(n, Math.round(p) + 1);

  // top strip: text sized to fit 900 px (at most 44 px)
  const heading = topTitle(data);
  const stripSize = Math.min(44, Math.floor(44 * (AREA_W - 60) / Math.max(1, textWidth(heading, FONT.heading, 900, 44, 0.5))));
  if (ready && stripSize < 34) throw new Error(`Scroll-card video: top title "${heading}" doesn't fit 900 px at 34 px; shorten scrollVideo.topTitle`);
  const counterText = `${visibleNo}/${n}`;
  const counterW = Math.ceil(textWidth(`${n}/${n}`, FONT.heading, 900, 44)) + 20;

  // fill ratio within the card's own duration (progress bar)
  const current = Math.min(n - 1, Math.round(p));
  const currentStart = z.start[current];
  const currentEnd = current < n - 1 ? z.transition[current] + T : z.total;
  const fillRatio = interpolate(frame, [currentStart, currentEnd], [0, 1], clampOpts);

  // card motion: whip (outgoing to the left, incoming from the right; tilt), breathing while it holds
  const cardStyle = (i: number): React.CSSProperties | null => {
    const d = i - p;
    if (Math.abs(d) >= 1) return null;
    const x = d * 1100;
    const lastFrame = i < n - 1 ? z.transition[i] + T : z.total;
    const breathe = 1 - BREATH + BREATH * interpolate(frame, [z.start[i], lastFrame], [0, 1], { ...clampOpts, easing: Easing.inOut(Easing.sin) });
    const entry = i === 0 ? pop(frame, 0, 9) : 1;
    return {
      position: "absolute", left: CARD_X, top: CARD_Y, width: CARD_W, height: CARD_SIZE,
      transform: `translateX(${x}px) skewX(${-d * 8}deg) scale(${breathe * entry})`, transformOrigin: "50% 50%",
      borderRadius: 26, boxShadow: `0 14px 0 ${P.night}`,
    };
  };

  // background: duo on the cover and CTA, dotted navy on the cards in between
  const duoOpacity = n > 1
    ? Math.max(
        interpolate(frame, [z.transition[0], z.transition[0] + T], [1, 0], clampOpts),
        cardList[n - 1].type === "cta" ? interpolate(frame, [z.transition[n - 2], z.transition[n - 2] + T], [0, 1], clampOpts) : 0,
      )
    : 1;

  // sound: pop on the cover, whoosh on every transition, ding when the CTA card settles
  const hasCta = cardList[n - 1]?.type === "cta" && n > 1;
  const soundPlan = cheatIllSoundPlan({
    fps,
    pops: [1],
    blips: [],
    whooshes: z.transition.map((g) => g + 1),
    dings: hasCta ? [z.transition[n - 2] + T] : [],
    settings: data.sounds,
  });
  const musicVolume = data.musicVolume ?? (data.sounds?.sfx ? SFX_MUSIC_VOLUME : undefined);

  return (
    <AbsoluteFill style={{ background: P.night, overflow: "hidden" }}>
      <MusicLayer music={data.music} vol={musicVolume} />
      <SoundLayer plan={soundPlan} />

      <DottedBackground t={frame} color="navy" />
      {duoOpacity > 0 ? <AbsoluteFill style={{ opacity: duoOpacity }}><DuoBackground t={frame} confetti={false} /></AbsoluteFill> : null}

      {/* top strip: series · topic + progress (y 212-336, x 40-940) */}
      <div style={{ position: "absolute", left: AREA_LEFT + 4, top: STRIP_Y, scale: String(pop(frame, 2, 9)), transformOrigin: "0% 50%" }}>
        <SeriesRibbon text={heading} size={stripSize} />
      </div>
      <div style={{ position: "absolute", left: AREA_LEFT, top: PROGRESS_Y, width: AREA_W, height: 40, display: "flex", alignItems: "center", gap: 18, opacity: interpolate(frame, [4, 10], [0, 1], clampOpts) }}>
        <Progress n={n} current={current} fillRatio={fillRatio} widthPx={AREA_W - counterW - 18} />
        <div style={{ width: counterW, display: "flex", justifyContent: "flex-end" }}>
          <OutlineText text={counterText} size={44} styleObj={{ whiteSpace: "nowrap", lineHeight: 1 }} />
        </div>
      </div>

      {/* cardList */}
      {cardList.map((_, i) => {
        const st = cardStyle(i);
        if (!st) return null;
        return (
          <div key={i} style={st}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1350, scale: String(SCALE), transformOrigin: "0 0" }}>
                <CarouselIllCard data={data} index={i} video />
              </div>
            </div>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26, boxShadow: `inset 0 0 0 6px ${P.night}`, pointerEvents: "none" }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
