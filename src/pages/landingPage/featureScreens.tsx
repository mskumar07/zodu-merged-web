// The web app's screen for each feature in the "What Zodu does for you" carousel, drawn (not screenshots)
// so they stay crisp at any size, in the style of the Task site's web screens. Each screen fills a
// SCREEN_W × SCREEN_BODY_H area inside <Browser>; the carousel scales the whole window to its card.

import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import {
  Bell, Check, ChevronDown, CloudCheck, Laptop, MapPin, MessageCircle, Monitor, Plus, ScanLine, Search, Smartphone, Tablet,
} from "lucide-react";

import { C, FONT, TONE, type Tone } from "./landingTokens";

export const SCREEN_W = 560;
export const SCREEN_BODY_H = 340;
export const SCREEN_BAR_H = 28;

const txt = (size: number, weight = 400, color: string = C.navy900) => ({ fontFamily: FONT, fontSize: size, fontWeight: weight, color, lineHeight: 1.3 });

const GREEN = "#16A34A";
const AMBER = "#D97706";
const RED = "#DC2626";
const TRACK = "#eef1f6";

// ── Building blocks ─────────────────────────────────────────────────────────

/** Browser window around a screen. */
export function Browser({ url, children }: { url: string; children: ReactNode }) {
  return (
    <Box sx={{ width: SCREEN_W, borderRadius: "14px", overflow: "hidden", bgcolor: C.white, border: `1px solid ${C.border}`, boxShadow: "0 1px 2px rgba(11,27,63,.05), 0 12px 32px -18px rgba(11,27,63,.22)" }}>
      <Box sx={{ height: SCREEN_BAR_H, display: "flex", alignItems: "center", gap: "6px", px: "12px", bgcolor: "#f1f4f9", borderBottom: `1px solid ${C.border}` }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => <Box key={c} sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: c }} />)}
        <Box sx={{ ml: "14px", flex: 1, maxWidth: 260, height: 18, borderRadius: 99, bgcolor: C.white, display: "flex", alignItems: "center", px: "10px" }}>
          <Typography sx={txt(9, 500, C.ink600)}>{url}</Typography>
        </Box>
      </Box>
      <Box sx={{ position: "relative", height: SCREEN_BODY_H }}>{children}</Box>
    </Box>
  );
}

function Page({ title, sub, action, children }: { title: string; sub?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Box sx={{ width: SCREEN_W, height: SCREEN_BODY_H, display: "flex", flexDirection: "column", bgcolor: C.white }}>
      <Box sx={{ px: "18px", py: "11px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <Box><Typography sx={txt(14, 800)}>{title}</Typography>{sub && <Typography sx={txt(10, 500, C.ink600)}>{sub}</Typography>}</Box>
        {action}
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, p: "12px 18px", bgcolor: C.bgSubtle, display: "flex", flexDirection: "column", gap: "10px" }}>{children}</Box>
    </Box>
  );
}

const Panel = ({ children, sx }: { children: ReactNode; sx?: object }) => (
  <Box sx={{ bgcolor: C.white, borderRadius: "10px", border: `1px solid ${C.border}`, p: "10px 12px", ...sx }}>{children}</Box>
);

const Btn = ({ children, tone, ghost }: { children: ReactNode; tone: Tone; ghost?: boolean }) => (
  <Box sx={{ px: "11px", height: 28, borderRadius: "8px", display: "inline-flex", alignItems: "center", gap: "5px", flexShrink: 0, ...txt(10.5, 700, ghost ? TONE[tone].fg : C.white),
    bgcolor: ghost ? C.white : TONE[tone].fg, border: ghost ? `1.5px solid ${TONE[tone].fg}` : "none" }}>{children}</Box>
);

const Pill = ({ label, color }: { label: string; color: string }) => (
  <Box component="span" sx={{ px: "8px", py: "2px", borderRadius: 99, bgcolor: `${color}1a`, ...txt(9.5, 700, color), whiteSpace: "nowrap" }}>{label}</Box>
);

const Kpi = ({ label, value, note, color = C.navy900 }: { label: string; value: string; note?: string; color?: string }) => (
  <Panel sx={{ flex: 1, p: "9px 11px" }}>
    <Typography sx={txt(9.5, 600, C.ink600)}>{label}</Typography>
    <Typography sx={{ ...txt(16, 800, color), mt: "2px" }}>{value}</Typography>
    {note && <Typography sx={txt(9, 700, GREEN)}>{note}</Typography>}
  </Panel>
);

const Kpis = ({ children }: { children: ReactNode }) => <Box sx={{ display: "flex", gap: "10px" }}>{children}</Box>;

const Avatar = ({ name, tone }: { name: string; tone: Tone }) => (
  <Box sx={{ width: 22, height: 22, borderRadius: "50%", bgcolor: TONE[tone].bg, display: "grid", placeItems: "center", flexShrink: 0, ...txt(9, 800, TONE[tone].fg) }}>{name[0]}</Box>
);

/** Table with a header row; `cols` are CSS grid widths. */
function Table({ head, cols, rows }: { head: string[]; cols: string; rows: ReactNode[][] }) {
  return (
    <Panel sx={{ p: 0, overflow: "hidden" }}>
      <Box sx={{ display: "grid", gridTemplateColumns: cols, gap: "8px", px: "12px", py: "7px", bgcolor: "#fafbfd", borderBottom: `1px solid ${C.border}` }}>
        {head.map((h) => <Typography key={h} sx={txt(9, 700, C.ink600)}>{h}</Typography>)}
      </Box>
      {rows.map((r, i) => (
        <Box key={i} sx={{ display: "grid", gridTemplateColumns: cols, gap: "8px", alignItems: "center", px: "12px", py: "7px", borderTop: i ? `1px solid ${C.border}` : "none" }}>
          {r.map((c, j) => <Box key={j} sx={{ minWidth: 0, ...txt(10.5, j === 0 ? 700 : 500) }}>{c}</Box>)}
        </Box>
      ))}
    </Panel>
  );
}

const Bar = ({ pct, color }: { pct: number; color: string }) => (
  <Box sx={{ height: 5, borderRadius: 99, bgcolor: TRACK }}><Box sx={{ width: `${pct}%`, height: "100%", borderRadius: 99, bgcolor: color }} /></Box>
);

// ── Screens ─────────────────────────────────────────────────────────────────

function PosScreen() {
  const items: [string, string][] = [["Cappuccino", "₹120"], ["Veg Sandwich", "₹180"], ["Muffin", "₹90"], ["Cold Brew", "₹110"], ["Masala Tea", "₹40"], ["Brownie", "₹95"]];
  const bill: [string, number, number][] = [["Cappuccino", 2, 240], ["Veg Sandwich", 1, 180], ["Muffin", 1, 90]];
  return (
    <Page title="New Bill" sub="Counter 1 · Table 4" action={<Btn tone="coral" ghost><ScanLine size={12} />Scan barcode</Btn>}>
      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 200px", gap: "10px", flex: 1, minHeight: 0 }}>
        <Box>
          <Box sx={{ height: 28, borderRadius: "8px", bgcolor: C.white, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: "6px", px: "10px", mb: "10px" }}>
            <Search size={12} color={C.ink600} /><Typography sx={txt(10, 500, C.ink600)}>Search items…</Typography>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
            {items.map(([n, p], i) => (
              <Panel key={n} sx={{ p: "8px", position: "relative", border: i < 3 ? `1.5px solid ${TONE.coral.fg}66` : `1px solid ${C.border}` }}>
                <Box sx={{ height: 34, borderRadius: "6px", bgcolor: TRACK, mb: "6px" }} />
                {i < 3 && <Box sx={{ position: "absolute", top: 6, right: 6, width: 16, height: 16, borderRadius: "50%", bgcolor: TONE.coral.fg, display: "grid", placeItems: "center" }}><Check size={10} color={C.white} strokeWidth={3} /></Box>}
                <Typography sx={txt(10, 700)} noWrap>{n}</Typography>
                <Typography sx={txt(9.5, 600, C.ink600)}>{p}</Typography>
              </Panel>
            ))}
          </Box>
        </Box>
        <Panel sx={{ display: "flex", flexDirection: "column" }}>
          <Typography sx={{ ...txt(11, 800), mb: "6px" }}>Bill #1042</Typography>
          {bill.map(([n, q, a]) => (
            <Box key={n} sx={{ display: "flex", justifyContent: "space-between", py: "5px", borderBottom: `1px dashed ${C.border}` }}>
              <Typography sx={txt(10, 600)}>{n} × {q}</Typography><Typography sx={txt(10, 700)}>₹{a}</Typography>
            </Box>
          ))}
          <Box sx={{ display: "flex", justifyContent: "space-between", mt: "6px" }}><Typography sx={txt(9.5, 500, C.ink600)}>GST 5%</Typography><Typography sx={txt(9.5, 600, C.ink600)}>₹25.50</Typography></Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", mt: "auto", pt: "8px" }}><Typography sx={txt(13, 800)}>Total</Typography><Typography sx={txt(13, 800, TONE.coral.fg)}>₹535.50</Typography></Box>
          <Box sx={{ mt: "8px", height: 30, borderRadius: "8px", bgcolor: TONE.coral.fg, display: "grid", placeItems: "center", ...txt(11, 700, C.white) }}>Pay & Print</Box>
        </Panel>
      </Box>
    </Page>
  );
}

function GstScreen() {
  const months = ["Feb", "Mar", "Apr", "May", "Jun", "Jul"];
  const sales = [48, 56, 52, 70, 64, 82];
  const purchase = [30, 36, 40, 44, 42, 50];
  return (
    <Page title="GST Summary" sub="July 2026 · GSTIN 33ABCDE1234F1Z5" action={<Pill label="● Compliant" color={GREEN} />}>
      <Kpis><Kpi label="Output GST" value="₹21,480" /><Kpi label="Input GST" value="₹9,120" /><Kpi label="Net payable" value="₹12,360" color={TONE.blue.fg} /></Kpis>
      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 190px", gap: "10px", flex: 1, minHeight: 0 }}>
        <Panel sx={{ display: "flex", flexDirection: "column" }}>
          <Typography sx={txt(10.5, 700)}>Monthly GST</Typography>
          <Box sx={{ flex: 1, display: "flex", alignItems: "flex-end", gap: "12px", pt: "8px" }}>
            {months.map((m, i) => (
              <Box key={m} sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", height: "100%", justifyContent: "flex-end" }}>
                <Box sx={{ display: "flex", gap: "3px", alignItems: "flex-end", height: "85%", width: "100%" }}>
                  <Box sx={{ flex: 1, height: `${sales[i]}%`, borderRadius: "3px 3px 0 0", bgcolor: TONE.blue.fg }} />
                  <Box sx={{ flex: 1, height: `${purchase[i]}%`, borderRadius: "3px 3px 0 0", bgcolor: C.teal600 }} />
                </Box>
                <Typography sx={txt(8.5, 600, C.ink600)}>{m}</Typography>
              </Box>
            ))}
          </Box>
        </Panel>
        <Panel>
          <Typography sx={{ ...txt(10.5, 700), mb: "6px" }}>Return filing</Typography>
          {([["GSTR-1", "Filed", GREEN], ["GSTR-3B", "Filed", GREEN], ["E-Way Bill", "Generated", TONE.blue.fg], ["GSTR-9", "Due 31 Dec", AMBER]] as const).map(([r, s, c]) => (
            <Box key={r} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", py: "6px", borderTop: `1px solid ${C.border}` }}>
              <Typography sx={txt(10, 700)}>{r}</Typography><Pill label={s} color={c} />
            </Box>
          ))}
        </Panel>
      </Box>
    </Page>
  );
}

function InventoryScreen() {
  const rows: [string, string, number, string, string][] = [["Basmati Rice 5kg", "RICE-05", 84, "42 pcs", "In stock"], ["Sunflower Oil 1L", "OIL-01", 12, "6 pcs", "Low"], ["Sugar 1kg", "SUG-01", 0, "0 pcs", "Out"], ["Tea Powder 250g", "TEA-25", 92, "58 pcs", "In stock"]];
  const col = (s: string) => (s === "Low" ? AMBER : s === "Out" ? RED : GREEN);
  return (
    <Page title="Inventory" sub="Anna Nagar · 2,460 items" action={<Btn tone="amber"><Plus size={12} />Add item</Btn>}>
      <Kpis><Kpi label="Stock value" value="₹9.4L" note="↑ 10.3%" /><Kpi label="Low stock" value="18" color={AMBER} /><Kpi label="Out of stock" value="3" color={RED} /></Kpis>
      <Table head={["Item", "SKU", "Stock level", "Qty", "Status"]} cols="1.5fr .8fr 1fr .6fr .8fr"
        rows={rows.map(([n, sku, pct, q, s]) => [n, <Typography sx={txt(10, 500, C.ink600)}>{sku}</Typography>, <Bar pct={Math.max(pct, 3)} color={col(s)} />, q, <Pill label={s} color={col(s)} />])} />
    </Page>
  );
}

function LocationScreen() {
  const branches: [string, string, string, number][] = [["B1", "Anna Nagar", "₹62,400", 82], ["B2", "T. Nagar", "₹51,900", 68], ["B3", "Velachery", "₹38,200", 50]];
  return (
    <Page title="Dashboard" sub="Head Office · 3 branches · 64 staff" action={
      <Box sx={{ height: 28, px: "10px", borderRadius: "8px", border: `1.5px solid ${C.teal600}`, display: "flex", alignItems: "center", gap: "6px" }}>
        <MapPin size={12} color={C.teal600} /><Typography sx={txt(10.5, 700, C.teal600)}>All branches</Typography><ChevronDown size={12} color={C.teal600} />
      </Box>}>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px" }}>
        {branches.map(([code, name, sales, pct], i) => (
          <Panel key={code} sx={{ border: i === 0 ? `1.5px solid ${C.teal600}` : `1px solid ${C.border}` }}>
            <Box sx={{ display: "flex", justifyContent: "space-between" }}><Typography sx={txt(10, 800, C.teal600)}>{code}</Typography>{i === 0 && <Check size={13} color={C.teal600} strokeWidth={3} />}</Box>
            <Typography sx={txt(12, 700)}>{name}</Typography>
            <Typography sx={{ ...txt(9.5, 500, C.ink600), mb: "8px" }}>Sales today {sales}</Typography>
            <Bar pct={pct} color={C.teal600} />
            <Typography sx={{ ...txt(9.5, 700, C.teal600), mt: "4px" }}>{pct}% of target</Typography>
          </Panel>
        ))}
      </Box>
      <Table head={["Stock transfer", "From", "To", "Status"]} cols="1.4fr 1fr 1fr .8fr"
        rows={[["Basmati Rice × 20", "Anna Nagar", "Velachery", <Pill label="In transit" color={AMBER} />], ["Tea Powder × 40", "T. Nagar", "Anna Nagar", <Pill label="Received" color={GREEN} />]]} />
    </Page>
  );
}

function PaymentsScreen() {
  const dues: [string, string, string, string, string][] = [["Kumar & Co", "INV-1031", "₹14,200", "12 days", RED], ["Anu Traders", "INV-1040", "₹6,900", "3 days", AMBER], ["Sri Agencies", "INV-1044", "₹3,000", "Today", AMBER]];
  return (
    <Page title="Payments due" sub="Customers who owe you" action={<Btn tone="amber"><MessageCircle size={12} />Remind all</Btn>}>
      <Kpis><Kpi label="To collect" value="₹86,400" /><Kpi label="Overdue" value="₹24,100" color={RED} /><Kpi label="Collected · 7 days" value="₹52,800" note="↑ 18%" /></Kpis>
      <Table head={["Customer", "Invoice", "Amount", "Overdue", ""]} cols="1.3fr .9fr .9fr .8fr 1fr"
        rows={dues.map(([n, inv, a, d, c]) => [n, <Typography sx={txt(10, 500, C.ink600)}>{inv}</Typography>, a, <Pill label={d} color={c} />,
          <Box sx={{ display: "inline-flex", alignItems: "center", gap: "4px", px: "8px", height: 22, borderRadius: "6px", bgcolor: "#25D3661a", ...txt(9.5, 700, "#128C7E") }}><MessageCircle size={11} />WhatsApp</Box>])} />
    </Page>
  );
}

function PurchaseScreen() {
  const pos: [string, string, string, string, string][] = [["PO-221", "Sri Agencies", "18 items", "₹42,000", "Received"], ["PO-220", "Fresh Farms", "12 items", "₹18,500", "Pending"], ["PO-219", "Metro Supply", "30 items", "₹64,200", "Received"], ["PO-218", "Sri Agencies", "9 items", "₹12,800", "Payment due"]];
  const col = (s: string) => (s === "Received" ? GREEN : s === "Pending" ? AMBER : RED);
  return (
    <Page title="Purchase orders" sub="This month · 46 suppliers" action={<Btn tone="coral"><Plus size={12} />New PO</Btn>}>
      <Kpis><Kpi label="Purchases" value="₹3.2L" /><Kpi label="Pending POs" value="5" color={AMBER} /><Kpi label="Supplier dues" value="₹28,600" color={TONE.coral.fg} /></Kpis>
      <Table head={["PO", "Supplier", "Items", "Amount", "Status"]} cols=".7fr 1.2fr .7fr .8fr 1fr"
        rows={pos.map(([po, s, it, a, st]) => [po, s, <Typography sx={txt(10, 500, C.ink600)}>{it}</Typography>, a, <Pill label={st} color={col(st)} />])} />
    </Page>
  );
}

function ExpenseScreen() {
  const cats: [string, number, string][] = [["Rent", 54, TONE.coral.fg], ["Salaries", 22, C.blue600], ["Electricity", 12, C.amber500], ["Transport", 7, C.teal600], ["Others", 5, "#9aa3b8"]];
  let acc = 0;
  const donut = `conic-gradient(${cats.map(([, p, c]) => { const s = acc; acc += p; return `${c} ${s}% ${acc}%`; }).join(", ")})`;
  return (
    <Page title="Expenses" sub="July 2026" action={<Btn tone="coral"><Plus size={12} />Add expense</Btn>}>
      <Box sx={{ display: "grid", gridTemplateColumns: "210px 1fr", gap: "10px", flex: 1, minHeight: 0 }}>
        <Panel sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
          <Box sx={{ width: 104, height: 104, borderRadius: "50%", background: donut, display: "grid", placeItems: "center" }}>
            <Box sx={{ width: 64, height: 64, borderRadius: "50%", bgcolor: C.white, display: "grid", placeItems: "center", textAlign: "center" }}>
              <Box><Typography sx={txt(8.5, 600, C.ink600)}>Total</Typography><Typography sx={txt(11.5, 800)}>₹64,300</Typography></Box>
            </Box>
          </Box>
          <Box sx={{ width: "100%" }}>
            {cats.map(([n, p, c]) => (
              <Box key={n} sx={{ display: "flex", alignItems: "center", gap: "6px", py: "2px" }}>
                <Box sx={{ width: 8, height: 8, borderRadius: "2px", bgcolor: c }} /><Typography sx={{ ...txt(9.5, 600), flex: 1 }}>{n}</Typography><Typography sx={txt(9.5, 700, C.ink600)}>{p}%</Typography>
              </Box>
            ))}
          </Box>
        </Panel>
        <Table head={["Expense", "Category", "Amount"]} cols="1.3fr 1fr .8fr"
          rows={[["Shop rent", "Rent", "₹35,000"], ["EB bill", "Electricity", "₹4,800"], ["Delivery van fuel", "Transport", "₹1,900"], ["Staff tea & snacks", "Others", "₹620"], ["Printer paper", "Others", "₹450"]]
            .map(([n, c, a]) => [n, <Pill label={c} color={cats.find(([k]) => k === c)?.[2] ?? C.ink600} />, a])} />
      </Box>
    </Page>
  );
}

function CustomerScreen() {
  const rows: [string, string, string, string, string][] = [["Ravi Kumar", "98401 23456", "12", "₹18,400", "Gold"], ["Meena S", "99620 11223", "5", "₹6,250", "Silver"], ["Anu Traders", "94440 55667", "8", "₹42,100", "Credit"], ["Arjun P", "90030 77889", "3", "₹2,980", "New"]];
  const col = (t: string) => (t === "Gold" ? AMBER : t === "Silver" ? "#64748b" : t === "Credit" ? RED : C.teal600);
  return (
    <Page title="Customers" sub="1,284 customers · 62% repeat" action={<Btn tone="teal"><Plus size={12} />Add customer</Btn>}>
      <Kpis><Kpi label="Customers" value="1,284" note="↑ 46 this month" /><Kpi label="Loyalty points issued" value="8,420" color={C.teal600} /><Kpi label="Credit outstanding" value="₹42,100" color={RED} /></Kpis>
      <Table head={["Customer", "Phone", "Visits", "Spent", "Tier"]} cols="1.3fr 1fr .5fr .8fr .7fr"
        rows={rows.map(([n, ph, v, s, t]) => [<Box sx={{ display: "flex", alignItems: "center", gap: "6px" }}><Avatar name={n} tone="teal" /><span>{n}</span></Box>,
          <Typography sx={txt(10, 500, C.ink600)}>{ph}</Typography>, v, s, <Pill label={t} color={col(t)} />])} />
    </Page>
  );
}

function AttendanceScreen() {
  const staff: [string, string, string, string, string][] = [["Priya R", "Cashier", "08:56 AM", "Present", GREEN], ["Karthik M", "Store keeper", "09:14 AM", "Late", AMBER], ["Divya S", "Sales", "08:49 AM", "Present", GREEN], ["Suresh K", "Delivery", "—", "On leave", C.blue600]];
  return (
    <Page title="Attendance" sub="Today · Anna Nagar" action={<Btn tone="blue" ghost>Run payroll</Btn>}>
      <Kpis><Kpi label="Present" value="18 / 20" color={GREEN} /><Kpi label="Late" value="2" color={AMBER} /><Kpi label="On leave" value="1" color={C.blue600} /></Kpis>
      <Table head={["Staff", "Role", "Check-in", "Status"]} cols="1.3fr 1fr .9fr .9fr"
        rows={staff.map(([n, r, t, s, c]) => [<Box sx={{ display: "flex", alignItems: "center", gap: "6px" }}><Avatar name={n} tone="blue" /><span>{n}</span></Box>,
          <Typography sx={txt(10, 500, C.ink600)}>{r}</Typography>, t, <Pill label={s} color={c} />])} />
    </Page>
  );
}

function AnalyticsScreen() {
  const pts = [22, 30, 26, 42, 38, 55, 50, 66, 60, 74, 70, 86];
  const W = 300, H = 120;
  const line = pts.map((p, i) => `${(i / (pts.length - 1)) * W},${H - (p / 100) * H}`).join(" ");
  return (
    <Page title="Reports" sub="Last 12 months · All branches" action={<Btn tone="blue" ghost>This year <ChevronDown size={12} /></Btn>}>
      <Kpis><Kpi label="Revenue" value="₹14.6L" note="↑ 18%" /><Kpi label="Profit" value="₹2.9L" note="↑ 12%" /><Kpi label="Avg bill" value="₹383" color={C.blue600} /></Kpis>
      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 170px", gap: "10px", flex: 1, minHeight: 0 }}>
        <Panel sx={{ display: "flex", flexDirection: "column" }}>
          <Typography sx={txt(10.5, 700)}>Sales overview</Typography>
          <Box component="svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" sx={{ flex: 1, width: "100%", mt: "6px" }}>
            <defs><linearGradient id="fs-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={C.blue600} stopOpacity=".25" /><stop offset="1" stopColor={C.blue600} stopOpacity="0" /></linearGradient></defs>
            <polygon points={`0,${H} ${line} ${W},${H}`} fill="url(#fs-area)" />
            <polyline points={line} fill="none" stroke={C.blue600} strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </Box>
        </Panel>
        <Panel>
          <Typography sx={{ ...txt(10.5, 700), mb: "6px" }}>Top products</Typography>
          {([["Basmati Rice", 92], ["Sunflower Oil", 74], ["Tea Powder", 61], ["Sugar 1kg", 48]] as const).map(([n, p]) => (
            <Box key={n} sx={{ py: "5px" }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: "3px" }}><Typography sx={txt(9.5, 600)}>{n}</Typography><Typography sx={txt(9.5, 700, C.ink600)}>{p}%</Typography></Box>
              <Bar pct={p} color={C.blue600} />
            </Box>
          ))}
        </Panel>
      </Box>
    </Page>
  );
}

function ChecklistScreen() {
  const tasks: [string, string, string, string][] = [["Unlock & lights on", "Priya R", "Done", GREEN], ["Clean billing counter", "Divya S", "Done", GREEN], ["Count opening cash", "Priya R", "Done", GREEN], ["Check fridge temperature", "Karthik M", "Pending", AMBER], ["Restock front shelf", "Karthik M", "Overdue", RED]];
  return (
    <Page title="Opening checklist" sub="Today · Anna Nagar · 5 tasks" action={<Pill label="3 / 5 done" color={AMBER} />}>
      <Panel sx={{ p: "10px 12px" }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: "6px" }}><Typography sx={txt(10, 700)}>Progress</Typography><Typography sx={txt(10, 700, AMBER)}>60%</Typography></Box>
        <Bar pct={60} color={C.amber500} />
      </Panel>
      <Panel sx={{ p: 0, overflow: "hidden" }}>
        {tasks.map(([t, who, s, c], i) => {
          const done = s === "Done";
          return (
            <Box key={t} sx={{ display: "flex", alignItems: "center", gap: "10px", px: "12px", py: "8px", borderTop: i ? `1px solid ${C.border}` : "none" }}>
              <Box sx={{ width: 16, height: 16, borderRadius: "5px", display: "grid", placeItems: "center", flexShrink: 0, bgcolor: done ? C.amber500 : "transparent", border: done ? "none" : "1.5px solid #cbd2e0" }}>
                {done && <Check size={11} color={C.white} strokeWidth={3} />}
              </Box>
              <Typography sx={{ ...txt(10.5, 600, done ? "#8a93a6" : C.navy900), flex: 1, textDecoration: done ? "line-through" : "none" }}>{t}</Typography>
              <Typography sx={txt(9.5, 500, C.ink600)}>{who}</Typography>
              <Pill label={s} color={c} />
            </Box>
          );
        })}
      </Panel>
    </Page>
  );
}

function SyncScreen() {
  const devices: [typeof Monitor, string, string, string, string][] = [[Monitor, "Counter PC", "Windows · Anna Nagar", "Synced 2s ago", GREEN], [Smartphone, "Owner's phone", "Android", "Synced 5s ago", GREEN], [Tablet, "Billing tablet", "Android · T. Nagar", "Synced 8s ago", GREEN], [Laptop, "Branch laptop", "Web · Velachery", "Offline · 2 bills queued", AMBER]];
  return (
    <Page title="Devices" sub="6 devices · real-time sync" action={<Btn tone="teal" ghost><Bell size={12} />Alerts</Btn>}>
      <Panel sx={{ display: "flex", alignItems: "center", gap: "10px", bgcolor: C.teal50, borderColor: "transparent" }}>
        <CloudCheck size={22} color={C.teal600} />
        <Box sx={{ flex: 1 }}><Typography sx={txt(11.5, 800)}>Everything is up to date</Typography><Typography sx={txt(9.5, 500, C.ink600)}>Bills, stock and customers match on every device</Typography></Box>
        <Pill label="Live" color={GREEN} />
      </Panel>
      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
        {devices.map(([Icon, n, sub, s, c]) => (
          <Panel key={n} sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Box sx={{ width: 34, height: 34, borderRadius: "10px", bgcolor: C.teal50, display: "grid", placeItems: "center", flexShrink: 0 }}><Icon size={16} color={C.teal600} /></Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={txt(11, 700)}>{n}</Typography>
              <Typography sx={txt(9, 500, C.ink600)} noWrap>{sub}</Typography>
              <Typography sx={{ ...txt(9, 700, c), mt: "2px" }}>● {s}</Typography>
            </Box>
          </Panel>
        ))}
      </Box>
    </Page>
  );
}

/** Screens by feature key, with the URL shown in the browser bar. */
export const FEATURE_SCREENS = {
  pos: { url: "billing.zodu.in/pos", Screen: PosScreen },
  gst: { url: "billing.zodu.in/gst", Screen: GstScreen },
  inventory: { url: "billing.zodu.in/inventory", Screen: InventoryScreen },
  locations: { url: "billing.zodu.in/dashboard", Screen: LocationScreen },
  payments: { url: "billing.zodu.in/payments", Screen: PaymentsScreen },
  purchase: { url: "billing.zodu.in/purchases", Screen: PurchaseScreen },
  expense: { url: "billing.zodu.in/expenses", Screen: ExpenseScreen },
  customers: { url: "billing.zodu.in/customers", Screen: CustomerScreen },
  attendance: { url: "billing.zodu.in/attendance", Screen: AttendanceScreen },
  analytics: { url: "billing.zodu.in/reports", Screen: AnalyticsScreen },
  checklist: { url: "billing.zodu.in/checklist", Screen: ChecklistScreen },
  sync: { url: "billing.zodu.in/devices", Screen: SyncScreen },
} as const;
export type FeatureScreenKey = keyof typeof FEATURE_SCREENS;
