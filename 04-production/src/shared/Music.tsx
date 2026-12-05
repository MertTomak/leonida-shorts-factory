import React from "react";
import { Audio } from "@remotion/media";
import { interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SPEECH_MUSIC_VOLUME, musicDuckLevel } from "./soundPlan";

// Background music: low volume, soft fade-in at the start, soft fade-out at the end, looped through the video.
// scripts/produce.mjs picks the track (from brand/music, the one unused the longest) and passes it as data.music.
export const DEFAULT_MUSIC_VOLUME = 0.12;

// if speeches are given (voiceover) the music softly drops to the "low" level during speech (ducking).
export const MusicLayer: React.FC<{ music?: string; vol?: number; speeches?: { frameNo: number; duration: number }[]; low?: number }> = ({ music, vol = DEFAULT_MUSIC_VOLUME, speeches, low = SPEECH_MUSIC_VOLUME }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  if (!music) return null;
  const level = interpolate(frame, [0, 1 * fps, durationInFrames - 1.5 * fps, durationInFrames], [0, vol, vol, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }) * (speeches?.length ? musicDuckLevel(frame, fps, speeches, 1, low / vol) : 1);
  return <Audio name="Music" src={staticFile(music)} loop volume={level} />;
};
