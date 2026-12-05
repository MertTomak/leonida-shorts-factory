# Quality Bar: illustration-style Shorts

This report was written by the **reference-analyst** agent. It studied a popular vertical explainer video (12 still frames, no audio) from another creator and turned what worked into rules for our own templates. The full analysis named the other account, its view counts and frame-by-frame notes. That part is left out of this public repository. What stays are the rules we derived (section 13) and the things we decided **not** to copy (section 14). The code refers to these section numbers.

Values are for 1080x1920 at 30 fps.

---

## 13. Template spec: the "illustration" animation style

### 13.1 Length and rhythm
- Total: 25-40 seconds (15-20 seconds for the daily news series).
- 6-10 scenes.
- Hook scene: 1.5-2.5 seconds. Other scenes: **2.5-4.5 seconds**. The closing card stays on screen for at least 3 seconds.
- 1-3 beats per scene (a new sticker or a new caption chunk), 0.8-1.5 seconds apart.
- One scene = one idea = one main object.

### 13.2 Transitions and motion
- Scene change: a hard cut on a caption beat, or a fast 6-8 frame push/zoom. No slow crossfades longer than 8 frames.
- When the category changes, the background color changes (the color tells the transition).
- Sticker entry: scale 0 → 110% → 100% over 8-10 frames, settling into its tilt in the last 3 frames.
- Numbers count up over 12-18 frames with a short bounce (105%) on the final value. The number in the caption and the final number on screen must be **the same**.
- Camera: a slow 3-5% zoom through the scene; on map scenes, a pan toward the pin.
- Particles: at most one kind (bills, stars, etc.), with motion blur.

### 13.3 Layout and safe area
- Top info strip (counter + section label + accuracy badge): y 225-360.
- Main object: y 450-1250, centered.
- Captions: y 1300-1500, centered, at most 2 lines, width x 120-900.
- Right column: no text, buttons or stickers at x 900-1080 between y 900-1800 (the platform's buttons sit there).
- Bottom: nothing informative between y 1540-1920.
- Top: nothing informative between y 0-215.

### 13.4 Label components
| Component | Rule |
|---|---|
| Counter badge | Yellow circle, 110-120 px diameter, 6 px dark outline, big digit ~65 px + small "/N" ~30 px, top left |
| Section label | Right of the counter, white condensed bold 75-90 px, dark embossed shadow |
| Accuracy badge (required) | CONFIRMED / PLAYER REPORT / RUMOR / SPECULATION; sticker style, right side of the top strip (x ≤ 880), 40-48 px text; visible in every scene |
| Info sticker | 16-20 px corners, 6 px dark outline, hard 0/10 px shadow (no blur), yellow/pink/teal/white fill, 56-84 px condensed bold text, 24x14 px padding |
| Value card | White card, 90-110 px green number, 26-30 px caption below |
| Warning card | White card, red 6 px frame, red text, crossed-out icon on the left |
| Small note | "APPROX.", "ILLUSTRATIVE MAP" and similar; white, 40-48 px, tilted |
| Location component | Pink pin + ellipse ring below + white speech bubble (icon + 2 lines) |
| Tilt | Stickers between -6° and +6°; two neighbors tilt in opposite directions. The accuracy badge and counter never tilt |
| Icons | Only when they speed up understanding; flat vector, 56-72 px, same outline weight |

### 13.5 Color tokens (Leonida Guide)
Leo pink and Nida teal already exist in the mascots; the palette is built around them.

| Token | Hex | Meaning |
|---|---|---|
| bg-night | #1A0B2E | Main dark background, every outline and hard shadow |
| bg-purple | #3B1A7A | Default radial background |
| bg-petrol | #0B4F55 | Equipment/vehicle category background |
| bg-green | #12512F | Money/reward category background |
| accent-yellow | #FFD93B | Caption accent word, counter, the most important info |
| leo-pink | #FF2E88 | Location, pin, action button |
| nida-teal | #2ED3C6 | City/region, tip, comment question |
| money-green | #5BE89A | Money, check mark |
| warning-red | #E0173C | "Don't Miss!" warnings, content that locks |
| white | #FFFFFF | Cards, main text |

At most 3 accent colors per scene besides the background. The verdict badge colors stay as in the existing template.

### 13.6 Type sizes
| Role | Family | Size |
|---|---|---|
| Hook heading | Condensed, extra bold, uppercase | 170-210 px, at most 2 lines |
| Scene hero heading | Condensed, extra bold | 140-160 px |
| Numbers | Condensed, extra bold | 180-220 px |
| Section label / sticker text | Condensed, bold | 56-90 px |
| Captions | Wide geometric, black weight, uppercase | 90-100 px; 1-4 words per chunk, ~16 characters per line max, one yellow accent group |
| Checklist | Wide geometric, bold, sentence case | 44-48 px, ~100 px line height |
| Secondary note | Wide geometric, bold | at least 28 px (smaller is unreadable on a phone) |

Every heading and caption gets a 4-6 px dark outline + a 6-8 px hard shadow. No bullets or periods in captions.

### 13.7 Closing card
- Heading: yellow condensed 110-130 px (e.g. "CHEAT LIST", "TO DO").
- White card: width ≤ 840 px (x 60-900, keeps the right column empty), 24 px corners, 6 px outline, hard shadow.
- 3-5 rows; green circle tick on the left (60-65 px), text 44-48 px.
- Dashed divider; below it a location or source line and the accuracy badge.
- Two buttons below (~400x130 px each): **SAVE** (white, yellow bookmark) and **SHARE** or **FOLLOW** (pink). Buttons stay within x ≤ 880.
- The comment question sits as a teal line under the card or in the captions.
- The caption gives a reason to save ("You'll need this while playing.").
- The card holds still for at least 3 seconds; ticks drop in row by row, 6 frames apart.
- *(Superseded 03.12.2026: the watermark strip and the "Not an official account" line were removed by the owner's decision.)*

---

## 14. What we don't carry over (conflicts with our rules)

1. **Weapons as the hero object.** Our rules say excessive violence is never highlighted. Weapon info, if needed, is a small icon or a list row; no gun in the center of the frame, no scope or muzzle effects. Heist topics are told through location and reward, not armed or masked figures.
2. **AI-generated imagery with baked-in text.** All on-screen text comes from our templates; we never ask an image model to render text.
3. **No copying other accounts' visuals.** Their cars, buildings, maps, scenes and closing card are not redrawn or imitated. We only take the lessons: scene rhythm, the one-object rule, sticker logic, two-family typography, two-tone captions, the safe area, and a save-worthy list at the end. Our scenes use our own mascots and our own illustrative maps.
4. **Unsourced game info.** Place names, vehicle names and amounts seen in someone else's post don't count as a source. Every fact we show is labeled and linked; the accuracy badge replaces vague "APPROX." notes.
5. **Real-brand comparisons** ("ROLLS-ROYCE STYLE") are not used.

---

## Limits

- Only 12 still frames were seen; audio, music, transitions and total length were not. Scene durations are proportional estimates.
- Pixel sizes were converted from screenshots under a scale assumption (±10%).
