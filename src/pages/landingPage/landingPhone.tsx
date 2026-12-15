// A drawn (not screenshot) phone showing the Zodu Billing home screen.
// Built from real elements so it stays crisp at any size and matches the brand palette.

import { Box, Typography } from "@mui/material";
import { Bell, ChartColumn, Ellipsis, FileText, House, Package, Plus, Wallet, type LucideIcon } from "lucide-react";

import { C, FONT } from "./landingTokens";
import wordmarkLarge from "../../assets/Landingpage/new-theme/logo-wordmark-lg.svg";

const ACTIONS: { label: string; icon: LucideIcon; fg: string; bg: string }[] = [
  { label: "New Invoice", icon: FileText, fg: C.coral500, bg: C.coral50 },
  { label: "Add Item", icon: Package, fg: C.amber500, bg: C.amber50 },
  { label: "Payments", icon: Wallet, fg: C.teal600, bg: C.teal50 },
  { label: "Reports", icon: ChartColumn, fg: C.blue600, bg: C.blue50 },
];

const INVOICES = [
  { initials: "RS", name: "Ravi Stores", no: "INV-1042", amount: "₹8,450", status: "Paid", avatar: C.blue600, fg: C.teal600, bg: C.teal50 },
  { initials: "AM", name: "Anu Mart", no: "INV-1041", amount: "₹3,120", status: "Due", avatar: C.coral500, fg: C.amber700, bg: C.amber50 },
];

const txt = (size: number, weight = 400, color: string = C.navy900) => ({
  fontFamily: FONT, fontSize: size, fontWeight: weight, color, lineHeight: 1.3,
});

export function PhoneMock({ width = 260 }: { width?: number }) {
  // Everything inside is laid out for a 260px-wide phone, then scaled to the requested width.
  const scale = width / 260;
  return (
    <Box sx={{ width, height: 540 * scale, flexShrink: 0 }}>
      <Box
        sx={{
          width: 260,
          height: 540,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          position: "relative",
          borderRadius: "46px",
          p: "9px",
          // Dark titanium frame: a lit rim, an inner bezel line and a layered drop shadow.
          background: "linear-gradient(150deg, #4a5578 0%, #1c2440 22%, #0b1020 60%, #2a3350 100%)",
          boxShadow: [
            "0 36px 70px -26px rgba(11,27,63,0.45)",
            "0 14px 28px -14px rgba(11,27,63,0.30)",
            "inset 0 0 0 1.5px rgba(255,255,255,0.14)",
            "inset 0 0 0 4px #0b1020",
          ].join(", "),
        }}
      >
        {/* Side buttons */}
        <Box sx={{ position: "absolute", left: -3, top: 110, width: 3, height: 30, bgcolor: "#1a2036", borderRadius: 2 }} />
        <Box sx={{ position: "absolute", left: -3, top: 156, width: 3, height: 52, bgcolor: "#1a2036", borderRadius: 2 }} />
        <Box sx={{ position: "absolute", right: -3, top: 150, width: 3, height: 76, bgcolor: "#1a2036", borderRadius: 2 }} />

        {/* Screen */}
        <Box sx={{ position: "relative", width: "100%", height: "100%", borderRadius: "38px", overflow: "hidden", bgcolor: C.bgSubtle, px: "14px" }}>
          <Box sx={{ position: "absolute", top: 9, left: "50%", translate: "-50% 0", width: 86, height: 25, borderRadius: 20, bgcolor: "#05070d" }} />
          {/* Status bar */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", px: "10px", pt: "13px", height: 40 }}>
            <Typography sx={txt(11, 700)}>9:41</Typography>
            <Box sx={{ display: "flex", gap: "3px", alignItems: "flex-end" }}>
              {[4, 6, 8, 10].map((h) => <Box key={h} sx={{ width: 3, height: h, bgcolor: C.navy900, borderRadius: 1 }} />)}
              <Box sx={{ ml: "4px", width: 18, height: 9, border: `1.5px solid ${C.navy900}`, borderRadius: "3px", p: "1px" }}><Box sx={{ width: "75%", height: "100%", bgcolor: C.navy900, borderRadius: "1px" }} /></Box>
            </Box>
          </Box>

          {/* App header */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: "4px", mb: "10px" }}>
            <Box component="img" src={wordmarkLarge} alt="" sx={{ height: 18, width: "auto" }} />
            <Box sx={{ position: "relative", width: 30, height: 30, borderRadius: "10px", bgcolor: C.white, display: "grid", placeItems: "center", boxShadow: "0 1px 3px rgba(11,27,63,0.08)" }}>
              <Bell size={15} color={C.navy900} strokeWidth={2} />
              <Box sx={{ position: "absolute", top: 6, right: 7, width: 6, height: 6, borderRadius: "50%", bgcolor: C.coral500 }} />
            </Box>
          </Box>
          <Typography sx={{ ...txt(12, 400, C.ink600), mb: "10px" }}>Good morning, <b style={{ color: C.navy900 }}>Priya</b> 👋</Typography>

          {/* Today's sales */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", p: "14px", borderRadius: "18px", color: C.white, background: `linear-gradient(135deg, #f05a5f, ${C.coral600})`, boxShadow: "0 10px 20px -8px rgba(229,72,77,0.6)" }}>
            <Box>
              <Typography sx={txt(10.5, 400, "rgba(255,255,255,0.85)")}>Today&apos;s sales</Typography>
              <Typography sx={{ ...txt(22, 800, C.white), my: "2px" }}>₹1,24,500</Typography>
              <Box component="span" sx={{ ...txt(10, 600, C.white), display: "inline-block", px: "7px", py: "2px", borderRadius: 99, bgcolor: "rgba(255,255,255,0.2)", whiteSpace: "nowrap" }}>▲ 12.5%</Box>
            </Box>
            <svg width="96" height="34" viewBox="0 0 96 34" aria-hidden>
              <path d="M2 28 L14 22 L26 25 L40 14 L52 18 L66 8 L80 12 L94 3 V34 H2Z" fill="#fff" opacity=".18" />
              <path d="M2 28 L14 22 L26 25 L40 14 L52 18 L66 8 L80 12 L94 3" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Box>

          {/* Quick actions */}
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px", my: "14px" }}>
            {ACTIONS.map(({ label, icon: Icon, fg, bg }) => (
              <Box key={label} sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "5px", textAlign: "center" }}>
                <Box sx={{ width: 44, height: 44, borderRadius: "14px", bgcolor: bg, display: "grid", placeItems: "center" }}><Icon size={17} color={fg} strokeWidth={2} /></Box>
                <Typography sx={txt(9.5, 600, C.ink600)}>{label}</Typography>
              </Box>
            ))}
          </Box>

          {/* Recent invoices */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", mt: "6px", mb: "8px" }}>
            <Typography sx={txt(12, 700)}>Recent invoices</Typography>
            <Typography sx={txt(10.5, 600, C.blue600)}>View all</Typography>
          </Box>
          {INVOICES.map((inv) => (
            <Box key={inv.no} sx={{ display: "flex", alignItems: "center", gap: "9px", bgcolor: C.white, borderRadius: "13px", px: "10px", py: "8px", mb: "6px", boxShadow: "0 1px 3px rgba(11,27,63,0.05)" }}>
              <Box sx={{ width: 30, height: 30, borderRadius: "10px", bgcolor: inv.avatar, display: "grid", placeItems: "center", ...txt(10, 700, C.white) }}>{inv.initials}</Box>
              <Box sx={{ flex: 1 }}>
                <Typography sx={txt(11, 700)}>{inv.name}</Typography>
                <Typography sx={txt(9.5, 400, "#8a93ab")}>{inv.no}</Typography>
              </Box>
              <Box sx={{ textAlign: "right" }}>
                <Typography sx={txt(11, 700)}>{inv.amount}</Typography>
                <Box component="span" sx={{ ...txt(8.5, 700, inv.fg), px: "6px", py: "1px", borderRadius: 99, bgcolor: inv.bg }}>{inv.status}</Box>
              </Box>
            </Box>
          ))}

          {/* Glass glare across the top-left of the screen. */}
          <Box sx={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none", background: "linear-gradient(118deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.06) 26%, transparent 42%)" }} />

          {/* Bottom navigation */}
          <Box sx={{ position: "absolute", left: 10, right: 10, bottom: 10, height: 56, bgcolor: C.white, borderRadius: "20px", display: "flex", justifyContent: "space-around", alignItems: "center", boxShadow: "0 -2px 14px rgba(11,27,63,0.08)" }}>
            <House size={17} color={C.coral500} />
            <FileText size={17} color="#9aa3b8" />
            <Box sx={{ width: 42, height: 42, borderRadius: "14px", bgcolor: C.coral500, display: "grid", placeItems: "center", mt: "-22px", boxShadow: "0 8px 16px -4px rgba(229,72,77,0.6)" }}><Plus size={22} color={C.white} strokeWidth={2.5} /></Box>
            <ChartColumn size={17} color="#9aa3b8" />
            <Ellipsis size={17} color="#9aa3b8" />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
