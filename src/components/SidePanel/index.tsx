import { memo, useMemo } from "react";
import Drawer from "@mui/material/Drawer";
import type { DialogProps } from "@mui/material/Dialog";
import type { SxProps, Theme } from "@mui/material/styles";

/**
 * Common right-hand side panel. Drop-in replacement for the MUI Dialog:
 * it takes the same props (open, onClose, maxWidth, PaperProps, …) and the same
 * children (DialogTitle / DialogContent / DialogActions or any custom header/body/footer),
 * so a screen only swaps the Dialog tag for SidePanel — its fields, state and handlers
 * are untouched. Only the surface changes: it slides in from the right, header and footer
 * stay fixed and the body scrolls.
 *
 * Keep using a plain centred Dialog for delete / remove confirmations.
 *
 *   <SidePanel open={open} onClose={onClose} maxWidth="md" fullWidth>…</SidePanel>
 */

/** `maxWidth` → panel width (px). Full width on phones. */
const WIDTHS: Record<string, number> = { xs: 440, sm: 540, md: 760, lg: 960, xl: 1180 };

const PAPER_BASE: SxProps<Theme> = {
  display: "flex",
  flexDirection: "column",
  overflowX: "hidden",
  overflowY: "auto",
  boxShadow: "-12px 0 40px rgba(15,23,42,0.16)",
  // Header / footer keep their size; the DialogContent (flex: 1, scrolls itself) takes the rest.
  "& > .MuiDialogTitle-root, & > .MuiDialogActions-root": { flexShrink: 0 },
  "& > .MuiDialogContent-root": { flex: "1 1 auto", minHeight: 0, maxHeight: "none", overflowY: "auto" },
  // Compact header / footer (specificity beats each screen's old DialogTitle / DialogActions padding).
  "& > .MuiDialogTitle-root": { py: 0.5, minHeight: 0, "& .MuiIconButton-root": { p: 0.5 } },
  // MUI removes the body's top padding right after a title; keep a little air under the header.
  "& > .MuiDialogTitle-root + .MuiDialogContent-root": { pt: 2 },
  "& > .MuiDialogActions-root": { py: 0.75, px: 3, borderTop: "1px solid #F1F5F9", bgcolor: "#fff", "& .MuiButton-root": { py: 0.5, height: 36, minHeight: 36, lineHeight: 1.4 } },
};

const BACKDROP = { sx: { bgcolor: "rgba(15,23,42,0.45)" } };

export type SidePanelProps = Omit<DialogProps, "maxWidth" | "fullWidth" | "fullScreen" | "scroll" | "PaperComponent" | "PaperProps" | "TransitionComponent" | "TransitionProps"> & {
  maxWidth?: DialogProps["maxWidth"];
  fullWidth?: boolean;
  fullScreen?: boolean;
  scroll?: DialogProps["scroll"];
  PaperProps?: DialogProps["PaperProps"];
  TransitionProps?: DialogProps["TransitionProps"];
  TransitionComponent?: unknown;
  /** Explicit panel width in px (overrides `maxWidth`). */
  width?: number;
};

function SidePanelBase({
  maxWidth = "sm", width, fullWidth: _fw, fullScreen: _fs, scroll: _sc, TransitionComponent: _tc,
  PaperProps, TransitionProps, slotProps, sx, children, ...rest
}: SidePanelProps) {
  const px = width ?? (maxWidth ? WIDTHS[maxWidth] : undefined) ?? WIDTHS.sm;
  const callerPaper = (PaperProps ?? (slotProps?.paper as Record<string, unknown> | undefined) ?? {}) as { sx?: SxProps<Theme> } & Record<string, unknown>;

  const paper = useMemo(() => {
    const { sx: paperSx, ...paperRest } = callerPaper;
    return {
      ...paperRest,
      sx: [
        PAPER_BASE,
        ...(Array.isArray(paperSx) ? paperSx : paperSx ? [paperSx] : []),
        // Applied last so a screen's old dialog sizing (radius, margin, maxHeight) can't turn the panel back into a card.
        { width: { xs: "100%", sm: Math.min(px, 560), md: px }, maxWidth: "100%", height: "100%", maxHeight: "100%", m: 0, borderRadius: 0 },
      ],
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [px, callerPaper.sx]);

  return (
    <Drawer
      {...(rest as object)}
      anchor="right"
      sx={sx as SxProps<Theme>}
      SlideProps={TransitionProps as object}
      slotProps={{ ...(slotProps as object), paper: paper as never, backdrop: BACKDROP }}
    >
      {children}
    </Drawer>
  );
}

export const SidePanel = memo(SidePanelBase);
export default SidePanel;
