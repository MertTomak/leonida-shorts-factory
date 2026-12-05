# Leonida Guide · Brand Guide

This file is the channel's visual identity. The Designer agent and every template use these values. Their code counterpart is `brand/tokens.css` (and `04-production/src/brand/tokens.ts`); the two are always kept in sync.

> The illustration-style templates added later (pink/teal duo, "guide notebook") have their own color tokens in `07-reports/quality-bar.md` section 13.5. Since 03.12.2026 no template carries the watermark strip or the channel name (owner's decision); items 7-9 below describe the original classic card.

## 1. Colors

### Background: night purple

| Name | Value | Use |
|---|---|---|
| Night 900 | `#120A22` | Darkest background, card edges |
| Night 800 | `#1B0F33` | Main card background |
| Night 700 | `#2A1748` | Boxes (button table, tip box) |
| Night 600 | `#3C2264` | Box edges, dividers |
| Night 500 | `#5A3A8C` | Empty part of the progress bar |

### Accents

| Name | Value | Use |
|---|---|---|
| Neon pink | `#FF3D8B` | Main accent: highlighted word in the heading, counter, progress bar |
| Sunset orange | `#FF9A3C` | Secondary accent, second gradient color, numbers |
| Teal | `#2EE6D6` | "Tip" box, category label, links and calls |

Gradient: neon pink to sunset orange, 135 degrees. Only on the cover heading, the series label and the call card; content cards prefer flat color.

### Text

| Name | Value |
|---|---|
| Main text | `#FFF6EC` (warm white) |
| Secondary text | `#C9B8E8` |
| Muted text | `#8C7AAE` |

### Verdict badges

| Badge | Color | Note under the badge |
|---|---|---|
| CONFIRMED | Green `#22C55E` | Source name |
| PLAYER REPORT | Blue `#3B82F6` | "Awaiting verification" |
| RUMOR | Yellow `#FACC15` (dark text) | "Not official" |
| SPECULATION | Orange `#F2610D` | One-sentence reason |

Badges always have **text and an icon**; color alone never carries meaning. SPECULATION orange is deliberately darker and redder than sunset orange; the two never sit side by side on a card.

### Console accents

In the button table column headers: blue `#4C8DFF` for PS5, green `#3FD46A` for Xbox. No console logos, only the words "PS5" and "XBOX".

## 2. Typefaces

| Role | Font | Weight | License |
|---|---|---|---|
| Headings, counter, badge, numbers | **Barlow Condensed** | Bold 700, ExtraBold 800, Black 900 | SIL Open Font License 1.1 |
| Body, table, notes | **Inter** (variable) | 400-800 | SIL Open Font License 1.1 |

- Files live in `brand/fonts` together with their license texts. Source: the Google Fonts repository.
- Both are free, open for commercial use and cover Latin Extended (including Turkish characters).
- Headings are uppercase. The templates uppercase with a fixed locale (`LOCALE` in `src/brand/tokens.ts`); switch it to `tr-TR` for Turkish content so "i" becomes "İ".

### Sizes (for a 1080 px wide card)

| Element | Font | Size |
|---|---|---|
| Cover heading | Barlow Condensed 900 | 120-150 px |
| Card heading | Barlow Condensed 900 | 84-104 px |
| Series label, counter | Barlow Condensed 800 | 30-34 px |
| Category label | Barlow Condensed 700 | 26-28 px |
| Body text | Inter 500 | 32-36 px |
| Table cell | Inter 600 | 30-32 px |
| Badge | Barlow Condensed 800 | 26-28 px |

No text goes below 22 px; it has to read on a phone.

## 3. Card layout (1080×1350, classic style)

Top to bottom:

1. **Top strip:** series label on the left (pill on a gradient), card counter on the right (`03/10`, neon pink).
2. **Category label:** small teal label with a thin frame (e.g. "BASIC MOVES").
3. **Big heading:** Barlow Condensed Black, at most 3 lines. The highlighted word is neon pink.
4. **PS5 / Xbox button table** (when needed): two columns, button icons from `visual-kit/icons`.
5. **Tip box:** teal left border, bulb icon, "TIP" heading.
6. **Verdict badge:** under the heading or at the bottom of the card, with its note.
7. *(Removed 03.12.2026)* Watermark strip.
8. **Save line:** just above the bottom strip, a small centered "SAVE · open it while playing" line with the save icon.
9. **Bottom strip:** progress bar (neon pink filled part, night 500 empty part).

Margin 72 px, corner radius 28 px (14 px on small boxes).

The **call card** has "Save it, open it while playing", "Send to a friend" and a comment question.

## 4. Mascots: Leo and Nida

Two stylized, low-poly characters who are the face of the channel. Both are animals, which removes any risk of resembling the human characters of the game or any other production from the start. They come from the nature of Leonida (a region inspired by Florida).

| | **Leo** | **Nida** |
|---|---|---|
| Species | Flamingo | Crocodile (a cute baby) |
| Main color | Neon pink | Teal |
| Accessory | Backwards orange cap, sunset-orange glasses | Orange headphones |
| Character | Curious, fast, the one saying "don't miss this!" | Calm, knowledgeable, the one saying "I checked the source" |
| Role | Delivers the hook, carries the excitement | Delivers the verification and the tip |

Rules:

- The mascots are painted in brand colors only; no realistic textures.
- They never hold weapons or appear in violent scenes.
- No game logos, outfits or recognizable game items on the mascots.
- 2D drawings live in `visual-kit/mascots`. The 3D versions in the animation use the same proportions and colors.

## 5. Visual kit

| Folder | Contents |
|---|---|
| `visual-kit/icons/ps5` | Cross, circle, square, triangle; L1, R1, L2, R2, L3, R3; left and right stick; d-pad; Options; touchpad |
| `visual-kit/icons/xbox` | A, B, X, Y; LB, RB, LT, RT; left and right stick; d-pad; Menu; View |
| `visual-kit/icons/general` | Warning, lock, open lock, map pin, tip (bulb), save, share, question, clock |
| `visual-kit/mascots` | Leo, Nida and both together |
| `visual-kit/map` | Illustrative Leonida region map (labeled and unlabeled) |

Button icons are generic shapes; no Sony or Microsoft logos.

The illustrative map is not a copy of the game's map; it's a simplified drawing showing roughly where the regions are. It always carries an "ILLUSTRATIVE · NOT TO SCALE" note. Region names and positions are checked against the News Scout's sources every time they're used.

## 6. Never

- The Rockstar or GTA VI logo, or headings that imitate the game's typeface.
- The game's characters or figures that resemble them.
- Other accounts' images, maps or watermarked content.
- Text rendered inside an AI-generated image.
- An info card without a verdict badge.
- Off-brand colors (especially pure red: only for FIX and the warning icon).
