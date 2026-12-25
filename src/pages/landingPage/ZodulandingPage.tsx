import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  ButtonBase,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import GlobalStyles from "@mui/material/GlobalStyles";
import {
  Archive, ArrowRight, Building, Building2, Car, ChartColumn, Check, ChevronDown, Cloud,
  ConciergeBell, Cross, Droplet, Dumbbell, Ellipsis, Flower2, Gem, GraduationCap, Headphones,
  Laptop, Menu as MenuIcon, Package, Pill, Plane, Printer, Receipt, Shield, ShieldCheck,
  Shirt, ShoppingBag, Sofa, Sprout, Star, Truck, Users, Utensils, Wine, X, Zap,
  BadgePercent, Barcode, Boxes, Calculator, CalendarCheck, ClipboardList, Coins, CreditCard, FileText,
  IndianRupee, PieChart, MapPin, ShoppingCart, RefreshCw, Pause, Play, ChevronLeft, ChevronRight, MessageCircle, Clock, ListChecks, MonitorSmartphone, ScanLine, Smartphone, Sparkles, Store, Tag, TrendingUp, TriangleAlert, Wallet,
  type LucideIcon,
} from "lucide-react";

import {
  APP_STORE_URL, BRAND_GRADIENT, C, FONT, PLAY_STORE_URL, SHADOW_ELEVATED, TONE,
  type Tone,
} from "./landingTokens";
import {
  AppStoreBadge, ArrowLink, Container, CtaButton, Eyebrow, FloatCard, GooglePlayBadge, IconTile,
  DecorIcons, PatternLayer, ProductLogo, ReceiptEdge, SectionTitle, type DecorIcon,
} from "./landingUi";
import QRCode from "react-qr-code";
import { PhoneMock } from "./landingPhone";
import { FEATURE_SCREENS, SCREEN_BODY_H, SCREEN_W, type FeatureScreenKey } from "./featureScreens";
import artPosBilling from "../../assets/Landingpage/new-theme/art-pos-billing.svg?raw";
import artGstBg from "../../assets/Landingpage/new-theme/art-gst-bg.svg?raw";
import artGstFg from "../../assets/Landingpage/new-theme/art-gst-fg.svg?raw";
import artInventory from "../../assets/Landingpage/new-theme/art-inventory.svg?raw";
import artMultiLocation from "../../assets/Landingpage/new-theme/art-multi-location.svg?raw";
import artPayments from "../../assets/Landingpage/new-theme/art-payments.svg?raw";
import artPurchase from "../../assets/Landingpage/new-theme/art-purchase.svg?raw";
import artExpense from "../../assets/Landingpage/new-theme/art-expense.svg?raw";
import artCustomer from "../../assets/Landingpage/new-theme/art-customer.svg?raw";
import artAttendance from "../../assets/Landingpage/new-theme/art-attendance.svg?raw";
import artAnalytics from "../../assets/Landingpage/new-theme/art-analytics.svg?raw";
import artChecklist from "../../assets/Landingpage/new-theme/art-checklist.svg?raw";
import artMultiDevice from "../../assets/Landingpage/new-theme/art-multi-device.svg?raw";
import {
  REVEAL_TRANSITION, billingPattern, dotPattern, gridPattern, landingGlobalCss, observeReveals, reveal,
} from "./landingMotion";

import heroDevices from "../../assets/Landingpage/new-theme/hero-devices.png";
import wordmarkLarge from "../../assets/Landingpage/new-theme/logo-wordmark-lg.svg";
import wordmarkFooter from "../../assets/Landingpage/new-theme/logo-wordmark-footer.svg";
import patternDots from "../../assets/Landingpage/new-theme/pattern-dots.svg";
import patternDotsBlue from "../../assets/Landingpage/new-theme/pattern-dots-blue.svg";
import logoIconAttendance from "../../assets/Landingpage/new-theme/logo-icon-attendance.svg";
import logoIconTask from "../../assets/Landingpage/new-theme/logo-icon-task.svg";
import logoIconCrm from "../../assets/Landingpage/new-theme/logo-icon-crm.svg";

// ── Theme ────────────────────────────────────────────────────────────────────

const theme = createTheme({
  palette: {
    primary: { main: C.blue600 },
    background: { default: C.white },
    text: { primary: C.navy900, secondary: C.ink600 },
  },
  typography: { fontFamily: FONT },
  shape: { borderRadius: 10 },
});

const NAV_HEIGHT = 65; // 64px bar + 1px border
const SCROLL_ROOT_ID = "landing-scroll-root";

const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

/** Smooth-scroll to a section, honouring reduced-motion preferences. */
function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
}

function scrollToTop() {
  document.getElementById(SCROLL_ROOT_ID)?.scrollTo({ top: 0, behavior: scrollBehavior() });
}

// overflowX "clip" keeps oversized background glows from widening the page (vertical overflow stays visible).
const sectionSx = { scrollMarginTop: `${NAV_HEIGHT}px`, position: "relative", overflowX: "clip" } as const;

/** Keeps background motifs to the left and right edges, clear of headings and cards. */
const EDGE_MASK = "linear-gradient(90deg, #000 0%, transparent 18%, transparent 82%, #000 100%)";

/** Background icon sets, one per section, kept to the outer gutters. */
const DECOR: Record<string, DecorIcon[]> = {
  hero: [
    // Hugging the outer edges: the hero content runs to 5vw from each side.
    { icon: IndianRupee, tone: "teal", pos: { left: "0.6%", top: "46%" }, size: 22, rotate: -10, tile: true },
    { icon: Calculator, tone: "amber", pos: { left: "1%", bottom: "12%" }, size: 26, rotate: 8 },
    { icon: Sparkles, tone: "blue", pos: { left: "44%", top: "9%" }, size: 22, rotate: 0 },
    { icon: BadgePercent, tone: "coral", pos: { right: "0.6%", top: "36%" }, size: 22, rotate: 12, tile: true },
    { icon: Barcode, tone: "blue", pos: { right: "1%", bottom: "8%" }, size: 26, rotate: -6 },
  ],
  features: [
    { icon: FileText, tone: "coral", pos: { left: "2%", top: "14%" }, size: 24, rotate: -8, tile: true },
    { icon: Boxes, tone: "teal", pos: { left: "3%", top: "52%" }, size: 26, rotate: 6 },
    { icon: Wallet, tone: "amber", pos: { left: "1.5%", bottom: "10%" }, size: 22, rotate: -4, tile: true },
    { icon: TrendingUp, tone: "blue", pos: { right: "2%", top: "18%" }, size: 24, rotate: 6, tile: true },
    { icon: ScanLine, tone: "coral", pos: { right: "3%", top: "56%" }, size: 26, rotate: -8 },
    { icon: PieChart, tone: "teal", pos: { right: "1.5%", bottom: "8%" }, size: 22, rotate: 4, tile: true },
  ],
  industries: [
    // Outer edges: the grid runs to 5vw from each side.
    { icon: Store, tone: "blue", pos: { left: "0.6%", top: "30%" }, size: 24, rotate: -6, tile: true },
    { icon: Tag, tone: "amber", pos: { left: "1%", bottom: "14%" }, size: 26, rotate: 14 },
    { icon: ShoppingBag, tone: "coral", pos: { right: "0.6%", top: "40%" }, size: 24, rotate: 8, tile: true },
    { icon: Truck, tone: "teal", pos: { right: "1%", bottom: "10%" }, size: 26, rotate: -4 },
  ],
  pricing: [
    { icon: Coins, tone: "amber", pos: { left: "3%", top: "22%" }, size: 24, rotate: -8, tile: true },
    { icon: CreditCard, tone: "blue", pos: { left: "2%", bottom: "18%" }, size: 26, rotate: 6 },
    { icon: BadgePercent, tone: "coral", pos: { right: "3%", top: "20%" }, size: 24, rotate: 10, tile: true },
    { icon: Receipt, tone: "teal", pos: { right: "2%", bottom: "16%" }, size: 26, rotate: -6 },
  ],
  products: [
    { icon: CalendarCheck, tone: "blue", pos: { left: "3%", top: "20%" }, size: 24, rotate: -6, tile: true },
    { icon: ClipboardList, tone: "teal", pos: { right: "3%", top: "24%" }, size: 24, rotate: 8, tile: true },
    { icon: Users, tone: "amber", pos: { left: "2%", bottom: "14%" }, size: 26, rotate: 4 },
    { icon: Smartphone, tone: "coral", pos: { right: "2%", bottom: "12%" }, size: 26, rotate: -10 },
  ],
};

// ── Navigation ───────────────────────────────────────────────────────────────

type NavLink = { label: string; target?: string; route?: string };
type NavEntry = { label: string; target?: string; children?: NavLink[] };

const NAV: NavEntry[] = [
  { label: "Features", target: "features" },
  {
    label: "Solutions",
    children: [
      { label: "Industries we serve", target: "industries" },
      { label: "Mobile app", target: "mobile-app" },
      { label: "Connected Zodu products", target: "products" },
    ],
  },
  { label: "Pricing", target: "pricing" },
  {
    label: "Resources",
    children: [
      { label: "Download the app", target: "mobile-app" },
      { label: "Compare plans", target: "pricing" },
    ],
  },
  {
    label: "Company",
    children: [
      { label: "Get started", route: "/signup" },
      { label: "Login", route: "/login" },
    ],
  },
];

const navTextSx = {
  fontFamily: FONT,
  fontWeight: 500,
  fontSize: 15,
  lineHeight: "20px",
  color: C.navy800,
  gap: "4px",
  borderRadius: "6px",
  px: "2px",
  transition: "color .2s",
  "&:hover": { color: C.blue600 },
  "&.Mui-focusVisible": { outline: `2px solid ${C.blue600}`, outlineOffset: 4 },
} as const;

function NavDropdown({ entry, onPick }: { entry: NavEntry; onPick: (l: NavLink) => void }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const open = Boolean(anchor);
  const id = `nav-menu-${entry.label.toLowerCase()}`;
  return (
    <>
      <ButtonBase
        sx={navTextSx}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        {entry.label}
        <Box component="span" sx={{ display: "inline-flex", transition: "transform .2s", transform: open ? "rotate(180deg)" : "none" }}>
          <ChevronDown size={14} strokeWidth={2} aria-hidden />
        </Box>
      </ButtonBase>
      <Menu
        id={id}
        anchorEl={anchor}
        open={open}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{
          paper: {
            sx: { mt: 1.5, borderRadius: "14px", border: `1px solid ${C.border}`, boxShadow: SHADOW_ELEVATED, minWidth: 220, p: 0.5 },
          },
        }}
      >
        {entry.children?.map((c) => (
          <MenuItem
            key={c.label}
            onClick={() => { setAnchor(null); onPick(c); }}
            sx={{ fontFamily: FONT, fontSize: 14, fontWeight: 500, color: C.navy800, borderRadius: "10px", py: 1.25 }}
          >
            {c.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

function Navigation() {
  const navigate = useNavigate();
  const [drawer, setDrawer] = useState(false);

  const pick = (l: NavLink) => {
    setDrawer(false);
    if (l.route) navigate(l.route);
    else if (l.target) scrollToId(l.target);
  };

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 1100,
        bgcolor: "rgba(255,255,255,0.92)",
        backdropFilter: "saturate(180%) blur(12px)",
        borderBottom: `1px solid ${C.border}`,
      }}
    >
      <Container sx={{ height: { xs: 56, md: NAV_HEIGHT - 1 }, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
        <ButtonBase
          aria-label="Zodu Billing home"
          onClick={scrollToTop}
          sx={{ borderRadius: "8px" }}
        >
          {/* Real sizing (not a transform) so the logo's box fits the slimmer bar */}
          <ProductLogo scale={0.8} />
        </ButtonBase>

        <Box component="nav" aria-label="Primary" sx={{ display: { xs: "none", lg: "flex" }, alignItems: "center", gap: "36px" }}>
          {NAV.map((n) =>
            n.children ? (
              <NavDropdown key={n.label} entry={n} onPick={pick} />
            ) : (
              <ButtonBase key={n.label} sx={navTextSx} onClick={() => n.target && scrollToId(n.target)}>
                {n.label}
              </ButtonBase>
            ),
          )}
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, sm: "20px" } }}>
          <ButtonBase
            onClick={() => navigate("/login")}
            sx={{ ...navTextSx, display: { xs: "none", sm: "inline-flex" }, fontWeight: 600, color: C.navy900, px: 1, py: 1 }}
          >
            Login
          </ButtonBase>
          <CtaButton withArrow onClick={() => navigate("/signup")} sx={{ display: { xs: "none", sm: "inline-flex" }, minHeight: 40, py: "10px", px: "18px", fontSize: 14 }}>
            Start Free Trial
          </CtaButton>
          <IconButton
            aria-label="Open menu"
            onClick={() => setDrawer(true)}
            sx={{ display: { xs: "inline-flex", lg: "none" }, color: C.navy900, border: `1px solid ${C.border}`, borderRadius: "10px", width: 40, height: 40 }}
          >
            <MenuIcon size={22} />
          </IconButton>
        </Box>
      </Container>

      <Drawer
        anchor="right"
        open={drawer}
        onClose={() => setDrawer(false)}
        slotProps={{ paper: { sx: { width: { xs: "100%", sm: 380 }, p: 2.5, display: "flex", flexDirection: "column" } } }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <Box sx={{ transform: "scale(0.85)", transformOrigin: "left center" }}><ProductLogo /></Box>
          <IconButton aria-label="Close menu" onClick={() => setDrawer(false)} sx={{ color: C.navy900 }}>
            <X size={22} />
          </IconButton>
        </Box>
        <Box component="nav" aria-label="Mobile" sx={{ display: "flex", flexDirection: "column", flex: 1, overflowY: "auto" }}>
          {NAV.map((n) =>
            n.children ? (
              <Box key={n.label} sx={{ py: 1.5, borderBottom: `1px solid ${C.border}` }}>
                <Eyebrow color={C.ink600} sx={{ fontSize: 11, mb: 0.5 }}>{n.label}</Eyebrow>
                {n.children.map((c) => (
                  <ButtonBase key={c.label} onClick={() => pick(c)} sx={{ ...navTextSx, display: "flex", justifyContent: "flex-start", width: "100%", py: 1.25, fontSize: 16 }}>
                    {c.label}
                  </ButtonBase>
                ))}
              </Box>
            ) : (
              <ButtonBase
                key={n.label}
                onClick={() => pick(n)}
                sx={{ ...navTextSx, justifyContent: "flex-start", py: 2, fontSize: 16, fontWeight: 600, borderBottom: `1px solid ${C.border}`, borderRadius: 0 }}
              >
                {n.label}
              </ButtonBase>
            ),
          )}
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25, pt: 2 }}>
          <CtaButton variant="secondary" fullWidth onClick={() => pick({ label: "Login", route: "/login" })}>Login</CtaButton>
          <CtaButton withArrow fullWidth onClick={() => pick({ label: "Start", route: "/signup" })}>Start Free Trial</CtaButton>
        </Box>
      </Drawer>
    </Box>
  );
}

// ── Hero ─────────────────────────────────────────────────────────────────────

const HERO_CHIPS: { label: string; icon: LucideIcon; tone: Tone }[] = [
  { label: "Bill faster", icon: Receipt, tone: "coral" },
  { label: "Track stock", icon: Package, tone: "teal" },
  { label: "See the bigger picture", icon: ChartColumn, tone: "blue" },
];

/**
 * Mostly-white hero with the four brand colours as soft glows tucked into the corners:
 * blue top-left, teal top-right, coral bottom-left, amber bottom-right.
 */
const HERO_BLOBS: { color: string; sx: object; delay: string }[] = [
  { color: "rgba(37,99,235,0.24)", sx: { left: -220, top: -240 }, delay: "0s" },
  { color: "rgba(14,159,142,0.22)", sx: { right: -220, top: -220 }, delay: "-5s" },
  { color: "rgba(229,72,77,0.18)", sx: { left: -220, bottom: -280 }, delay: "-10s" },
  { color: "rgba(245,158,11,0.24)", sx: { right: -220, bottom: -280 }, delay: "-15s" },
];

/** Very short desktop screens (e.g. laptops at 150% scaling): a compact hero so it still fits one screen. */
const HERO_SHORT = "@media (min-width: 1200px) and (max-height: 660px)";

function Hero() {
  const navigate = useNavigate();
  return (
    <Box
      component="section"
      aria-labelledby="hero-heading"
      sx={{
        ...sectionSx,
        overflow: "hidden",
        // Desktop, laptop and large monitors: the hero fills the screen below the navbar, content centred.
        minHeight: { lg: `calc(100dvh - ${NAV_HEIGHT}px)` },
        display: { lg: "flex" },
        flexDirection: "column",
        justifyContent: "center",
        // A soft four-colour wash under the corner glows: blue → teal across the top, coral → amber along the bottom.
        background: `linear-gradient(135deg, ${C.blue50} 0%, ${C.white} 38%, ${C.white} 58%, ${C.teal50} 100%), ${C.white}`,
      }}
    >
      <Box aria-hidden sx={{ position: "absolute", inset: 0, pointerEvents: "none", background: "linear-gradient(90deg, rgba(253,236,236,0.85) 0%, transparent 35%, transparent 65%, rgba(255,244,222,0.9) 100%)", maskImage: "linear-gradient(180deg, transparent 45%, #000 100%)", WebkitMaskImage: "linear-gradient(180deg, transparent 45%, #000 100%)" }} />
      {HERO_BLOBS.map((b, i) => (
        <Box
          key={i}
          aria-hidden
          sx={{
            position: "absolute",
            width: 760,
            height: 760,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)`,
            pointerEvents: "none",
            animation: `lp-drift 22s ease-in-out ${b.delay} infinite alternate`,
            ...b.sx,
          }}
        />
      ))}
      <DecorIcons items={DECOR.hero} />
      {/* Two small dot patches instead of an all-over texture */}
      <Box component="img" src={patternDotsBlue} alt="" aria-hidden sx={{ position: "absolute", left: -56, top: 28, width: 166, height: 112, opacity: 0.8, display: { xs: "none", lg: "block" } }} />
      <Box component="img" src={patternDots} alt="" aria-hidden sx={{ position: "absolute", right: { md: 24, lg: 40 }, top: { md: "52%", lg: "56%" }, width: 166, height: 112, opacity: 0.6, display: { xs: "none", md: "block" } }} />
      <ReceiptEdge color={C.bgSubtle} />

      <Container
        sx={{
          display: "flex",
          flexDirection: { xs: "column", lg: "row" },
          alignItems: "center",
          justifyContent: "space-between",
          gap: { xs: 5, lg: "40px", xl: "64px" },
          py: { xs: 5, md: 7, lg: "32px" },
          [HERO_SHORT]: { py: "20px" },
          // Same full-width column as the features grid, so edges line up on large screens.
          maxWidth: { lg: 1800 },
          px: { xs: "16px", sm: "24px", md: "32px", lg: "max(32px, 4vw)" },
        }}
      >
        {/* Copy */}
        <Box
          sx={{
            flex: { lg: "1 1 0" },
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            gap: "22px",
            [HERO_SHORT]: { gap: "12px" },
            alignItems: { xs: "center", lg: "flex-start" },
            textAlign: { xs: "center", lg: "left" },
            maxWidth: { xs: 640, lg: "none" },
          }}
        >
          <Box {...reveal(0)} sx={{ display: "inline-flex", alignItems: "center", gap: "8px", px: { xs: "12px", sm: "14px" }, py: "8px", bgcolor: C.white, border: `1px solid ${C.border}`, borderRadius: 999, color: C.blue600, "& svg": { flexShrink: 0 } }}>
            <ShieldCheck size={16} strokeWidth={2} aria-hidden />
            <Typography sx={{ fontFamily: FONT, fontWeight: 600, fontSize: { xs: 11.5, sm: 13 }, lineHeight: "18px", color: C.navy800, whiteSpace: { sm: "nowrap" } }}>
              Trusted by 1,00,000+ Businesses Across India
            </Typography>
          </Box>

          <Typography
            component="h1"
            id="hero-heading"
            {...reveal(1)}
            sx={{
              fontFamily: FONT,
              fontWeight: 800,
              color: C.navy900,
              m: 0,
              fontSize: { xs: 36, sm: 46, lg: 56, xl: 64 },
              lineHeight: { xs: "44px", sm: "54px", lg: "64px", xl: "72px" },
              letterSpacing: { xs: "-0.8px", lg: "-1.3px" },
              "& > span": { display: "block" },
              // Large monitors (QHD and up): one more step so the hero doesn't look lost in the space.
              "@media (min-width: 2200px)": { fontSize: 72, lineHeight: "80px" },
              [HERO_SHORT]: { fontSize: 44, lineHeight: "52px" },
            }}
          >
            <span>Smart Billing &amp;</span>
            <span>Business Management</span>
            <Box
              component="span"
              sx={{
                // The gradient is mirrored and drawn at 200% so a slow back-and-forth shimmer never shows a seam.
                backgroundImage: `linear-gradient(90deg, ${C.blue600}, ${C.teal600}, ${C.amber500}, ${C.coral500}, ${C.amber500}, ${C.teal600}, ${C.blue600})`,
                backgroundSize: "200% 100%",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                color: "transparent",
                width: "fit-content",
                mx: { xs: "auto", lg: 0 },
                animation: "lp-shine 8s ease-in-out infinite alternate",
              }}
            >
              All in One Platform
            </Box>
          </Typography>

          <Typography {...reveal(2)} sx={{ fontFamily: FONT, fontSize: { xs: 17, sm: 19 }, lineHeight: { xs: "27px", sm: "32px" }, color: C.ink600, maxWidth: 600, "@media (min-width: 2200px)": { fontSize: 21, lineHeight: "34px", maxWidth: 640 }, [HERO_SHORT]: { fontSize: 16, lineHeight: "26px" } }}>
            Bill, manage, analyse and grow your business effortlessly with one powerful platform. No tech skills required.
          </Typography>

          <Box {...reveal(3)} sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: "14px", width: { xs: "100%", sm: "auto" } }}>
            <CtaButton size="lg" withArrow onClick={() => navigate("/signup")}>Start Free Trial</CtaButton>
            <CtaButton size="lg" variant="secondary" onClick={() => navigate("/signup")}>Book a Demo</CtaButton>
          </Box>

          <Box component="ul" {...reveal(4)} sx={{ display: "flex", flexWrap: "wrap", justifyContent: { xs: "center", lg: "flex-start" }, gap: { xs: "12px 18px", sm: "22px" }, listStyle: "none", m: 0, p: 0 }}>
            {HERO_CHIPS.map((c) => (
              <Box component="li" key={c.label} sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <IconTile icon={c.icon} tone={c.tone} size={28} iconSize={14} radius={8} />
                <Typography sx={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, lineHeight: "18px", color: C.navy800, whiteSpace: "nowrap" }}>{c.label}</Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Product visual */}
        {/*
          Grows with the screen width on desktop (768px at 1920, up to 900px), but is also capped by the
          screen height so the whole hero, paper-cut edge included, stays on one screen on short laptops.
        */}
        <Box
          {...reveal(2)}
          sx={{
            width: { xs: "100%", lg: "clamp(540px, min(43vw, calc((100dvh - 210px) * 1.48)), 960px)" },
            maxWidth: { xs: 600, lg: "none" },
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px",
          }}
        >
          {/*
            The devices image fills the lower 81.5% of the frame (its own 1.742 aspect ratio); the two top
            callout cards sit in the free strip above it, so they never cover the screens.
            Phones: no cards, so the frame shrinks to the image itself.
          */}
          <Box sx={{ position: "relative", width: "100%", aspectRatio: { xs: "1655 / 950", sm: "600 / 423" } }}>
            <Box
              component="img"
              src={heroDevices}
              alt="Zodu Billing on desktop, tablet and phone"
              fetchPriority="high"
              sx={{ position: "absolute", left: 0, top: { xs: 0, sm: "18.5%" }, width: "100%", height: { xs: "100%", sm: "81.5%" }, objectFit: "contain" }}
            />
            <Box sx={{ position: "absolute", left: "2%", top: 0, display: { xs: "none", sm: "block" } }}>
              <FloatCard icon={Receipt} tone="coral" title="Billing, simplified" subtitle="Scan. Bill. Done." />
            </Box>
            <Box sx={{ position: "absolute", right: 0, top: 0, display: { xs: "none", sm: "block" } }}>
              <FloatCard icon={Package} tone="teal" title="Stock in sync" subtitle="Across every store" />
            </Box>
          </Box>
          {/* Third callout shares the row with the store badges: side by side, never stacked on top of them. */}
          <Box sx={{ width: "100%", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: { xs: "center", sm: "space-between" }, gap: "12px" }}>
            <Box sx={{ display: { xs: "none", sm: "block" } }}>
              <FloatCard icon={ChartColumn} tone="amber" title="Insights at a glance" subtitle="Your business, connected" />
            </Box>
            <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "12px" }}>
              <GooglePlayBadge href={PLAY_STORE_URL} />
              <AppStoreBadge href={APP_STORE_URL} />
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

// ── What Zodu does for you ───────────────────────────────────────────────────
// Title centred on top, then two columns. Left: a player that shows the selected module's web screen (drawn in
// featureScreens.tsx), with a pause button, one progress segment per module and a counter. Right: the module's
// illustration and what it does. It plays by itself; the pause button or hovering the section stops it.
// The segments, the ‹ › buttons, ←/→ and a swipe on the screen move it.

type FeaturePoint = { icon: LucideIcon; title: string; note: string };
type Feature = {
  title: string; tone: Tone; icon: LucideIcon; screen: FeatureScreenKey; art: string;
  headline: string; desc: string; points: FeaturePoint[]; links: FeatureScreenKey[];
};

/** Each illustration SVG is drawn in one brand colour; swap it for the module's tone. */
const ART_HEX: Record<Tone, string> = { coral: "#E5484D", blue: "#2563EB", amber: "#F59E0B", teal: "#0E9F8E" };
const ART_SOURCE_HEX = /#(?:E5484D|2563EB|F59E0B|0E9F8E)/gi;
const tintedArt = (svg: string, tone: Tone) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(ART_SOURCE_HEX, ART_HEX[tone]))}`;

/** The module's illustration in a 2:1 box (192×96 artwork). GST is built from two layers plus its label. */
function FeatureArt({ feature }: { feature: Feature }) {
  const { tone } = feature;
  if (feature.art === "gst") {
    return (
      <Box sx={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", containerType: "inline-size" }}>
        <Box component="img" src={tintedArt(artGstBg, tone)} alt="" sx={{ position: "absolute", top: "6.67%", left: "20%", width: "61.67%", height: "90%" }} />
        <Box sx={{ position: "absolute", top: "13.33%", right: "25.82%", bottom: "13.33%", left: "30.83%" }}>
          <Box component="img" src={tintedArt(artGstFg, tone)} alt="" sx={{ position: "absolute", top: "-1.02%", left: "-0.87%", width: "101.71%", height: "102.04%" }} />
        </Box>
        <Box component="span" sx={{ position: "absolute", left: "53.96%", top: "21.67%", fontFamily: FONT, fontWeight: 600, fontSize: "4.7cqw", lineHeight: 1.75, letterSpacing: "0.03em", color: C.white }}>
          GST
        </Box>
      </Box>
    );
  }
  return <Box component="img" src={tintedArt(feature.art, tone)} alt="" sx={{ display: "block", width: "100%", height: "100%" }} />;
}

const FEATURES: Feature[] = [
  { title: "Invoice / POS Billing", tone: "coral", icon: Receipt, screen: "pos", art: artPosBilling,
    headline: "Bill fast, even when the queue is long.",
    desc: "Scan or search an item and the bill adds up with GST already applied. Print it or send it, and the next customer is up.",
    points: [
      { icon: ScanLine, title: "Barcode scanning", note: "Scan a code and the item is on the bill." },
      { icon: BadgePercent, title: "GST on every line", note: "The right tax rate, worked out for you." },
      { icon: Printer, title: "Print or share", note: "Hand over a printed bill or send it on WhatsApp." },
    ],
    links: ["inventory", "gst", "customers"] },
  { title: "GST & Reports", tone: "blue", icon: BadgePercent, screen: "gst", art: "gst",
    headline: "Tax time, without the month-end rush.",
    desc: "Every bill you make is already GST-ready, so your tax summary builds up as you sell, not when the deadline is close.",
    points: [
      { icon: FileText, title: "GST-ready invoices", note: "Your GSTIN and the tax split on every bill." },
      { icon: ChartColumn, title: "Monthly summaries", note: "Output GST, input GST and what you owe." },
      { icon: CalendarCheck, title: "Filing status", note: "See which returns are filed and what is due next." },
    ],
    links: ["pos", "purchase", "analytics"] },
  { title: "Customer Management", tone: "teal", icon: Users, screen: "customers", art: artCustomer,
    headline: "Know who keeps coming back.",
    desc: "Every bill is saved to the customer, so you know what they buy, how often they visit and what they still owe.",
    points: [
      { icon: Users, title: "Customer profiles", note: "Phone, visits and total spend in one place." },
      { icon: Star, title: "Loyalty points", note: "Reward your regulars on every bill." },
      { icon: IndianRupee, title: "Credit ledger", note: "See who owes what, and since when." },
    ],
    links: ["pos", "payments", "analytics"] },
  { title: "Payments & Reminders", tone: "amber", icon: CreditCard, screen: "payments", art: artPayments,
    headline: "Collect dues without the awkward calls.",
    desc: "Every pending amount sits in one list, sorted by how late it is. Send a polite reminder in one tap.",
    points: [
      { icon: ClipboardList, title: "Every due in one list", note: "Sorted by who is most overdue." },
      { icon: MessageCircle, title: "Reminders on WhatsApp", note: "One tap, and the customer gets a nudge." },
      { icon: IndianRupee, title: "Track collections", note: "See what came in this week." },
    ],
    links: ["customers", "pos", "analytics"] },
  { title: "Inventory Management", tone: "amber", icon: Boxes, screen: "inventory", art: artInventory,
    headline: "Never run out of stock by surprise.",
    desc: "Stock goes down as you sell and up as you buy, so the number on screen is the number on the shelf.",
    points: [
      { icon: Boxes, title: "Live stock", note: "Updated with every bill and every purchase." },
      { icon: TriangleAlert, title: "Low-stock alerts", note: "Know what to reorder before it runs out." },
      { icon: Barcode, title: "Barcode-ready items", note: "Add an item once, scan it every time after." },
    ],
    links: ["pos", "purchase", "locations"] },
  { title: "Purchase Management", tone: "coral", icon: ShoppingCart, screen: "purchase", art: artPurchase,
    headline: "Stay on top of every supplier.",
    desc: "Record what you buy and from whom. Stock updates on its own, and you always know what you owe.",
    points: [
      { icon: FileText, title: "Purchase orders", note: "Raise a PO and mark it received on delivery." },
      { icon: Truck, title: "Supplier list", note: "Contacts and order history for each supplier." },
      { icon: IndianRupee, title: "Supplier dues", note: "See what you owe, and to whom." },
    ],
    links: ["inventory", "gst", "expense"] },
  { title: "Multi-Location", tone: "teal", icon: MapPin, screen: "locations", art: artMultiLocation,
    headline: "Every branch, on one screen.",
    desc: "Run all your shops from one account and compare today's sales branch by branch, without making a single call.",
    points: [
      { icon: Building2, title: "Branch-wise sales", note: "See how each branch is doing today." },
      { icon: Boxes, title: "Branch-wise stock", note: "Know which branch has what." },
      { icon: Users, title: "Staff by branch", note: "Each branch with its own team and logins." },
    ],
    links: ["analytics", "inventory", "attendance"] },
  { title: "Expense Management", tone: "coral", icon: Wallet, screen: "expense", art: artExpense,
    headline: "Know where the money goes.",
    desc: "Log rent, salaries, electricity and the daily tea in one place, and see the month's spend at a glance.",
    points: [
      { icon: Wallet, title: "Quick entry", note: "Add an expense in a few taps." },
      { icon: PieChart, title: "Clear categories", note: "Rent, salaries and bills, kept apart." },
      { icon: CalendarCheck, title: "Monthly totals", note: "Compare this month with the last." },
    ],
    links: ["analytics", "purchase", "attendance"] },
  { title: "Analytics & Reports", tone: "blue", icon: TrendingUp, screen: "analytics", art: artAnalytics,
    headline: "See what's working, at a glance.",
    desc: "Sales, profit and trends for any day, any month or any branch, without building a spreadsheet.",
    points: [
      { icon: TrendingUp, title: "Sales trends", note: "Spot your best days and slow weeks." },
      { icon: Coins, title: "Profit insights", note: "Sales minus costs, worked out for you." },
      { icon: ChartColumn, title: "Branch comparison", note: "Put your branches side by side." },
    ],
    links: ["pos", "expense", "locations"] },
  { title: "Employee / Attendance", tone: "blue", icon: CalendarCheck, screen: "attendance", art: artAttendance,
    headline: "Your team's day, sorted.",
    desc: "Staff check in, shifts and leave are tracked, and payroll is ready at month end, right next to your billing.",
    points: [
      { icon: Clock, title: "Daily attendance", note: "Who is in, who is late, who is on leave." },
      { icon: CalendarCheck, title: "Shifts & leave", note: "Plan shifts and approve leave in one place." },
      { icon: IndianRupee, title: "Payroll", note: "Salaries worked out from attendance." },
    ],
    links: ["checklist", "locations", "expense"] },
  { title: "Checklist", tone: "amber", icon: ClipboardList, screen: "checklist", art: artChecklist,
    headline: "Open and close the same way, every day.",
    desc: "Turn your daily routine into a checklist the team ticks off, so nothing is forgotten on a busy day.",
    points: [
      { icon: ListChecks, title: "Daily checklists", note: "Opening, closing and everything between." },
      { icon: Users, title: "Assign to staff", note: "Everyone knows what is theirs to do." },
      { icon: Check, title: "See what's done", note: "Track progress through the day." },
    ],
    links: ["attendance", "locations", "inventory"] },
  { title: "Multi-device Sync", tone: "teal", icon: RefreshCw, screen: "sync", art: artMultiDevice,
    headline: "Bill on one device, see it on all.",
    desc: "A bill made at the counter shows up on your phone in seconds. Work on desktop, tablet or mobile, whichever is closest.",
    points: [
      { icon: MonitorSmartphone, title: "Desktop, tablet, mobile", note: "The same data on every screen." },
      { icon: RefreshCw, title: "Real-time sync", note: "Changes show up as they happen." },
      { icon: Cloud, title: "Works offline", note: "Keep billing; it syncs when you're back online." },
    ],
    links: ["pos", "locations", "analytics"] },
];
const FEATURE_COUNT = FEATURES.length;
/** Short module names for the "Works with" shortcuts. */
const SHORT_NAME: Record<FeatureScreenKey, string> = {
  pos: "Billing", gst: "GST", customers: "Customers", payments: "Payments", inventory: "Inventory", purchase: "Purchases",
  locations: "Branches", expense: "Expenses", analytics: "Reports", attendance: "Attendance", checklist: "Checklist", sync: "Sync",
};
const PLAY_INTERVAL = 4500;
/** Most the front screen grows to on desktop; at common widths the column width sets it (≈420–450px). */
const FEATURE_CARD_H = 480;
/** Countdown ring around the play/pause button. */
const RING_R = 18;
const RING_C = 2 * Math.PI * RING_R;
/** Brighter takes on each tone, for the screen's border and the progress fill. */
const NEON: Record<Tone, string> = { blue: "#3b7bff", teal: "#12c2ad", amber: "#f59e0b", coral: "#ef4f55" };

function useStageSize() {
  const ref = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 640, vw: 1440, vh: 900 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setSize({ width: el.clientWidth, vw: window.innerWidth, vh: window.innerHeight });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    update();
    return () => { ro.disconnect(); window.removeEventListener("resize", update); };
  }, []);
  return { ref, ...size };
}

function useReducedMotionPref() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}


// Previous left-side view (single screen in a player panel), kept for reference. The gallery side view below
// replaced it; to switch back, paste this back into WhatZoduDoes in place of the gallery block (it also needs
// Browser and SCREEN_BAR_H imported from ./featureScreens, SCREEN_H = SCREEN_BAR_H + SCREEN_BODY_H and STAGE_PAD = 20).
//           {/* ── Left: the module's screen, played like a short demo ── */}
//           <Box {...reveal(1)} sx={{ minWidth: 0 }}>
//             <Box sx={{ bgcolor: C.white, border: `1px solid ${C.border}`, borderRadius: "24px", p: { xs: "10px", sm: "12px" },
//               boxShadow: "0 1px 2px rgba(11,27,63,.05), 0 24px 48px -32px rgba(11,27,63,.25)" }}>
//               {/* Header: which module, and an honest note that the numbers are examples. */}
//               <Box sx={{ display: "flex", alignItems: "center", gap: "10px", px: "6px", pb: "10px", pt: "2px", minHeight: 40 }}>
//                 <Box key={active} sx={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0, animation: fade }}>
//                   <Box sx={{ width: 28, height: 28, borderRadius: "8px", bgcolor: tone.bg, display: "grid", placeItems: "center", flexShrink: 0 }}>
//                     <CurrentIcon size={15} color={tone.fg} strokeWidth={2} aria-hidden />
//                   </Box>
//                   <Typography noWrap sx={{ fontFamily: FONT, fontSize: 15, fontWeight: 600, color: C.navy900 }}>{current.title}</Typography>
//                 </Box>
//                 <Box sx={{ ml: "auto", px: "10px", py: "4px", borderRadius: 99, bgcolor: "#eef1f6", fontFamily: FONT, fontSize: 12, fontWeight: 500, color: C.ink600, whiteSpace: "nowrap", flexShrink: 0 }}>
//                   Sample data
//                 </Box>
//               </Box>
//
//               {/* Stage: plain light background, the screen inside with a border in the module's colour. */}
//               <Box
//                 ref={stageRef}
//                 aria-hidden
//                 onTouchStart={(e) => { swipeX.current = e.touches[0].clientX; }}
//                 onTouchEnd={(e) => {
//                   if (swipeX.current === null) return;
//                   const dx = e.changedTouches[0].clientX - swipeX.current;
//                   if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
//                   swipeX.current = null;
//                 }}
//                 sx={{ position: "relative", height: stageH, borderRadius: "16px", overflow: "hidden", bgcolor: "#f3f5f9", border: `1px solid ${C.border}` }}
//               >
//                 <Box key={active} sx={{ position: "absolute", top: stagePad, left: "50%", width: SCREEN_W * scale, ml: `${(-SCREEN_W * scale) / 2}px`, animation: fade }}>
//                   <Box sx={{ width: SCREEN_W, transform: `scale(${scale})`, transformOrigin: "top left", borderRadius: "14px",
//                     boxShadow: `0 0 0 ${1.5 / scale}px ${neon}`, pointerEvents: "none" }}>
//                     <Browser url={url}><Screen /></Browser>
//                   </Box>
//                 </Box>
//               </Box>
//
//               {/* Player bar: pause/play, one segment per module, counter. */}
//               <Box sx={{ display: "flex", alignItems: "center", gap: { xs: "10px", sm: "14px" }, px: "4px", pt: "12px", pb: "2px" }}>
//                 <ButtonBase
//                   aria-label={stopped ? "Play" : "Pause"}
//                   onClick={() => setStopped((s) => !s)}
//                   disabled={reduced}
//                   sx={{ width: 36, height: 36, borderRadius: "10px", border: `1px solid ${C.border}`, bgcolor: C.white, flexShrink: 0,
//                     boxShadow: "0 1px 2px rgba(11,27,63,.06)", transition: "border-color .2s", "&:hover": { borderColor: C.navy900 },
//                     "&.Mui-disabled": { opacity: 0.4 } }}
//                 >
//                   {playing ? <Pause size={15} color={C.navy900} fill={C.navy900} aria-hidden /> : <Play size={15} color={C.navy900} fill={C.navy900} aria-hidden />}
//                 </ButtonBase>
//                 <Box sx={{ flex: 1, display: "flex", alignItems: "center", gap: "4px", minWidth: 0 }}>
//                   {FEATURES.map((f, i) => {
//                     const on = i === active;
//                     return (
//                       <ButtonBase key={f.title} aria-label={`Show ${f.title}`} aria-current={on ? "true" : undefined} onClick={() => go(i)}
//                         sx={{ flex: 1, minWidth: 0, py: "10px", borderRadius: 2, "&:hover > span": { bgcolor: on ? undefined : "rgba(11,27,63,.22)" } }}>
//                         <Box component="span" sx={{ position: "relative", display: "block", width: "100%", height: 4, borderRadius: 99, overflow: "hidden",
//                           bgcolor: i < active ? C.navy900 : "rgba(11,27,63,.12)", transition: "background-color .2s" }}>
//                           {on && (
//                             <Box component="span" key={active} sx={{ position: "absolute", inset: 0, bgcolor: neon, transformOrigin: "left",
//                               transform: playing ? "scaleX(0)" : "none",
//                               animation: playing ? `zfTimer ${PLAY_INTERVAL}ms linear forwards` : "none", animationPlayState: paused ? "paused" : "running",
//                               "@keyframes zfTimer": { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } } }} />
//                           )}
//                         </Box>
//                       </ButtonBase>
//                     );
//                   })}
//                 </Box>
//                 <Box sx={{ display: "flex", alignItems: "center", gap: "2px", flexShrink: 0 }}>
//                   <ButtonBase aria-label="Previous module" onClick={() => go(active - 1)} sx={moduleArrowSx}><ChevronLeft size={18} color={C.navy900} /></ButtonBase>
//                   <Typography aria-hidden sx={{ minWidth: 44, textAlign: "center", fontFamily: FONT, fontSize: 13, fontWeight: 600, color: C.ink600, fontVariantNumeric: "tabular-nums" }}>
//                     <Box component="span" sx={{ color: C.navy900 }}>{active + 1}</Box> / {FEATURE_COUNT}
//                   </Typography>
//                   <ButtonBase aria-label="Next module" onClick={() => go(active + 1)} sx={moduleArrowSx}><ChevronRight size={18} color={C.navy900} /></ButtonBase>
//                 </Box>
//               </Box>
//             </Box>
//           </Box>

function WhatZoduDoes() {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [stopped, setStopped] = useState(false);
  const reduced = useReducedMotionPref();
  const { ref: stageRef, width: stageW, vw } = useStageSize();
  const swipeX = React.useRef<number | null>(null);

  const playing = !stopped && !reduced;
  const paused = !playing || hovered;
  useEffect(() => {
    if (paused) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % FEATURE_COUNT), PLAY_INTERVAL);
    return () => window.clearTimeout(id);
  }, [active, paused]);

  const go = (i: number) => setActive(((i % FEATURE_COUNT) + FEATURE_COUNT) % FEATURE_COUNT);
  const current = FEATURES[active];
  const tone = TONE[current.tone];
  const neon = NEON[current.tone];

  // Gallery: the front card takes the column's width minus two peeks on the left for the waiting cards.
  // The screen fills the card; on desktop it is also held to the screen height so the section fits.
  // Each card is just the web page (no browser frame, no padding). The waiting cards use the room on the left:
  // the wider the column is than the front card, the more of them shows.
  // Phones keep only a sliver of the waiting cards so the front screen stays as large as possible;
  // tablets, where the gallery spans the full width, stop growing it at 1.3× so it doesn't swamp the page.
  const minPeek = stageW < 520 ? 10 : stageW < 760 ? 36 : 56;
  let scale = (stageW - minPeek * 2) / SCREEN_W;
  // Fixed screen height: up to FEATURE_CARD_H on desktop, 360px on tablets (less only if the column is too narrow).
  scale = Math.min(scale, (vw >= 1200 ? FEATURE_CARD_H : 360) / SCREEN_BODY_H);
  scale = Math.max(0.3, scale);
  const cardW = Math.round(SCREEN_W * scale);
  const cardH = Math.round(SCREEN_BODY_H * scale);
  const peek = Math.round(Math.min(150, Math.max(minPeek, (stageW - cardW) / 2)));
  const shift = Math.max(0, stageW - cardW - peek * 2);
  const fade = reduced ? "none" : "zfIn .3s ease-out both";

  return (
    <Box
      component="section"
      id="features"
      aria-labelledby="features-heading"
      sx={(t) => ({
        ...sectionSx,
        bgcolor: C.bgSubtle,
        py: { xs: 6, md: 9 },
        overflowX: "clip",
        "@keyframes zfIn": { from: { opacity: 0, transform: "translateY(8px)" }, to: { opacity: 1, transform: "none" } },
        // Desktop: the whole section fits one screen below the navbar.
        [t.breakpoints.up("lg")]: { py: "32px", minHeight: `calc(100dvh - ${NAV_HEIGHT}px)`, display: "flex", flexDirection: "column", justifyContent: "center" },
      })}
    >
      <PatternLayer image={billingPattern(C.navy900, 0.035)} size="280px 280px" mask={EDGE_MASK} />
      <ReceiptEdge color={C.white} />
      <Container sx={{ maxWidth: { lg: 1440 }, display: "flex", flexDirection: "column", gap: { xs: 4, lg: "36px" } }}>
        <Box {...reveal()} sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", textAlign: "center" }}>
          <Eyebrow>What Zodu does for you</Eyebrow>
          <SectionTitle id="features-heading" size={38}>Everything You Need to Run Your Business Smarter</SectionTitle>
        </Box>
        <Box
          role="region"
          aria-roledescription="carousel"
          aria-label="Zodu modules"
          onKeyDown={(e) => { if (e.key === "ArrowLeft") go(active - 1); if (e.key === "ArrowRight") go(active + 1); }}
          sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0,1fr)", lg: "minmax(0,1.75fr) minmax(0,1fr)" }, gap: { xs: 5, lg: "56px" }, alignItems: "center" }}
        >
          {/* ── Left: gallery side view. The current module's screen is in front; the next two wait on the left, shaded. ── */}
          <Box {...reveal(1)} sx={{ minWidth: 0 }}>
            <Box
              ref={stageRef}
              // Auto-play pauses only while the screens themselves are hovered or focused.
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              onFocus={() => setHovered(true)}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovered(false); }}
              onTouchStart={(e) => { swipeX.current = e.touches[0].clientX; }}
              onTouchEnd={(e) => {
                if (swipeX.current === null) return;
                const dx = e.changedTouches[0].clientX - swipeX.current;
                if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
                swipeX.current = null;
              }}
              sx={{ position: "relative", height: cardH }}
            >
              {FEATURES.map((f, i) => {
                const rel = (i - active + FEATURE_COUNT) % FEATURE_COUNT;
                const front = rel === 0;
                const waiting = rel === 1 || rel === 2;
                const leaving = rel === FEATURE_COUNT - 1;
                const x = front ? peek * 2 : rel === 1 ? peek : rel === 2 ? 0 : leaving ? peek * 2 + 60 : 0;
                const k = front || leaving ? 1 : rel === 1 ? 0.92 : rel === 2 ? 0.84 : 0.76;
                const shade = rel === 1 ? 0.3 : rel === 2 ? 0.5 : 0;
                const { Screen: FScreen } = FEATURE_SCREENS[f.screen];
                return (
                  <ButtonBase
                    key={f.title}
                    aria-label={front ? f.title : `Show ${f.title}`}
                    aria-hidden={!front && !waiting}
                    tabIndex={waiting ? 0 : -1}
                    onClick={() => go(i)}
                    sx={{
                      position: "absolute", top: 0, left: 0, width: cardW, height: cardH, p: 0,
                      display: "block", textAlign: "left", borderRadius: "16px", overflow: "hidden", bgcolor: C.white,
                      border: front ? `1.5px solid ${NEON[f.tone]}` : `1px solid ${C.border}`,
                      boxShadow: front
                        ? "0 1px 2px rgba(11,27,63,.06), -18px 0 32px -22px rgba(11,27,63,.35), 0 22px 44px -28px rgba(11,27,63,.32)"
                        : "0 1px 2px rgba(11,27,63,.05)",
                      transformOrigin: "left center", transform: `translateX(${x + shift}px) scale(${k})`,
                      opacity: front || waiting ? 1 : 0, zIndex: leaving ? 31 : 30 - Math.min(rel, 3),
                      pointerEvents: front || waiting ? "auto" : "none", cursor: front ? "default" : "pointer",
                      transition: reduced ? "none" : "transform .45s cubic-bezier(.22,.9,.24,1), opacity .35s ease, border-color .3s, box-shadow .3s",
                      "&:focus-visible": { outline: `3px solid ${TONE[f.tone].fg}`, outlineOffset: 3 },
                    }}
                  >
                    {/* Pinned to the top-left corner, then scaled to exactly fill the card (the card is SCREEN_W × SCREEN_BODY_H × scale). */}
                    <Box aria-hidden sx={{ position: "absolute", top: 0, left: 0, width: SCREEN_W, height: SCREEN_BODY_H, transform: `scale(${scale})`, transformOrigin: "top left", pointerEvents: "none" }}>
                      <FScreen />
                    </Box>
                    {/* Shade over the waiting cards: light at their visible edge, deeper toward the front card, so the
                        cut-off content reads as depth rather than clutter. */}
                    <Box aria-hidden sx={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: waiting ? 1 : 0, transition: reduced ? "none" : "opacity .35s",
                      background: `linear-gradient(90deg, rgba(246,248,252,${shade * 0.6}) 0%, rgba(246,248,252,${Math.min(0.92, shade + 0.4)}) ${Math.round((peek / cardW) * 100) + 4}%)` }} />
                    {/* What's waiting: the module's icon at the top of its visible edge. */}
                    <Box aria-hidden sx={{ position: "absolute", top: 14, left: 14, width: 34, height: 34, borderRadius: "10px", bgcolor: C.white,
                      border: `1px solid ${C.border}`, boxShadow: "0 2px 6px -2px rgba(11,27,63,.18)", display: "grid", placeItems: "center",
                      opacity: waiting && peek >= 40 ? 1 : 0, transition: reduced ? "none" : "opacity .3s", pointerEvents: "none" }}>
                      <f.icon size={17} color={TONE[f.tone].fg} strokeWidth={2} />
                    </Box>
                  </ButtonBase>
                );
              })}
            </Box>

            {/* Controls: one pill under the front screen. A ring around play/pause counts down to the next module,
                dots show where you are (click one to jump), arrows step through. */}
            <Box sx={{ display: "flex", justifyContent: "center", mt: "18px", ml: `${peek * 2 + shift}px`, width: cardW }}>
              <Box sx={{ display: "inline-flex", alignItems: "center", gap: { xs: "8px", sm: "12px" }, p: "5px", pr: "6px", borderRadius: 99,
                bgcolor: C.white, border: `1px solid ${C.border}`, boxShadow: "0 1px 2px rgba(11,27,63,.05), 0 8px 20px -14px rgba(11,27,63,.25)", maxWidth: "100%" }}>
                <ButtonBase
                  aria-label={stopped ? "Play" : "Pause"}
                  onClick={() => setStopped((s) => !s)}
                  disabled={reduced}
                  sx={{ position: "relative", width: 42, height: 42, borderRadius: "50%", flexShrink: 0, bgcolor: C.bgSubtle,
                    transition: "background-color .2s", "&:hover": { bgcolor: "#eceff6" }, "&.Mui-disabled": { opacity: 0.4 } }}
                >
                  <Box component="svg" viewBox="0 0 42 42" aria-hidden sx={{ position: "absolute", inset: 0, width: 42, height: 42, transform: "rotate(-90deg)" }}>
                    <circle cx="21" cy="21" r={RING_R} fill="none" stroke="rgba(11,27,63,.1)" strokeWidth="3" />
                    <Box component="circle" key={active} cx="21" cy="21" r={RING_R} fill="none" stroke={neon} strokeWidth="3" strokeLinecap="round"
                      strokeDasharray={RING_C}
                      sx={{ strokeDashoffset: playing ? RING_C : 0, transition: "stroke .3s",
                        animation: playing ? `zfRing ${PLAY_INTERVAL}ms linear forwards` : "none", animationPlayState: paused ? "paused" : "running",
                        "@keyframes zfRing": { from: { strokeDashoffset: RING_C }, to: { strokeDashoffset: 0 } } }} />
                  </Box>
                  {playing ? <Pause size={14} color={C.navy900} fill={C.navy900} aria-hidden /> : <Play size={14} color={C.navy900} fill={C.navy900} aria-hidden style={{ marginLeft: 2 }} />}
                </ButtonBase>
                <Box sx={{ display: "flex", alignItems: "center", minWidth: 0 }}>
                  {FEATURES.map((f, i) => {
                    const on = i === active;
                    return (
                      <ButtonBase key={f.title} aria-label={`Show ${f.title}`} aria-current={on ? "true" : undefined} onClick={() => go(i)}
                        sx={{ p: { xs: "8px 2px", sm: "8px 3px" }, borderRadius: 99, "&:hover > span": { bgcolor: on ? undefined : "rgba(11,27,63,.35)" } }}>
                        <Box component="span" sx={{ display: "block", height: 6, borderRadius: 99, width: on ? 20 : 6,
                          bgcolor: on ? neon : i < active ? "rgba(11,27,63,.45)" : "rgba(11,27,63,.15)",
                          transition: reduced ? "none" : "width .3s ease, background-color .3s" }} />
                      </ButtonBase>
                    );
                  })}
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: "4px", flexShrink: 0, pl: { xs: "2px", sm: "6px" }, borderLeft: `1px solid ${C.border}` }}>
                  <ButtonBase aria-label="Previous module" onClick={() => go(active - 1)} sx={moduleArrowSx}><ChevronLeft size={18} color={C.navy900} /></ButtonBase>
                  <ButtonBase aria-label="Next module" onClick={() => go(active + 1)} sx={moduleArrowSx}><ChevronRight size={18} color={C.navy900} /></ButtonBase>
                </Box>
              </Box>
            </Box>
          </Box>

          {/* ── Right: what the module does ── */}
          <Box {...reveal(2)} sx={{ minWidth: 0, width: "100%", maxWidth: { md: 680, lg: 500 }, justifySelf: { md: "center", lg: "stretch" }, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            {/* The selected module, in plain words. */}
            <Box aria-live="polite" sx={{ width: "100%" }}>
              <Box key={active} sx={{ animation: fade }}>
                {/* Module card: the name, and its illustration on a soft wash of the module's colour. */}
                <Box sx={{ position: "relative", display: "flex", alignItems: "center", gap: "16px", height: { xs: 80, md: 96 }, pl: { xs: "18px", md: "24px" }, pr: "8px",
                  borderRadius: "16px", border: `1px solid ${C.border}`, overflow: "hidden",
                  background: `linear-gradient(90deg, ${C.white} 40%, ${tone.bg} 100%)` }}>
                  <Box sx={{ position: "absolute", left: 0, top: 18, bottom: 18, width: 3, borderRadius: "0 3px 3px 0", bgcolor: tone.fg }} />
                  <Typography sx={{ flex: 1, minWidth: 0, fontFamily: FONT, fontSize: { xs: 16, md: 18 }, fontWeight: 700, color: C.navy900, lineHeight: 1.3, letterSpacing: "-0.01em" }}>
                    {current.title}
                  </Typography>
                  <Box aria-hidden sx={{ height: "100%", aspectRatio: "2 / 1", flexShrink: 0, py: "4px" }}>
                    <FeatureArt feature={current} />
                  </Box>
                </Box>
                <Typography component="h3" sx={{ mt: "24px", fontFamily: FONT, fontWeight: 700, fontSize: { xs: 22, md: 28 }, lineHeight: 1.22, letterSpacing: "-0.02em", color: C.navy900, textWrap: "balance",
                  height: { xs: 54, md: 69 }, display: "flex", alignItems: "flex-end" }}>
                  {current.headline}
                </Typography>
                <Typography sx={{ mt: "12px", fontFamily: FONT, fontSize: { xs: 15, md: 16 }, lineHeight: { xs: "24px", md: "26px" }, color: C.ink600, height: { xs: 72, md: 78 }, overflow: "hidden" }}>
                  {current.desc}
                </Typography>

                {/* What it does, each with an icon that says it at a glance. */}
                <Box component="ul" sx={{ m: 0, mt: "24px", p: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "16px" }}>
                  {current.points.map(({ icon: PointIcon, title, note }) => (
                    <Box component="li" key={title} sx={{ display: "flex", alignItems: "center", gap: "14px" }}>
                      <Box sx={{ width: 40, height: 40, borderRadius: "11px", bgcolor: tone.bg, display: "grid", placeItems: "center", flexShrink: 0 }}>
                        <PointIcon size={19} color={tone.fg} strokeWidth={2} aria-hidden />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontFamily: FONT, fontSize: 15, fontWeight: 700, color: C.navy900, lineHeight: 1.35 }}>{title}</Typography>
                        <Typography sx={{ fontFamily: FONT, fontSize: 14, color: C.ink600, lineHeight: 1.45 }}>{note}</Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>

                {/* One sale updates the rest: the modules this one feeds, each a shortcut. */}
                <Box sx={{ mt: "24px", pt: "20px", borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
                  <Typography sx={{ fontFamily: FONT, fontSize: 13, fontWeight: 600, color: C.ink600, mr: "4px" }}>Works with</Typography>
                  {current.links.map((key) => {
                    const idx = FEATURES.findIndex((f) => f.screen === key);
                    const f = FEATURES[idx];
                    const LinkIcon = f.icon;
                    return (
                      <ButtonBase key={key} onClick={() => go(idx)} aria-label={`Show ${f.title}`}
                        sx={{ height: 30, px: "10px", gap: "6px", borderRadius: 99, bgcolor: C.white, border: `1px solid ${C.border}`,
                          fontFamily: FONT, fontSize: 13, fontWeight: 600, color: C.navy900, transition: "border-color .2s", "&:hover": { borderColor: TONE[f.tone].fg } }}>
                        <LinkIcon size={14} color={TONE[f.tone].fg} strokeWidth={2.2} aria-hidden />
                        {SHORT_NAME[key]}
                      </ButtonBase>
                    );
                  })}
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

const moduleArrowSx = {
  width: 34, height: 34, flexShrink: 0, borderRadius: "50%", bgcolor: C.white, border: `1px solid ${C.border}`,
  transition: "border-color .2s, background-color .2s", "&:hover": { borderColor: C.navy900 },
} as const;

// ── Built for every business ─────────────────────────────────────────────────

const INDUSTRIES: { title: string; desc: string; icon: LucideIcon }[] = [
  { title: "Retail & General Trade", desc: "Shops, Supermarkets, Kirana & More", icon: ShoppingBag },
  { title: "Agriculture", desc: "Farms, Agri Products, Dairy & Livestock", icon: Sprout },
  { title: "Automobile", desc: "Vehicles, Spare Parts, Service Centres & Transport", icon: Car },
  { title: "Construction & Real Estate", desc: "Building Materials, Construction, Rentals & Lease", icon: Building2 },
  { title: "Healthcare", desc: "Clinics, Hospitals, Pharmacies & More", icon: Cross },
  { title: "Education & Coaching", desc: "Schools, Colleges, Coaching & Training", icon: GraduationCap },
  { title: "Fashion & Lifestyle", desc: "Garments, Footwear, Jewellery, Beauty & More", icon: Shirt },
  { title: "Electronics & Technology", desc: "Mobiles, Electronics, IT Services & Accessories", icon: Laptop },
  { title: "Food & Beverage", desc: "Restaurants, Cafes, Hotels & Catering", icon: Utensils },
  { title: "Home & Furniture", desc: "Furniture, Home Services, Interiors & More", icon: Sofa },
  { title: "Automotive & Transport", desc: "Vehicles, Logistics, Transport & Fleet", icon: Truck },
  { title: "Beauty & Wellness", desc: "Spa, Fitness, Wellness & Personal Care", icon: Flower2 },
  { title: "Health & Fitness", desc: "Gyms, Fitness, Sports & Wellness", icon: Dumbbell },
  { title: "Pharmacy & Medical Devices", desc: "Medicine, Medical Devices & Healthcare Products", icon: Pill },
  { title: "Printing & Stationery", desc: "Printing, Stationery, Office Supplies & More", icon: Printer },
  { title: "Electrical & Hardware", desc: "Electrical Works, Hardware & Tools", icon: Zap },
  { title: "Liquor & Beverages", desc: "Liquor, Beverages, Food & More", icon: Wine },
  { title: "Oil & Gas", desc: "Fuel, Energy, Industrial Supplies & More", icon: Droplet },
  { title: "Packaging", desc: "Packaging Materials, Supplies & Services", icon: Archive },
  { title: "Textiles & Garments", desc: "Fabrics, Textiles, Apparel & More", icon: Shirt },
  { title: "Jewellery & Accessories", desc: "Jewellery, Watches, Accessories & More", icon: Gem },
  { title: "Hotels & Hospitality", desc: "Hotels, Resorts, Hospitality Services & More", icon: ConciergeBell },
  { title: "Travel & Tourism", desc: "Tours, Travel, Transport & Logistics", icon: Plane },
  { title: "Others", desc: "Many more industries and services", icon: Ellipsis },
  { title: "And many more...", desc: "Whatever your business, we're here to support you.", icon: ArrowRight },
];

const TONE_CYCLE: Tone[] = ["blue", "teal", "amber", "coral"];

/** One smooth wave across the 1440-wide viewBox, centred on y with the given swing. */
const wavePath = (y: number, swing: number) =>
  `M0 ${y} C 240 ${y - swing}, 480 ${y + swing}, 720 ${y} S 1200 ${y - swing}, 1440 ${y}`;

/**
 * Quiet backdrop for the industries grid: a pale blue→teal wave band with a few hairline waves
 * running through it. Stretches to the section, fades out at both sides, sits under the cards.
 */
function WaveBackdrop() {
  const id = React.useId().replace(/:/g, "");
  return (
    <Box
      component="svg"
      aria-hidden
      viewBox="0 0 1440 600"
      preserveAspectRatio="none"
      sx={{
        position: "absolute",
        left: 0,
        top: { xs: "18%", md: "24%" },
        width: "100%",
        height: { xs: "78%", md: "70%" },
        pointerEvents: "none",
        maskImage: "linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%)",
      }}
    >
      <defs>
        <linearGradient id={`${id}-band`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={C.blue50} />
          <stop offset="1" stopColor={C.teal50} />
        </linearGradient>
        <linearGradient id={`${id}-line`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={C.blue600} />
          <stop offset="0.5" stopColor={C.teal600} />
          <stop offset="1" stopColor={C.blue600} />
        </linearGradient>
      </defs>
      {/* Soft band between two waves */}
      <path
        d={`${wavePath(210, 70)} L 1440 420 C 1200 480, 960 360, 720 420 S 240 360, 0 420 Z`}
        fill={`url(#${id}-band)`}
        opacity={0.95}
      />
      {/* Hairlines: thin regardless of how far the SVG is stretched */}
      {[150, 180, 300, 450, 480].map((y, i) => (
        <path key={y} d={wavePath(y, 60 + i * 6)} fill="none" stroke={`url(#${id}-line)`} strokeWidth={1.4} strokeOpacity={i === 2 ? 0.26 : 0.16} vectorEffect="non-scaling-stroke" />
      ))}
    </Box>
  );
}

function Industries() {
  const COMPACT_INDUSTRIES = "@media (min-width: 1200px) and (max-height: 800px)";
  return (
    <Box component="section" id="industries" aria-labelledby="industries-heading" sx={{ ...sectionSx, bgcolor: C.white, py: { xs: "36px", md: "56px" }, [COMPACT_INDUSTRIES]: { py: "24px" } }}>
      <PatternLayer image={dotPattern("rgba(37,99,235,0.16)")} size="20px 20px" mask="radial-gradient(40% 45% at 100% 0%, #000 0%, transparent 100%)" />
      <PatternLayer image={dotPattern("rgba(229,72,77,0.14)")} size="20px 20px" mask="radial-gradient(35% 40% at 0% 100%, #000 0%, transparent 100%)" />
      <PatternLayer image={gridPattern("rgba(14,159,142,0.06)")} size="40px 40px" mask="radial-gradient(30% 40% at 0% 10%, #000 0%, transparent 100%)" />
      <WaveBackdrop />
      <DecorIcons items={DECOR.industries} />
      <ReceiptEdge color={C.bgSubtle} />
      {/* Same full-width column as the hero and features (5vw gutters on desktop). */}
      <Container sx={{ display: "flex", flexDirection: "column", gap: { xs: "22px", md: "28px" }, maxWidth: { lg: 1800 }, px: { xs: "20px", sm: "24px", lg: "max(40px, 5vw)" }, [COMPACT_INDUSTRIES]: { gap: "18px" } }}>
        <Box {...reveal()} sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, alignItems: { xs: "flex-start", md: "center" }, justifyContent: "space-between", gap: { xs: 1.5, md: 3 }, [COMPACT_INDUSTRIES]: { gap: "12px" } }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <Eyebrow>Built for every business</Eyebrow>
            <SectionTitle id="industries-heading" size={40} sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: { xs: "7px", md: "10px" }, fontSize: { xs: "26px !important", sm: "32px !important", lg: "40px !important" }, lineHeight: { xs: "32px", sm: "38px", lg: "48px" }, [COMPACT_INDUSTRIES]: { fontSize: "30px !important", lineHeight: "36px" } }}>
              <Box component="img" src={wordmarkLarge} alt="zodu" sx={{ height: { xs: 26, md: 34, lg: 40 }, width: "auto", aspectRatio: "118.298 / 40", display: "block", [COMPACT_INDUSTRIES]: { height: 30 } }} />
              <span>is suitable for all types of businesses</span>
            </SectionTitle>
          </Box>
          <Box
            aria-hidden
            sx={{
              display: "flex",
              alignItems: "stretch",
              flexShrink: 0,
              borderLeft: `4px solid ${C.coral600}`,
              pl: { xs: "12px", md: "16px" },
              fontFamily: FONT,
              fontSize: { xs: 17, md: 22, lg: 28 },
              fontWeight: 700,
              lineHeight: { xs: "22px", md: "28px", lg: "36px" },
              letterSpacing: "-0.5px",
              [COMPACT_INDUSTRIES]: { fontSize: 20, lineHeight: "24px" },
            }}
          >
            <Box sx={{ display: "flex", flexDirection: "column" }}>
              <Box component="span" sx={{ color: C.navy900 }}>Different Businesses.</Box>
              <Box component="span" sx={{ color: C.coral600 }}>Same Powerful Solution.</Box>
            </Box>
          </Box>
        </Box>

        {/* gridAutoRows 1fr: every row (and so every card) shares one height. */}
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))", lg: "repeat(5, minmax(0, 1fr))" }, gridAutoRows: "1fr", gap: { xs: "10px", sm: "12px" }, [COMPACT_INDUSTRIES]: { gap: "10px" } }}>
          {INDUSTRIES.map((ind, i) => (
            <Box
              component="li"
              key={ind.title}
              {...reveal(i % 5)}
              sx={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: { xs: "12px", sm: "14px" },
                p: { xs: "12px 14px", sm: "18px 20px" },
                bgcolor: C.white,
                border: `1px solid ${C.border}`,
                borderRadius: "14px",
                [COMPACT_INDUSTRIES]: { gap: "10px", p: "10px 14px", borderRadius: "12px" },
                transition: `${REVEAL_TRANSITION}, border-color .2s, box-shadow .2s`,
                "&:hover": { borderColor: TONE[TONE_CYCLE[i % 4]].fg, boxShadow: "0 8px 24px rgba(11,27,63,0.08)" },
              }}
            >
              <IconTile icon={ind.icon} tone={TONE_CYCLE[i % 4]} size={56} iconSize={24} radius={28} strokeWidth={1.6} />
              <Box sx={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: 0, [COMPACT_INDUSTRIES]: { gap: "2px" } }}>
                <Typography component="h3" sx={{ m: 0, minWidth: 0, fontFamily: FONT, fontWeight: 700, fontSize: { xs: 14, sm: 15 }, lineHeight: { xs: "18px", sm: "20px" }, color: C.navy900, [COMPACT_INDUSTRIES]: { fontSize: 13, lineHeight: "16px" } }}>{ind.title}</Typography>
                <Typography sx={{ fontFamily: FONT, fontSize: { xs: 13, sm: 14 }, lineHeight: { xs: "18px", sm: "20px" }, color: C.ink600, [COMPACT_INDUSTRIES]: { fontSize: 12, lineHeight: "16px" } }}>{ind.desc}</Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}

// ── Pricing ──────────────────────────────────────────────────────────────────

type Plan = {
  name: string;
  tagline: string;
  icon: LucideIcon;
  tone: Tone;
  monthly: number | null;
  features: string[];
  cta: string;
  featured?: boolean;
};

const PLANS: Plan[] = [
  {
    name: "Starter",
    tagline: "Perfect for new & small businesses",
    icon: Package,
    tone: "coral",
    monthly: 299,
    features: ["Unlimited Billing & Invoicing", "Inventory Management", "Basic Sales Reports", "1 Branch", "2 Staff Logins", "Email & Chat Support"],
    cta: "Start Free Trial",
  },
  {
    name: "Growth",
    tagline: "Best for growing businesses",
    icon: ChartColumn,
    tone: "blue",
    monthly: 499,
    features: ["Everything in Starter", "Employee Attendance & Payroll", "Advanced Reports & Analytics", "Customer Loyalty Points", "Up to 5 Staff Logins", "Mobile App Access", "Priority Phone & Chat Support"],
    cta: "Start Free Trial",
    featured: true,
  },
  {
    name: "Enterprise",
    tagline: "For multi-branch businesses",
    icon: Building,
    tone: "teal",
    monthly: null,
    features: ["Everything in Growth", "Multi-Branch Management", "Unlimited Staff Logins", "API & Third-Party Integrations", "Dedicated Account Manager", "Custom Onboarding & Training"],
    cta: "Talk to Sales",
  },
];

const YEARLY_DISCOUNT = 0.2;
const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

function BillingToggle({ yearly, onChange }: { yearly: boolean; onChange: (y: boolean) => void }) {
  const opt = (active: boolean) => ({
    fontFamily: FONT,
    fontWeight: 600,
    fontSize: 13,
    lineHeight: "18px",
    px: "18px",
    py: "8px",
    gap: "8px",
    borderRadius: 999,
    color: active ? C.white : C.navy900,
    bgcolor: active ? C.blue600 : "transparent",
    transition: "background-color .2s, color .2s",
    "&.Mui-focusVisible": { outline: `2px solid ${C.blue600}`, outlineOffset: 2 },
  });
  return (
    <Box role="radiogroup" aria-label="Billing period" sx={{ display: "inline-flex", gap: "4px", p: "4px", bgcolor: C.white, border: `1px solid ${C.border}`, borderRadius: 999 }}>
      <ButtonBase role="radio" aria-checked={!yearly} onClick={() => onChange(false)} sx={opt(!yearly)}>Monthly</ButtonBase>
      <ButtonBase role="radio" aria-checked={yearly} onClick={() => onChange(true)} sx={opt(yearly)}>
        Yearly
        <Box component="span" sx={{ px: "8px", py: "2px", borderRadius: 999, bgcolor: yearly ? "rgba(255,255,255,0.2)" : C.teal50, color: yearly ? C.white : C.teal600, fontSize: 11, lineHeight: "18px" }}>
          Save 20%
        </Box>
      </ButtonBase>
    </Box>
  );
}

/** Radius of the ticket notches, in px. */
const NOTCH_R = 10;

/**
 * The tear-off row of a ticket-style card: a dashed line that stops short of the
 * two notches, plus thin arcs tracing each notch in the card's border colour.
 * The holes themselves are cut by the card's mask (see PlanCard).
 */
const Perforation = React.forwardRef<HTMLDivElement, { featured?: boolean }>(function Perforation({ featured }, ref) {
  const bw = featured ? 2 : 1;
  const edge = featured ? C.blue600 : C.border;
  // A ring sitting just outside the hole: inner radius = NOTCH_R, so it survives the mask.
  const arc = {
    position: "absolute",
    top: -(NOTCH_R + bw),
    width: 2 * (NOTCH_R + bw),
    height: 2 * (NOTCH_R + bw),
    borderRadius: "50%",
    border: `${bw}px solid ${edge}`,
  } as const;
  return (
    <Box ref={ref} aria-hidden sx={{ position: "relative", height: 0, mx: { xs: "-24px", sm: "-30px" } }}>
      <Box sx={{ ...arc, left: -(NOTCH_R + 2 * bw), clipPath: "inset(0 0 0 50%)" }} />
      <Box sx={{ ...arc, right: -(NOTCH_R + 2 * bw), clipPath: "inset(0 50% 0 0)" }} />
      <Box
        sx={{
          position: "absolute",
          top: -1,
          left: NOTCH_R + 8,
          right: NOTCH_R + 8,
          borderTop: `2px dashed ${featured ? "#c5d6fb" : C.border}`,
        }}
      />
    </Box>
  );
});

/** Cuts a semicircle hole into each side edge of the element at the height given by --perf-y. */
const notchMask = (side: "0" | "100%") =>
  `radial-gradient(circle at ${side} var(--perf-y, -100px), transparent ${NOTCH_R}px, #000 ${NOTCH_R + 0.5}px)`;

function PlanCard({ plan, index, yearly, onCta }: { plan: Plan; index: number; yearly: boolean; onCta: () => void }) {
  const price = plan.monthly == null ? null : yearly ? plan.monthly * (1 - YEARLY_DISCOUNT) : plan.monthly;
  const bw = plan.featured ? 2 : 1;
  const ticketRef = React.useRef<HTMLDivElement>(null);
  const perfRef = React.useRef<HTMLDivElement>(null);

  // The perforation's height in the card depends on content and width, so measure it
  // and hand it to the mask. Mask coordinates start at the border edge, hence + bw.
  React.useLayoutEffect(() => {
    const ticket = ticketRef.current;
    const perf = perfRef.current;
    if (!ticket || !perf) return;
    const sync = () => ticket.style.setProperty("--perf-y", `${bw + perf.offsetTop}px`);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(ticket);
    return () => ro.disconnect();
  }, [bw]);

  return (
    <Box
      component="article"
      aria-label={`${plan.name} plan`}
      {...reveal(index)}
      sx={{
        position: "relative",
        flex: "1 1 0",
        minWidth: 0,
        width: "100%",
        maxWidth: { xs: 460, md: "none" },
        display: "flex",
        flexDirection: "column",
        // drop-shadow (unlike box-shadow) follows the cut-outs
        ...(plan.featured ? { filter: "drop-shadow(0 2px 6px rgba(11,27,63,0.06)) drop-shadow(0 24px 40px rgba(11,27,63,0.12))" } : {}),
      }}
    >
      {plan.featured && (
        <Box sx={{ position: "absolute", zIndex: 1, top: -16, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: "6px", px: "14px", py: "6px", borderRadius: 999, bgcolor: C.blue600, color: C.white, whiteSpace: "nowrap" }}>
          <Star size={12} strokeWidth={2} aria-hidden />
          <Eyebrow color={C.white}>Most popular</Eyebrow>
        </Box>
      )}

      <Box
        ref={ticketRef}
        sx={{
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          px: { xs: "24px", sm: "30px" },
          pt: plan.featured ? "44px" : "30px",
          pb: plan.featured ? "40px" : "30px",
          borderRadius: "20px",
          border: `${bw}px solid ${plan.featured ? C.blue600 : C.border}`,
          background: plan.featured ? `linear-gradient(180deg, ${C.blue50} 0%, ${C.white} 100%)` : C.white,
          maskImage: `${notchMask("0")}, ${notchMask("100%")}`,
          WebkitMaskImage: `${notchMask("0")}, ${notchMask("100%")}`,
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }}
      >

      <Box sx={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <IconTile icon={plan.icon} tone={plan.tone} size={48} iconSize={24} radius={13} />
        <Box>
          <Typography component="h3" sx={{ m: 0, fontFamily: FONT, fontWeight: 700, fontSize: 24, lineHeight: "32px", letterSpacing: "-0.12px", color: C.navy900 }}>{plan.name}</Typography>
          <Typography sx={{ fontFamily: FONT, fontSize: 14, lineHeight: "22px", color: C.ink600 }}>{plan.tagline}</Typography>
        </Box>
      </Box>

      <Box>
        {/* Keyed on the period so the price pops in when Monthly/Yearly changes */}
        <Box key={String(yearly)} sx={{ display: "flex", alignItems: "baseline", gap: "4px", whiteSpace: "nowrap", animation: "lp-pop .35s ease-out" }}>
          <Typography component="p" sx={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, lineHeight: "54px", letterSpacing: "-0.66px", color: plan.featured ? C.blue600 : C.navy900 }}>
            {price == null ? "Custom" : inr(price)}
          </Typography>
          {price != null && <Typography sx={{ fontFamily: FONT, fontSize: 16, lineHeight: "26px", color: C.ink600 }}>/month</Typography>}
        </Box>
        <Typography sx={{ fontFamily: FONT, fontSize: 14, lineHeight: "22px", color: C.ink600, mt: price == null ? "20px" : 0.5, minHeight: 22 }}>
          {price == null ? "Tailored to your business size" : yearly ? `Billed yearly · ${inr(price * 12)}/year` : "Billed monthly"}
        </Typography>
      </Box>

      <Perforation ref={perfRef} featured={plan.featured} />

      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: "12px", flex: 1 }}>
        {plan.features.map((f) => (
          <Box component="li" key={f} sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <IconTile icon={Check} tone={plan.tone} size={20} iconSize={12} radius={10} />
            <Typography sx={{ fontFamily: FONT, fontSize: 14, lineHeight: "22px", color: C.navy800 }}>{f}</Typography>
          </Box>
        ))}
      </Box>

      <CtaButton fullWidth variant={plan.featured ? "primary" : "secondary"} withArrow={plan.featured} onClick={onCta}>
        {plan.cta}
      </CtaButton>
      </Box>
    </Box>
  );
}

function Pricing() {
  const navigate = useNavigate();
  const [yearly, setYearly] = useState(false);
  return (
    <Box component="section" id="pricing" aria-labelledby="pricing-heading" sx={{ ...sectionSx, bgcolor: C.bgSubtle, py: { xs: 7, md: 8 } }}>
      <PatternLayer image={billingPattern(C.navy900, 0.06)} size="280px 280px" mask={EDGE_MASK} />
      <Box aria-hidden sx={{ position: "absolute", left: "50%", top: "38%", width: 900, height: 420, translate: "-50% 0", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(37,99,235,0.10), transparent)", pointerEvents: "none" }} />
      <DecorIcons items={DECOR.pricing} />
      <ReceiptEdge color={C.white} />
      <Container sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: { xs: 5, md: "40px" } }}>
        <Box {...reveal()} sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", textAlign: "center" }}>
          <Eyebrow>Simple pricing. Powerful features.</Eyebrow>
          <SectionTitle id="pricing-heading" size={40}>
            Choose the Plan that{" "}
            <Box component="span" sx={{ backgroundImage: BRAND_GRADIENT, backgroundClip: "text", WebkitBackgroundClip: "text", color: "transparent" }}>
              Fits Your Business
            </Box>
          </SectionTitle>
          <Typography sx={{ fontFamily: FONT, fontSize: 16, lineHeight: "26px", color: C.ink600, maxWidth: 760 }}>
            All the tools you need to run, manage and grow your business — at a price that works for you.
          </Typography>
          <Box sx={{ mt: 0.5 }}><BillingToggle yearly={yearly} onChange={setYearly} /></Box>
        </Box>

        <Box sx={{ width: "100%", display: "flex", flexDirection: { xs: "column", md: "row" }, alignItems: "center", gap: { xs: "36px", md: "16px", lg: "24px" } }}>
          {PLANS.map((p, i) => (
            <PlanCard key={p.name} plan={p} index={i} yearly={yearly} onCta={() => navigate("/signup")} />
          ))}
        </Box>
      </Container>
    </Box>
  );
}

// ── Mobile app ───────────────────────────────────────────────────────────────

/** Where the "Scan to download" QR points. Swap for the store listing once it is published. */
const APP_QR_URL = "https://www.myzodu.com";

/** Feature pills under the heading: one per accent tone. */
const APP_FEATURES: { label: string; icon: LucideIcon; tone: Tone }[] = [
  { label: "Billing", icon: Receipt, tone: "coral" },
  { label: "Inventory", icon: Package, tone: "amber" },
  { label: "Reports", icon: ChartColumn, tone: "blue" },
  { label: "Customers", icon: Users, tone: "teal" },
];

const APP_TRUST: { title: string; icon: LucideIcon; tone: Tone }[] = [
  { title: "Secure & reliable", icon: Shield, tone: "coral" },
  { title: "Works offline", icon: Cloud, tone: "blue" },
  { title: "24/7 support", icon: Headphones, tone: "teal" },
];

/** Live-style notifications floating around the phone. Positions are % of the visual box. */
const APP_TOASTS: { title: string; subtitle: string; icon: LucideIcon; tone: Tone; pos: Record<string, string> }[] = [
  { title: "Payment received", subtitle: "₹8,450 via UPI", icon: Check, tone: "teal", pos: { left: "-2%", top: "13%" } },
  { title: "Low stock", subtitle: "Basmati Rice · 4 left", icon: TriangleAlert, tone: "amber", pos: { right: "-2%", top: "27%" } },
  { title: "Sales up 18%", subtitle: "This week vs last", icon: TrendingUp, tone: "blue", pos: { left: "-2%", top: "60%" } },
  { title: "Works offline", subtitle: "Syncs when online", icon: Cloud, tone: "coral", pos: { right: "-2%", top: "76%" } },
];

/** Brand colours for the four orbit arcs, a step stronger than the 50-tints so the ring reads clearly. */
const ORBIT_ARCS = ["#7ea4f3", "#f39a9d", "#f7c56a", "#6ccfbf"];
const ORBIT_R = 196;
const ORBIT_QUARTER = (2 * Math.PI * ORBIT_R) / 4;

/** Four-colour orbit drawn behind the phone: one thick arc per brand colour. */
function AppOrbit() {
  return (
    <Box component="svg" viewBox="0 0 560 560" aria-hidden sx={{ position: "absolute", left: "50%", top: "50%", width: "min(100%, 520px)", height: "auto", translate: "-50% -50%", pointerEvents: "none" }}>
      <defs>
        <radialGradient id="lp-orbit-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={C.blue50} stopOpacity="1" />
          <stop offset="0.65" stopColor={C.blue50} stopOpacity="0.6" />
          <stop offset="1" stopColor={C.blue50} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="280" cy="280" r="276" fill="url(#lp-orbit-glow)" />
      <circle cx="280" cy="280" r="250" fill="none" stroke="#cdd6e8" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" />
      <circle cx="280" cy="280" r="146" fill="none" stroke="#dbe3f1" strokeWidth="1.5" />
      {/* Arcs start at 12 o'clock and run clockwise; round caps leave a small gap between colours. */}
      <g transform="rotate(-90 280 280)">
        {ORBIT_ARCS.map((color, i) => (
          <circle
            key={color}
            cx="280"
            cy="280"
            r={ORBIT_R}
            fill="none"
            stroke={color}
            strokeWidth="26"
            strokeLinecap="round"
            strokeDasharray={`${ORBIT_QUARTER - 46} ${ORBIT_QUARTER * 4}`}
            strokeDashoffset={-(i * ORBIT_QUARTER + 23)}
            opacity="0.9"
          />
        ))}
      </g>
      {/* A satellite dot on the dashed ring for each colour. */}
      {[[280, 30], [530, 280], [280, 530], [30, 280]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="7" fill={ORBIT_ARCS[i]} stroke={C.white} strokeWidth="3" />
      ))}
    </Box>
  );
}

/** A phone-style notification card. */
function AppToast({ t }: { t: (typeof APP_TOASTS)[number] }) {
  return (
    <Box data-toast sx={{ position: "absolute", zIndex: 2, ...t.pos, display: { xs: "none", sm: "block" } }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "9px",
          pl: "8px",
          pr: "12px",
          py: "8px",
          bgcolor: "rgba(255,255,255,0.94)",
          backdropFilter: "blur(8px)",
          border: `1px solid ${C.border}`,
          borderRadius: "14px",
          boxShadow: "0 14px 30px -12px rgba(11,27,63,0.22), 0 2px 6px rgba(11,27,63,0.05)",
        }}
      >
        <IconTile icon={t.icon} tone={t.tone} size={32} iconSize={16} radius={10} />
        <Box sx={{ display: "flex", flexDirection: "column", whiteSpace: "nowrap" }}>
          <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: 12.5, lineHeight: "17px", color: C.navy900 }}>{t.title}</Typography>
          <Typography sx={{ fontFamily: FONT, fontSize: 11.5, lineHeight: "16px", color: C.ink600 }}>{t.subtitle}</Typography>
        </Box>
      </Box>
    </Box>
  );
}

function MobileAppSection() {
  return (
    <Box component="section" id="mobile-app" aria-labelledby="app-heading" sx={{ ...sectionSx, py: { xs: 5, md: 6, lg: "40px" } }}>
      <ReceiptEdge color={C.bgSubtle} />
      {/* Same full-width column as the other sections on desktop. */}
      <Container sx={{ maxWidth: { lg: 1800 }, px: { lg: "max(40px, 5vw)" } }}>
        <Box
          {...reveal()}
          data-app-panel
          sx={{
            position: "relative",
            overflow: "hidden",
            display: "flex",
            flexDirection: { xs: "column", lg: "row" },
            alignItems: "center",
            justifyContent: "space-between",
            gap: { xs: 4, lg: "24px", xl: "32px" },
            px: { xs: "16px", sm: "36px", lg: "40px", xl: "56px" },
            py: { xs: "28px", sm: "32px" },
            border: `1px solid ${C.border}`,
            borderRadius: { xs: "20px", md: "28px" },
            background: `linear-gradient(120deg, ${C.white} 0%, ${C.bgSubtle} 45%, #f1f6ff 100%)`,
          }}
        >
          <Box component="img" src={patternDots} alt="" aria-hidden sx={{ position: "absolute", right: 24, bottom: 16, width: 166, height: 112, opacity: 0.6, display: { xs: "none", md: "block" } }} />
          <Box component="img" src={patternDotsBlue} alt="" aria-hidden sx={{ position: "absolute", left: 16, bottom: 12, width: 166, height: 112, opacity: 0.5, display: { xs: "none", md: "block" } }} />

          {/* Copy */}
          <Box sx={{ position: "relative", zIndex: 1, flex: { lg: "1 1 0" }, minWidth: 0, width: "100%", maxWidth: { lg: 620 }, display: "flex", flexDirection: "column", gap: "18px" }}>
            <Box sx={{ alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: "6px", px: "12px", py: "6px", borderRadius: 999, bgcolor: C.teal50 }}>
              <Star size={13} color={C.teal600} strokeWidth={2.2} aria-hidden />
              <Eyebrow color={C.teal600}>Zodu Mobile App</Eyebrow>
            </Box>
            <SectionTitle id="app-heading" size={40}>
              Your Whole Business,{" "}
              <Box component="br" sx={{ display: { xs: "none", sm: "block" } }} />
              In Your{" "}
              <Box component="span" sx={{ position: "relative", color: C.blue600, whiteSpace: "nowrap" }}>
                Pocket
                <Box component="svg" viewBox="0 0 160 12" preserveAspectRatio="none" aria-hidden sx={{ position: "absolute", left: 0, bottom: "-8px", width: "100%", height: 12 }}>
                  <path d="M3 8C40 2 110 2 157 7" stroke={C.amber500} strokeWidth="4" fill="none" strokeLinecap="round" />
                </Box>
              </Box>
            </SectionTitle>
            <Typography sx={{ fontFamily: FONT, fontSize: { xs: 16, sm: 17 }, lineHeight: { xs: "26px", sm: "28px" }, color: C.ink600, maxWidth: 540 }}>
              Bill customers, track stock, check live reports and get instant alerts — anytime, anywhere. Available on iOS &amp; Android.
            </Typography>

            {/* Feature pills */}
            {/* <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {APP_FEATURES.map(({ label, icon: Icon, tone }) => (
                <Box component="li" key={label} sx={{ display: "inline-flex", alignItems: "center", gap: "7px", px: "12px", py: "7px", borderRadius: 999, bgcolor: TONE[tone].bg, color: TONE[tone].fg, fontFamily: FONT, fontWeight: 600, fontSize: 13 }}>
                  <Icon size={15} strokeWidth={2} aria-hidden />
                  {label}
                </Box>
              ))}
            </Box> */}

            {/* Store badges and the QR card share one row. */}
            <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", gap: { xs: "8px", sm: "12px" }, mt: "4px" }}>
              <AppStoreBadge href={APP_STORE_URL} />
              <GooglePlayBadge href={PLAY_STORE_URL} />
              {/* Scanning a QR code is only useful from another screen, so it is hidden on phones. */}
              <Box sx={{ display: { xs: "none", md: "flex" }, alignItems: "center", gap: "8px", pl: "6px", pr: "12px", py: "6px", bgcolor: C.white, border: `1px dashed #c9d2e3`, borderRadius: "12px" }}>
                <Box sx={{ p: "4px", bgcolor: C.white, borderRadius: "8px", lineHeight: 0 }}>
                  <QRCode value={APP_QR_URL} size={36} fgColor={C.navy900} aria-label="QR code to download the Zodu app" />
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column" }}>
                  <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: 13, lineHeight: "17px", color: C.navy900, whiteSpace: "nowrap" }}>Scan to download</Typography>
                  <Typography sx={{ fontFamily: FONT, fontSize: 11.5, lineHeight: "15px", color: C.ink600 }}>iOS &amp; Android</Typography>
                </Box>
              </Box>
            </Box>

            {/* Trust points */}
            <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexWrap: "wrap", gap: { xs: "10px", sm: "22px" } }}>
              {APP_TRUST.map(({ title, icon: Icon, tone }) => (
                <Box component="li" key={title} sx={{ display: "inline-flex", alignItems: "center", gap: "7px", fontFamily: FONT, fontSize: 13, color: C.ink600 }}>
                  <Icon size={16} color={TONE[tone].fg} strokeWidth={2} aria-hidden />
                  {title}
                </Box>
              ))}
            </Box>
          </Box>

          {/* Visual: light orbit, drawn phone and floating notifications. */}
          <Box
            aria-hidden
            data-app-visual
            sx={{
              position: "relative",
              width: { xs: "100%", lg: "clamp(540px, 40vw, 640px)" },
              maxWidth: { xs: 640, lg: "none" },
              height: { xs: 400, sm: 480 },
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
            }}
          >
            <AppOrbit />
            {/* Soft ground shadow so the phone sits on the orbit rather than floating loose. */}
            <Box sx={{ position: "absolute", left: "50%", bottom: { xs: 6, sm: 10 }, width: { xs: 150, sm: 180 }, height: 18, translate: "-50% 0", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(11,27,63,0.22), transparent)", filter: "blur(2px)" }} />
            <Box data-phone sx={{ position: "relative", zIndex: 1, display: { xs: "none", sm: "block" } }}><PhoneMock width={214} /></Box>
            <Box data-phone sx={{ position: "relative", zIndex: 1, display: { xs: "block", sm: "none" } }}><PhoneMock width={180} /></Box>
            {APP_TOASTS.map((t) => <AppToast key={t.title} t={t} />)}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

// ── More Zodu products ───────────────────────────────────────────────────────

const PRODUCTS = [
  { name: "Attendance", icon: logoIconAttendance, w: 44, h: 44, desc: "Check-in, shifts, leaves and payroll in one place.", tone: "blue" as Tone },
  { name: "Task", icon: logoIconTask, w: 44, h: 44, desc: "Opening & closing checklists your team never misses.", tone: "teal" as Tone },
  { name: "CRM", icon: logoIconCrm, w: 44, h: 44, desc: "Customer profiles, purchase history and loyalty rewards.", tone: "amber" as Tone },
];

function MoreProducts() {
  const navigate = useNavigate();
  return (
    <Box component="section" id="products" aria-labelledby="products-heading" sx={{ ...sectionSx, bgcolor: C.bgSubtle, py: { xs: 7, md: 9 } }}>
      <PatternLayer image={dotPattern("rgba(11,27,63,0.1)")} size="22px 22px" mask="radial-gradient(70% 90% at 50% 0%, #000 0%, transparent 80%)" />
      <PatternLayer image={billingPattern(C.blue600, 0.05)} size="280px 280px" mask={EDGE_MASK} />
      <DecorIcons items={DECOR.products} />
      <Container sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: { xs: 4, md: "40px" } }}>
        <Box {...reveal()} sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", textAlign: "center", maxWidth: 820 }}>
          <Eyebrow color={C.coral600}>One connected platform</Eyebrow>
          <SectionTitle id="products-heading" size={44}>Works even better with other Zodu products</SectionTitle>
        </Box>
        <Box sx={{ width: "100%", display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: "20px" }}>
          {PRODUCTS.map((p, i) => (
            <Box
              component="article"
              key={p.name}
              {...reveal(i)}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: "14px",
                p: "24px",
                minHeight: { md: 188 },
                bgcolor: C.white,
                border: `1px solid ${C.border}`,
                borderRadius: "20px",
                transition: `${REVEAL_TRANSITION}, box-shadow .25s`,
                "&:hover": { boxShadow: SHADOW_ELEVATED },
              }}
            >
              <ProductLogo icon={p.icon} iconWidth={p.w} iconHeight={p.h} name={p.name} />
              <Typography sx={{ fontFamily: FONT, fontSize: 14, lineHeight: "22px", color: C.ink600 }}>{p.desc}</Typography>
              <Box sx={{ mt: "auto" }}>
                <ArrowLink color={TONE[p.tone].fg} iconSize={16} onClick={() => navigate("/signup")}>Explore {p.name}</ArrowLink>
              </Box>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}

// ── CTA + footer ─────────────────────────────────────────────────────────────

const FOOTER_LINKS = ["Privacy", "Terms", "Sitemap"];

function CtaFooter() {
  const navigate = useNavigate();
  return (
    <Box
      component="footer"
      sx={{ position: "relative", overflow: "hidden", borderTop: `1px solid ${C.border}`, background: `linear-gradient(180deg, ${C.bgSubtle} 0%, ${C.blue50} 100%)`, pt: { xs: 7, md: 8 }, pb: "28px" }}
    >
      <PatternLayer image={billingPattern(C.blue600, 0.05)} size="280px 280px" mask="linear-gradient(90deg, transparent 0%, transparent 45%, #000 100%)" />
      <Box component="img" src={patternDots} alt="" aria-hidden sx={{ position: "absolute", right: 34, top: 23, width: 166, height: 112, display: { xs: "none", md: "block" } }} />
      <Box component="img" src={patternDots} alt="" aria-hidden sx={{ position: "absolute", left: -110, top: 249, width: 166, height: 112, display: { xs: "none", md: "block" } }} />

      <Container sx={{ display: "flex", flexDirection: "column", gap: "40px" }}>
        <Box {...reveal()} sx={{ display: "flex", flexDirection: { xs: "column", lg: "row" }, alignItems: { xs: "flex-start", lg: "center" }, justifyContent: "space-between", gap: { xs: 4, lg: 5 } }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "12px", minWidth: 0 }}>
            <Box sx={{ display: "flex", gap: "6px" }} aria-hidden>
              {[C.blue600, C.teal600, C.amber500, C.coral500].map((c) => (
                <Box key={c} sx={{ width: 24, height: 5, borderRadius: "3px", bgcolor: c }} />
              ))}
            </Box>
            <SectionTitle size={38}>Ready to simplify your business?</SectionTitle>
            <Typography sx={{ fontFamily: FONT, fontSize: { xs: 16, sm: 18 }, lineHeight: { xs: "26px", sm: "30px" }, color: C.ink600 }}>
              Start billing, tracking and growing from one clean dashboard.
            </Typography>
            <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexWrap: "wrap", gap: { xs: "10px 20px", sm: "20px" } }}>
              {["No tech skills required", "Works offline", "Free mobile app"].map((t) => (
                <Box component="li" key={t} sx={{ display: "flex", alignItems: "center", gap: "6px", color: C.blue600 }}>
                  <Check size={16} strokeWidth={2} aria-hidden />
                  <Typography sx={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, lineHeight: "18px", color: C.navy800 }}>{t}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
          <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: "12px", width: { xs: "100%", sm: "auto" }, flexShrink: 0 }}>
            <CtaButton size="lg" withArrow onClick={() => navigate("/signup")}>Start Free Trial</CtaButton>
            <CtaButton size="lg" variant="secondary" onClick={() => navigate("/signup")}>Talk to Sales</CtaButton>
          </Box>
        </Box>

        <Box sx={{ height: "1px", bgcolor: "rgba(11,27,63,0.08)" }} />

        <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, alignItems: { xs: "flex-start", md: "center" }, justifyContent: "space-between", gap: 2 }}>
          <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, alignItems: { xs: "flex-start", sm: "center" }, gap: { xs: 1, sm: "14px" } }}>
            <Box component="img" src={wordmarkFooter} alt="zodu" sx={{ width: 70.98, height: 24, display: "block" }} />
            <Typography sx={{ fontFamily: FONT, fontSize: 14, lineHeight: "22px", color: C.ink600 }}>
              © {new Date().getFullYear()} Zodu Technologies Pvt. Ltd. All rights reserved.
            </Typography>
          </Box>
          <Box component="nav" aria-label="Legal" sx={{ display: "flex", gap: "24px" }}>
            {FOOTER_LINKS.map((l) => (
              <Box
                key={l}
                component="a"
                href="#"
                sx={{ fontFamily: FONT, fontSize: 14, lineHeight: "22px", color: C.ink600, textDecoration: "none", "&:hover": { color: C.blue600, textDecoration: "underline", textUnderlineOffset: "3px" } }}
              >
                {l}
              </Box>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

const GLOBAL_CSS = landingGlobalCss(SCROLL_ROOT_ID);

export default function ZoduLandingPage() {
  useEffect(() => {
    const root = document.getElementById(SCROLL_ROOT_ID);
    return root ? observeReveals(root) : undefined;
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles styles={GLOBAL_CSS} />
      {/* React 19 hoists these into <head>. */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Caveat:wght@700&display=swap"
        precedence="default"
      />
      {/* The app locks html/body/#root to overflow:hidden, so the page scrolls in its own container. */}
      <Box id={SCROLL_ROOT_ID} sx={{ height: "100dvh", overflowY: "auto", overflowX: "hidden", fontFamily: FONT, color: C.navy900, bgcolor: C.white }}>
        <Navigation />
        <main>
          <Hero />
          <WhatZoduDoes />
          <Industries />
          <Pricing />
          <MobileAppSection />
          <MoreProducts />
        </main>
        <CtaFooter />
      </Box>
    </ThemeProvider>
  );
}
