// The hero's product scene, drawn (not a screenshot) so it stays crisp and on-brand at any size:
// an A4 GST invoice on the left, the web dashboard in the middle, the mobile app and a thermal bill on the right.
// Laid out on a fixed SCENE_W × SCENE_H canvas and scaled to fit by the hero.

import { Box, Typography } from "@mui/material";
import { Check, ChevronDown, IndianRupee, Search, ShoppingBag, TrendingUp, Users, type LucideIcon } from "lucide-react";

import { C, FONT, SHADOW_ELEVATED, TONE, type Tone } from "./landingTokens";
import { PhoneMock } from "./landingPhone";
import { ProductLogo } from "./landingUi";

export const SCENE_W = 1440;
export const SCENE_H = 480;

const txt = (size: number, weight = 400, color: string = C.navy900) => ({ fontFamily: FONT, fontSize: size, fontWeight: weight, color, lineHeight: 1.3 });
const GREEN = "#16A34A";

// ── Bill ────────────────────────────────────────────────────────────────────

const BILL_ITEMS: [string, string][] = [["Cappuccino × 2", "₹240"], ["Veg Sandwich × 1", "₹180"], ["Muffin × 1", "₹90"], ["GST 5%", "₹25.50"]];

function Bill() {
  return (
    <Box sx={{ width: 226, filter: "drop-shadow(0 22px 30px rgba(11,27,63,.18)) drop-shadow(0 2px 4px rgba(11,27,63,.06))" }}>
      <Box sx={{ bgcolor: C.white, borderRadius: "14px 14px 0 0", p: "18px 18px 14px" }}>
        <Box sx={{ ml: "-8px" }}><ProductLogo scale={0.62} /></Box>
        <Typography sx={{ ...txt(10.5, 500, C.ink600), mt: "8px" }}>Bill #1042 · Table 4</Typography>
        <Box sx={{ my: "10px", borderTop: `1.5px dashed ${C.border}` }} />
        {BILL_ITEMS.map(([n, a], i) => (
          <Box key={n} sx={{ display: "flex", justifyContent: "space-between", py: "4px" }}>
            <Typography sx={txt(11.5, i === BILL_ITEMS.length - 1 ? 500 : 600, i === BILL_ITEMS.length - 1 ? C.ink600 : C.navy900)}>{n}</Typography>
            <Typography sx={txt(11.5, 600, i === BILL_ITEMS.length - 1 ? C.ink600 : C.navy900)}>{a}</Typography>
          </Box>
        ))}
        <Box sx={{ my: "10px", borderTop: `1.5px dashed ${C.border}` }} />
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <Typography sx={txt(13, 800)}>Total</Typography>
          <Typography sx={txt(17, 800)}>₹535.50</Typography>
        </Box>
        <Box sx={{ mt: "12px", height: 30, borderRadius: "8px", bgcolor: "#e8f7ee", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
          <Check size={13} color={GREEN} strokeWidth={3} />
          <Typography sx={txt(11.5, 700, GREEN)}>Paid by UPI</Typography>
        </Box>
        {/* Barcode */}
        <Box sx={{ mt: "14px", height: 34, mx: "6px",
          background: "repeating-linear-gradient(90deg, #0b1b3f 0 2px, transparent 2px 4px, #0b1b3f 4px 5px, transparent 5px 8px, #0b1b3f 8px 11px, transparent 11px 13px)" }} />
      </Box>
      {/* Torn paper edge */}
      <Box sx={{ height: 9, background: `linear-gradient(135deg, ${C.white} 50%, transparent 50%) 0 0 / 12px 12px repeat-x, linear-gradient(225deg, ${C.white} 50%, transparent 50%) 0 0 / 12px 12px repeat-x` }} />
    </Box>
  );
}

// ── A4 invoice ──────────────────────────────────────────────────────────────

const A4_W = 300;
const A4_H = 424; // 1 : √2

/** One item each from a different trade, to show the same invoice works for any trade. Amounts are before GST. */
const A4_ITEMS: { name: string; qty: number; rate: number; gst: number }[] = [
  { name: "Basmati Rice 5 kg", qty: 2, rate: 450, gst: 5 },
  { name: "Paracetamol 500 mg", qty: 4, rate: 25, gst: 5 },
  { name: "Cotton Shirt", qty: 2, rate: 600, gst: 5 },
  { name: "Wireless Mouse", qty: 1, rate: 500, gst: 18 },
  { name: "Cappuccino", qty: 2, rate: 120, gst: 5 },
  { name: "Wall Paint 1 L", qty: 1, rate: 400, gst: 18 },
];
const A4_SUBTOTAL = A4_ITEMS.reduce((sum, i) => sum + i.qty * i.rate, 0);
const A4_GST = A4_ITEMS.reduce((sum, i) => sum + (i.qty * i.rate * i.gst) / 100, 0);
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const A4_COLS = "1fr 24px 38px 30px 44px";

/** The A4 GST invoice, drawn at A4_W × A4_H and scaled to the requested width. */
export function A4Invoice({ width = A4_W }: { width?: number }) {
  const scale = width / A4_W;
  return (
    <Box sx={{ width, height: A4_H * scale, flexShrink: 0 }}>
      <Box sx={{ width: A4_W, height: A4_H, transform: `scale(${scale})`, transformOrigin: "top left", display: "flex", flexDirection: "column", bgcolor: C.white, borderRadius: "6px", border: `1px solid ${C.border}`, boxShadow: SHADOW_ELEVATED, overflow: "hidden" }}>
        <Box sx={{ height: 5, bgcolor: C.blue600, flexShrink: 0 }} />
        <Box sx={{ p: "12px 16px", flex: 1, display: "flex", flexDirection: "column" }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Box sx={{ ml: "-6px" }}><ProductLogo scale={0.54} /></Box>
            <Box sx={{ textAlign: "right" }}>
              <Typography sx={{ ...txt(12, 800, C.blue600), letterSpacing: "0.04em" }}>TAX INVOICE</Typography>
              <Typography sx={txt(8.5, 500, C.ink600)}>#INV-1001</Typography>
            </Box>
          </Box>
          <Box sx={{ mt: "8px", pt: "8px", borderTop: `1px solid ${C.border}` }}>
            <Typography sx={txt(8, 600, C.ink600)}>Billed to</Typography>
            <Typography sx={txt(10.5, 700)}>ABC Enterprise</Typography>
          </Box>

          {/* Items */}
          <Box sx={{ mt: "8px", mx: "-6px", px: "6px", py: "5px", borderRadius: "5px", bgcolor: C.blue50, display: "grid", gridTemplateColumns: A4_COLS }}>
            {["Item", "Qty", "Rate", "GST", "Amount"].map((h, i) => (
              <Typography key={h} sx={{ ...txt(8, 700, C.navy800), textAlign: i ? "right" : "left" }}>{h}</Typography>
            ))}
          </Box>
          {A4_ITEMS.map((item) => (
            <Box key={item.name} sx={{ display: "grid", gridTemplateColumns: A4_COLS, alignItems: "center", py: "9px", borderBottom: `1px solid ${C.border}` }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography noWrap sx={txt(9.5, 700)}>{item.name}</Typography>
              </Box>
              {[item.qty, item.rate, `${item.gst}%`, inr(item.qty * item.rate)].map((cell, i) => (
                <Typography key={i} sx={{ ...txt(9, i === 3 ? 700 : 500, i === 3 ? C.navy900 : C.ink600), textAlign: "right" }}>{cell}</Typography>
              ))}
            </Box>
          ))}

          {/* Totals */}
          <Box sx={{ ml: "auto", mt: "7px", width: 136 }}>
            {[["Subtotal", A4_SUBTOTAL], ["GST", A4_GST]].map(([label, value]) => (
              <Box key={label} sx={{ display: "flex", justifyContent: "space-between", py: "1px" }}>
                <Typography sx={txt(9, 500, C.ink600)}>{label}</Typography>
                <Typography sx={txt(9, 600)}>{inr(Number(value))}</Typography>
              </Box>
            ))}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: "4px", mr: "-6px", ml: "-8px", px: "8px", pr: "6px", py: "4px", borderRadius: "5px", bgcolor: C.blue600 }}>
              <Typography sx={txt(10, 700, C.white)}>Total</Typography>
              <Typography sx={txt(12, 800, C.white)}>{inr(A4_SUBTOTAL + A4_GST)}</Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

// ── Dashboard ───────────────────────────────────────────────────────────────

const KPIS: { label: string; value: string; delta: string; icon: LucideIcon; tone: Tone }[] = [
  { label: "Total Sales", value: "₹1,24,500", delta: "12% up", icon: IndianRupee, tone: "blue" },
  { label: "Total Orders", value: "245", delta: "8% up", icon: ShoppingBag, tone: "teal" },
  { label: "Total Customers", value: "1,245", delta: "14% up", icon: Users, tone: "amber" },
  { label: "Total Profit", value: "₹28,420", delta: "20% up", icon: TrendingUp, tone: "coral" },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Monthly sales in ₹ thousands (0–120). */
const SALES = [42, 58, 50, 94, 62, 76, 55, 88, 64, 98, 72, 90];

const TXNS: [string, string, string, string][] = [
  ["#INV-1001", "ABC Enterprise", "₹12,500", "Paid"],
  ["#INV-1002", "Global Tech", "₹5,820", "Paid"],
  ["#INV-1003", "Kumar Traders", "₹2,450", "Pending"],
  ["#INV-1004", "Sri Agencies", "₹7,300", "Paid"],
];

function SalesChart() {
  const W = 330, H = 136, max = 120;
  const pts = SALES.map((v, i) => [(i / (SALES.length - 1)) * W, H - (v / max) * H] as const);
  // Smooth curve through the points.
  const d = pts.reduce((acc, [x, y], i) => {
    if (i === 0) return `M${x},${y}`;
    const [px, py] = pts[i - 1];
    const cx = (px + x) / 2;
    return `${acc} C${cx},${py} ${cx},${y} ${x},${y}`;
  }, "");
  const [tx, ty] = pts[3];
  return (
    <Box sx={{ position: "relative", display: "flex", gap: "8px", mt: "10px" }}>
      <Box sx={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: H, pb: "2px" }}>
        {["₹120k", "₹80k", "₹40k", "₹0"].map((l) => <Typography key={l} sx={txt(9, 500, "#8a93a6")}>{l}</Typography>)}
      </Box>
      <Box sx={{ position: "relative", flex: 1 }}>
        <Box component="svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" sx={{ display: "block", width: "100%", height: H, overflow: "visible" }}>
          <defs>
            <linearGradient id="hero-sales" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={C.coral500} stopOpacity=".18" />
              <stop offset="1" stopColor={C.coral500} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="#eef1f6" strokeWidth="1" />)}
          <path d={`${d} L${W},${H} L0,${H} Z`} fill="url(#hero-sales)" />
          <path d={d} fill="none" stroke={C.coral500} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx={tx} cy={ty} r="4.5" fill={C.white} stroke={C.coral500} strokeWidth="2.5" />
        </Box>
        {/* Tooltip on April */}
        <Box sx={{ position: "absolute", left: `${(3 / 11) * 100}%`, top: ty - 34, translate: "-50% 0", px: "8px", py: "4px", borderRadius: "6px", bgcolor: C.navy900, whiteSpace: "nowrap" }}>
          <Typography sx={txt(10, 700, C.white)}>Apr: ₹94,000</Typography>
        </Box>
        <Box sx={{ display: "flex", justifyContent: "space-between", mt: "6px" }}>
          {MONTHS.map((m) => <Typography key={m} sx={txt(8.5, 500, "#8a93a6")}>{m}</Typography>)}
        </Box>
      </Box>
    </Box>
  );
}

/** Laid out at DASH_W, then enlarged so the web view leads the scene. */
const DASH_W = 790;
const DASH_SCALE = 1.11;

function Dashboard() {
  return (
    <Box sx={{ width: DASH_W, borderRadius: "18px", bgcolor: C.white, border: `1px solid ${C.border}`, boxShadow: SHADOW_ELEVATED, overflow: "hidden" }}>
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", gap: "12px", px: "22px", height: 58, borderBottom: `1px solid ${C.border}` }}>
        <Typography sx={txt(17, 800)}>Dashboard</Typography>
        <Box sx={{ ml: "auto", display: "flex", alignItems: "center", gap: "8px", px: "12px", height: 32, width: 200, borderRadius: "9px", bgcolor: C.bgSubtle }}>
          <Search size={13} color="#8a93a6" />
          <Typography sx={txt(11, 500, "#8a93a6")}>Search invoices, items…</Typography>
        </Box>
        <Box sx={{ width: 32, height: 32, borderRadius: "50%", bgcolor: C.coral500, display: "grid", placeItems: "center" }}>
          <Typography sx={txt(13, 800, C.white)}>P</Typography>
        </Box>
      </Box>

      <Box sx={{ p: "16px 18px 18px", bgcolor: C.bgSubtle, display: "flex", flexDirection: "column", gap: "12px" }}>
        {/* KPIs */}
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px" }}>
          {KPIS.map(({ label, value, delta, icon: Icon, tone }) => (
            <Box key={label} sx={{ bgcolor: C.white, border: `1px solid ${C.border}`, borderRadius: "12px", p: "12px", display: "flex", gap: "10px" }}>
              <Box sx={{ width: 32, height: 32, borderRadius: "9px", bgcolor: TONE[tone].bg, display: "grid", placeItems: "center", flexShrink: 0 }}>
                <Icon size={16} color={TONE[tone].fg} strokeWidth={2.2} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={txt(10.5, 500, C.ink600)} noWrap>{label}</Typography>
                <Typography sx={{ ...txt(17, 800), letterSpacing: "-0.01em" }}>{value}</Typography>
                <Typography sx={txt(9.5, 700, GREEN)}>↑ {delta}</Typography>
              </Box>
            </Box>
          ))}
        </Box>

        <Box sx={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: "12px" }}>
          {/* Sales overview */}
          <Box sx={{ bgcolor: C.white, border: `1px solid ${C.border}`, borderRadius: "12px", p: "14px 16px" }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Typography sx={txt(12.5, 700)}>Sales Overview</Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: "4px", px: "8px", height: 24, borderRadius: "7px", border: `1px solid ${C.border}` }}>
                <Typography sx={txt(10, 600, C.ink600)}>This Year</Typography>
                <ChevronDown size={11} color={C.ink600} />
              </Box>
            </Box>
            <SalesChart />
          </Box>

          {/* Recent transactions */}
          <Box sx={{ bgcolor: C.white, border: `1px solid ${C.border}`, borderRadius: "12px", p: "14px 16px" }}>
            <Typography sx={txt(12.5, 700)}>Recent Transactions</Typography>
            <Box sx={{ mt: "10px", display: "grid", gridTemplateColumns: "1fr 1.25fr .9fr .8fr", rowGap: 0 }}>
              {["Invoice", "Customer", "Amount", "Status"].map((h) => (
                <Typography key={h} sx={{ ...txt(9.5, 600, "#8a93a6"), pb: "8px", borderBottom: `1px solid ${C.border}` }}>{h}</Typography>
              ))}
              {TXNS.map((row) => row.map((cell, j) => (
                <Box key={row[0] + j} sx={{ py: "9px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", minWidth: 0 }}>
                  {j === 3 ? (
                    <Box component="span" sx={{ px: "7px", py: "2px", borderRadius: 99, ...txt(9.5, 700, cell === "Paid" ? GREEN : "#D97706"), bgcolor: cell === "Paid" ? "#e8f7ee" : C.amber50 }}>{cell}</Box>
                  ) : (
                    <Typography noWrap sx={txt(10.5, j === 1 ? 600 : 500, j === 0 ? C.ink600 : C.navy900)}>{cell}</Typography>
                  )}
                </Box>
              )))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

// ── Scene ───────────────────────────────────────────────────────────────────

/** The full scene at SCENE_W × SCENE_H; the hero scales it. */
export function HeroScene() {
  return (
    <Box aria-hidden sx={{ position: "relative", width: SCENE_W, height: SCENE_H }}>
      {/* Soft halo behind the devices, in the hero's blue */}
      <Box sx={{ position: "absolute", left: "50%", bottom: -180, width: 760, height: 420, translate: "-50% 0", borderRadius: "50%",
        background: `radial-gradient(closest-side, ${C.blue50}, transparent)` }} />
      <Box sx={{ position: "absolute", left: 272, top: 8, transform: `scale(${DASH_SCALE})`, transformOrigin: "top left" }}><Dashboard /></Box>
      <Box sx={{ position: "absolute", left: -8, top: 6, rotate: "-3deg", zIndex: 2 }}><A4Invoice /></Box>
      <Box sx={{ position: "absolute", left: 1288, top: 150, rotate: "4deg", zIndex: 2, transform: "scale(.7)", transformOrigin: "top left" }}><Bill /></Box>
      {/* Overlaps only the dashboard's outer edge, so its last column stays readable. */}
      <Box sx={{ position: "absolute", left: 1110, top: 62, zIndex: 3 }}><PhoneMock width={166} /></Box>
    </Box>
  );
}
