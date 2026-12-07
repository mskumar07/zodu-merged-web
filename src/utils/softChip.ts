/**
 * Soft "tinted" chip look: very light background, a visible border and
 * darker text, all in the same hue (same style as the shift roster chips).
 * Use `softChipSx(tone)` for chips/badges and `softAvatarSx(tone)` for
 * letter avatars (no fill, only border + text).
 */
export type ChipTone =
  | "green" | "blue" | "red" | "amber" | "sky" | "purple" | "orange" | "teal" | "gray";

export const CHIP_TONES: Record<ChipTone, { bg: string; border: string; color: string }> = {
  green:  { bg: "#F0FDF4", border: "#86EFAC", color: "#166534" },
  blue:   { bg: "#EFF6FF", border: "#93C5FD", color: "#1E40AF" },
  red:    { bg: "#FEF2F2", border: "#FCA5A5", color: "#B91C1C" },
  amber:  { bg: "#FFFBEB", border: "#FCD34D", color: "#92400E" },
  sky:    { bg: "#F0F9FF", border: "#7DD3FC", color: "#075985" },
  purple: { bg: "#FAF5FF", border: "#D8B4FE", color: "#6B21A8" },
  orange: { bg: "#FFF7ED", border: "#FDBA74", color: "#9A3412" },
  teal:   { bg: "#F0FDFA", border: "#5EEAD4", color: "#115E59" },
  gray:   { bg: "#F9FAFB", border: "#D1D5DB", color: "#4B5563" },
};

export const softChipSx = (tone: ChipTone) => {
  const t = CHIP_TONES[tone];
  return {
    bgcolor: t.bg,
    color: t.color,
    border: `1px solid ${t.border}`,
    fontWeight: 600,
  } as const;
};

export const softAvatarSx = (tone: ChipTone) => {
  const t = CHIP_TONES[tone];
  return {
    bgcolor: "transparent",
    color: t.color,
    border: `1px solid ${t.border}`,
    fontWeight: 700,
  } as const;
};
