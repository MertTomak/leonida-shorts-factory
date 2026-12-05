import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONT, COLORS, VARIANTS, upper } from "../brand/tokens";
import type { CarouselData, Card } from "../types";
import {
  BottomStrip, Heading, Watermark, PhotoLayer, TipBox, Mascot, SampleStamp, Badge, Counter, SeriesLabel, KeyTable, photoCredit,
} from "../shared/components";
import { CarouselIllCard } from "./CarouselIllustration";

const EDGE = 72;

const Category: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <div style={{ alignSelf: "flex-start", border: `2px solid ${color}`, color: color, fontFamily: FONT.heading, fontWeight: 700, fontSize: 28, letterSpacing: 3, padding: "6px 16px 4px", borderRadius: 10 }}>
    {upper(text)}
  </div>
);

export const CarouselCard: React.FC<{ data: CarouselData; index: number }> = ({ data, index }) => {
  // Illustration style ("guide notebook"): separate component; old look below unchanged.
  if (data.styleObj === "illustration") return <CarouselIllCard data={data} index={index} />;
  return <CarouselClassicCard data={data} index={index} />;
};

const CarouselClassicCard: React.FC<{ data: CarouselData; index: number }> = ({ data, index }) => {
  const v = VARIANTS[data.variant];
  const card = data.cardList[index] as Card;
  const total = data.cardList.length;
  const badge = <Badge verdict={data.verdict} note={data.verdictNote} />;
  const centered = v.headingAlign === "center";

  let body: React.ReactNode = null;

  const photo = data.photo;
  const photoCover = card.type === "cover" && !!photo;
  const photoBack = !!photo && card.type !== "cover" && photo.other !== "none";

  if (photoCover) {
    // Reference layout: wide photo on top that fades into the dark; big heading, badge and credit at the bottom.
    body = (
      <>
        <div style={{ flex: 1 }} />
        {v.badgePosition === "top" ? <div style={{ alignSelf: centered ? "center" : "flex-start", marginBottom: 22 }}>{badge}</div> : null}
        <Heading text={card.heading} accent={card.accent} color={v.accent} size={136} alignment={v.headingAlign} lineGap={0.92} />
        <div style={{ marginTop: 24, fontFamily: FONT.text, fontWeight: 600, fontSize: 40, lineHeight: 1.3, color: COLORS.text, textAlign: v.headingAlign, maxWidth: centered ? undefined : 860, alignSelf: centered ? "center" : undefined }}>
          {card.promise}
        </div>
        {v.badgePosition === "underHeading" ? <div style={{ marginTop: 26 }}>{badge}</div> : null}
        <div style={{ height: 28 }} />
        <Watermark edgePx={EDGE} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, marginBottom: 14 }}>
          <div style={{ fontFamily: FONT.text, fontWeight: 600, fontSize: 24, color: COLORS.textMuted }}>Not an official account</div>
          <div style={{ fontFamily: FONT.text, fontWeight: 500, fontSize: 24, color: COLORS.textSecondary }}>{photoCredit(photo)}</div>
        </div>
      </>
    );
  } else if (card.type === "cover") {
    body = (
      <>
        <div style={{ height: 40 }} />
        {v.badgePosition === "top" ? <div style={{ alignSelf: centered ? "center" : "flex-start", marginBottom: 26 }}>{badge}</div> : null}
        <Heading text={card.heading} accent={card.accent} color={v.accent} size={136} alignment={v.headingAlign} lineGap={0.92} />
        <div style={{ marginTop: 28, fontFamily: FONT.text, fontWeight: 600, fontSize: 40, lineHeight: 1.3, color: COLORS.textSecondary, textAlign: v.headingAlign, maxWidth: centered ? undefined : 760, alignSelf: centered ? "center" : undefined }}>
          {card.promise}
        </div>
        {v.badgePosition === "underHeading" ? <div style={{ marginTop: 30 }}>{badge}</div> : null}
        <div style={{ flex: 1 }} />
        <Watermark edgePx={EDGE} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 10 }}>
          <div style={{ fontFamily: FONT.text, fontWeight: 600, fontSize: 24, color: COLORS.textMuted, marginBottom: 24 }}>Not an official account</div>
          <Mascot name={card.mascot ?? "both"} size={card.mascot === "both" || !card.mascot ? 470 : 500} style={{ marginBottom: -10 }} />
        </div>
      </>
    );
  } else if (card.type === "content") {
    body = (
      <>
        <div style={{ flex: 1, maxHeight: 90 }} />
        <div style={{ marginTop: 0, alignSelf: centered ? "center" : "flex-start", display: "flex" }}><Category text={card.category} color={v.tip === COLORS.teal ? COLORS.teal : v.accent} /></div>
        {v.badgePosition === "top" ? <div style={{ alignSelf: centered ? "center" : "flex-start", marginTop: 20 }}>{badge}</div> : null}
        <div style={{ marginTop: 18 }}><Heading text={card.heading} accent={card.accent} color={v.accent} size={96} alignment={v.headingAlign} /></div>
        {v.badgePosition === "underHeading" ? <div style={{ marginTop: 24 }}>{badge}</div> : null}
        {card.text ? <div style={{ marginTop: 26, fontFamily: FONT.text, fontWeight: 500, fontSize: 34, lineHeight: 1.35, color: COLORS.text, textAlign: v.headingAlign }}>{card.text}</div> : null}
        {card.keyCaps?.length ? <div style={{ marginTop: 36 }}><KeyTable lines={card.keyCaps} v={v} /></div> : null}
        <div style={{ marginTop: 20 }}><Watermark edgePx={EDGE} /></div>
        {card.tip ? <div style={{ marginTop: 20 }}><TipBox text={card.tip} v={v} mascot={index % 2 ? "nida" : "leo"} /></div> : null}
        <div style={{ flex: 1 }} />
      </>
    );
  } else if (card.type === "summary") {
    body = (
      <>
        <div style={{ flex: 1, maxHeight: 90 }} />
        <div style={{ alignSelf: centered ? "center" : "flex-start", display: "flex" }}><Category text="One-screen summary" color={v.accent} /></div>
        <div style={{ marginTop: 18 }}><Heading text={card.heading} color={v.accent} size={88} alignment={v.headingAlign} /></div>
        <div style={{ marginTop: 20 }}>{badge}</div>
        <div style={{ marginTop: 30 }}><KeyTable lines={card.lines} v={v} size="small" /></div>
        <div style={{ marginTop: 18 }}><Watermark edgePx={EDGE} /></div>
        <div style={{ flex: 1 }} />
      </>
    );
  } else {
    const line = (icon: string, main: string, side: string, color: string) => (
      <div style={{ display: "flex", alignItems: "center", gap: 28, background: v.box, border: `2px solid ${v.boxEdge}`, borderRadius: 22, padding: "22px 30px" }}>
        <Img src={staticFile(`kit/icons/general/${icon}.svg`)} style={{ height: 64 }} />
        <div>
          <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 52, color: color, lineHeight: 1 }}>{main}</div>
          <div style={{ fontFamily: FONT.text, fontWeight: 500, fontSize: 28, color: COLORS.textSecondary, marginTop: 6 }}>{side}</div>
        </div>
      </div>
    );
    body = (
      <>
        <div style={{ marginTop: 50 }}><Heading text="Found it useful?" accent="useful?" color={v.accent} size={104} alignment={v.headingAlign} /></div>
        <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 18 }}>
          {line("save", "SAVE", "Open it while playing, check the buttons", COLORS.neonPink)}
          {line("share", "SEND TO A FRIEND", "To the person you play with", COLORS.sunset)}
          {line("question", "COMMENT BELOW", card.question, COLORS.teal)}
        </div>
        <div style={{ marginTop: 22 }}><Watermark edgePx={EDGE} /></div>
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ fontFamily: FONT.text, fontWeight: 600, fontSize: 30, lineHeight: 1.35, color: COLORS.text, maxWidth: 520, marginBottom: 30 }}>
            {card.cont ?? "Follow so you don't miss the next part."}
          </div>
          <Mascot name="both" size={260} />
        </div>
      </>
    );
  }

  return (
    <AbsoluteFill style={{ background: v.bg, color: COLORS.text, padding: `64px ${EDGE}px 40px`, display: "flex", flexDirection: "column", overflow: "hidden", isolation: "isolate" }}>
      {data.sample ? <SampleStamp /> : null}
      {photoCover ? <PhotoLayer photo={photo!} heightPx={900} dimming={0.2} fade={0.5} topDark={0.55} /> : null}
      {photoBack ? <PhotoLayer photo={photo!} heightPx={1350} dimming={0.86} fade={1} /> : null}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <SeriesLabel series={data.series} section={data.section} v={v} />
        <Counter no={index + 1} total={total} v={v} />
      </div>
      {body}
      {card.type === "cover" ? (
        <div style={{ flexShrink: 0 }}>
          <div style={{ display: "flex", justifyContent: "flex-end", fontFamily: FONT.heading, fontWeight: 800, fontSize: 30, letterSpacing: 2, color: v.accent, marginBottom: 16 }}>SWIPE →</div>
          <BottomStrip ratio={(index + 1) / total} v={v} save={false} />
        </div>
      ) : (
        <BottomStrip ratio={(index + 1) / total} v={v} save={card.type !== "cta"} credit={photoBack ? photoCredit(photo) : undefined} />
      )}
    </AbsoluteFill>
  );
};
