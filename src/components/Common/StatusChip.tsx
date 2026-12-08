import { Box, type SxProps, type Theme } from "@mui/material";
import { CHIP_TONES, softChipSx, type ChipTone } from "@utils/softChip";

/**
 * Guess a tone from a status / payment label so callers can just pass the text
 * ("Paid", "Not Paid", "Pending", "Cancelled", "Low Stock", ...).
 */
export const toneForStatus = (label: string): ChipTone => {
  const s = label.toLowerCase();
  if (/(not paid|unpaid|overdue|cancel|reject|absent|out of stock|inactive|failed|void|deleted|expired)/.test(s)) return "red";
  if (/(partial|low stock|in progress|half|late|on hold|hold)/.test(s)) return "orange";
  if (/(pending|not started|draft|open|reprint|due|processing|preparing)/.test(s)) return "amber";
  if (/(paid|complete|active|present|in stock|refunded|received|success|done|ready|served|settled|approved)/.test(s)) return "green";
  if (/(quotation|proforma|new)/.test(s)) return "teal";
  return "gray";
};

interface StatusChipProps {
  label: React.ReactNode;
  /** Colour family. When omitted it is derived from `label` (string labels only). */
  tone?: ChipTone;
  /** Show a small leading dot (payment / status columns). */
  dot?: boolean;
  /** "sm" is the table-cell size, "xs" a compact tag (e.g. Return / Credit Note). */
  size?: "sm" | "xs";
  uppercase?: boolean;
  sx?: SxProps<Theme>;
}

/**
 * Reusable soft-tint chip: light background, same-hue border, darker text.
 * Use it for every payment / status badge so they all look identical.
 */
export default function StatusChip({ label, tone, dot = false, size = "sm", uppercase = false, sx }: StatusChipProps) {
  const resolved: ChipTone = tone ?? (typeof label === "string" ? toneForStatus(label) : "gray");
  const compact = size === "xs";
  return (
    <Box
      component="span"
      sx={[
        {
          display: "inline-flex",
          alignItems: "center",
          gap: 0.5,
          px: compact ? 0.75 : 1,
          py: compact ? 0 : "1px",
          borderRadius: compact ? "4px" : "6px",
          fontSize: compact ? 10 : 12.5,
          lineHeight: compact ? "16px" : 1.5,
          whiteSpace: "nowrap",
          textTransform: uppercase ? "uppercase" : "none",
          letterSpacing: uppercase || compact ? "0.02em" : undefined,
          ...softChipSx(resolved),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {dot && (
        <Box component="span" sx={{ width: 5, height: 5, borderRadius: "50%", bgcolor: CHIP_TONES[resolved].color, flexShrink: 0 }} />
      )}
      {label}
    </Box>
  );
}
