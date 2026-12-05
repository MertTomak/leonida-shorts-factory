// Leonida Guide design values. Source: brand/brand-guide.md and brand/tokens.css

export const COLORS = {
  night900: "#120A22",
  night800: "#1B0F33",
  night700: "#2A1748",
  night600: "#3C2264",
  night500: "#5A3A8C",
  neonPink: "#FF3D8B",
  sunset: "#FF9A3C",
  teal: "#2EE6D6",
  text: "#FFF6EC",
  textSecondary: "#C9B8E8",
  textMuted: "#8C7AAE",
  ps5: "#4C8DFF",
  xbox: "#3FD46A",
} as const;

export const FONT = {
  heading: "'Barlow Condensed', 'Arial Narrow', sans-serif",
  text: "Inter, 'Helvetica Neue', Arial, sans-serif",
} as const;

export type Verdict = "CONFIRMED" | "PLAYER REPORT" | "RUMOR" | "SPECULATION";

export const BADGE: Record<Verdict, { bg: string; textLabel: string; defaultNote: string }> = {
  CONFIRMED: { bg: "#22C55E", textLabel: "#FFFFFF", defaultNote: "Source: official" },
  "PLAYER REPORT": { bg: "#3B82F6", textLabel: "#FFFFFF", defaultNote: "Awaiting verification" },
  RUMOR: { bg: "#FACC15", textLabel: "#120A22", defaultNote: "Not official" },
  SPECULATION: { bg: "#F2610D", textLabel: "#FFFFFF", defaultNote: "Our inference" },
};

export type VariantName = "night" | "sunset" | "teal";

export type Variant = {
  bg: string; // card background (CSS background)
  box: string; // table, item boxes
  boxEdge: string;
  accent: string; // highlighted word in the heading, counter, progress
  accent2: string; // numbers, secondary accent
  tip: string; // tip box color
  seriesBg: string; // series label pill background
  seriesText: string;
  headingAlign: "left" | "center";
  tableStyle: "table" | "cardList";
  badgePosition: "underHeading" | "top";
};

export const VARIANTS: Record<VariantName, Variant> = {
  // 1) Night: purple background, pink accent, left-aligned, classic table
  night: {
    bg: `radial-gradient(120% 80% at 85% 0%, ${COLORS.night600} 0%, ${COLORS.night800} 55%, ${COLORS.night900} 100%)`,
    box: COLORS.night700,
    boxEdge: COLORS.night600,
    accent: COLORS.neonPink,
    accent2: COLORS.sunset,
    tip: COLORS.teal,
    seriesBg: `linear-gradient(135deg, ${COLORS.neonPink} 0%, ${COLORS.sunset} 100%)`,
    seriesText: COLORS.night900,
    headingAlign: "left",
    tableStyle: "table",
    badgePosition: "underHeading",
  },
  // 2) Sunset: warm light from below, orange accent, centered heading, row-by-row cards
  sunset: {
    bg: `linear-gradient(180deg, ${COLORS.night900} 0%, ${COLORS.night800} 45%, #3A1440 78%, #5C1E3A 100%)`,
    box: "rgba(42,23,72,0.88)",
    boxEdge: "#6B2A55",
    accent: COLORS.sunset,
    accent2: COLORS.neonPink,
    tip: COLORS.teal,
    seriesBg: COLORS.sunset,
    seriesText: COLORS.night900,
    headingAlign: "center",
    tableStyle: "cardList",
    badgePosition: "top",
  },
  // 3) Teal: cool night blue-purple, teal accent, left-aligned, row-by-row cards
  teal: {
    bg: `radial-gradient(110% 70% at 10% 100%, #14365A 0%, ${COLORS.night800} 55%, ${COLORS.night900} 100%)`,
    box: "#1F1A45",
    boxEdge: "#2E3F6E",
    accent: COLORS.teal,
    accent2: COLORS.neonPink,
    tip: COLORS.sunset,
    seriesBg: COLORS.teal,
    seriesText: COLORS.night900,
    headingAlign: "left",
    tableStyle: "cardList",
    badgePosition: "underHeading",
  },
};

export const CHANNEL = { name: "Leonida Guide", user: "@leonidaguide" } as const;
// Uppercase with a fixed locale. Use "tr-TR" for Turkish content (i → İ, ı → I).
export const LOCALE = "en-US";
export const upper = (s: string) => s.toLocaleUpperCase(LOCALE);
