import React from "react";
import { Box, ButtonBase, Typography, type SxProps, type Theme } from "@mui/material";
import { ArrowRight, Smartphone, type LucideIcon } from "lucide-react";

import { C, FONT, SHADOW_ELEVATED, TONE, type Tone } from "./landingTokens";
import { receiptEdge } from "./landingMotion";
import logoIconBilling from "../../assets/Landingpage/new-theme/logo-icon-billing.svg";
import logoWordmark from "../../assets/Landingpage/new-theme/logo-wordmark.svg";
import googlePlayMark from "../../assets/Landingpage/new-theme/google-play.png";

// ── Layout ───────────────────────────────────────────────────────────────────

/** 1200px content column with fluid side gutters (120px at 1440). */
export function Container({ children, sx }: { children: React.ReactNode; sx?: SxProps<Theme> }) {
  return (
    <Box
      sx={[
        { width: "100%", maxWidth: 1200 + 2 * 40, mx: "auto", px: { xs: "20px", sm: "32px", md: "40px" }, position: "relative" },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </Box>
  );
}

/** Decorative background layer (dots, billing motifs…) filling its positioned parent. */
export function PatternLayer({ image, size, mask, opacity = 1, sx }: { image: string; size: string; mask?: string; opacity?: number; sx?: SxProps<Theme> }) {
  return (
    <Box
      aria-hidden
      sx={[
        {
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          backgroundImage: image,
          backgroundSize: size,
          backgroundRepeat: "repeat",
          opacity,
          ...(mask ? { maskImage: mask, WebkitMaskImage: mask } : {}),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}

/** Zig-zag "torn receipt" edge along the bottom of a section, in the next section's colour. */
export function ReceiptEdge({ color }: { color: string }) {
  return (
    <Box
      aria-hidden
      sx={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: -1,
        height: 12,
        zIndex: 2,
        pointerEvents: "none",
        backgroundImage: receiptEdge(color),
        backgroundRepeat: "repeat-x",
        backgroundSize: "24px 12px",
        // A soft shadow under the teeth lifts the cut off sections of a similar tint.
        filter: "drop-shadow(0 -3px 3px rgba(11,27,63,0.07))",
      }}
    />
  );
}

export type DecorIcon = {
  icon: LucideIcon;
  tone: Tone;
  /** CSS position, e.g. { left: "3%", top: "18%" }. */
  pos: { left?: string | number; right?: string | number; top?: string | number; bottom?: string | number };
  size?: number;
  rotate?: number;
  /** Show inside a tinted tile instead of as a bare outline. */
  tile?: boolean;
};

/**
 * Scattered, slowly swaying brand icons for section backgrounds. Keep positions near the
 * left and right edges so they never sit under headings or cards. Hidden below lg.
 */
export function DecorIcons({ items, opacity = 0.55 }: { items: DecorIcon[]; opacity?: number }) {
  return (
    <Box aria-hidden sx={{ position: "absolute", inset: 0, pointerEvents: "none", display: { xs: "none", lg: "block" }, zIndex: 0 }}>
      {items.map(({ icon: Icon, tone, pos, size = 26, rotate = 0, tile }, i) => (
        <Box
          key={i}
          sx={{
            position: "absolute",
            ...pos,
            rotate: `${rotate}deg`,
            opacity,
            color: TONE[tone].fg,
            animation: `lp-sway ${9 + (i % 4) * 2}s ease-in-out ${-i * 1.7}s infinite`,
            ...(tile
              ? {
                  display: "grid",
                  placeItems: "center",
                  width: size + 22,
                  height: size + 22,
                  borderRadius: "14px",
                  bgcolor: TONE[tone].bg,
                  border: `1px solid ${C.border}`,
                  boxShadow: "0 8px 20px rgba(11,27,63,0.06)",
                }
              : {}),
          }}
        >
          <Icon size={size} strokeWidth={1.6} />
        </Box>
      ))}
    </Box>
  );
}

// ── Brand ────────────────────────────────────────────────────────────────────

/** Product logo: the coloured product mark, the "zodu" wordmark and the product name. */
export function ProductLogo({
  icon = logoIconBilling,
  iconWidth = 36.667,
  iconHeight = 44,
  name = "Billing",
  scale = 1,
}: {
  icon?: string;
  iconWidth?: number;
  iconHeight?: number;
  name?: string;
  scale?: number;
}) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: `${12 * scale}px` }}>
      <Box sx={{ width: 48 * scale, height: 48 * scale, display: "grid", placeItems: "center", flexShrink: 0 }}>
        <Box component="img" src={icon} alt="" sx={{ width: iconWidth * scale, height: iconHeight * scale, display: "block" }} />
      </Box>
      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        <Box component="img" src={logoWordmark} alt="zodu" sx={{ width: 64 * scale, height: 21.64 * scale, display: "block" }} />
        <Typography
          component="span"
          sx={{ fontFamily: FONT, fontWeight: 700, fontSize: 22 * scale, lineHeight: `${26 * scale}px`, letterSpacing: "-0.044px", color: C.navy900, whiteSpace: "nowrap" }}
        >
          {name}
        </Typography>
      </Box>
    </Box>
  );
}

// ── Type ─────────────────────────────────────────────────────────────────────

export function Eyebrow({ children, color = C.blue600, sx }: { children: React.ReactNode; color?: string; sx?: SxProps<Theme> }) {
  return (
    <Typography
      component="p"
      sx={[
        { fontFamily: FONT, fontWeight: 700, fontSize: 13, lineHeight: "16px", letterSpacing: "1.3px", textTransform: "uppercase", color, m: 0 },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </Typography>
  );
}

/** Section headline (H2). Scales from 28px on phones to the design's size on desktop. */
export function SectionTitle({
  children,
  size = 44,
  id,
  sx,
}: {
  children: React.ReactNode;
  size?: number;
  id?: string;
  sx?: SxProps<Theme>;
}) {
  return (
    <Typography
      component="h2"
      id={id}
      sx={[
        {
          fontFamily: FONT,
          fontWeight: 700,
          color: C.navy900,
          m: 0,
          fontSize: { xs: 28, sm: 34, md: Math.min(size, 38), lg: size },
          lineHeight: { xs: "36px", sm: "44px", md: "48px", lg: "54px" },
          letterSpacing: `${-size * 0.015}px`,
          textWrap: "balance",
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </Typography>
  );
}

// ── Buttons ──────────────────────────────────────────────────────────────────

type CtaProps = {
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  size?: "md" | "lg";
  withArrow?: boolean;
  fullWidth?: boolean;
  onClick?: () => void;
  sx?: SxProps<Theme>;
};

export function CtaButton({ children, variant = "primary", size = "md", withArrow, fullWidth, onClick, sx }: CtaProps) {
  const primary = variant === "primary";
  return (
    <ButtonBase
      onClick={onClick}
      focusRipple
      sx={[
        {
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 15,
          lineHeight: "20px",
          gap: "8px",
          px: size === "lg" ? "28px" : "24px",
          py: size === "lg" ? "16px" : "14px",
          minHeight: 48,
          borderRadius: "10px",
          whiteSpace: "nowrap",
          width: fullWidth ? "100%" : "auto",
          bgcolor: primary ? C.blue600 : C.white,
          color: primary ? C.white : C.navy900,
          border: primary ? "1px solid transparent" : `1px solid ${C.border}`,
          transition: "background-color .2s, border-color .2s, box-shadow .2s, transform .2s",
          "& svg": { transition: "transform .2s" },
          "&:hover": primary
            ? { bgcolor: C.blue700, boxShadow: "0 10px 24px rgba(37,99,235,0.28)" }
            : { borderColor: "#c9d1e3", bgcolor: C.bgSubtle },
          "&:hover svg": { transform: "translateX(3px)" },
          "&:active": { transform: "translateY(1px)" },
          "&.Mui-focusVisible": { outline: `3px solid ${primary ? "rgba(37,99,235,0.35)" : "rgba(11,27,63,0.18)"}`, outlineOffset: 2 },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
      {withArrow && <ArrowRight size={18} strokeWidth={2} aria-hidden />}
    </ButtonBase>
  );
}

/** Coloured "Explore …  →" text link used on cards. */
export function ArrowLink({ children, color, iconSize = 14, onClick }: { children: React.ReactNode; color: string; iconSize?: number; onClick?: () => void }) {
  return (
    <ButtonBase
      onClick={onClick}
      disableRipple
      sx={{
        fontFamily: FONT,
        fontWeight: 600,
        fontSize: 13,
        lineHeight: "18px",
        color,
        gap: "6px",
        borderRadius: "4px",
        "& svg": { transition: "transform .2s" },
        "&:hover": { textDecoration: "underline", textUnderlineOffset: "3px" },
        "&:hover svg": { transform: "translateX(3px)" },
        "&.Mui-focusVisible": { outline: `2px solid ${color}`, outlineOffset: 3 },
      }}
    >
      {children}
      <ArrowRight size={iconSize} strokeWidth={2} aria-hidden />
    </ButtonBase>
  );
}

// ── Icons ────────────────────────────────────────────────────────────────────

/** Tinted square holding a Lucide icon. */
export function IconTile({
  icon: Icon,
  tone,
  size = 36,
  iconSize = 18,
  radius = 10,
  strokeWidth = 2,
}: {
  icon: LucideIcon;
  tone: Tone;
  size?: number;
  iconSize?: number;
  radius?: number;
  strokeWidth?: number;
}) {
  return (
    <Box
      sx={{ width: size, height: size, borderRadius: `${radius}px`, bgcolor: TONE[tone].bg, color: TONE[tone].fg, display: "grid", placeItems: "center", flexShrink: 0 }}
    >
      <Icon size={iconSize} strokeWidth={strokeWidth} aria-hidden />
    </Box>
  );
}

// ── Floating card ────────────────────────────────────────────────────────────

/** The small elevated callout card floating around product shots. */
export function FloatCard({ icon, tone, title, subtitle, compact = false }: { icon: LucideIcon; tone: Tone; title: React.ReactNode; subtitle?: string; compact?: boolean }) {
  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: compact ? "9px" : "12px",
        px: compact ? "10px" : "14px",
        py: compact ? "9px" : "12px",
        bgcolor: C.white,
        border: `1px solid ${C.border}`,
        borderRadius: compact ? "12px" : "14px",
        boxShadow: SHADOW_ELEVATED,
      }}
    >
      <IconTile icon={icon} tone={tone} size={compact ? 30 : 36} iconSize={compact ? 15 : 18} radius={compact ? 9 : 10} />
      <Box sx={{ display: "flex", flexDirection: "column", gap: "2px", whiteSpace: "nowrap" }}>
        <Typography sx={{ fontFamily: FONT, fontWeight: 600, fontSize: compact ? 12 : 13, lineHeight: compact ? "16px" : "18px", color: C.navy900 }}>{title}</Typography>
        {subtitle && <Typography sx={{ fontFamily: FONT, fontSize: 12, lineHeight: "18px", color: C.ink600 }}>{subtitle}</Typography>}
      </Box>
    </Box>
  );
}

// ── Store badges ─────────────────────────────────────────────────────────────

function StoreBadge({ href, label, kicker, store, mark }: { href: string; label: string; kicker: string; store: string; mark: React.ReactNode }) {
  return (
    <Box
      component="a"
      href={href}
      aria-label={label}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: "10px",
        px: "16px",
        py: "9px",
        bgcolor: C.navy900,
        color: C.white,
        borderRadius: "10px",
        textDecoration: "none",
        transition: "background-color .2s, transform .2s",
        "&:hover": { bgcolor: C.navy800, transform: "translateY(-1px)" },
        "&:focus-visible": { outline: "3px solid rgba(37,99,235,0.45)", outlineOffset: 2 },
      }}
    >
      {mark}
      <Box sx={{ display: "flex", flexDirection: "column", whiteSpace: "nowrap" }}>
        <Box component="span" sx={{ fontFamily: FONT, fontSize: 10, lineHeight: "12px" }}>{kicker}</Box>
        <Box component="span" sx={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, lineHeight: "20px" }}>{store}</Box>
      </Box>
    </Box>
  );
}

export function GooglePlayBadge({ href }: { href: string }) {
  return (
    <StoreBadge
      href={href}
      label="Get Zodu on Google Play"
      kicker="GET IT ON"
      store="Google Play"
      mark={<Box component="img" src={googlePlayMark} alt="" sx={{ width: 20, height: 22, objectFit: "contain", display: "block" }} />}
    />
  );
}

export function AppStoreBadge({ href }: { href: string }) {
  return (
    <StoreBadge
      href={href}
      label="Download Zodu on the App Store"
      kicker="Download on the"
      store="App Store"
      mark={<Smartphone size={20} strokeWidth={2} aria-hidden />}
    />
  );
}
