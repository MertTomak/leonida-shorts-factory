import type { Verdict, VariantName } from "./brand/tokens";
import type { SoundSettings } from "./shared/soundPlan";

// Key sequence: each element is either an icon name ("ps5/cross", "xbox/A", "+") or plain text ("hold").
export type KeyCombo = string[];

export type KeyRow = { action: string; ps5: KeyCombo; xbox: KeyCombo };

// Official game photo (optional). File: name inside visual-kit/game-images. Without it: old look.
export type Photo = {
  file: string; // e.g. "offroad-muddy-road.jpg"
  credit?: string; // default "Image: Rockstar Games"
  focus?: "center" | "top" | "bottom" | "left" | "right"; // which part of the photo stays visible
  dimming?: number; // 0-1, dark layer over the photo (default: 0.2 on the cover, 0.38 on the cheat sheet)
  other?: "none" | "back"; // carousel: dark semi-transparent backdrop on non-cover cards (default "back")
  // Animation only, used in the "photos" list (optional):
  motion?: "zoomIn" | "zoomOut" | "toLeft" | "toRight" | "up" | "down"; // Ken Burns direction for this photo
  light?: string; // color of the key light on the mascots (photo's light tone), e.g. "#FFB070"
  ambient?: string; // ambient light color on the mascots
  shade?: number; // 0-1, darkness of the mascots' ground shadow (default 0.2)
};

export type Shared = {
  photo?: Photo;
  // Animation: several photos, spread over the sections in order (1: hook + why it matters, 2..: steps, last: closing),
  // swapped with a soft cross-fade on section changes. When given, this list replaces "photo".
  photos?: Photo[];
  series: string; // e.g. "Guide"
  section?: number;
  verdict: Verdict;
  verdictNote?: string;
  variant: VariantName;
  sample?: boolean; // true prints a "SAMPLE · CONTENT NOT VERIFIED" stamp
  sources?: string[]; // not shown in the image; kept in the file for the record
  music?: string; // path inside public/, e.g. "music/track.mp3" (filled in by produce.mjs)
  musicVolume?: number; // 0-1, default 0.12 (0.2 when sounds are on)
  // Sound effects and mascot mumbles (brand/sfx). Without it: old behavior, music only.
  // Animation: sfx (entry pop, pointing/hand-wave blip, transition whoosh, Leo jump) and mumbles (Leo/Nida, at most 2 per section).
  // Cheat-sheet Reels: sfx (SAVE ding, photo transition whoosh, pulse blip); no mumbles.
  // sfxVolume default 0.5, mumbleVolume default 0.6 (0-1).
  sounds?: SoundSettings;
  // Reels safe area (1080x1920 videos): 140 px from the right, 340 from the bottom, 200 from the top. Default false: old look.
  safeArea?: boolean;
  safeAreaLine?: boolean; // for checking only: draws the safe-area lines (false when publishing)
};

// ---------- Carousel ----------
export type CoverCard = { type: "cover"; heading: string; accent?: string; promise: string; mascot?: "leo" | "nida" | "both" };
export type ContentCard = {
  type: "content";
  category: string;
  heading: string;
  accent?: string;
  text?: string;
  keyCaps?: KeyRow[];
  tip?: string;
};
export type SummaryCard = { type: "summary"; heading: string; lines: KeyRow[] };
export type CtaCard = { type: "cta"; question: string; cont?: string };
export type Card = CoverCard | ContentCard | SummaryCard | CtaCard;

// ---------- Carousel · illustration style ("guide notebook"; styleObj: "illustration") ----------
// Every card is a full illustrated scene card. The card kind is picked with "type". Details: PRODUCTION.md · "Carousel illustration style".
export type CardBackground = "pink" | "teal" | "purple" | "petrol" | "navy" | "paper" | "duo";
export type CardSticker = {
  text: string;
  bottom?: string; // small second line
  color?: "yellow" | "pink" | "teal" | "white" | "warning" | "money" | "purple";
  icon?: IllSticker["icon"];
  // ready-made spot relative to the drawing area (default: 1st sticker top-left, 2nd bottom-right). "pin": next to the flag pin on a map card (default for the 1st sticker on maps)
  place?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "top-center" | "pin";
  x?: number; // or card coordinate (1080x1350, center)
  y?: number;
  tilt?: number; // -6..+6 (if missing, side-by-side stickers tilt opposite ways automatically)
  size?: number; // text size, 40-84 (at least 36), default 58
};
// Drawing settings (only those meaningful for the drawing): price tag text, race number, door opening, stopwatch progress
export type DrawingOptions = { price?: string; no?: string; open?: number; progress?: number; tarp?: number; map?: MapData };
export type MapData = {
  coast?: "left" | "right" | "bottom";
  islands?: boolean;
  pin?: [number, number]; // 0-1 (map width/height)
  route?: [number, number][]; // 0-1 points; end dot pin (if no pin is given)
  beginning?: boolean;
  verdicts?: { text: string; x: number; y: number }[];
  star?: [number, number][];
};
type IllCardCommon = {
  bg?: CardBackground; // category color
  verdict?: Verdict; // accuracy verdict for this card (otherwise data.verdict)
  verdictNoteValue?: string; // short note next to the badge (otherwise data.verdictNoteShort / verdictNote)
  badge?: boolean; // show the accuracy badge (default: cover and summary card only; turn on for inner cards with true)
  drawing?: string; // name in src/carousel/cardDrawings.tsx · CARD_DRAWINGS
  drawingOptions?: DrawingOptions;
  stickers?: CardSticker[]; // 0-2
  duration?: number; // scroll-card video only: how long this card stays on screen (sec, manual; otherwise reading formula)
  source?: string; // source strip: ONE line (28 px, 26 px if it doesn't fit; otherwise production stops), ~45 characters; left of the counter on inner cards, above the badge on cover/summary
};
export type IllCoverCard = IllCardCommon & {
  type: "cover";
  heading: string[]; // 1-3 lines, left-aligned
  accent?: string; // word(s) written in the second color (teal; pink on a teal background)
  promise?: string; // single short line under the heading
  topLine?: string; // hook line above the big heading ("The game won't tell you this:"), 56-64 px
  seriesStrip?: string; // teal series strip (otherwise "SERIES · PART N")
  swipe?: string; // swipe sticker ("Swipe")
  mascot?: "leo" | "nida" | "both" | "none";
};
export type IllInfoCard = IllCardCommon & {
  type: "info";
  category: string; // top title (short); becomes a small category strip when heading is given
  heading?: string; // big card heading (70-88 px); when given, the yellow counter badge is not shown
  nameLabel?: string; // label of the inGameName line (default "In-game name"; e.g. "Sent as")
  counter?: [number, number]; // yellow counter badge; otherwise automatic across info cards (1/4, 2/4…)
  explanation: string | string[]; // 1-3 short sentences (notebook paper box)
  inGameName?: string; // small "In-game name: …" note
  sourceNote?: string; // e.g. "Varies by source"
};
export type IllMapCard = IllCardCommon & {
  type: "map";
  category: string;
  heading?: string;
  numbered?: boolean; // is the recipe sequence numbered (default true)
  map: MapData;
  recipe: string | string[]; // short recipe (1-3 lines)
  inGameName?: string;
  sourceNote?: string;
};
export type IllStep = { text: string; icon?: MiniIconName };
export type IllStepsCard = IllCardCommon & {
  type: "stepList";
  category: string;
  heading?: string;
  explanation?: string | string[]; // short note on the notebook page under the steps
  stepList: IllStep[]; // 3-4
  sourceNote?: string;
};
export type IllSummaryCard = IllCardCommon & {
  type: "summary";
  heading: string; // notebook tab ("CHEAT LIST")
  items: string[]; // 3-6, at most 2 lines each
  cornerDrawing?: string; // small drawing in the top-right corner (CARD_DRAWINGS name)
  footnote?: string;
};
export type IllCtaCard = IllCardCommon & {
  type: "cta";
  heading?: string[]; // default ["Found it", "useful?"]
  accent?: string;
  question: string; // comment question
  saveSub?: string; // "open while playing"
  sendSub?: string; // "to a friend"
  followSub?: string; // "for part 2"
  nidaTarget?: "save" | "drawing"; // does Nida point at SAVE or hold the drawing (default save)
};
export type IllCard = IllCoverCard | IllInfoCard | IllMapCard | IllStepsCard | IllSummaryCard | IllCtaCard;
export type MiniIconName = "warning" | "tick" | "lock" | "lockOpen" | "question" | "star" | "magnifier" | "save" | "plus" | "screen" | "cloud" | "person" | "news" | "clockIcon" | "download" | "bell" | "send" | "bulb";

export type CarouselData = Shared & {
  // When styleObj is "illustration", cardList uses the IllCard shape; otherwise the old Card shape (old look unchanged).
  cardList: Card[] | IllCard[];
  styleObj?: "classic" | "illustration";
  illTheme?: "guide";
  verdictNoteShort?: string; // one-line note next to the badge (default for every card)
  // Card layout: "notebook" (default; drawing in the middle, notebook paper below) · "board" (paper on top, drawing below in a taped frame)
  illLayout?: "notebook" | "board";
  // Scroll-card video (styleObj "illustration" only): top strip text ("Leonida Mysteries · Hidden garage"; otherwise the series name)
  // and optional per-card durations (sec; otherwise computed from reading speed; card.duration wins), longest: total duration target
  // (sec, default 75). Details: PRODUCTION.md · "Scroll-card video (illustration)".
  scrollVideo?: { topTitle?: string; durations?: number[]; longest?: number };
};

// ---------- Cheat sheet ----------
export type CheatItem = { heading: string; ps5: KeyCombo; xbox: KeyCombo; explanation: string };
export type CheatData = Shared & {
  heading: string;
  accent?: string;
  promise: string;
  reelsSec?: number; // Reels length (seconds), default 15
  reelsHook?: string; // only when safeArea is true: big hook on top of the Reels; split into lines with " · "
  items: CheatItem[]; // at most 5, each explanation one short sentence
  basicControls: KeyRow[]; // at most 2
  tips: string[]; // at most 2, short
  // Illustration style (optional): "guide notebook" page, our own gamepad drawing, Leo and Nida, sticker notes.
  // No photo / photos in this style (no "Image: Rockstar Games" credit). Without it: old cheat-sheet look unchanged.
  styleObj?: "classic" | "illustration";
  illTheme?: "guide"; // single theme for now: the Leonida Guide identity
  cheatIll?: CheatIllustration;
};

// Cheat-sheet illustration settings (all optional; defaults in parentheses)
export type CheatIllustration = {
  hookSeries?: string; // teal strip in the hook ("CHEAT SHEET")
  hookLines?: string[]; // hook heading lines (otherwise the part of reelsHook before " · " as one line)
  hookSave?: string; // text of the big SAVE button in the hook ("Save"; otherwise the part of reelsHook after " · ")
  hookNote?: string; // note on the hook's accuracy line (otherwise badge only)
  hookStickerData?: { text: string; bottom?: string; color?: "pink" | "teal" | "white" }; // sticker next to the gamepad ("PS5 + XBOX")
  badgeNote?: string; // short note next to the badge on the card
  hookSec?: number; // hook duration (1.5)
  itemStart?: number; // moment the first item arrives, sec (2.0)
  itemGap?: number; // gap between items, sec (1.6)
  noteGap?: number; // basic controls note after the last item, sec (0.8); tip note 0.4 sec after
  buttonSec?: number; // how many sec before the end the SAVE / FOLLOW buttons arrive (3)
  followSub?: string; // bottom line of the FOLLOW button
  saveSub?: string; // bottom line of the SAVE button ("open while playing"; in the image and at the end of the Reels)
  commentQuestion?: string; // comment question as a teal-edged paper note at the end of the Reels ("Which button trips you up?")
  send?: { text: string; bottom?: string }; // second button in the image ("Send" · "to a friend")
  bg?: "purple" | "petrol" | "navy" | "pink"; // card background (dotted), default navy
};

// ---------- Animation ----------
// ---------- Voiceover (optional, animation only) ----------
// text: caption shown on screen; pronunciation: goes to the voice only (e.g. "NPC" → "en pee see"), written when it differs from text.
export type DialogueLine = { who: "leo" | "nida"; text: string; pronunciation?: string };
export type Dialogue = { hook: DialogueLine[]; whyItMatters: DialogueLine[]; stepList: DialogueLine[][]; closing: DialogueLine[] };
// Timeline produced by scripts/synthesizeVoice.mjs (public/voiceover/<contentId>/time.json); produce.mjs adds it to props. Not hand-written.
export type VoiceoverLine = DialogueLine & {
  no: number;
  section: string;
  file: string; // path inside public/
  start: number; // seconds (from the start of the video)
  end: number;
  duration: number;
  words: { k: string; start: number; end: number }[]; // words of the text and when they are spoken (seconds)
  envelope: number[]; // voice amplitude per frame, 0-1 (mascot talking motion)
  aligned?: boolean; // true when word timings were aligned to the real pauses inside the line
};
export type VoiceoverPlan = {
  vol: string;
  total: number;
  durations: { hook: number; whyItMatters: number; stepList: number[]; closing: number };
  sections: { name: string; type: string; start: number; end: number; duration: number }[];
  lines: VoiceoverLine[];
};


// ---------- Illustration style (optional, animation only; styleObj: "illustration") ----------
// A moment in the speech: line = voiceover line no (from 1, across the whole video), word = word index in the line (from 0).
export type SpeechMoment = { line: number; word?: number };
export type IllSticker = {
  text: string;
  bottom?: string; // small second line
  color?: "yellow" | "pink" | "teal" | "white" | "warning" | "money" | "purple";
  icon?: "warning" | "tick" | "lock" | "lockOpen" | "question" | "star" | "magnifier" | "save" | "plus" | "screen" | "cloud" | "person" | "news" | "clockIcon";
  x: number; // center (1080x1920 canvas)
  y: number;
  tilt?: number; // -6..+6
  size?: number; // text size, 56-84
  delay?: number; // seconds from the start of the scene
  moment?: SpeechMoment; // or tied to a word in the speech
};
export type IllScene = {
  section: number; // 0 hook, 1 why it matters, 2.. steps, last closing (backup for computing scene duration)
  start?: SpeechMoment; // word where the scene starts (otherwise the section start); the transition lands ~0.12 sec before the word
  drawing: string; // name in src/illustration/scenes.tsx, or "closing-card" / "closing-notebook"
  // duo: Leo pink / Nida teal hook background · dotted: plain + dot pattern · paper-map: illustrative paper map (the scene draws it) · street: pastel sky + sand sidewalk
  bg: { type: "synthwave" | "radial" | "gridSize" | "map" | "duo" | "dotted" | "paper-map" | "street"; color?: "purple" | "petrol" | "green" | "pink" | "red" | "navy" | "orange"; pattern?: "dot" };
  heading?: string; // top title: category / key word (does not repeat the caption)
  counter?: [number, number]; // e.g. [1, 2]
  bigHeading?: string[]; // hook: big stacked lines (instead of heading)
  stickers?: IllSticker[];
  hits?: (SpeechMoment | number)[]; // animation beats inside the scene (a word, or seconds from the scene start)
  transition?: "whip" | "punch" | "flash"; // entry transition into this scene (otherwise in order)
  mascot?: "bottom" | "top" | "none"; // where the mascots stand (default bottom corners)
};
export type IllClosing = { heading: string; lines: string[]; footnote?: string; followSub?: string };

export type AnimationStep = { heading: string; text: string; ps5?: KeyCombo; xbox?: KeyCombo; seconds?: number; caption: string };
export type AnimationData = Shared & {
  hook: string;
  hookSub?: string;
  metaphor: "barrier" | "countdown" | "none";
  whyItMatters: { text: string; caption: string };
  stepList: AnimationStep[];
  closing: { summary: string; question: string; caption: string };
  hookCaption: string;
  // Optional section durations (seconds). Without them, old durations: hook 1.5 · why it matters 4.5 · closing 5.
  durations?: { hook?: number; whyItMatters?: number; closing?: number };
  // When true, captions read slowly: chunks of 3-4 words, a short breath between chunks, the last word stays until the section ends.
  slowCaption?: boolean;
  // "karaoke": captions arrive as whole 2-5 word chunks (soft transition, no pop); the word being spoken turns dark orange.
  // Without it: the old word-by-word caption.
  captionStyle?: "word" | "karaoke";
  // Leo and Nida voiceover (macOS "say"). When given and sounds.voiceover is true: section durations follow the audio
  // (instead of durations and stepList[].seconds), captions come from the dialogue lines and words are highlighted in sync,
  // mumbles turn off, and the music ducks during speech.
  dialogue?: Dialogue;
  voiceoverPlan?: VoiceoverPlan; // filled in by produce.mjs
  // Optional voiceover gaps (sec); missing fields keep the defaults (hookStart 0.5 · start 0.45 · lineSpacing 0.3 · end 0.6 ·
  // closingEnd 1.6 · minimum hook 3 / whyItMatters 3 / step 5 / closing 5 · totalMin 20). Meant for short news videos.
  voiceoverTime?: {
    hookStart?: number; start?: number; lineSpacing?: number; end?: number; closingEnd?: number;
    minimum?: { hook?: number; whyItMatters?: number; step?: number; closing?: number };
    totalMin?: number;
  };
  // Small colored dot in the caption showing who speaks (Leo pink, Nida teal). Default "dot" when there is dialogue.
  speakerHint?: "dot" | "none";
  // Illustration style: flat vector scenes, 2D mascots, stickers, two-tone karaoke. Without it: the old style unchanged.
  styleObj?: "classic" | "illustration";
  scenes?: IllScene[];
  closingCard?: IllClosing; // in the scene whose drawing is "closing-card" or "closing-notebook"
  // Illustration theme: "classic" (first pilot) or "guide" (Leonida Guide identity: our own Leonida coast on monitor/phone screens). Default classic.
  illTheme?: "classic" | "guide";
  accentWords?: string[]; // at most one yellow accent word per caption chunk (the spoken word still turns orange)
  verdictNoteShort?: string; // one-line note on the accuracy row (otherwise verdictNote)
};
