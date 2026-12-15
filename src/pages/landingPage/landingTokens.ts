// Design tokens for the landing page, taken from the Figma file
// "Zodu landing page" → "Zodu Billing — myzodu.com Copy (New Theme) / Desktop 1440".

export const C = {
  navy900: "#0b1b3f",
  navy800: "#14275a",
  ink600: "#4b5570",
  white: "#ffffff",
  border: "#e3e7f0",
  bgSubtle: "#f6f8fc",
  blue600: "#2563eb",
  blue700: "#1d4ed8",
  blue50: "#eaf1ff",
  teal600: "#0e9f8e",
  teal50: "#e3f6f3",
  coral600: "#d93d42",
  coral500: "#e5484d",
  coral50: "#fdecec",
  amber700: "#b45309",
  amber500: "#f59e0b",
  amber50: "#fff4de",
} as const;

export const FONT = "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif";
export const SCRIPT_FONT = "'Caveat', cursive";

/** Brand gradient used on the hero and pricing highlights. */
export const BRAND_GRADIENT =
  "linear-gradient(90deg, #2563eb 0%, #0e9f8e 36%, #f59e0b 70%, #e5484d 100%)";

/** Shadow/Elevated from the design system. */
export const SHADOW_ELEVATED =
  "0px 2px 6px rgba(11,27,63,0.06), 0px 24px 56px rgba(11,27,63,0.14)";

/** The four accent tones the design rotates through. */
export type Tone = "blue" | "teal" | "amber" | "coral";

/** fg is used for icon strokes and text links; bg for the tinted icon tiles. */
export const TONE: Record<Tone, { fg: string; bg: string }> = {
  blue: { fg: C.blue600, bg: C.blue50 },
  teal: { fg: C.teal600, bg: C.teal50 },
  amber: { fg: C.amber700, bg: C.amber50 },
  coral: { fg: C.coral600, bg: C.coral50 },
};

/** Store links: replace with the real listings once they are published. */
export const APP_STORE_URL = "#";
export const PLAY_STORE_URL = "#";
