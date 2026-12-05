# 04-production · Production manual (for the Designer agent)

A Remotion 4 project. **Requires Node 24** (`. ~/.nvm/nvm.sh && nvm use 24`). Node 18 is not supported. Data shapes live in `src/types.ts`; ready-made examples are in `examples/`.

## One-command production

```bash
node scripts/produce.mjs carousel  <data.json> output/YYYY-MM-DD-topic/carousel
node scripts/produce.mjs cheat     <data.json> output/YYYY-MM-DD-topic/cheat
node scripts/produce.mjs animation <data.json> output/YYYY-MM-DD-topic/animation
node scripts/produce.mjs list      <data.json> output/YYYY-MM-DD-topic/list
```

| Type | Outputs |
|---|---|
| carousel | `card-01.png` … `card-NN.png` (1080×1350) and `scroll-card-video.mp4` (1080×1920 Shorts) |
| cheat | `cheat-sheet.png` (1080×1350) and `cheat-sheet-reels.mp4` (1080×1920, 15 sec, SAVE in the first second) |
| animation | `animation.mp4` (1080×1920, 30 fps, length computed from the data) |
| list | `list-video.mp4` (1080×1920 neon map list Shorts) |

Flags:
- `--image-only`: skip the video for carousel and cheat sheet.
- `--video-only`: don't re-render the PNGs, only the video (to add a video without touching approved cards).
- `--no-music`: render without music.
- `--music-dir <path>`: pick tracks from another folder (for testing).

Each run copies `brand/fonts`, the audio files in `brand/sfx` and `visual-kit` into `public/` (`scripts/assets.mjs`).

**Music:** every video gets the royalty-free track from `brand/music` that has gone unused the longest, at low volume with soft fades. Picks are logged in `brand/music/usage.json` (one entry per video; re-rendering replaces the entry). With an empty folder the video renders silent and a warning is printed. The music itself is not in this repository; see `brand/music/README.md`.

**Sound effects and mascot mumbles** (optional, `sounds` field):

```json
"sounds": { "sfx": true, "mumbles": true }
```

- Animation: pop when the mascots enter, soft whoosh on section and photo transitions, blip when Nida points or waves, one jump sound on Leo's closing jump. Timings are computed from mascot motion and section lengths (`src/shared/soundPlan.ts`).
- Mumbles (animation only): Leo and Nida alternate short 0.6-0.9 sec mumbles; never overlapping each other or effects, never in the last 1.5 sec.
- Cheat sheet Reels: ding on the SAVE plate, whoosh on photo transitions, one blip when the SAVE pulse starts.
- Levels: with `sounds` on, music sits at 20% (`musicVolume` overrides), effects at `sfxVolume` (default 0.5), mumbles at `mumbleVolume` (default 0.6). After rendering, `ffmpeg -i video.mp4 -af volumedetect -f null -` should report `max_volume` below 0 dB.

**Karaoke captions** (optional, animation only): with `"captionStyle": "karaoke"` captions arrive as whole 2-5 word chunks (split at sentence and comma boundaries). The word being spoken is dark orange (`#FF6A10`), the rest white. Reading-speed rule: words / (0.92 × section length) stays under 2.

Preview: `npm run dev` (Remotion Studio).

## Voiceover (optional, animation only)

Leo and Nida speak with a free built-in macOS voice (`say`; no extra packages or services). The default voice is set in `scripts/synthesizeVoice.mjs` (`VOICE`). There are no speech bubbles; the speaking mascot's motion and a colored dot in the captions show who is talking.

```json
"dialogue": {
  "hook": [{ "who": "nida", "text": "New patch is out!" }, { "who": "leo", "text": "Seriously?" }],
  "whyItMatters": [{ "who": "leo", "text": "We haven't seen it on Rockstar's page yet." }],
  "stepList": [[ ...step 1 lines... ], [ ...step 2 lines... ]],
  "closing": [ ... ]
},
"sounds": { "sfx": true, "mumbles": false, "voiceover": true }
```

- `text` is the on-screen caption; `pronunciation` only goes to the voice (digits, abbreviations, foreign names). Leave it out when it's the same as `text`.
- When `produce.mjs animation` sees `dialogue` and `sounds.voiceover: true`, it first runs `scripts/synthesizeVoice.mjs` (also runnable by hand). The script:
  - reads every line with `say -v <VOICE> -r <rate>` and shifts the pitch with ffmpeg (Nida higher, Leo deeper), trims leading/trailing silence and normalizes peaks to -3 dBFS;
  - writes `public/voiceover/<data file name>/NN-who.wav` and copies listening versions to `voice-tests/`;
  - measures line lengths and writes the timeline to `public/voiceover/<name>/time.json` and `voiceover-timing.json` in the output folder (line start/end, word times, per-frame amplitude).
- **Section lengths follow the audio** and win over `durations` and `stepList[].seconds`: 0.45 sec lead-in (0.5 on the hook), 0.3 sec between lines, 0.6 sec breathing room at the end (1.6 on the closing). Minimums: hook 3, why it matters 3, step 5, closing 5 sec. Under 20 sec in total the closing is extended; over 45 sec production stops (shorten the dialogue).
- **Mix:** with voiceover on, mumbles are off. Music ducks from 20% to 9% during speech (`sounds.musicLow`). Effects whose first 0.4 sec land on speech are softened to 40%.
- **Karaoke captions:** chunks come from the dialogue lines; one chunk = one speaker, at most 36 characters (2 lines on screen). Word times are spread by syllable count inside each line, with short pauses after punctuation.
- **Mascot motion:** the speaking mascot leans forward slightly; head and body sway with the per-frame voice amplitude.
- Check: `max_volume` below -1 dB. Listen to new lines in `voice-tests/`; add a `pronunciation` if a word comes out wrong.

## Illustration style (animation, `"styleObj": "illustration"`)

Flat vector scene animation (quality bar: `07-reports/quality-bar.md`, section 13). Without `styleObj` or with empty `scenes`, the old 3D style runs unchanged. This style uses **no photo backgrounds**.

**Code:** `src/illustration/`
- `base.ts`: color tokens (Leo pink `#FF2E88`, Nida teal `#2ED3C6`), outline `K = 7`, hard shadow, motion helpers.
- `backgrounds.tsx`: radial, grid, duo (Leo pink / Nida teal split + dot pattern + confetti), dotted, paper map, street and the legacy synthwave background.
- `drawings*.tsx`: the drawing library (controller, phone, monitor, notification card, flag pin, warning, gear, patch box, task list, weather, faceless NPCs, money, buildings, cars, garage doors, map pieces…). All parametric (size, color) and split into parts for animation.
- `mascots.tsx`: 2D Leo and Nida (blinking, mouth tied to voice amplitude, pointing and waving).
- `components.tsx`: sticker, top strip with counter, accuracy row, button, two-tone captions.
- `notebook.tsx`: the "guide notebook" closing card and pill buttons (teal SAVE / pink-outlined FOLLOW).
- `scenes.tsx`: scene compositions (`drawing` names): `phone-notification`, `gamepad-hourglass`, `monitor-frozen`, `patch-repair`, `source-search`, `map-blocker`, `task-list`, `monitor-crash-record`, `weather-npc`, and the channel-identity scenes `notification-wave` (hook), `paper-map-blocker`, `weather-npc-street`; plus `closing-card` and `closing-notebook`, which the engine draws. New topics get new compositions here.
- `IllustrationAnimation.tsx`: the scene engine. `Catalog.tsx`: a still showing every drawing (`npx remotion still IllustrationCatalog catalog.png`).

**Data fields:** `styleObj: "illustration"`, `illTheme: "guide"`, `verdictNoteShort`, `accentWords` (words shown yellow in captions), `closingCard` (`heading`, `lines` 3-5, `footnote`, `followSub`), and `scenes[]` with `section`, `start` (the word the scene starts on: `{ line, word }`), `drawing`, `bg` (`{ type, color }`), `heading` + `counter` or `bigHeading` for the hook, `stickers[]`, `hits`, `transition` (`whip` / `punch` / `flash`) and `mascot`.

**Scene rules:**
- One scene = one idea = one main object. Scenes last 2.5-4.5 sec (hook 1.5-2.5); the closing card holds for at least 3 sec.
- Transitions are 6-8 frames: whip, punch (1.3 → 1 zoom + white flash) or flash. A 4% camera zoom through each scene, constant light motion in the drawings.
- The background color changes with the category.
- Don't repeat the same text in heading and captions: the top heading is the category or key word, a sticker carries the one striking fact (only from the script), captions carry the speech.
- 1-2 stickers per scene, tilted -6..+6°, neighbors tilted opposite ways. The counter and verdict badge never tilt.
- Layout: accuracy row y ~214, top heading y 300-420, main object y 450-1270, mascots in the bottom corners, captions y ~1300-1490 and x 60-880. Nothing informative in the right 140, bottom 340 or top 200 px.
- **Sticker duration check (automatic):** every sticker must stay fully visible for at least 1.5 sec after its entry animation. Otherwise production stops with "Sticker duration check failed" and names the scene, sticker and time.
- Captions: Inter black 76 px, chunks of at most 26 characters (2 balanced lines, 820 px wide). At most one accent word per chunk.
- No watermark: no channel name, handle or "Not an official account" line in the video (owner's decision, 03.12.2026).
- **Channel identity, distinct from the reference video** (reviewer FIX, 03.12.2026): only the general principles of the reference were taken (fast scenes, one main object, stickers, counter, two-tone captions, a save-worthy list at the end). The composition and color language are ours: the "guide notebook" metaphor for the closing, the pink/teal duo with paper/sand/wood/concrete tones and a dot pattern, a left-aligned hook on the duo background, the cream paper map, pastel buildings, and Leonida-coast postcards on screens. Every new scene is checked side by side with the reference frames: if two of "same object, same layout, same colors" match, the scene is redesigned.

## Cheat sheet, illustration style (`"styleObj": "illustration"`, `"illTheme": "guide"`)

Code: `src/cheat/CheatIllustration.tsx`. Without `styleObj` the classic cheat sheet stays byte-for-byte the same.

- **No photo.** Our own `GuideGamepad` drawing sits in the heading area: cream body, Leo-pink left / Nida-teal right grip, visible shoulder and trigger buttons, face buttons without symbols; logo-free and not a copy of any real console (PS5/Xbox is told apart by the button icons).
- **Image (1080×1350):** navy dotted background, teal series strip, big heading (accent word teal), promise line, verdict sticker, a spiral cream notebook page with PS5/XBOX tabs, numbered rows, button icons from `visual-kit/icons`, sticky notes for "Basic controls" and "Tip", and teal SAVE + pink-outlined send buttons at the bottom. No watermark.
- **Reels (1080×1920, 15 sec):** 0-1.5 sec hook on the duo background with the controller pressing its buttons, then a whip transition; items pop in one by one (`itemStart`, `itemGap`) with a highlighter frame and a "magnifier note" showing the buttons large; basic controls and tip notes follow; the last `buttonSec` seconds show SAVE and FOLLOW.
- **Automatic check:** the full card must stay visible for at least 5 sec; otherwise production fails (reduce `itemStart` / `itemGap`).
- **Data** (`cheatIll`, all optional): `hookSeries`, `hookLines`, `hookNote`, `hookStickerData`, `badgeNote`, `hookSec`, `itemStart`, `itemGap`, `noteGap`, `buttonSec`, `followSub`, `saveSub`, `send`, `bg`.

## Carousel, illustration style (`"styleObj": "illustration"`, `"illTheme": "guide"`)

Every card is a full illustrated scene in the "guide notebook" language (1080×1350, at most 10 cards). Code: `src/carousel/CarouselIllustration.tsx` (cards), `src/carousel/cardDrawings.tsx` (main illustrations). Example: `examples/guide-carousel-sample.json`.

- **On every card (automatic):** counter + progress bar bottom right; a SAMPLE stamp if `sample: true`. No watermark.
- **Clean card rule (owner's decision, 03.12.2026):** the verdict badge + short note only appear on the **cover** and **summary** cards. Inner cards carry a one-line source strip instead (`source`, ~45 characters, e.g. "Source: 4 guides"). Full source names, dates and links go to `sources` and the publish description.
- **Backgrounds (`bg`):** `pink`, `teal`, `purple`, `petrol`, `navy`, `paper`, `duo` (cover default).
- **Layout (`illLayout`):** `notebook` (default; drawing in the middle, notebook paper below) or `board` (paper on top, drawing below in a taped paper frame).
- **Automatic overflow checks:** production stops with "Carousel overflow check failed" if a category, cover heading, sticker, step, summary item or comment question doesn't fit, or if a mascot's head overlaps any text element.

**Card types (`type`):**

| Type | Draws | Fields |
|---|---|---|
| `cover` | Series strip, left-aligned two-tone heading, promise, main illustration + 1-2 stickers, Leo and Nida, "SWIPE →" sticker | `heading` (1-3 lines), `accent`, `promise`, `seriesStrip`, `swipe`, `mascot`, `drawing`, `stickers`, `topLine` |
| `info` | Yellow 1/N counter + category, main illustration + stickers, taped notebook paper | `category`, `heading`, `drawing`, `drawingOptions`, `stickers`, `explanation`, `inGameName`, `nameLabel`, `sourceNote`, `counter` |
| `map` | Our own paper map (coast, islands, street grid, compass), pink route, Leonida Guide flag pin, "ILLUSTRATIVE · NOT TO SCALE" stamp, directions box | `category`, `map` (`coast`, `islands`, `route`, `pin`, `beginning`, `star`, `verdicts`, `mode: "island"`), `recipe`, `numbered`, `stickers` |
| `stepList` | Category, optional small illustration, 2-4 numbered steps on a spiral notebook page | `category`, `stepList` [{`text`, `icon`}], `drawing`, `sourceNote` |
| `summary` | Heading on a teal notebook tab, 3-6 numbered items, footnote; Leo and Nida hold the page | `heading`, `items`, `footnote`, `cornerDrawing` |
| `cta` | Two-tone heading, teal SAVE + pink-outlined SEND, "COMMENT BELOW" note, FOLLOW | `question`, `heading`, `accent`, `saveSub`, `sendSub`, `followSub`, `drawing`, `nidaTarget` |

Stickers (at most 2 per card): `text`, `bottom`, `color`, `icon`, `place` (`top-left`, `top-right`, `bottom-left`, `bottom-right`, `top-center`, `pin`), `x`/`y`, `tilt`, `size`. A sticker carries the one striking fact from the script and never repeats the explanation.

**Drawing names (`drawing`, `cardDrawings.tsx`):** mystery (`garage-hidden`, `garage-open`, `mystery`, `flashlight`, `covered-frame`, `island-map`, …), money (`money`, `car-price`, `no-tracking`, `paint-shop`, `back-door`, `jewel-case`, `race`, `airdrop`, `stopwatch`, …), cars (`car-penumbra`, `car-growler`, …), the hell and UFO sets, and the generic `gamepad`, `phone`, `monitor`. New topics get a new 984×600 composition in `CARD_DRAWINGS` (one main object + at most 2 helpers, no text). Check still: `npx remotion still IllustrationCatalog2 catalog2.png`.

**Rules:** no weapons, masked figures, violent scenes, brands, logos or real car models (the paint shop sign has no text; a spray can replaces a paint gun). Region names appear on the map only if a source confirms them.

### Scroll-card video (illustration)

The vertical video version of a carousel for YouTube Shorts. Code: `src/carousel/ScrollCardIllustration.tsx`.

- **Command:** `node scripts/produce.mjs carousel <data.json> output/<id>/carousel --video-only` leaves the approved PNGs untouched. Verify with `cmp` afterwards.
- **Format:** 1080×1920, 30 fps, h264 + AAC. Cards are drawn by the same component as the PNGs, 900 px wide on screen.
- **Layout:** teal series strip at the top (`scrollVideo.topTitle`), a segmented progress bar + "3/10", the card at x 40-940 / y 368-1493. The bottom area stays empty. No channel name or watermark.
- **Duration (reading speed, owner's decision 03.12.2026):** 2 sec + characters / 25. Cover 3.5 sec, CTA 4 sec, info 5-10 sec, map and steps 5.5-10 sec, summary formula + 0.8 sec per item (9-12 sec); 0.35 sec transitions. If the video exceeds `scrollVideo.longest` (default 75 sec), the cap on info/map/steps cards is lowered in 0.1 sec steps. Per-card `duration` overrides.
- **Motion and sound:** whip transitions, 2% slow zoom, pop on the cover, whoosh on transitions, ding on the CTA card.

## Map list Shorts (`list`)

Command: `node scripts/produce.mjs list <data.json> output/<id>` → `list-video.mp4`. Example: `examples/map-list.json`. Components: `src/list/LeonidaMap.tsx` (map), `src/list/MapList.tsx` (template).

- **Map:** our own neon Leonida, ILLUSTRATIVE and NOT TO SCALE (stamped on screen). Never the game's map or another account's.
- **Place names:** `items[].place` in UPPERCASE English spelling (`VESPUCCI ISLAND`). If a place isn't in the `PLACES` table, give `location: [x, y]` (0-1000 map units) or add it to the table; otherwise production stops.
- **Fixed transition language (same pace in every video):** pins drop at the opening → each item: neon number + zoom into the region → the item card opens → tabs light up one by one. The top bar (counter + progress) and bottom panel (mini map, counter bars, "NEXT") stay on screen.
- **Short text rule:** every tab sentence fits on ONE line (44 px, ~30 characters), 1-3 tabs per item (WHERE / WHEN / HOW / NOTE / TIP). Otherwise production stops.
- **Length:** 2.6 sec opening + ~5-6 sec per item + 3.6 sec closing. At most 6 items to stay under 45 sec.
- **Badge:** once, at the opening (`verdict`, `verdictNote`).

## Data files

Shapes are in `src/types.ts`. Examples in `examples/`:

- `fight-carousel.json` · cover, content, summary and CTA cards (classic look)
- `guide-carousel-sample.json` · illustration-style carousel: cover, info, map, steps, summary, CTA
- `fight-cheat.json` · up to 5 items, 2 basic controls, 2 short tips
- `fight-animation.json` · hook, why it matters, numbered steps, closing, with captions per section
- `map-list.json` · a six-item map list
- `*-safe.json` · the same content with a platform safe-area overlay (`safeArea`, `safeAreaLine`)

Shared fields: `series`, `section`, `verdict` (CONFIRMED / PLAYER REPORT / RUMOR / SPECULATION), `verdictNote`, `variant`, `sample`, `sources`.

- **Buttons:** `"ps5/cross"`, `"ps5/circle"`, `"ps5/square"`, `"ps5/triangle"`, `"ps5/L1"`…`"ps5/R3"`, `"ps5/left-stick"`, `"ps5/right-stick"`, `"ps5/dpad-up"`, `"ps5/options"`, `"xbox/A"`…`"xbox/Y"`, `"xbox/LB"`…`"xbox/RT"`, `"xbox/left-stick"`, `"xbox/menu"`, etc. (file names in `visual-kit/icons`). `"+"` is a plus sign; anything else prints as plain text (`"hold"`).
- **`sample: true`** stamps "SAMPLE · CONTENT NOT VERIFIED" on the visual. Must be `false` for published content.
- **`sources`** never appears in the visual; it's the record.

## Variants (rotate them)

| Name | Look |
|---|---|
| `night` | Purple background, pink accent, left-aligned heading, classic table |
| `sunset` | Warm light from below, orange accent, centered heading, row-by-row cards, badge above the heading |
| `teal` | Cool night blue, teal accent, left-aligned heading, row-by-row cards |

Don't use the same variant twice in a row; note which one was used in the content file.

## Animation timeline (classic 3D style)

Hook 0-1.5 sec → "WHY IT MATTERS?" 1.5-6 sec → numbered steps (8 sec each by default, `seconds` overrides) → closing 5 sec. With voiceover on, all section lengths come from the audio. `metaphor`: `barrier` (a "no way back" barrier behind the mascots), `countdown`, `none`.

Optional fields: `photos` (several official stills, spread across sections with crossfades and a Ken Burns move each; with two or more the mascots switch to "live" mode), `durations` (`{ "hook": 4, "whyItMatters": 5, "closing": 10 }`), `slowCaption: true` (at most ~2 words/sec).

## Checklist (after every render)

- Open the outputs and look: special characters, overflow, overlapping text.
- Counter on every card; on carousels the badge only on cover and summary; source strip on one line; a call to action on the last card. No channel name, handle or "Not an official account" line in the visuals.
- Is every text readable on a phone? Shrink the image to 390 px wide and look. Body text at least 30 px, cheat sheet explanations at least 44 px.
- For videos with sound, check the audio stream with `ffprobe` and the peak level with `volumedetect` (below -1 dB with voiceover).
