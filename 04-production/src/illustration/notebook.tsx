// Leonida Guide identity: "guide notebook" closing card (drawing "closing-notebook").
// Spiral paper notebook page + teal notebook tab heading + pink bookmark ribbon; numbered badges on the lines
// (alternating Leo pink / Nida teal), light teal ruling, pink margin line.
// Buttons: teal pill SAVE (download icon) + dark pill with pink outline FOLLOW (bell icon).
// Comment question: teal-edged paper note. Every element inside x 60-860 (right column empty); drawn independent of the camera.
// The page's bottom corners stay empty: Leo and Nida hold the page from there (layout: IllustrationAnimation.tsx).
import React from "react";
import { FONT, BADGE, upper, type Verdict } from "../brand/tokens";
import { Icon, type MiniIcon } from "./components";
import { K, P, pop } from "./base";

export const NOTEBOOK = { left: 60, widthPx: 800, tabY: 250, buttonY: 1010, questionY: 1152 } as const;

// Pill button: "filled" teal background + dark text; "outline" dark background + thick pink frame + pink text
export const PillButton: React.FC<{ text: string; icon: MiniIcon; type: "filled" | "outline"; widthPx: number; bottom?: string }> = ({ text, icon, type, widthPx, bottom }) => {
  const filled = type === "filled";
  const textLabel = filled ? P.night : P.pink;
  return (
    <div
      style={{
        width: widthPx, height: 118, background: filled ? P.teal : P.night, border: `${K}px solid ${filled ? P.night : P.pink}`, borderRadius: 999,
        boxShadow: `0 10px 0 ${P.night}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, boxSizing: "border-box",
      }}
    >
      <Icon name={icon} size={52} color={textLabel} />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: FONT.heading, fontWeight: 900, fontSize: 64, lineHeight: 0.95, color: textLabel }}>{upper(text)}</div>
        {bottom ? <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 28, color: filled ? P.night : P.paper }}>{bottom}</div> : null}
      </div>
    </div>
  );
};

export const NotebookClosingCard: React.FC<{
  t: number; heading: string; lines: string[]; ticks: number[]; buttonStart: number; questionStart: number; question: string; followSub?: string;
  verdict: Verdict; note?: string; footnote?: string;
}> = ({ t, heading, lines, ticks, buttonStart, questionStart, question, followSub, verdict, note, footnote }) => {
  const r = BADGE[verdict];
  const page = pop(t, 0, 10);
  const tab = pop(t, 3, 9);
  return (
    <>
      <div style={{ position: "absolute", left: NOTEBOOK.left, top: NOTEBOOK.tabY, width: NOTEBOOK.widthPx, scale: String(page), transformOrigin: "50% 0%" }}>
        {/* notebook tab (heading) */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 12 }}>
          <div
            style={{
              scale: String(tab), transformOrigin: "0% 100%", background: P.teal, border: `${K}px solid ${P.night}`, borderBottom: "none", borderRadius: "22px 22px 0 0",
              padding: "12px 34px 8px", fontFamily: FONT.heading, fontWeight: 900, fontSize: 74, lineHeight: 1, color: P.night, letterSpacing: 1,
            }}
          >
            {upper(heading)}
          </div>
        </div>
        {/* page */}
        <div style={{ position: "relative", background: P.paper, border: `${K}px solid ${P.night}`, borderRadius: "0 26px 26px 26px", boxShadow: `0 12px 0 ${P.night}`, padding: "34px 30px 24px 24px" }}>
          {/* spiral rings (top edge, right of the tab) */}
          <div style={{ position: "absolute", top: -26, left: 500, right: 130, display: "flex", justifyContent: "space-between" }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{ width: 22, height: 48, borderRadius: 11, border: `6px solid ${P.night}`, background: P.metal }} />
            ))}
          </div>
          {/* pink bookmark ribbon (save metaphor) */}
          <svg viewBox="0 0 60 130" width={54} style={{ position: "absolute", right: 40, top: -10, display: "block", overflow: "visible" }}>
            <path d="M4,0 L56,0 L56,124 L30,100 L4,124 Z" fill={P.pink} stroke={P.night} strokeWidth={6} strokeLinejoin="round" />
          </svg>
          {/* margin line */}
          <div style={{ position: "absolute", left: 112, top: 0, bottom: 0, width: 4, background: P.pinkLight }} />
          {lines.map((s, i) => {
            const d = pop(t, ticks[i] ?? 0, 6);
            const pink = i % 2 === 0;
            return (
              <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", gap: 36, height: 86, borderBottom: `4px solid ${P.paperLine}` }}>
                <div style={{ width: 62, height: 62, flexShrink: 0, position: "relative" }}>
                  <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `5px dashed ${P.paperShade}` }} />
                  {d > 0 ? (
                    <div
                      style={{
                        position: "absolute", inset: 0, scale: String(d), borderRadius: "50%", background: pink ? P.pink : P.teal, border: `6px solid ${P.night}`,
                        boxShadow: `0 5px 0 ${P.night}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.heading, fontWeight: 900, fontSize: 42,
                        color: pink ? "#FFFFFF" : P.night, lineHeight: 1, boxSizing: "border-box",
                      }}
                    >
                      {i + 1}
                    </div>
                  ) : null}
                </div>
                <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 45, color: P.night, opacity: 0.4 + 0.6 * Math.min(1, d), whiteSpace: "nowrap" }}>{s}</div>
              </div>
            );
          })}
          {/* accuracy badge + note + footnote: centered (the page's bottom corners stay open for the mascots) */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 18, gap: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: r.bg, color: r.textLabel, border: `4px solid ${P.night}`, borderRadius: 10, padding: "3px 12px 1px", fontFamily: FONT.heading, fontWeight: 900, fontSize: 34 }}>
                <Icon name="warning" size={26} />
                {verdict}
              </div>
              {note ? <div style={{ fontFamily: FONT.text, fontWeight: 700, fontSize: 30, color: P.night }}>{note}</div> : null}
            </div>
            {footnote ? <div style={{ fontFamily: FONT.text, fontWeight: 700, fontSize: 28, color: P.nightLight, maxWidth: 600, textAlign: "center", lineHeight: 1.2, textWrap: "balance" } as React.CSSProperties}>{footnote}</div> : null}
          </div>
        </div>
      </div>
      {/* buttons */}
      <div style={{ position: "absolute", left: NOTEBOOK.left, top: NOTEBOOK.buttonY, width: NOTEBOOK.widthPx, display: "flex", justifyContent: "center", gap: 24 }}>
        <div style={{ scale: String(pop(t, buttonStart, 9)) }}>
          <PillButton text="Save" icon="download" type="filled" widthPx={350} />
        </div>
        <div style={{ scale: String(pop(t, buttonStart + 5, 9)) }}>
          <PillButton text="Follow" icon="bell" type="outline" widthPx={390} bottom={followSub} />
        </div>
      </div>
      {/* comment question: teal-edged paper note */}
      <div style={{ position: "absolute", left: NOTEBOOK.left, top: NOTEBOOK.questionY, width: NOTEBOOK.widthPx, display: "flex", justifyContent: "center", scale: String(pop(t, questionStart, 9)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, background: P.paper, border: `6px solid ${P.night}`, borderLeft: `22px solid ${P.teal}`, borderRadius: 16, boxShadow: `0 8px 0 ${P.night}`, padding: "10px 26px 10px 18px", rotate: "-1.5deg" }}>
          <Icon name="question" size={50} />
          <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: 36, color: P.night, whiteSpace: "nowrap" }}>{question}</div>
        </div>
      </div>
    </>
  );
};
