import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, getStaticFiles, interpolate, staticFile, useVideoConfig } from "remotion";
import { SFX_FILE, SFX_DURATION, MUMBLE_FILE, type SoundPlan } from "./soundPlan";
// Sound files are not in the public repository: missing ones are skipped, so the video still renders (silently).
const exists = (p: string) => getStaticFiles().some((f) => f.name === p);
export const SoundLayer: React.FC<{ plan: SoundPlan }> = ({ plan }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {plan.sfx.filter((e) => exists(SFX_FILE[e.type])).map((e, i) => (
        <Sequence key={`e${i}`} from={e.frameNo} durationInFrames={Math.ceil(SFX_DURATION[e.type] * fps)} name={`Effect: ${e.note}`} layout="none">
          <Audio src={staticFile(SFX_FILE[e.type])} volume={e.vol} />
        </Sequence>
      ))}
      {plan.mumbles.filter((m) => exists(MUMBLE_FILE[m.who])).map((m, i) => (
        <Sequence key={`m${i}`} from={m.frameNo} durationInFrames={m.duration} name={`Mumble: ${m.note}`} layout="none">
          {/* the cut piece's start and end fade in/out over 3 frames: no clicks */}
          <Audio
            src={staticFile(MUMBLE_FILE[m.who])}
            trimBefore={Math.round(m.sourceStart * fps)}
            volume={(f) => m.vol * interpolate(f, [0, 3, m.duration - 3, m.duration], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          />
        </Sequence>
      ))}
      {plan.speeches.filter((k) => exists(k.file)).map((k, i) => (
        <Sequence key={`k${i}`} from={k.frameNo} durationInFrames={k.duration + 2} name={`Voiceover: ${k.note}`} layout="none">
          <Audio src={staticFile(k.file)} volume={k.vol} />
        </Sequence>
      ))}
    </>
  );
};
