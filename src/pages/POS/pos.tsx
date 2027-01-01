import React, { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useForceRefreshProducts, usePosSearch, usePosProducts, posProductsKey } from "./useposproducts";
import { bulkUpsertProducts, type PosProduct } from "./db";
import { useSaveOrder, SALE_TYPE_BY_POS_MODE, type SaveOrderResult } from "./usesaveOrder";
import { useDocSequence, docSequenceQueryKeys, type DocType } from "@pages/Settings/useDocSequenceApi";
import {
  useCustomerSearch,
  type ApiCustomer,
  primaryMobile,
  customerAddress,
  customerShippingAddress,
} from "./usecustomer";
import {
  useHoldOrders,
  useSaveHold,
  useDeleteHold,
  type ApiHold,
  type SaveHoldPayload,
} from "./useholdorders";
import {
  Box, Typography, TextField, Button, IconButton, Table, TableBody,
  TableCell, TableHead, TableRow, TableFooter, Divider, Chip, Paper, InputAdornment,
  Tooltip, Fade, Badge, Dialog, DialogTitle, DialogContent, DialogActions,
  List, ListItem, ListItemText, ListItemSecondaryAction,
  Select, MenuItem, CircularProgress,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import AddShoppingCartIcon    from "@mui/icons-material/AddShoppingCart";
import KeyboardReturnIcon     from "@mui/icons-material/KeyboardReturn";
import DeleteOutlineIcon      from "@mui/icons-material/DeleteOutline";
import PauseCircleOutlineIcon from "@mui/icons-material/PauseCircleOutline";
import SaveIcon               from "@mui/icons-material/Save";
import PrintOutlinedIcon      from "@mui/icons-material/PrintOutlined";
import QrCodeScannerIcon      from "@mui/icons-material/QrCodeScanner";
import AddIcon                from "@mui/icons-material/Add";
import HistoryIcon            from "@mui/icons-material/History";
import AddCircleOutlineIcon   from "@mui/icons-material/AddCircleOutline";
import RemoveIcon             from "@mui/icons-material/Remove";
import PlayArrowIcon          from "@mui/icons-material/PlayArrow";
import CloseIcon              from "@mui/icons-material/Close";
import SearchIcon             from "@mui/icons-material/Search";
import EditIcon               from "@mui/icons-material/Edit";
import CalendarTodayIcon      from "@mui/icons-material/CalendarToday";
import PersonSearchIcon       from "@mui/icons-material/PersonSearch";
import ReceiptLongIcon        from "@mui/icons-material/ReceiptLong";
import RequestQuoteIcon       from "@mui/icons-material/RequestQuote";
import NoteAltOutlinedIcon    from "@mui/icons-material/NoteAltOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import ShareIcon              from "@mui/icons-material/Share";
import QrCode2Icon            from "@mui/icons-material/QrCode2";
import AccountBalanceIcon     from "@mui/icons-material/AccountBalance";
import PaymentsIcon           from "@mui/icons-material/Payments";
import ReceiptIcon            from "@mui/icons-material/Receipt";
import MoreHorizIcon          from "@mui/icons-material/MoreHoriz";
import InfoOutlinedIcon       from "@mui/icons-material/InfoOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import jsPDF                  from "jspdf";
import { renderPaginatedInvoicePdf, renderThermalReceiptPdf } from "@utils/pdfPagination";
import { setUnsavedWork } from "@utils/appUpdate";
import { SALE_DEPENDENT_KEYS, publishSaleSaved } from "@utils/dataSync";
import { numberToWords } from "@utils/numberToWords";
import { useLocation, useNavigate } from "react-router-dom";
import CustomerLedgerDialog   from "../Customer/CustomerLedgerDialog";
import AddNewCustomerDialog   from "@pages/Customer/Addnewcustomerdialog";
import AddItemModal           from "../MenuItemScreen/AddItemModal";
import SuccessToast           from "@components/Common/SuccessToast";
import CameraBarcodeScanner   from "@components/Common/CameraBarcodeScanner";
import { useHardwareScannerListener } from "@components/Common/useHardwareScannerListener";
import { isMobileOrTabletDevice } from "@components/Common/deviceType";
import CameraAltOutlinedIcon  from "@mui/icons-material/CameraAltOutlined";
import {
  fetchSaleDetail,
} from "../SalesHistory/useSaleshistory";
import { flushSync } from "react-dom";
import { InvoicePDFTemplate } from "../SalesHistory/InvoicePDFTemplate";
import { InvoicePDFTemplateModern } from "../SalesHistory/InvoicePDFTemplateModern";
import { InvoicePDFTemplateModern2 } from "../SalesHistory/InvoicePDFTemplateModern2";
import InvoiceCopyActions from "@components/Common/InvoiceCopyActions";
import InsufficientStockDialog, { type InsufficientStockInfo } from "@components/Common/InsufficientStockDialog";
import UpdateItemPriceDialog, { type ItemPriceChange } from "@components/Common/UpdateItemPriceDialog";
import { useEditMenuItem } from "../MenuItemScreen/useMenuItemApi";
import { invoiceCopyMark, invoiceCopyTypesForSale } from "@utils/invoiceCopyTypes";
import { useInvoiceSettingsForSale } from "@hooks/useInvoiceSettingsForSale";
import { useFreshBranchSettings } from "@hooks/useFreshBranchSettings";
import { isProformaSaleType, isQuotationSaleType, saleDocumentLabel } from "@utils/saleType";
import { THERMAL_PRINTABLE_MM, THERMAL_ROLL_MM, printThermalCopies } from "@utils/thermalPrint";
import { ThermalInvoiceTemplate, type ThermalPaperSize } from "../SalesHistory/ThermalInvoiceTemplate";
import { toPaymentTypeLabels } from "@pages/Settings/useInvoiceSettingApi";
import { normalizePosSettings, usePosSettings, type PosTypeLabel } from "@pages/Settings/usePosSettingApi";
import DiscountModal          from "./DiscountModal";
import NoteModal              from "./NotesModal";
import { useAppSelector, useAppDispatch } from "@store/store";
import { BranchId, ZoduId, InvoiceSettingsData, PosSettingsData, setPosSettings } from "@store/slices/userSlice";
import { Download } from "@mui/icons-material";
import CheckCircleIcon        from "@mui/icons-material/CheckCircle";
import CurrencyRupeeIcon      from "@mui/icons-material/CurrencyRupee";
import { runIfSubscribed } from "@utils/subscriptionGuard";
import { useModulePermission } from "@hooks/useModulePermission";
import { localDateStr } from "@utils/localDate";
import SidePanel from "@components/SidePanel";

const INR = (v: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(v);

type CustomerEditDetails = Pick<ApiCustomer,
  | "cust_uuid"
  | "cust_name"
  | "cpy_name"
  | "mobile_no"
  | "email_id"
  | "gst"
  | "address_line1"
  | "address_line2"
  | "city"
  | "state"
  | "pincode"
  | "shipping_address"
  | "same_as_billing_address"
>;

/**
 * A formatted amount that may wrap, but only between digit groups. An ordinary
 * figure fits its cart column on one line; an extreme one such as
 * ₹1,52,53,72,88,08,423.73 breaks after a comma inside its own column instead
 * of running over the column next to it. `<wbr>` adds no characters, so a
 * copied value is unchanged.
 */
function Amount({ value }: { value: string }) {
  const groups = value.split(",");
  return (
    <>
      {groups.map((group, i) => (
        <React.Fragment key={i}>
          {group}
          {i < groups.length - 1 && <>,<wbr /></>}
        </React.Fragment>
      ))}
    </>
  );
}
// Round-half-up to 2 decimals — matches the value the user sees per row, so totals summed
// from these match the sum of the displayed rows instead of drifting from unrounded sums.
const round2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;
const todayStr = () => localDateStr();

// Format YYYY-MM-DD -> "29-JUL-2026"
const formatDateDisplay = (dateString: string | undefined): string => {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-");
  if (!year || !month || !day) return "";
  const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  return `${day}-${monthNames[Number(month) - 1]}-${year}`;
};

// Format date string to YYYY-MM-DD without timezone shift
const formatDateForInput = (dateString: string | undefined): string => {
  if (!dateString) return "";
  const d = new Date(dateString);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const theme = createTheme({
  palette: {
    primary: { main: "#C8102E" },
    background: { default: "#FFFFFF", paper: "#FFFFFF" },
    text: { primary: "#1A1A2E", secondary: "#6B7280" },
  },
  components: {
    MuiButton: { styleOverrides: { root: { textTransform: "none", borderRadius: 8, fontWeight: 600 } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: "1px solid #F0F0F0", padding: "6px 8px" },
        head: {
          fontSize: 12, fontWeight: 700, letterSpacing: "0.02em", color: "#6B7280",
          backgroundColor: "#FAFAFA",
          whiteSpace: "normal", wordBreak: "break-word", overflowWrap: "anywhere", lineHeight: 1.35,
        },
      },
    },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 16 } } },
  },
});

interface LineItem {
  code: string; description: string; qty: number; unitPrice: number; sellPrice: number; uuid: string;
  hsn: string; mrp: number; gstPct: number; taxInclusive: boolean; category?: string; unit?: string;
  discount?: number;
  discountPct?: number;
  itemDescription?: string;
  editingQty?: boolean; editingPrice?: boolean; editingDiscount?: boolean;
  qtyDraft?: string; priceDraft?: string; discountDraft?: string;
}
interface Customer { id: string | null; name: string; mobile: string; address: string; gstin: string; shippingAddress: string; sameAsBillingAddress: boolean; }
const EMPTY_CUSTOMER: Customer = { id: null, name: "", mobile: "", address: "", gstin: "", shippingAddress: "", sameAsBillingAddress: true };
interface SavedOrderSnapshot {
  result: SaveOrderResult;
  customer: Customer;
  // POS mode at save-time — the print data needs it to title the document
  // "QUOTATION", and posMode can change before the user hits Print.
  saleType: string;
  // Vehicle number for the transport copy — not persisted by the backend yet,
  // so it is captured here and merged into the print data below.
  vehicleNo: string;
  // The typed document number and the buyer's PO reference, captured the same
  // way and for the same reason — the print data needs them whether or not the
  // save response echoes them back.
  invoiceNo: string;
  poNumber: string;
  poDate: string;
  // Manually-typed item descriptions aren't persisted by the backend yet, so
  // they're captured here (keyed by item code) at save-time and merged back
  // into the print data below rather than round-tripped through the API.
  descriptions: Record<string, string>;
}
interface HeldOrder {
  id: string;
  label: string;
  items: LineItem[];
  discount: string;
  discountPct: string;
  customer: Customer;
  time: Date;
  totalAmount: number;
}
type PosMode = "SALE" | "QUOTATION" | "PROFORMA";

// POS tabs come from the sale types enabled in Settings → POS Settings.
// Those labels ("Invoice" | "Quotation" | "Proforma") are what that API stores;
// PosMode is what this screen and the orders API speak, so the two are mapped
// here rather than passing labels around.
const POS_MODE_BY_TYPE: Record<PosTypeLabel, PosMode> = {
  Invoice: "SALE",
  Quotation: "QUOTATION",
  Proforma: "PROFORMA",
};
// Which of the retail service's counters each tab numbers from.
const DOC_TYPE_BY_POS_MODE: Record<PosMode, DocType> = {
  SALE: "INV",
  QUOTATION: "QUO",
  PROFORMA: "PRO",
};
const POS_TYPE_BY_MODE: Record<PosMode, PosTypeLabel> = {
  SALE: "Invoice",
  QUOTATION: "Quotation",
  PROFORMA: "Proforma",
};

// One accent per sale type so the cashier can tell at a glance which document
// they are building: the house red for an invoice, blue for a quotation and a
// light green for a proforma.
const POS_MODE_THEME: Record<PosMode, {
  accent: string;       // tab fill, chip border and text
  accentHover: string;  // hover state for solid accent buttons
  tint: string;         // faint row background (highlighted suggestion)
  chipBg: string;       // date chip fill
  totalBg: string;
  totalBorder: string;
  totalText: string;
  shadow: string;       // glow under the primary action button
  focusRing: string;    // ring around the focused panel
}> = {
  SALE: {
    accent: "#C8102E", accentHover: "#A50D26", tint: "#FFF7F8", chipBg: "#FEE2E2",
    totalBg: "#DCFCE7", totalBorder: "#86EFAC", totalText: "#16A34A",
    shadow: "rgba(200,16,46,0.35)", focusRing: "rgba(200,16,46,0.08)",
  },
  QUOTATION: {
    accent: "#1D4ED8", accentHover: "#1E40AF", tint: "#EFF6FF", chipBg: "#DBEAFE",
    totalBg: "#EFF6FF", totalBorder: "#BFDBFE", totalText: "#1D4ED8",
    shadow: "rgba(29,78,216,0.35)", focusRing: "rgba(29,78,216,0.08)",
  },
  PROFORMA: {
    accent: "#2FA36B", accentHover: "#26895A", tint: "#F0FDF6", chipBg: "#D9F7E7",
    totalBg: "#F0FDF6", totalBorder: "#A7E8C6", totalText: "#2FA36B",
    shadow: "rgba(47,163,107,0.35)", focusRing: "rgba(47,163,107,0.10)",
  },
};

/** `sale_type` as stored on an order ("retail" | "quotation" | "proforma", plus
 *  the older short "q" / "p" forms) back to the tab it belongs on. */
function saleTypeToPosMode(saleType: string | null | undefined): PosMode {
  if (isQuotationSaleType(saleType)) return "QUOTATION";
  if (isProformaSaleType(saleType)) return "PROFORMA";
  return "SALE";
}
/**
 * Cart table columns, shared by the scrolling body table and the pinned totals
 * row so the two can never drift apart. Three kinds, so each column grows only
 * if its content can use the room:
 *
 *   px      — content of fixed size: the accent bar, the qty stepper, the
 *             discount input and the remove button. A wider screen gives them
 *             nothing they could use.
 *   %       — the rupee columns, which widen with the table so large figures
 *             keep breathing room.
 *   "auto"  — DESCRIPTION alone, which takes whatever is left. It is the one
 *             column whose content (name, category, a note field) benefits
 *             from every extra pixel.
 *
 * A percentage column would otherwise fall under a rupee value's floor on a
 * narrow screen (₹2,25,000.00 at 13px needs ~88px plus 16px of cell padding),
 * so the table never renders narrower than CART_TABLE_MIN_WIDTH: the
 * percentages are sized so every column meets its floor at exactly that width,
 * leaving DESCRIPTION ~127px there, and below it the table scrolls sideways
 * rather than squeezing. Below `md` the screen renders cards instead.
 */
const CART_TABLE_MIN_WIDTH = 920;

const CART_COL_WIDTHS: (number | string)[] = [
  4,       // active-row accent bar
  "10%",   // ITEM ID — one line; longer ids ellipsize, full value on hover
  "auto",  // DESCRIPTION — everything the other columns don't claim
  "10.5%", // TAX AMT (GST %)
  150,     // QTY stepper — − [input sized to its digits] +
  "11.8%", // RATE input
  "11.8%", // UNIT PRICE
  80,      // DISC % input — only ever a short input or "—"
  "12.3%", // TOTAL
  40,      // remove button
];

function CartColGroup() {
  return (
    <colgroup>
      {CART_COL_WIDTHS.map((width, i) => (
        <col key={i} style={{ width: typeof width === "number" ? `${width}px` : width }} />
      ))}
    </colgroup>
  );
}

/**
 * Scrollbar styling for the cart body, and for the totals row under it. The
 * totals row never scrolls, but it reserves the same gutter (`stable`), so its
 * columns end exactly where the body's do whether or not the list overflows.
 */
const cartScrollbarSx = {
  scrollbarGutter: "stable",
  scrollbarWidth: "thin",
  scrollbarColor: "#ea9999 #F3F4F6",
  "&::-webkit-scrollbar": { width: "8px", height: "8px" },
  "&::-webkit-scrollbar-track": { backgroundColor: "#F3F4F6", borderRadius: "4px" },
  "&::-webkit-scrollbar-thumb": { backgroundColor: "#ea9999", borderRadius: "4px", "&:hover": { backgroundColor: "#A50D26" } },
} as const;

type Zone = "SEARCH" | "CUSTOMER" | "TABLE" | "FOOTER";
type SearchFocus = "CODE";
type FooterFocus = "DISCOUNT_PCT" | "DISCOUNT_AMT" | "PAYMENT_TYPE" | "REF_NO" | "RECEIVED" | "SAVE";
type PaymentType = "Cash" | "UPI" | "Cheque" | "Bank Transfer" | "Others";

// Falls back to the original hardcoded four for branches whose settings predate the field.
const DEFAULT_ENABLED_PAYMENT_TYPES: PaymentType[] = ["Cash", "UPI", "Bank Transfer", "Others"];
const PAYMENT_TYPE_ICON: Record<PaymentType, typeof QrCode2Icon> = {
  Cash: PaymentsIcon,
  UPI: QrCode2Icon,
  Cheque: ReceiptIcon,
  "Bank Transfer": AccountBalanceIcon,
  Others: MoreHorizIcon,
};

// `payment_types` is an array of canonical labels (set in POS settings' "Payment Types"
// chip picker) controlling which payment chips appear at checkout. Falls back to the
// original hardcoded four when unset, so existing branches keep their current behavior.
function getEnabledPaymentTypes(raw: unknown): PaymentType[] {
  const labels = toPaymentTypeLabels(raw);
  return labels.length > 0 ? labels : DEFAULT_ENABLED_PAYMENT_TYPES;
}

function toLineItem(p: PosProduct): LineItem {
  const grossPrice = Number(p.sell_price) || 0;
  const gstPct = Number(p.gst_tax) || 0;
  const taxInclusive = p.tax_inclusive === true || (p.tax_inclusive as unknown) === 1;
  const unitPrice = taxInclusive && gstPct > 0 ? grossPrice / (1 + gstPct / 100) : grossPrice;
  return {
    uuid: p.item_uuid, code: p.item_id, description: p.item_name,
    qty: 1, unitPrice, sellPrice: grossPrice, taxInclusive,
    hsn: p.hsn_code ?? "", mrp: Number(p.mrp) || grossPrice,
    gstPct, category: p.category_name ?? "", unit: p.unit || "NOS", discount: 0,
    // Seed from the menu item's own description — snapshotted at add-to-cart
    // time so the invoice shows the text current when this line was billed.
    // The cashier can still edit it per line before checkout.
    itemDescription: p.description ?? "",
  };
}

// Settings' default_payment_method ("Cash" | "Card" | "UPI" | "Bank Transfer") doesn't have a
// "Card" equivalent among POS's payment tiles, so it falls back to "Others".
function toPosPaymentType(method: string | undefined): PaymentType {
  if (method === "Cash" || method === "UPI" || method === "Bank Transfer") return method;
  return "Others";
}

// printer_inch is stored as "3 Inch" / "4 Inch" / "5 Inch"; PaperSize only accepts "3" | "4" | "5".
function toThermalPaperSize(printerInch: string | undefined): ThermalPaperSize {
  if (printerInch?.startsWith("2")) return "2";
  if (printerInch?.startsWith("4")) return "4";
  if (printerInch?.startsWith("5")) return "5";
  return "3";
}

function addDaysToDate(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function paymentStatus(grand: number, received: number) {
  if (received <= 0) return { label: "UNPAID", color: "#DC2626" };
  if (received < grand - 0.01) return { label: "PARTIAL", color: "#D97706" };
  if (received > grand + 0.01) return { label: "EXCESS", color: "#2563EB" };
  return { label: "FULL PAYMENT", color: "#16A34A" };
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <Box component="span" sx={{ display: "inline-flex", alignItems: "center", justifyContent: "center", bgcolor: "#D3D3D3", border: "1px solid #D3D3D3", borderRadius: "4px", px: 0.6, py: 0.1, minWidth: 18 }}>
      <Typography sx={{ fontSize: 9, fontWeight: 700, color: "#696969", lineHeight: 1.4 }}>{children}</Typography>
    </Box>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, index)}
      <Box component="span" sx={{ bgcolor: "#FEF08A", borderRadius: 0.4, px: 0.2, fontWeight: 800 }}>
        {text.slice(index, index + query.length)}
      </Box>
      {text.slice(index + query.length)}
    </>
  );
}

const CAT_COLOR: Record<string, string> = { Beans: "#92400E", Drinks: "#1D4ED8", Equipment: "#065F46", Accessories: "#5B21B6", Milk: "#9D174D", Syrups: "#B45309" };

export default function RetailPOS() {
  // No QueryClientProvider here on purpose: POS shares the app-wide cache from
  // main.tsx, so saving a sale can invalidate the Dashboard and Sales History.
  return <RetailPOSInner />;
}

function RetailPOSInner() {
  const dispatch = useAppDispatch();
  // Invoice Type / template as set now — including a change made on mobile.
  useFreshBranchSettings(true);
  const queryClient = useQueryClient();
  const zoduId   = useAppSelector(ZoduId);
  const branchId = useAppSelector(BranchId);
  const invoiceSettings = useAppSelector(InvoiceSettingsData);
  // Sale types this branch offers, and the one POS opens on. The Redux copy is
  // only filled at branch-select, so a branch selected before these settings
  // existed — or one whose settings changed since — would show a stale tab row;
  // the query is the source of truth and Redux is the instant-render fallback
  // while it loads. normalizePosSettings guarantees a non-empty list whose
  // default is one of its members, even for a branch with no POS row yet.
  const storedPosSettings = useAppSelector(PosSettingsData);
  const { data: fetchedPosSettings } = usePosSettings();
  const posSettings = useMemo(
    () => normalizePosSettings(fetchedPosSettings ?? storedPosSettings),
    [fetchedPosSettings, storedPosSettings],
  );
  const { pos_types: enabledPosTypes, default_pos_type: defaultPosType } = posSettings;
  useEffect(() => {
    if (!fetchedPosSettings) return;
    const stored = normalizePosSettings(storedPosSettings);
    if (
      stored.default_pos_type === fetchedPosSettings.default_pos_type &&
      stored.pos_types.join() === fetchedPosSettings.pos_types.join()
    ) return;
    dispatch(setPosSettings(fetchedPosSettings));
  }, [fetchedPosSettings, storedPosSettings, dispatch]);

  // The default type leads the tab row as well as being the one POS opens on —
  // it is the branch's everyday document, so it reads first. The rest follow in
  // their canonical order (Invoice, Quotation, Proforma).
  const orderedPosTypes = useMemo(
    () => [defaultPosType, ...enabledPosTypes.filter((type) => type !== defaultPosType)],
    [enabledPosTypes, defaultPosType],
  );
  const enabledPaymentTypes = useMemo(
    () => getEnabledPaymentTypes(invoiceSettings?.payment_types),
    [invoiceSettings?.payment_types]
  );
  // Camera scanning only makes sense on a phone/tablet's own camera — desktop/laptop
  // relies on a hardware USB/Bluetooth scanner instead, so the camera button is hidden there.
  const isMobileOrTablet = useMemo(() => isMobileOrTabletDevice(), []);
  // Below `md` (phone/tablet-portrait widths) the order list renders as stacked
  // cards instead of the 11-column table — a horizontally-scrolling table doesn't
  // work well on touch, and the qty/rate/discount edit inputs need real room.
  // `md` and up (small laptops included) keeps the table — plenty of width once
  // this section is no longer sharing space with a sidebar. `useMediaQuery` (not
  // just an sx breakpoint) because the two layouts mount different DOM/controls —
  // CSS-hiding one instead of the other would double up the qty/price/discount
  // TextField refs.
  const isCompactTable = useMediaQuery(theme.breakpoints.down("md"));

  const [codeInput, setCodeInput] = useState("");
  const { results: suggestions, isLoading: catalogueLoading, total: catalogueTotal } = usePosSearch(branchId, codeInput, zoduId);
  // Full cached catalogue (same query as usePosSearch's, shared via react-query cache) — used for
  // exact barcode/item_id lookups on scan, independent of whatever's currently typed in the search box.
  const { data: allProducts = [] } = usePosProducts(branchId, zoduId);
  const forceRefresh = useForceRefreshProducts(branchId, zoduId);

  const location        = useLocation();
  const navigate        = useNavigate();
  const query           = new URLSearchParams(location.search);
  // Reopening a saved document: the list links here with its sale_uuid, which
  // is what the detail endpoint takes. (Old `?saleId=INV-228` links are ignored
  // rather than sent to an endpoint that no longer accepts a display id.)
  const saleUuidFromUrl = query.get("saleUuid");
  const saleTypeFromUrl = query.get("saleType");
  // "Convert Invoice" on a quotation: the normal edit flow, opened on the Invoice tab.
  const convertToInvoice = query.get("convertTo") === "invoice";

  const [posMode,        setPosMode]        = useState<PosMode>(() => POS_MODE_BY_TYPE[defaultPosType]);
  // Set once the cashier picks a tab — their choice then outranks a default
  // that only arrives with the settings response.
  const posModeTouchedRef = useRef(false);
  const [items,          setItems]          = useState<LineItem[]>([]);
  const [discount,       setDiscount]       = useState("0");
  const [discountPct,    setDiscountPct]    = useState("0");
  const [gstMode,        setGstMode]        = useState<"after" | "before">("before"); // retail discounts apply before GST
  const [referenceNo,    setReferenceNo]    = useState("");
  const [vehicleNo,      setVehicleNo]      = useState("");
  const [receivedAmount, setReceivedAmount] = useState("");
  const [paymentType,    setPaymentType]    = useState<PaymentType>("Cash");
  const [printEnabled,   setPrintEnabled]   = useState(true);
  // While printing, the receipt is drawn for the roll the chosen printer takes
  // (see printThermalCopies) rather than the width Invoice Settings names.
  const [printPaperSize, setPrintPaperSize] = useState<ThermalPaperSize | null>(null);
  // Only branches that sell against buyer purchase orders collect the PO
  // reference, so the two fields are off unless POS settings ask for them.
  // A PO answers an invoice, never a quotation or proforma — those are what the
  // buyer raises their PO against — so they never ask for one.
  const showPurchaseOrder = posSettings.purchase_order_enabled === true && posMode === "SALE";
  // Parking a bill is a counter workflow some branches don't want offered at
  // all. Off hides the buttons, the F9 shortcut and the recall dialog alike —
  // a branch that has never saved the setting keeps them, as it always had.
  const holdEnabled = posSettings.hold_enabled !== false;
  // Vehicle No and the per-line Item Description are each shown only when POS
  // settings enable them; a branch that never saved either keeps both, as it
  // always had. A quotation ships nothing, so it never asks for a vehicle number.
  const showVehicleNo = posSettings.vehicle_no_enabled !== false && posMode !== "QUOTATION";
  const showItemDescription = posSettings.item_description_enabled !== false;
  const [invoiceDate,    setInvoiceDate]    = useState(todayStr());
  // True once the cashier picks a date by hand — the midnight rollover then leaves it be.
  const invoiceDatePickedRef = useRef(false);
  const [dueDate,        setDueDate]        = useState("");
  // Buyer's purchase-order reference. B2B customers quote their own PO on the
  // invoice they pay against, so both are free-form and always optional.
  const [poNumber,       setPoNumber]       = useState("");
  const [poDate,         setPoDate]         = useState("");
  // Manual override for the running number — digits only, because that is what
  // the create endpoint takes. Untouched, the server assigns the next number
  // itself and this stays empty. `invoiceNoTouched` is what tells the two
  // apart; `invoiceNoEditing` only controls whether the field is writable.
  const [invoiceNo,      setInvoiceNo]      = useState("");
  const [invoiceNoTouched, setInvoiceNoTouched] = useState(false);
  const [invoiceNoEditing, setInvoiceNoEditing] = useState(false);
  // The number an already-saved document carries, shown read-only when one is
  // reopened for editing — the update endpoint cannot renumber a sale.
  const [loadedSaleNo,   setLoadedSaleNo]   = useState("");
  // The tab the reopened document was saved under, so converting it can be told apart from editing it.
  const [loadedSaleMode, setLoadedSaleMode] = useState<PosMode | null>(null);
  const [orderNote,      setOrderNote]      = useState("");
  const [customer,       setCustomer]       = useState<Customer>(EMPTY_CUSTOMER);
  const [selectedApiCustomer, setSelectedApiCustomer] = useState<CustomerEditDetails | null>(null);
  const [customerSuggestionsOpen, setCustomerSuggestionsOpen] = useState(false);
  const [customerLedgerOpen,      setCustomerLedgerOpen]      = useState(false);
  const [addCustomerOpen,         setAddCustomerOpen]         = useState(false);
  const [addItemOpen,             setAddItemOpen]             = useState(false);
  const [cameraScanOpen,          setCameraScanOpen]          = useState(false);
  const [previewOpen,             setPreviewOpen]             = useState(false);
  const [scanMsg,                 setScanMsg]                 = useState("");
  const [toastSeverity,           setToastSeverity]           = useState<'success' | 'error'>('success');
  const [downloadLoading,         setDownloadLoading]         = useState(false);
  // Copy marking the hidden print templates are currently rendering — driven
  // synchronously at capture time (see generatePdfForCopies).
  const [renderCopyType,          setRenderCopyType]          = useState<string | null>(null);
  const [shareLoading,            setShareLoading]            = useState(false);
  const [printLoading,            setPrintLoading]            = useState(false);
  const [savedOrderSnapshot,      setSavedOrderSnapshot]      = useState<SavedOrderSnapshot | null>(null);
  const [flashRow,       setFlashRow]       = useState<string | null>(null);
  const [saleId,         setSaleId]         = useState<string | null>(null);
  // Billing role access: creating a document needs create, re-saving a loaded one needs edit
  const { canCreate: canCreateBill } = useModulePermission("Billing");
  // Editing a saved document is granted under Sales History (Roles offer Billing only
  // Read/Create) — the same permission that shows the edit button that opens it here.
  const { canEdit: canEditBill } = useModulePermission("Sales History");
  // Adding/editing a customer from the billing screen follows the Customer Management role access
  const { canCreate: canCreateCustomer, canEdit: canEditCustomer } = useModulePermission("Customer Management");

  const [discountModalOpen, setDiscountModalOpen] = useState(false);
  const [noteModalOpen,     setNoteModalOpen]     = useState(false);
  // Purely visual toggle for the "Ship to same as Billing" checkbox in the redesigned
  // Bill To / Ship To cards — there is no separate shipping-address field in existing
  // state/API, so this only controls which label the Ship To card mirrors.
  const [shipSameAsBilling, setShipSameAsBilling] = useState(true);

  const { results: customerResults, loading: customerLoading, search: searchCustomers, clear: clearCustomerResults } = useCustomerSearch(zoduId, branchId);

  const [zone,                 setZone]                 = useState<Zone>("SEARCH");
  const [searchFocus,          setSearchFocus]          = useState<SearchFocus>("CODE");
  const [activeRowIdx,         setActiveRowIdx]         = useState(-1);
  const [footerFocus,          setFooterFocus]          = useState<FooterFocus>("DISCOUNT_PCT");
  const [suggestionIdx,        setSuggestionIdx]        = useState(-1);
  const [customerSuggestionIdx,setCustomerSuggestionIdx]= useState(-1);
  const [showSuggestions,      setShowSuggestions]      = useState(false);
  // Free-typed search query for the Customer panel — kept separate from `customer.name`
  // so Bill To / Ship To only reflect an actually-selected customer, not each keystroke.
  const [customerQuery,        setCustomerQuery]        = useState("");
  const [holdDialogOpen,       setHoldDialogOpen]       = useState(false);
  const [receivedDirty, setReceivedDirty] = useState(false);

const {
  data: serverHolds = [],
  isLoading: holdsLoading,
  refetch: refetchHolds,
} = useHoldOrders(zoduId, branchId, holdEnabled);

  const { mutateAsync: saveHoldApi, isPending: holdSaving } = useSaveHold(zoduId, branchId);
  const { mutateAsync: deleteHoldApi }                       = useDeleteHold(zoduId, branchId);
  const { saveOrder, saving, updateOrder }                   = useSaveOrder();

  // ─── ALL computed totals — declared BEFORE any useCallback that uses them ───
  const subtotal          = useMemo(() => items.reduce((s, i) => s + round2(i.qty * i.unitPrice), 0), [items]);
  const itemDiscountTotal = useMemo(() => items.reduce((s, i) => s + (i.discount ?? 0), 0), [items]);

  // Undiscounted GST — the tax on the full taxable value, before any order-level discount is applied.
  // Each item's GST is rounded to 2dp first (matching its displayed value), then summed.
  const grossGstAmount = useMemo(() => {
    if (subtotal === 0) return 0;
    return items.reduce((s, i) => s + round2(i.qty * i.unitPrice * i.gstPct / 100), 0);
  }, [items, subtotal]);

  const discountFlatAmt = parseFloat(discount) || 0;
  const discountPctVal  = parseFloat(discountPct) || 0;

  // "Before GST": % is taken on the taxable value, so GST is recomputed on the discounted base.
  // "After GST": % is taken on the GST-inclusive total (subtotal + GST), matching how the discount reads on the bill.
  const discountPctAmt = gstMode === "before"
    ? subtotal * discountPctVal / 100
    : (subtotal + grossGstAmount) * discountPctVal / 100;
  // Percentage and flat are the same single discount shown two ways (kept in
  // sync in the modal), not two discounts stacked — mirrors the discount_type
  // exclusivity already enforced when the order is saved (see discount_type below).
  const orderDiscountAmt = discountPctVal > 0 ? discountPctAmt : discountFlatAmt;

  const gstAmount = useMemo(() => {
    if (subtotal === 0) return 0;
    if (gstMode === "before") {
      return items.reduce((s, i) => {
        const itemBase     = i.qty * i.unitPrice;
        const itemDiscount = orderDiscountAmt * (itemBase / subtotal);
        return s + round2(Math.max(0, itemBase - itemDiscount) * i.gstPct / 100);
      }, 0);
    }
    return grossGstAmount;
  }, [items, orderDiscountAmt, gstMode, subtotal, grossGstAmount]);

  const grandTotalRaw = useMemo(() => {
    if (gstMode === "before") {
      return Math.max(0, (subtotal - orderDiscountAmt) + gstAmount - itemDiscountTotal);
    } else {
      return Math.max(0, subtotal + gstAmount - orderDiscountAmt - itemDiscountTotal);
    }
  }, [subtotal, gstAmount, orderDiscountAmt, itemDiscountTotal, gstMode]);

  const roundoffValue = Math.round(grandTotalRaw) - grandTotalRaw;
  const grandTotal    = Math.round(grandTotalRaw);
  const received      = parseFloat(receivedAmount) || 0;
  const totalUnits    = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);
  // Quotations and proformas are both non-binding documents: no payment is
  // taken, so POS hides the payment fields and the hold controls for either.
  const isNonSaleDoc   = posMode !== "SALE";
  const posTypeLabel   = POS_TYPE_BY_MODE[posMode];
  const modeTheme      = POS_MODE_THEME[posMode];
  const status        = paymentStatus(grandTotal, received);
  // True only when the customer still owes something on a real sale. A paid-up
  // bill (or an overpaid one) has no balance and no due date, so both rows drop
  // out of the sidebar rather than sitting there reading zero.
  const hasBalanceDue = !isNonSaleDoc && received < grandTotal - 0.01;

  // The id the next document will actually be issued under, straight from the
  // branch's counter. The server owns the whole string — prefix, separator,
  // running number, suffix — so nothing here rebuilds or parses it; a format
  // change on the backend needs no change on this screen.
  //
  // The read is free of side effects: it neither reserves the number nor
  // advances the counter, so a sale abandoned mid-cart burns nothing, and
  // another till on the same branch may take this number first. That is why it
  // is labelled "Next", and why it is refetched after every save.
  // Saving a reopened quotation as an invoice issues it a fresh invoice number
  // (the update endpoint numbers it from the invoice counter), so for that case
  // the row forecasts the next invoice number instead of showing the quotation's.
  const isConvertingQuotation = !!saleId && loadedSaleMode === "QUOTATION" && posMode === "SALE";
  // Re-saving a loaded document needs Sales History edit access — except converting a
  // quotation, which issues a brand-new invoice and so needs create access.
  const canSave = saleId && !isConvertingQuotation ? canEditBill : canCreateBill;
  const { data: docSequence } = useDocSequence(DOC_TYPE_BY_POS_MODE[posMode], !saleId || isConvertingQuotation);

  /**
   * The prefix and suffix the active tab numbers under. Each sale type has its
   * own pair, and they come from two different endpoints: only the invoice
   * *prefix* is an invoice-settings field — every suffix, and the quotation and
   * proforma prefixes, are stored with the POS settings.
   */
  const activeAffixes = useMemo(() => {
    const pick = (text: string | null | undefined, enabled: boolean | undefined) => {
      const value = text?.trim() || "";
      // A missing flag means the row predates the toggles, where an affix
      // applied whenever it had text.
      return (enabled ?? !!value) && value ? value : "";
    };
    if (posMode === "QUOTATION") {
      return {
        prefix: pick(posSettings.quotation_prefix, posSettings.quotation_prefix_enabled),
        suffix: pick(posSettings.quotation_suffix, posSettings.quotation_suffix_enabled),
      };
    }
    if (posMode === "PROFORMA") {
      return {
        prefix: pick(posSettings.proforma_prefix, posSettings.proforma_prefix_enabled),
        suffix: pick(posSettings.proforma_suffix, posSettings.proforma_suffix_enabled),
      };
    }
    return {
      prefix: pick(invoiceSettings?.invoice_prefix, invoiceSettings?.invoice_prefix_enabled),
      suffix: pick(posSettings.invoice_suffix, posSettings.invoice_suffix_enabled),
    };
  }, [posMode, posSettings, invoiceSettings?.invoice_prefix, invoiceSettings?.invoice_prefix_enabled]);

  /**
   * Dresses a running number in the active tab's affixes for display.
   *
   * Joined with nothing between: any separator is part of the affix the user
   * typed in Settings, so "/26-27" and "-26-27" and "26-27" all render exactly
   * as entered rather than picking up a dash this code chose for them.
   *
   * The server composes `next_id` itself, but only as far as it has caught up:
   * it applies the prefix and does not yet apply any suffix. So each affix is
   * added only when it is not already there — which keeps this correct whether
   * or not the backend is doing the same work, and stops a prefix appearing
   * twice the day it starts applying suffixes too.
   */
  const withAffixes = useCallback((base: string) => {
    if (!base) return "";
    let id = base;
    const { prefix, suffix } = activeAffixes;
    if (suffix && !id.endsWith(suffix)) id = `${id}${suffix}`;
    if (prefix && !id.startsWith(prefix)) id = `${prefix}${id}`;
    return id;
  }, [activeAffixes]);

  /**
   * How wide the running number prints — 3 for "006/Q26-27", 0 for "INV-145".
   * The counter carries no pad-width field, so it is read back off the id the
   * server composed: strip the affixes this tab adds, then take the digit run
   * that spells out `next_seq`. Falls back to 0, i.e. leave numbers as typed.
   */
  const seqPadWidth = useMemo(() => {
    const seq = docSequence?.next_seq;
    const id = docSequence?.next_id;
    if (!seq || !id) return 0;
    const { prefix, suffix } = activeAffixes;
    let body = id;
    if (prefix && body.startsWith(prefix)) body = body.slice(prefix.length);
    if (suffix && body.endsWith(suffix)) body = body.slice(0, -suffix.length);
    const run = body.match(/\d+/g)?.find((digits) => parseInt(digits, 10) === seq);
    return run ? run.length : 0;
  }, [docSequence?.next_seq, docSequence?.next_id, activeAffixes]);

  /**
   * A running number written the way the counter prints it, so the field and
   * the preview never disagree about the same document ("6" vs "006"). Leading
   * zeros are cosmetic — everything downstream parses with radix 10.
   */
  const padSeq = useCallback(
    (n: number | string) => String(n).padStart(seqPadWidth, "0"),
    [seqPadWidth],
  );

  // Only a new document can be numbered by hand — the update endpoint takes no
  // override, and a saved sale already has its id.
  const canOverrideNumber = !saleId;

  /** The override as the API wants it: a positive integer, or null for auto. */
  const invoiceNoOverride = useMemo(() => {
    if (!canOverrideNumber || !invoiceNoTouched) return null;
    const n = parseInt(invoiceNo, 10);
    return Number.isInteger(n) && n > 0 ? n : null;
  }, [canOverrideNumber, invoiceNoTouched, invoiceNo]);

  // What a typed override will actually be issued as — the field itself holds
  // bare digits while it is being typed, because that is all the create
  // endpoint takes.
  const overridePreview = invoiceNoOverride ? withAffixes(padSeq(invoiceNoOverride)) : "";

  /**
   * What the number row shows:
   *   editing a saved sale → its own id, read-only (except a quotation being
   *                          converted, which forecasts its new invoice id below)
   *   mid-edit             → the bare digits being typed, since the field only
   *                          accepts the running number
   *   edited, done         → those digits dressed in the tab's prefix and
   *                          suffix, so a renumbered document reads the same
   *                          way as an auto-numbered one
   *   otherwise            → the counter's next id, e.g. "INV/228"
   */
  const displayInvoiceNo = saleId && !isConvertingQuotation
    ? loadedSaleNo
    : invoiceNoEditing ? invoiceNo
    : invoiceNoTouched ? (overridePreview || invoiceNo)
    : withAffixes(docSequence?.next_id ?? "");

  // The row is named for the document either way. Untouched it is still only
  // the counter's forecast — another till can take the number first — but the
  // label stays "Invoice No" / "Quotation No" / "Proforma No" rather than
  // switching wording under the cashier mid-sale.
  const invoiceNoLabel = `${posTypeLabel} No`;

  // Mid-edit the value is only the digits, so the tab's prefix and suffix are
  // drawn around them as fixed text — the cashier still sees "MA/" + "229"
  // rather than a bare number that looks like a different kind of id. Same
  // size and weight as the field so the two halves read as one string.
  const affixAdornmentSx = {
    fontSize: 12.5, fontWeight: 700, letterSpacing: "0.02em",
    color: "#9CA3AF", whiteSpace: "nowrap",
  } as const;
  // The input shrinks to its digits while editing, so the affixes sit flush
  // against them instead of at the far edges of the box. The field sets
  // tabular figures, so every digit is exactly `ch` wide (plus the spacing).
  const invoiceNoDigits = Math.max(invoiceNo.length, 1);
  const invoiceNoEditWidth = `calc(${invoiceNoDigits}ch + ${invoiceNoDigits * 0.02}em + 2px)`;
  // ────────────────────────────────────────────────────────────────────────────

  const [saveResult, setSaveResult] = useState<{
    open: boolean; success: boolean; message: string;
    invoiceNo?: string; grandTotal?: number; change?: number; saleId?: string;
    /** Where closing the dialog goes — a quotation converted from Sales History returns there. */
    returnTo?: string;
  } | null>(null);

  const codeRef           = useRef<HTMLInputElement>(null);
  const customerNameRef   = useRef<HTMLInputElement>(null);
  const discountPctRef    = useRef<HTMLInputElement>(null);
  const discountAmtRef    = useRef<HTMLInputElement>(null);
  const refNoRef          = useRef<HTMLInputElement>(null);
  const receivedRef       = useRef<HTMLInputElement>(null);
  const dueDateInputRef   = useRef<HTMLInputElement | null>(null);
  const poDateInputRef    = useRef<HTMLInputElement | null>(null);
  const invoiceNoInputRef = useRef<HTMLInputElement | null>(null);
  const tableBodyRef      = useRef<HTMLTableSectionElement>(null);
  const qtyRefs           = useRef<Record<string, HTMLInputElement | null>>({});
  const priceRefs         = useRef<Record<string, HTMLInputElement | null>>({});
  const discountRefs      = useRef<Record<string, HTMLInputElement | null>>({});
  const editCancelledRef       = useRef(false);
  const inputRef               = useRef<HTMLInputElement | null>(null);
  const pdfRef                 = useRef<HTMLDivElement | null>(null);
  const thermalRef             = useRef<HTMLDivElement | null>(null);
  const suggestionListRef      = useRef<HTMLDivElement | null>(null);
  const customerSuggestionListRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => { forceRefresh(); }, []);

  /** A catalogue item's uuid by its item_id ("" when the catalogue has no such item). */
  const catalogueUuid = useCallback(
    (code: string) => allProducts.find(p => p.item_id === code)?.item_uuid ?? "",
    [allProducts],
  );

  // Lines loaded from a saved sale take their uuid from the detail endpoint's catalogue
  // join, which can come back null; fill those in once the catalogue is available.
  // Only updates when a missing uuid can actually be resolved, so it never loops.
  const hasUnlinkedLine = items.some(i => !i.uuid);
  useEffect(() => {
    if (!hasUnlinkedLine || !allProducts.length) return;
    setItems(prev => (prev.some(i => !i.uuid && catalogueUuid(i.code))
      ? prev.map(i => (i.uuid ? i : { ...i, uuid: catalogueUuid(i.code) }))
      : prev));
  }, [hasUnlinkedLine, items.length, allProducts, catalogueUuid]);
  useEffect(() => { codeRef.current?.focus(); }, []);
  useEffect(() => {
    setSaleId(saleUuidFromUrl);
    if (saleTypeFromUrl) setPosMode(saleTypeToPosMode(saleTypeFromUrl));
  }, [saleUuidFromUrl, saleTypeFromUrl]);

  // Open on the branch's default sale type, and never sit on a tab that has
  // since been turned off in Settings. Reopening a saved document is exempt —
  // its own type wins, and the loader below sets it.
  useEffect(() => {
    if (saleId) return;
    // Settings arrive after first paint, so the default has to be applied when
    // it lands — but only until the cashier picks a tab themselves, after which
    // the only correction is off a type that no longer exists.
    if (!posModeTouchedRef.current) {
      setPosMode(POS_MODE_BY_TYPE[defaultPosType]);
      return;
    }
    setPosMode((prev) => (enabledPosTypes.includes(POS_TYPE_BY_MODE[prev]) ? prev : POS_MODE_BY_TYPE[defaultPosType]));
  }, [enabledPosTypes, defaultPosType, saleId]);

  /**
   * Each sale type numbers from its own counter, so a number typed for one is
   * meaningless on another — without this, an override entered on Invoice
   * stayed on screen after switching to Quotation or Proforma and would have
   * been sent as that type's number. Dropping it falls back to the tab's own
   * "Next" forecast, which the doc-sequence query has already refetched.
   */
  useEffect(() => {
    setInvoiceNo("");
    setInvoiceNoTouched(false);
    setInvoiceNoEditing(false);
  }, [posMode]);

  useEffect(() => {
    if (zone === "TABLE" && activeRowIdx >= 0) {
      const rows = tableBodyRef.current?.querySelectorAll("tr[data-rowcode]");
      if (rows?.[activeRowIdx]) (rows[activeRowIdx] as HTMLElement).scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [activeRowIdx, zone]);

  useEffect(() => {
    if (suggestionIdx < 0) return;
    const container = suggestionListRef.current;
    if (!container) return;
    const item = container.children[suggestionIdx] as HTMLElement | undefined;
    if (item) item.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [suggestionIdx]);

  useEffect(() => {
    if (customerSuggestionIdx < 0) return;
    const container = customerSuggestionListRef.current;
    if (!container) return;
    const item = container.children[customerSuggestionIdx] as HTMLElement | undefined;
    if (item) item.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [customerSuggestionIdx]);

  useEffect(() => {
    if (zone === "SEARCH")        setTimeout(() => codeRef.current?.focus(), 10);
    else if (zone === "CUSTOMER") setTimeout(() => customerNameRef.current?.focus(), 10);
    else if (zone === "FOOTER") {
      if      (footerFocus === "DISCOUNT_PCT") setTimeout(() => discountPctRef.current?.focus(), 10);
      else if (footerFocus === "DISCOUNT_AMT") setTimeout(() => discountAmtRef.current?.focus(), 10);
      else if (footerFocus === "REF_NO")       setTimeout(() => refNoRef.current?.focus(),       10);
      else if (footerFocus === "RECEIVED")     setTimeout(() => receivedRef.current?.focus(),    10);
    }
  }, [zone, footerFocus, searchFocus]);

  useEffect(() => {
    setSuggestionIdx(-1);
    if (codeInput.trim() && zone === "SEARCH" && searchFocus === "CODE") setShowSuggestions(true);
  }, [codeInput]);

  useEffect(() => {
    if (!catalogueLoading && codeInput.trim() && zone === "SEARCH" && searchFocus === "CODE" && document.activeElement === codeRef.current)
      setShowSuggestions(true);
  }, [catalogueLoading]);

// Layout effect, not a plain effect: the received amount must catch up with the
// new total before paint, or the Balance Due row flashes for one frame on every
// qty change.
useLayoutEffect(() => {
  if (!receivedDirty && grandTotal > 0) {
    setReceivedAmount(String(grandTotal));
  }
  if (grandTotal === 0) {
    setReceivedAmount("");
    setReceivedDirty(false);
  }
}, [grandTotal, receivedDirty]);

  // Seed payment type / due date from branch invoice settings — only for a fresh order
  // (no saleId loaded yet), so this never clobbers values restored from an existing sale.
  useEffect(() => {
    if (!invoiceSettings || saleId) return;
    const enabled = getEnabledPaymentTypes(invoiceSettings.payment_types);
    const defaultType = toPosPaymentType(invoiceSettings.default_payment_method);
    setPaymentType(enabled.includes(defaultType) ? defaultType : enabled[0]);
    setDueDate(addDaysToDate(invoiceDate, invoiceSettings.invoice_due_days || 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invoiceSettings, saleId]);

  // The POS can stay open past midnight: once the day turns, move a fresh order still on
  // the old default date to today. A loaded sale or a date the cashier picked is left alone.
  useEffect(() => {
    if (saleId) return;
    const timer = setInterval(() => {
      const today = localDateStr();
      if (invoiceDatePickedRef.current || invoiceDate >= today) return;
      setInvoiceDate(today);
      if (invoiceSettings) setDueDate(addDaysToDate(today, invoiceSettings.invoice_due_days || 0));
    }, 60_000);
    return () => clearInterval(timer);
  }, [saleId, invoiceDate, invoiceSettings]);

  // A sale restored from a saleId (or one open while the picker was edited in settings) can
  // hold a payment type that's since been disabled — it has no chip to render and no matching
  // <MenuItem>, which leaves the hidden Select blank and the keyboard nav with nothing to land
  // on. Fall back to the first enabled type; a still-enabled selection is left alone.
  useEffect(() => {
    if (!enabledPaymentTypes.includes(paymentType)) {
      setPaymentType(enabledPaymentTypes[0]);
    }
  }, [enabledPaymentTypes, paymentType]);

  const startEditQty = useCallback((code: string) => {
    setItems(prev => prev.map(i => i.code === code ? { ...i, editingQty: true, editingPrice: false, editingDiscount: false, qtyDraft: String(i.qty) } : { ...i, editingQty: false }));
    setTimeout(() => { qtyRefs.current[code]?.focus(); qtyRefs.current[code]?.select(); }, 30);
  }, []);

  const startEditPrice = useCallback((code: string) => {
    setItems(prev => prev.map(i => i.code === code ? { ...i, editingPrice: true, editingQty: false, editingDiscount: false, priceDraft: String(i.sellPrice) } : { ...i, editingPrice: false }));
    setTimeout(() => { priceRefs.current[code]?.focus(); priceRefs.current[code]?.select(); }, 30);
  }, []);

  const startEditDiscount = useCallback((code: string) => {
    setItems(prev => prev.map(i => i.code === code ? { ...i, editingDiscount: true, editingQty: false, editingPrice: false, discountDraft: String(i.discountPct ?? 0) } : { ...i, editingDiscount: false }));
    setTimeout(() => { discountRefs.current[code]?.focus(); discountRefs.current[code]?.select(); }, 30);
  }, []);

  // Server caps description at 1000 chars — trim client-side so it can never 400.
  const updateItemDescription = useCallback((code: string, value: string) => {
    const trimmed = value.slice(0, 1000);
    setItems(prev => prev.map(i => i.code === code ? { ...i, itemDescription: trimmed } : i));
  }, []);

  // ── Changed unit price → "update the menu item too?" prompt ───
  const { canEdit: canEditMenuItem } = useModulePermission("Menu Items");
  const [priceChange, setPriceChange] = useState<ItemPriceChange | null>(null);
  const { mutate: saveMenuItem, isPending: savingItemPrice } = useEditMenuItem({
    onSuccess: () => {
      setPriceChange(null);
      setToastSeverity('success');
      setScanMsg("Price updated in Menu Items");
    },
    onError: (message) => {
      // The bill already has the new price; only the menu item was left as it was.
      setPriceChange(null);
      setToastSeverity('error');
      setScanMsg(`Price changed on this bill only — ${message}`);
    },
  });

  // ── Stock check → "adjust inventory?" prompt ──────────────────
  // Stock levels changed from the prompt apply immediately via this ref; the
  // cached catalogue (react-query + IndexedDB) is patched alongside it.
  const stockOverridesRef = useRef<Record<string, number>>({});
  const [stockPrompt, setStockPrompt] = useState<(InsufficientStockInfo & { retry: () => void }) | null>(null);

  const stockOf = useCallback((code: string, fallback: number) =>
    stockOverridesRef.current[code] ?? fallback, []);

  const promptStock = useCallback((code: string, available: number, requested: number, retry: () => void) => {
    const p = allProducts.find(prod => prod.item_id === code);
    setStockPrompt({
      name: p?.item_name ?? items.find(i => i.code === code)?.description ?? code,
      code,
      altCodes: [p?.item_uuid, p?.barcode, p?.sku],
      available,
      requested,
      retry,
    });
  }, [allProducts, items]);

  const handleStockAdjusted = useCallback((newQty: number) => {
    if (!stockPrompt) return;
    const { code, requested, retry } = stockPrompt;
    stockOverridesRef.current[code] = newQty;
    queryClient.setQueryData<PosProduct[]>(posProductsKey(branchId ?? "", zoduId ?? ""), old =>
      old?.map(prod => prod.item_id === code ? { ...prod, stock_qty: newQty } : prod));
    const updated = allProducts.find(prod => prod.item_id === code);
    if (updated) void bulkUpsertProducts([{ ...updated, stock_qty: newQty }]).catch(() => {});
    if (newQty >= requested) {
      retry();
    } else {
      setToastSeverity('error');
      setScanMsg(`Stock updated to ${newQty} — still not enough for ${requested}`);
    }
  }, [stockPrompt, queryClient, branchId, zoduId, allProducts]);

  // Shared by manual suggestion clicks, Enter-to-add, and barcode/QR scans —
  // bumps qty if the product's already on the order, otherwise prepends a new line.
  // This is the single source of truth for qty — callers must not re-set it afterwards,
  // or a repeat scan/Enter of the same item stops incrementing.
  const addProductLine = useCallback((p: PosProduct): boolean => {
    if (invoiceSettings?.stock_check_enabled) {
      const existingQty = items.find(i => i.code === p.item_id)?.qty ?? 0;
      const stock = stockOf(p.item_id, p.stock_qty);
      if (existingQty + 1 > stock) {
        promptStock(p.item_id, stock, existingQty + 1, () => addProductLine(p));
        return false;
      }
    }
    setItems(prev => {
      const idx = prev.findIndex(i => i.code === p.item_id);
      if (idx >= 0) { const e = prev[idx]; return [{ ...e, qty: e.qty + 1, uuid: p.item_uuid }, ...prev.filter((_, i) => i !== idx)]; }
      return [toLineItem(p), ...prev];
    });
    setFlashRow(p.item_id); setTimeout(() => setFlashRow(null), 700);
    return true;
  }, [items, invoiceSettings, stockOf, promptStock]);

  const doAddItem = useCallback((itemId: string) => {
    const p = suggestions.find(s => s.item_id === itemId);
    if (!p) return false;
    addProductLine(p);
    return p.item_id;
  }, [suggestions, addProductLine]);

  // Scan lookups (hardware gun or camera) match against the FULL cached catalogue,
  // not the live-typed `suggestions`, so a scan works regardless of what's in the
  // search box. Matches by exact item_id or barcode (case-insensitive). Scanning the
  // same item again bumps its qty (addProductLine already does this) — the toast just
  // reflects which happened so repeated scans are visibly confirmed.
  const handleScanCode = useCallback((rawCode: string) => {
    const code = rawCode.trim();
    if (!code) return;
    const lower = code.toLowerCase();
    const p = allProducts.find(prod =>
      prod.item_id?.toLowerCase() === lower || prod.barcode?.toLowerCase() === lower
    );
    if (!p) {
      setToastSeverity('error');
      setScanMsg(`No item found for scanned code "${code}"`);
      return;
    }
    const existing = items.find(i => i.code === p.item_id);
    if (!addProductLine(p)) return;
    setToastSeverity('success');
    setScanMsg(existing ? `"${p.item_name}" qty increased to ${existing.qty + 1}` : `Added "${p.item_name}"`);
  }, [allProducts, addProductLine, items]);

  // Whether any dialog is currently open — the page-level scanner listener below must
  // stay off while one is, so it doesn't fight with a dialog's own scan handling
  // (e.g. AddItemModal's Item ID field owns scans while that modal is open).
  const anyModalOpen = addItemOpen || cameraScanOpen || addCustomerOpen || customerLedgerOpen
    || discountModalOpen || noteModalOpen || holdDialogOpen || Boolean(saveResult?.open) || Boolean(stockPrompt) || Boolean(priceChange);

  // Auto-detects a connected hardware USB/Bluetooth scanner without requiring the
  // scan bar to be clicked first — active whenever the POS screen has no dialog open.
  useHardwareScannerListener({ onScan: handleScanCode, active: !anyModalOpen });

  useEffect(() => {
    if (!saleId) return;
    const loadSale = async () => {
      // A uuid names exactly one record, so no sale type rides along.
      const data = await fetchSaleDetail(saleUuidFromUrl!);
      const sale = data.sale;
      setPosMode(convertToInvoice ? "SALE" : saleTypeToPosMode(sale.sale_type));
      setSaleId(sale.sale_uuid);
      console.log("new",data)
      setItems(data.items.map((i: any) => {
        const grossPrice   = Number(i.price) || 0;
        const gstPct       = Number(i.gst_percentage) || 0;
        const taxInclusive = Boolean(i.tax_inclusive);
        const unitPrice    = taxInclusive && gstPct > 0 ? grossPrice / (1 + gstPct / 100) : grossPrice;
        return { code: i.item_id, description: i.item_name, qty: Number(i.quantity), unitPrice, sellPrice: grossPrice, gstPct, taxInclusive, uuid: i.item_uuid || catalogueUuid(i.item_id), hsn: i.hsn_code ?? "", mrp: Number(i.mrp || 0), unit: i.unit || "NOS", discount: Number(i.discount || 0), discountPct: Number(i.discount_percentage || 0), itemDescription: i.description ?? "" };
      }));
      if (data.customer) {
        const c = data.customer;
        const displayName = c.cust_name && c.cpy_name ? `${c.cust_name} / ${c.cpy_name}` : c.cust_name || c.cpy_name || "";
        const billingAddress = [c.address_line1, c.address_line2, c.city, c.state, c.pincode].filter(Boolean).join(", ");
        const sameAsBillingAddress = c.same_as_billing_address == null
          ? !String(c.shipping_address || "").trim()
          : c.same_as_billing_address === true || c.same_as_billing_address === "true";
        setCustomer({ id: c.cust_uuid, name: displayName, mobile: c.mobile || c.all_mobiles?.[0] || "", address: billingAddress, gstin: c.gst || "", shippingAddress: sameAsBillingAddress ? billingAddress : (c.shipping_address || ""), sameAsBillingAddress });
        setSelectedApiCustomer({
          cust_uuid: c.cust_uuid,
          cust_name: c.cust_name || null,
          cpy_name: c.cpy_name || null,
          mobile_no: c.all_mobiles ?? (c.mobile ? [c.mobile] : null),
          email_id: c.email ? [c.email] : null,
          gst: c.gst || null,
          address_line1: c.address_line1 || null,
          address_line2: c.address_line2 || null,
          city: c.city || null,
          state: c.state || null,
          pincode: c.pincode || null,
          shipping_address: c.shipping_address || null,
          same_as_billing_address: sameAsBillingAddress,
        });
        setShipSameAsBilling(sameAsBillingAddress);
        setCustomerQuery(displayName);
      } else {
        setSelectedApiCustomer(null);
      }
      if (sale.discount_type === "percentage") { setDiscountPct(String(sale.discount_value || 0)); setDiscount("0"); }
      else { setDiscount(String(sale.discount_amount || 0)); setDiscountPct("0"); }
      // Invoices saved before this change keep the mode they were saved with (a flat discount had none = after GST)
      setGstMode(sale.discount_gst_mode ?? (Number(sale.discount_amount) > 0 ? "after" : "before"));
      setReceivedAmount(String(sale.paid_amount || 0));
      if (data.payment_history.length > 0) {
        const last = data.payment_history[data.payment_history.length - 1];
        setReferenceNo(last.transaction_id || "");
        setPaymentType((last.transaction_type as any) || "Cash");
      }
      setVehicleNo(sale.vehicle_no ?? "");
      setPoNumber(sale.purchase_order_no ?? "");
      setPoDate(formatDateForInput(sale.purchase_order_date_fmt || sale.purchase_order_date || ""));
      // A saved document already has its number — show that rather than a
      // forecast of the next one. It is not an override: renumbering an
      // existing sale is not something the update endpoint supports.
      setLoadedSaleNo(sale.sale_id || "");
      setLoadedSaleMode(saleTypeToPosMode(sale.sale_type));
      if (convertToInvoice && isQuotationSaleType(sale.sale_type)) {
        // The invoice is issued now, not on the quotation's date: start from
        // today (the cashier can still pick another date) and run the due date from it.
        const today = todayStr();
        setInvoiceDate(today);
        setDueDate(invoiceSettings ? addDaysToDate(today, invoiceSettings.invoice_due_days || 0) : "");
      } else {
        setInvoiceDate(formatDateForInput(sale.sale_date_fmt));
        setDueDate(formatDateForInput(sale.due_date_fmt || sale.due_date || ""));
      }
    };
    loadSale();
  }, [saleId]);

  const handleAddItem = useCallback((overrideCode?: string) => {
    const code = (overrideCode ?? codeInput).trim();
    const id   = doAddItem(code);
    if (!id && code) {
      // Not found via the live search suggestions (e.g. a scanned barcode that
      // differs from item_id) — fall back to an exact item_id/barcode match
      // against the full catalogue, same lookup a physical scan uses.
      handleScanCode(code);
    }
    setCodeInput(""); setShowSuggestions(false);
    setZone("SEARCH"); setSearchFocus("CODE");
    setTimeout(() => codeRef.current?.focus(), 10);
  }, [codeInput, doAddItem, handleScanCode]);

  const selectSuggestion = useCallback((p: PosProduct) => {
    doAddItem(p.item_id);
    setCodeInput(""); setShowSuggestions(false);
    setZone("SEARCH"); setSearchFocus("CODE");
    setTimeout(() => codeRef.current?.focus(), 10);
  }, [doAddItem]);

  const handleClear = useCallback(() => {
    setItems([]); setDiscount("0"); setDiscountPct("0"); setReferenceNo(""); setVehicleNo("");
    setPoNumber(""); setPoDate("");
    setInvoiceNo(""); setInvoiceNoTouched(false); setInvoiceNoEditing(false); setLoadedSaleNo(""); setLoadedSaleMode(null);
    setReceivedAmount(""); setCodeInput(""); setActiveRowIdx(-1); setOrderNote("");
    const freshInvoiceDate = todayStr();
    invoiceDatePickedRef.current = false;
    setInvoiceDate(freshInvoiceDate);
    setDueDate(invoiceSettings ? addDaysToDate(freshInvoiceDate, invoiceSettings.invoice_due_days || 0) : "");
    if (invoiceSettings) {
      const enabled = getEnabledPaymentTypes(invoiceSettings.payment_types);
      const defaultType = toPosPaymentType(invoiceSettings.default_payment_method);
      setPaymentType(enabled.includes(defaultType) ? defaultType : enabled[0]);
    } else {
      setPaymentType("Cash");
    }
    setZone("SEARCH"); setSearchFocus("CODE");
    setCustomer(EMPTY_CUSTOMER); setSelectedApiCustomer(null); setCustomerQuery(""); clearCustomerResults(); setGstMode("before");
    setReceivedDirty(false);

  }, [clearCustomerResults, invoiceSettings]);

console.log("test",serverHolds)

  const heldOrders: HeldOrder[] = serverHolds?.map((h: ApiHold) => ({
    id:    h.hold_uuid,
    label: h.hold_id,
    items: h.items.map((i) => ({
      code:        i.item_id,
      description: i.item_name,
      qty:         Number(i.quantity),
      unitPrice:   i.tax_inclusive && i.gst_percentage > 0
        ? Number(i.price) / (1 + i.gst_percentage / 100)
        : Number(i.price),
      sellPrice:   Number(i.price),
      uuid:        i.item_uuid ?? "",
      hsn:         i.hsn_code ?? "",
      mrp:         Number(i.mrp),
      gstPct:      Number(i.gst_percentage),
      taxInclusive:Boolean(i.tax_inclusive),
      unit:        i.unit ?? "NOS",
      discount:    Number(i.discount ?? 0),
      // The Hold API doesn't persist description — re-populate from the
      // current menu-item catalogue rather than expecting it back from here.
      itemDescription: allProducts.find(p => p.item_id === i.item_id)?.description ?? "",
    })),
    discount:    String(h.discount_type === "flat"       ? h.discount_value : 0),
    discountPct: String(h.discount_type === "percentage" ? h.discount_value : 0),
    customer: {
      id:      h.customer_uuid,
      name:    h.customer_name  ?? "",
      mobile:  h.customer_phone ?? "",
      address: "",
      gstin:   "",
      shippingAddress: "",
      sameAsBillingAddress: true,
    },
    time:        new Date(h.created_at),
    totalAmount: Number(h.total_amount),
  }));

  // ── handleHold now safely references all computed values above ──
  const handleHold = useCallback(async () => {
    if (!runIfSubscribed()) return;
    if (items.length === 0 || holdSaving) return;
    console.log(items)

    const payload: SaveHoldPayload = {
      zodu_id:        zoduId,
      branch_id:      branchId,
      // Holding is only offered on the Invoice tab (F9 and the Hold button are
      // both gated on posMode === "SALE"), so this is never a quotation or
      // proforma — the hold API only knows the two values anyway.
      order_type:     "SALE",
      notes:          orderNote || null,
      customer_uuid:  customer.id || null,
      customer_name:  customer.name || null,
      customer_phone: customer.mobile || null,
      total_items:    items.length,
      subtotal,
      total_tax:      gstAmount,
      discount_type:
        parseFloat(discountPct) > 0 ? "percentage"
        : parseFloat(discount)  > 0 ? "flat"
        : null,
      discount_value:
        parseFloat(discountPct) > 0 ? parseFloat(discountPct)
        : parseFloat(discount)  || 0,
      discount_amount: orderDiscountAmt,
      round_off:       roundoffValue,
      total_amount:    grandTotal,
      
      items: items.map((i) => ({
        item_uuid:      i.uuid || null,
        item_id:        i.code,
        item_name:      i.description,
        // Accepted for validation, but the Hold API doesn't persist it —
        // resuming a hold re-populates each line from the menu-item catalogue.
        description:    i.itemDescription || null,
        unit:           i.unit || null,
        quantity:       i.qty,
        price:          i.sellPrice,
        mrp:            i.mrp || null,
        discount:       i.discount ?? 0,
        hsn_code:       i.hsn || null,
        gst_percentage: i.gstPct,
        tax_amount:     (i.qty * i.unitPrice * i.gstPct) / 100,
        cgst:           (i.qty * i.unitPrice * i.gstPct) / 200,
        sgst:           (i.qty * i.unitPrice * i.gstPct) / 200,
        tax_inclusive:  i.taxInclusive,
      })),
    };

    try {
      await saveHoldApi(payload);
      setItems([]);
      setDiscount("0");
      setDiscountPct("0");
      setReceivedAmount("");
      setActiveRowIdx(-1);
      setZone("SEARCH");
      setSearchFocus("CODE");
      setCustomer(EMPTY_CUSTOMER);
      setSelectedApiCustomer(null);
      setCustomerQuery("");
      setOrderNote("");
      refetchHolds();
    } catch (err) {
      console.error("Hold save failed:", err);
    }
  }, [
    items, zoduId, branchId, posMode, orderNote, customer,
    subtotal, gstAmount, discountPct, discount, orderDiscountAmt,
    roundoffValue, grandTotal, holdSaving, saveHoldApi,refetchHolds
  ]);

  const handleDeleteHold = async (id: string) => {
    if (!runIfSubscribed()) return;
    try { await deleteHoldApi(id);
      await refetchHolds();
      // Last hold gone — nothing left to pick, so close the list.
      if (heldOrders.length <= 1) setHoldDialogOpen(false);
     }
    catch (err) { console.error("Delete failed", err); }
  };

  const handleRecall = async (hold: HeldOrder) => {
  if (
    items.length > 0 &&
    !window.confirm("Current order will be cleared. Recall held order?")
  ) return;

  // 1. Load hold into POS
  setItems(hold.items);
  setDiscount(hold.discount);
  setCustomer(hold.customer);
  setCustomerQuery(hold.customer.name || "");

  setHoldDialogOpen(false);
  setZone("TABLE");
  setActiveRowIdx(0);

  try {
    // 2. DELETE from DB (wait for it)
    await deleteHoldApi(hold.id);

    // 3. REFETCH after delete completes
    await refetchHolds();

  } catch (err) {
    console.error("Delete failed", err);
  }
};

  const handleOpenPicker = () => {
    if (inputRef.current) { inputRef.current.showPicker(); inputRef.current.focus(); }
  };

  const handleOpenDueDatePicker = () => {
    if (dueDateInputRef.current) { dueDateInputRef.current.showPicker(); dueDateInputRef.current.focus(); }
  };

  const handleOpenPoDatePicker = () => {
    if (poDateInputRef.current) { poDateInputRef.current.showPicker(); poDateInputRef.current.focus(); }
  };

  const updateQty  = (code: string, delta: number) => {
    if (delta > 0 && invoiceSettings?.stock_check_enabled) {
      const item = items.find(i => i.code === code);
      const catalogueQty = allProducts.find(p => p.item_id === code)?.stock_qty;
      const stockQty = catalogueQty === undefined ? undefined : stockOf(code, catalogueQty);
      if (item && stockQty !== undefined && item.qty + delta > stockQty) {
        promptStock(code, stockQty, item.qty + delta, () => updateQty(code, delta));
        return;
      }
    }
    setItems(prev => prev.map(i => {
      if (i.code !== code) return i;
      const qty = Math.max(1, i.qty + delta);
      const discount = i.discountPct ? parseFloat(((i.discountPct * qty * i.sellPrice) / 100).toFixed(2)) : i.discount;
      return { ...i, qty, discount };
    }));
  };

  // Commits a typed quantity (qty box blur/Enter/Tab) — shared so both call
  // sites apply the same stock cap instead of duplicating the clamp logic.
  const commitQtyDraft = (code: string, rawValue: string) => {
    let newQty = Math.max(1, parseFloat(rawValue) || 1);
    if (invoiceSettings?.stock_check_enabled) {
      const catalogueQty = allProducts.find(p => p.item_id === code)?.stock_qty;
      const stockQty = catalogueQty === undefined ? undefined : stockOf(code, catalogueQty);
      if (stockQty !== undefined && newQty > stockQty) {
        // Cap for now; the prompt re-applies the typed qty once stock is adjusted.
        promptStock(code, stockQty, newQty, () => commitQtyDraft(code, rawValue));
        newQty = Math.max(1, stockQty);
      }
    }
    setItems(prev => prev.map(i => {
      if (i.code !== code) return i;
      const discount = i.discountPct ? parseFloat(((i.discountPct * newQty * i.sellPrice) / 100).toFixed(2)) : i.discount;
      return { ...i, qty: newQty, discount, editingQty: false, qtyDraft: undefined };
    }));
  };

  // Commits a typed unit price (price box blur/Enter/Tab), then asks whether the
  // menu item itself should get the new price or only this bill.
  const commitPriceDraft = (item: LineItem, rawValue: string) => {
    const newSell = Math.max(0, parseFloat(rawValue) || item.sellPrice);
    const newBase = item.taxInclusive && item.gstPct > 0 ? newSell / (1 + item.gstPct / 100) : newSell;
    setItems(prev => prev.map(i => {
      if (i.code !== item.code) return i;
      const discount = i.discountPct ? parseFloat(((i.discountPct * i.qty * newSell) / 100).toFixed(2)) : i.discount;
      return { ...i, sellPrice: newSell, unitPrice: newBase, discount, editingPrice: false, priceDraft: undefined };
    }));

    const uuid = item.uuid || catalogueUuid(item.code);
    const menuPrice = allProducts.find(p => p.item_id === item.code)?.sell_price;
    const price = round2(newSell);
    if (!canEditMenuItem || !uuid || price === round2(item.sellPrice)) return;
    if (menuPrice !== undefined && price === round2(Number(menuPrice))) return;
    setPriceChange({ uuid, name: item.description, oldPrice: Number(menuPrice ?? item.sellPrice), newPrice: price });
  };

  const removeItem = (code: string) => {
    setItems(prev => {
      const next = prev.filter(i => i.code !== code);
      if (!next.length) { setActiveRowIdx(-1); setZone("SEARCH"); setSearchFocus("CODE"); }
      else setActiveRowIdx(idx => Math.min(idx, next.length - 1));
      return next;
    });
  };

  const handleCustomerQueryChange = useCallback((value: string) => {
    setCustomerQuery(value);
    setCustomerSuggestionsOpen(true);
    setCustomerSuggestionIdx(-1);
    searchCustomers(value);
  }, [searchCustomers]);

  const handleAddItemSaved = useCallback(() => {
    setAddItemOpen(false);
    void forceRefresh();
    setTimeout(() => codeRef.current?.focus(), 10);
  }, [forceRefresh]);

  const handleSelectCustomer = useCallback((c: ApiCustomer) => {
    const custName    = c.cust_name?.trim() ?? "";
    const cpyName     = c.cpy_name?.trim()  ?? "";
    const displayName = custName && cpyName ? `${custName} / ${cpyName}` : custName || cpyName;
    setCustomer({ id: c.cust_uuid, name: displayName, mobile: primaryMobile(c), address: customerAddress(c), gstin: c.gst ?? "", shippingAddress: customerShippingAddress(c), sameAsBillingAddress: c.same_as_billing_address });
    setSelectedApiCustomer(c);
    setShipSameAsBilling(c.same_as_billing_address);
    setCustomerQuery(displayName);
    setCustomerSuggestionsOpen(false); setCustomerSuggestionIdx(-1); clearCustomerResults(); setZone("CUSTOMER");
  }, [clearCustomerResults]);

  const handleCloseSaveResult = useCallback(() => {
    const returnTo = saveResult?.returnTo;
    setSaveResult(null);
    setSavedOrderSnapshot(null);
    if (returnTo) navigate(returnTo);
  }, [saveResult?.returnTo, navigate]);

  const handleSave = useCallback(async () => {
    if (!runIfSubscribed()) return;
    if (!canSave) {
      setToastSeverity('error');
      setScanMsg(`You don't have permission to ${saleId && !isConvertingQuotation ? "edit" : "create"} invoices`);
      return;
    }
    if (items.length === 0 || saving) return;
    if (invoiceSettings?.customer_mandatory && !customer.id) {
      setSaveResult({ open: true, success: false, message: "Please select a customer before completing this sale." });
      return;
    }
    const stockCheckEnabled = !!invoiceSettings?.stock_check_enabled;
    // Quotations hide the Vehicle No field, so drop anything typed before the
    // cashier switched to that tab rather than storing it on the quotation.
    const savedVehicleNo = showVehicleNo ? vehicleNo : "";
    // With the description field hidden, the catalogue's default description
    // (prefilled on each line) must not ride along onto the document unseen.
    // Every line must name its catalogue item by uuid. A reopened sale's lines get it from
    // the detail endpoint's catalogue join, so fill any gap from the cached catalogue.
    const savedItems = items.map(i => ({
      ...i,
      uuid: i.uuid || catalogueUuid(i.code),
      ...(!showItemDescription && { itemDescription: "" }),
    }));
    const unlinked = savedItems.filter(i => !i.uuid);
    if (unlinked.length) {
      setSaveResult({
        open: true, success: false,
        message: `${unlinked.map(i => i.description || i.code).join(", ")} ${unlinked.length > 1 ? "are" : "is"} no longer in your product list. Remove ${unlinked.length > 1 ? "them" : "it"} from the bill, or add the product back, before saving.`,
      });
      return;
    }
    // Same reasoning as the vehicle number above: with the PO fields hidden,
    // nothing typed before the toggle was turned off belongs on the document.
    const savedPoNumber  = showPurchaseOrder ? poNumber.trim() : "";
    const savedPoDate    = showPurchaseOrder ? poDate : "";
    const result = saleId
      ? await updateOrder(saleId, { zodu_id: zoduId, branch_id: branchId, items: savedItems, customer, invoiceDate, dueDate: hasBalanceDue ? dueDate : "", discountPct, discountFlat: discount, discountGstMode: gstMode, roundoff: roundoffValue, posMode, receivedAmount, paymentType, referenceNo, vehicleNo: savedVehicleNo, stockCheckEnabled, invoiceNo: invoiceNoOverride, poNumber: savedPoNumber, poDate: savedPoDate })
      : await saveOrder({ zodu_id: zoduId, branch_id: branchId, items: savedItems, customer, invoiceDate, dueDate: hasBalanceDue ? dueDate : "", discountPct, discountFlat: discount, discountGstMode: gstMode, roundoff: roundoffValue, posMode, receivedAmount, paymentType, referenceNo, vehicleNo: savedVehicleNo, stockCheckEnabled, invoiceNo: invoiceNoOverride, poNumber: savedPoNumber, poDate: savedPoDate });
    if (result.success) {
      console.log("save Result",result)
      // The Dashboard and Sales History are now showing figures that predate
      // this sale. Invalidate rather than refetch: whichever of those screens
      // is mounted refetches immediately, the rest refetch when next opened.
      for (const queryKey of SALE_DEPENDENT_KEYS) {
        void queryClient.invalidateQueries({ queryKey });
      }
      // This sale just consumed a number, so the "Next" preview in the SUMMARY
      // card is now one behind. Only this tab's counter moved.
      void queryClient.invalidateQueries({
        queryKey: docSequenceQueryKeys.detail(zoduId ?? "", branchId ?? "", DOC_TYPE_BY_POS_MODE[posMode]),
      });
      publishSaleSaved();
      const order    = result.order as any;
      const totalAmt = parseFloat(order?.total_amount ?? "0");
      const paidAmt  = parseFloat(order?.paid_amount  ?? "0");
      const change   = paidAmt > totalAmt ? paidAmt - totalAmt : 0;
      const savedSaleId = String(order?.sale_id ?? loadedSaleNo ?? "").trim() || undefined;
      setSavedOrderSnapshot({
        result: result as SaveOrderResult,
        customer: { ...customer },
        saleType: SALE_TYPE_BY_POS_MODE[posMode],
        vehicleNo: savedVehicleNo,
        // What the document will be numbered, for the print data to fall back
        // on if the response carries no id of its own.
        invoiceNo: overridePreview || displayInvoiceNo,
        poNumber: savedPoNumber,
        poDate: savedPoDate,
        descriptions: Object.fromEntries(savedItems.map(i => [i.code, i.itemDescription || ""])),
      });
      setSaveResult({
        open: true, success: true, message: result.message, grandTotal: totalAmt, change, saleId: savedSaleId,
        // Converting was started from Sales History, so once this dialog (and any print) is done, go back there.
        ...(isConvertingQuotation && { returnTo: "/sales-history" }),
      });
      if (printEnabled) console.log("🖨 Printing invoice");
      handleClear();
    } else {
      setSavedOrderSnapshot(null);
      setSaveResult({ open: true, success: false, message: result.message });
    }
  }, [items, customer, invoiceDate, dueDate, hasBalanceDue, discountPct, discount, gstMode, roundoffValue, posMode, receivedAmount, paymentType, referenceNo, vehicleNo, showVehicleNo, showItemDescription, invoiceNoOverride, displayInvoiceNo, overridePreview, poNumber, poDate, showPurchaseOrder, printEnabled, saving, canSave, saveOrder, updateOrder, handleClear, saleId, loadedSaleNo, invoiceSettings, queryClient, catalogueUuid, isConvertingQuotation]);

  const handleThermalPrint = useCallback(async (copies: string[] = []) => {
    if (!thermalRef.current) return;
    await printThermalCopies(
      thermalRef.current,
      copies.length > 0 ? copies : [null],
      (copy, paper) => flushSync(() => {
        setRenderCopyType(copy);
        setPrintPaperSize(paper);
      }),
    );
  }, [thermalRef]);

  const FOOTER_ORDER: FooterFocus[] = ["DISCOUNT_PCT", "DISCOUNT_AMT", "PAYMENT_TYPE", "REF_NO", "RECEIVED", "SAVE"];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // The price question owns the keyboard until it is answered.
      if (priceChange) return;
      const active  = document.activeElement as HTMLElement;
      const inInput = active?.tagName === "INPUT" || active?.tagName === "TEXTAREA" || active?.tagName === "SELECT";
      if (active?.closest('[role="dialog"]')) return;

      if (e.key === "F2") { e.preventDefault(); setShowSuggestions(false); setZone("SEARCH"); setSearchFocus("CODE"); return; }
      if (e.key === "F4") { e.preventDefault(); handleClear(); return; }
      if (e.key === "F6") { e.preventDefault(); setDiscountModalOpen(true); return; }
      if (e.key === "F7") { e.preventDefault(); setNoteModalOpen(true); return; }
      if (e.key === "F8") { e.preventDefault(); handleSave(); return; }
      if (e.key === "F9" && posMode === "SALE" && holdEnabled) { e.preventDefault(); handleHold(); return; }

      // The document-number and PO fields are free-form metadata, not part of
      // the SEARCH → TABLE → FOOTER key walk. Past the F-key shortcuts above,
      // typing in them belongs to the input: without this, Enter would fire
      // Add Item and the arrow keys would jump zones mid-edit.
      if (active?.closest("[data-pos-meta-fields]")) return;

      const editingItem = items.find(i => i.editingQty || i.editingPrice || i.editingDiscount);
      if (editingItem) {
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); editCancelledRef.current = true; (document.activeElement as HTMLElement)?.blur(); return; }
        if (e.key === "Enter" || e.key === "Tab") return;
        return;
      }

      if (zone === "SEARCH" && searchFocus === "CODE") {
        if (showSuggestions && suggestions.length > 0) {
          if (e.key === "ArrowDown")  { e.preventDefault(); setSuggestionIdx(i => Math.min(i + 1, suggestions.length - 1)); return; }
          if (e.key === "ArrowUp")    { e.preventDefault(); setSuggestionIdx(i => Math.max(i - 1, -1)); return; }
          if (e.key === "Escape")     { e.preventDefault(); setShowSuggestions(false); setSuggestionIdx(-1); return; }
          if (e.key === "Enter")      { e.preventDefault(); if (suggestionIdx >= 0 && suggestions[suggestionIdx]) selectSuggestion(suggestions[suggestionIdx]); else handleAddItem(); return; }
          if (e.key === "Tab" || e.key === "ArrowRight") { e.preventDefault(); setShowSuggestions(false); setSuggestionIdx(-1); setZone("CUSTOMER"); return; }
        } else {
          if (e.key === "Enter")     { e.preventDefault(); handleAddItem(); return; }
          if (e.key === "ArrowDown") { e.preventDefault(); if (items.length > 0) { (document.activeElement as HTMLElement)?.blur(); setZone("TABLE"); setActiveRowIdx(0); } return; }
          if (e.key === "Tab" || e.key === "ArrowRight") { e.preventDefault(); setZone("CUSTOMER"); return; }
        }
        return;
      }

      if (zone === "CUSTOMER") {
        if (customerSuggestionsOpen && customerResults.length > 0) {
          if (e.key === "ArrowDown") { e.preventDefault(); setCustomerSuggestionIdx(i => Math.min(i + 1, customerResults.length - 1)); return; }
          if (e.key === "ArrowUp")   { e.preventDefault(); setCustomerSuggestionIdx(i => Math.max(i - 1, 0)); return; }
          if (e.key === "Enter") {
            e.preventDefault();
            if (customerSuggestionIdx >= 0 && customerResults[customerSuggestionIdx]) handleSelectCustomer(customerResults[customerSuggestionIdx]);
            return;
          }
          if (e.key === "Escape") { e.preventDefault(); setCustomerSuggestionsOpen(false); setCustomerSuggestionIdx(-1); return; }
        }
        if (e.key === "Escape" || e.key === "ArrowLeft") { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); setZone("SEARCH"); setSearchFocus("CODE"); return; }
        if (e.key === "ArrowDown") { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); setZone("TABLE"); setActiveRowIdx(0); return; }
        return;
      }

      if (zone === "TABLE") {
        const item = items[activeRowIdx];
        if (!item) return;
        if (e.key === "ArrowDown")  { e.preventDefault(); if (activeRowIdx < items.length - 1) setActiveRowIdx(i => i + 1); else { setZone("FOOTER"); setFooterFocus("DISCOUNT_PCT"); } return; }
        if (e.key === "ArrowUp")    { e.preventDefault(); if (activeRowIdx > 0) setActiveRowIdx(i => i - 1); else { setZone("SEARCH"); setSearchFocus("CODE"); setActiveRowIdx(-1); } return; }
        if (e.key === "Escape")     { e.preventDefault(); setActiveRowIdx(-1); setZone("SEARCH"); setSearchFocus("CODE"); return; }
        if (e.key === "Enter")      { e.preventDefault(); startEditQty(item.code); return; }
        if (e.key === "q" || e.key === "Q") { e.preventDefault(); startEditQty(item.code); return; }
        if (e.key === "p" || e.key === "P") { e.preventDefault(); startEditPrice(item.code); return; }
        if (e.key === "d" || e.key === "D") { e.preventDefault(); startEditDiscount(item.code); return; }
        if (e.key === "+" || e.key === "=") { e.preventDefault(); updateQty(item.code, 1); return; }
        if (e.key === "-")          { e.preventDefault(); updateQty(item.code, -1); return; }
        if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); removeItem(item.code); return; }
        if (!inInput && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          setZone("SEARCH"); setSearchFocus("CODE"); setActiveRowIdx(-1);
          setCodeInput(e.key); setTimeout(() => codeRef.current?.focus(), 10); return;
        }
        return;
      }

      if (zone === "FOOTER") {
        const fi = FOOTER_ORDER.indexOf(footerFocus);
        if (e.key === "ArrowRight") { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); if (fi < FOOTER_ORDER.length - 1) setFooterFocus(FOOTER_ORDER[fi + 1]); return; }
        if (e.key === "ArrowLeft")  { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); if (fi > 0) setFooterFocus(FOOTER_ORDER[fi - 1]); return; }
        if (e.key === "ArrowUp")    { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); setZone("TABLE"); setActiveRowIdx(items.length - 1); return; }
        if (inInput && e.key === "Escape") { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); setZone("SEARCH"); setSearchFocus("CODE"); return; }
        if (inInput) return;
        if (e.key === "Escape") { e.preventDefault(); setZone("SEARCH"); setSearchFocus("CODE"); return; }
        if (e.key === "Enter")  { e.preventDefault(); if (footerFocus === "SAVE") handleSave(); return; }
        return;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [priceChange, zone, searchFocus, activeRowIdx, footerFocus, showSuggestions, suggestions, suggestionIdx, customerSuggestionsOpen, customerResults, customerSuggestionIdx, items, posMode, holdEnabled, handleAddItem, handleClear, handleHold, handleSave, selectSuggestion, handleSelectCustomer, startEditQty, startEditPrice, startEditDiscount]);

  const isFooterActive = (f: FooterFocus) => zone === "FOOTER" && footerFocus === f;
  const footerOutline  = (f: FooterFocus) => ({ outline: isFooterActive(f) ? "2.5px solid #C8102E" : "2.5px solid transparent", outlineOffset: 2, transition: "outline 0.12s" });
  const isSearchActive = (sf: SearchFocus) => zone === "SEARCH" && searchFocus === sf;

  // Follow the active sale type rather than staying red: the accent buttons and
  // their hover states have to come from the same palette, or a proforma ends up
  // with a red button that turns green under the cursor.
  const modeAccent  = modeTheme.accent;
  const modeBg      = modeTheme.tint;

  const hasDiscount   = parseFloat(discountPct) > 0 || parseFloat(discount) > 0;
  const hasNote       = orderNote.trim().length > 0;
  // Only a percentage discount is worth naming next to the label; a flat one
  // is already fully described by the amount on the right.
  const discountPctLabel = parseFloat(discountPct) > 0 ? `${discountPct}%` : null;
  const discountTotalAmt = orderDiscountAmt + itemDiscountTotal;

  const totalGstRow = items.reduce((s, i) => s + round2((i.qty * i.unitPrice * i.gstPct) / 100), 0);
  // Built from unitPrice + rounded item GST (same basis as the sidebar's Sub Total/Tax), not sellPrice —
  // keeps this footer reconciled with Sub Total + Tax + Round Off on the right.
  const totalAmtRow = items.reduce((s, i) => {
    const itemGst = round2((i.qty * i.unitPrice * i.gstPct) / 100);
    return s + round2(i.qty * i.unitPrice + itemGst - (i.discount ?? 0));
  }, 0);
  const empty       = items.length === 0;

  // A cart in progress is unsaved work: the deploy watcher must not reload the
  // tab out from under a half-built bill, so it waits for the user instead.
  useEffect(() => {
    setUnsavedWork("pos-cart", items.length > 0);
    return () => setUnsavedWork("pos-cart", false);
  }, [items.length]);

  const savedHsnBreakdown = useMemo(() => {
    const saleItems = (savedOrderSnapshot?.result.items as any[]) ?? [];
    const hsnMap = saleItems.reduce((acc, item) => {
      const hsn = item.hsn_code ?? "-";
      const gstPct = Number(item.gst_percentage ?? 0);
      const quantity = Number(item.quantity ?? 0);
      const price = Number(item.price ?? 0);
      const discountAmount = Number(item.discount ?? 0);
      const taxable = quantity * price - discountAmount;
      const cgst = Number(item.cgst ?? 0);
      const sgst = Number(item.sgst ?? 0);

      if (!acc[hsn]) {
        acc[hsn] = {
          hsn,
          taxable: 0,
          cgstRate: gstPct / 2,
          cgstAmount: 0,
          sgstRate: gstPct / 2,
          sgstAmount: 0,
          totalTaxAmount: 0,
        };
      }

      acc[hsn].taxable += taxable;
      acc[hsn].cgstAmount += cgst;
      acc[hsn].sgstAmount += sgst;
      acc[hsn].totalTaxAmount += cgst + sgst;
      return acc;
    }, {} as Record<string, {
      hsn: string;
      taxable: number;
      cgstRate: number;
      cgstAmount: number;
      sgstRate: number;
      sgstAmount: number;
      totalTaxAmount: number;
    }>);

    return Object.values(hsnMap);
  }, [savedOrderSnapshot]);

  const savedPdfData = useMemo(() => {
    const order = savedOrderSnapshot?.result.order as any;
    const saleItems = (savedOrderSnapshot?.result.items as any[]) ?? [];
    const payment = savedOrderSnapshot?.result.payment as any;
    const saleCustomer = savedOrderSnapshot?.customer;
    const itemDescriptions = savedOrderSnapshot?.descriptions ?? {};
    if (!order) return null;

    const customerName = saleCustomer?.name?.trim() || "-";
    const customerAddress = saleCustomer?.address?.trim() || "-";
    const customerMobile = saleCustomer?.mobile?.trim() ? `+91 ${saleCustomer.mobile}` : "-";
    const customerGstin = saleCustomer?.gstin?.trim() || "-";
    const customerShippingAddress = saleCustomer?.shippingAddress?.trim() || "";
    const hasDiscount = Number(order.discount_amount ?? 0) > 0;
    const discountLabel = order.discount_type === "percentage"
      ? `Discount (${Number(order.discount_value ?? 0)}%)`
      : "Discount";

    const totalCgst = savedHsnBreakdown.reduce((sum, row) => sum + row.cgstAmount, 0);
    const totalSgst = savedHsnBreakdown.reduce((sum, row) => sum + row.sgstAmount, 0);
    const totalAmount = Number(order.total_amount ?? 0);


    return {
      // The server's number wins — it is the one the sale is filed under. A
      // cashier-typed number only stands in if the response carries none.
      // Dressed the same way the SUMMARY card dresses it: withAffixes only
      // adds what the id does not already carry, so a prefix the server
      // applied itself is left alone and only the suffix it does not yet
      // apply gets appended.
      sale_id: withAffixes(order.sale_id ?? order.invoice_no ?? savedOrderSnapshot?.invoiceNo ?? ""),
      // Drives the "QUOTATION" vs "INVOICE" heading in the print templates.
      sale_type: order.sale_type ?? savedOrderSnapshot?.saleType,
      // Printed on the transport copy; blank rule when it was left empty.
      vehicle_no: order.vehicle_no ?? savedOrderSnapshot?.vehicleNo,
      po_number: order.purchase_order_no ?? savedOrderSnapshot?.poNumber,
      // The API may echo a full ISO timestamp; normalize before formatting so
      // the day part doesn't come back with the time still attached.
      po_date: formatDateDisplay(formatDateForInput(order.purchase_order_date ?? savedOrderSnapshot?.poDate)),
      date: order.sale_date,
      due_date: order.due_date ?? null,
      customer_name: customerName,
      customer_address: customerAddress,
      customer_mobile: customerMobile,
      customer_gstin: customerGstin,
      customer_shipping_address: customerShippingAddress,
      payment_mode: payment?.transaction_type ?? paymentType,
      payment_status: order.payment_status,
      items: saleItems.map((item) => ({
        item_id: item.item_id,
        name: item.item_name,
        category: item.variant_name ?? "",
        description: itemDescriptions[item.item_id] || "",
        hsn: item.hsn_code ?? "-",
        qty: Number(item.quantity ?? 0),
        mrp: Number(item.mrp ?? 0),
        rate: Number(item.price ?? 0),
        tax: Number(item.gst_percentage ?? 0),
        total: Number(item.total_amount ?? 0),
      })),
      subtotal: Number(order.subtotal ?? 0),
      discount: hasDiscount ? Number(order.discount_amount ?? 0) : null,
      discount_label: discountLabel,
      cgst: totalCgst,
      sgst: totalSgst,
      cgst_pct: savedHsnBreakdown[0]?.cgstRate ?? 0,
      sgst_pct: savedHsnBreakdown[0]?.sgstRate ?? 0,
      round_off: order.round_off,
      total: totalAmount,
      amount_in_words: `${numberToWords(Math.round(totalAmount))} Rupees Only`,
      gst_breakdown: savedHsnBreakdown,
      company: undefined,
    };
  }, [savedHsnBreakdown, savedOrderSnapshot, paymentType, withAffixes]);

  /**
   * The bill as it stands in the cart, in the shape the print templates read.
   * Nothing here is saved yet, so the figures come from the same memos that
   * feed the SUMMARY card — what the preview shows is what the screen shows.
   */
  const previewPdfData = useMemo(() => {
    if (items.length === 0) return null;

    // Per-item GST, computed exactly as the `gstAmount` memo does, so the
    // slabs below add up to the tax total shown on screen.
    const itemGst = (i: LineItem) => {
      const base = i.qty * i.unitPrice;
      if (gstMode === "before" && subtotal > 0) {
        const share = orderDiscountAmt * (base / subtotal);
        return round2(Math.max(0, base - share) * i.gstPct / 100);
      }
      return round2(base * i.gstPct / 100);
    };

    const hsnMap: Record<string, {
      hsn: string; taxable: number;
      cgstRate: number; cgstAmount: number;
      sgstRate: number; sgstAmount: number;
      totalTaxAmount: number;
    }> = {};
    for (const i of items) {
      const hsn = i.hsn?.trim() || "-";
      const key = `${hsn}|${i.gstPct}`;
      const gst = itemGst(i);
      if (!hsnMap[key]) {
        hsnMap[key] = {
          hsn, taxable: 0,
          cgstRate: i.gstPct / 2, cgstAmount: 0,
          sgstRate: i.gstPct / 2, sgstAmount: 0,
          totalTaxAmount: 0,
        };
      }
      hsnMap[key].taxable += round2(i.qty * i.unitPrice) - (i.discount ?? 0);
      hsnMap[key].cgstAmount += gst / 2;
      hsnMap[key].sgstAmount += gst / 2;
      hsnMap[key].totalTaxAmount += gst;
    }
    const gstBreakdown = Object.values(hsnMap);

    return {
      // The dressed id, not the bare digits the override field holds — the
      // print templates show this where the document number goes.
      sale_id: overridePreview || displayInvoiceNo || "PREVIEW",
      sale_type: SALE_TYPE_BY_POS_MODE[posMode],
      vehicle_no: showVehicleNo ? vehicleNo : "",
      po_number: showPurchaseOrder ? poNumber : "",
      po_date: showPurchaseOrder && poDate ? formatDateDisplay(poDate) : "",
      date: invoiceDate ? formatDateDisplay(invoiceDate) : "",
      due_date: hasBalanceDue && dueDate ? formatDateDisplay(dueDate) : null,
      customer_name: customer.name.trim() || "-",
      customer_address: customer.address.trim() || "-",
      customer_mobile: customer.mobile.trim() ? `+91 ${customer.mobile.trim()}` : "-",
      customer_gstin: customer.gstin.trim() || "-",
      customer_shipping_address: customer.shippingAddress.trim(),
      payment_mode: paymentType,
      payment_status: null,
      items: items.map(i => ({
        item_id: i.code,
        name: i.description,
        category: i.category ?? "",
        description: showItemDescription ? i.itemDescription || "" : "",
        hsn: i.hsn?.trim() || "-",
        qty: i.qty,
        mrp: i.mrp,
        rate: i.unitPrice,
        tax: i.gstPct,
        total: round2(i.qty * i.unitPrice + itemGst(i) - (i.discount ?? 0)),
      })),
      subtotal,
      discount: orderDiscountAmt > 0 ? orderDiscountAmt : null,
      discount_label: discountPctVal > 0 ? `Discount (${discountPctVal}%)` : "Discount",
      cgst: gstBreakdown.reduce((sum, row) => sum + row.cgstAmount, 0),
      sgst: gstBreakdown.reduce((sum, row) => sum + row.sgstAmount, 0),
      cgst_pct: gstBreakdown[0]?.cgstRate ?? 0,
      sgst_pct: gstBreakdown[0]?.sgstRate ?? 0,
      round_off: roundoffValue,
      total: grandTotal,
      amount_in_words: `${numberToWords(grandTotal)} Rupees Only`,
      gst_breakdown: gstBreakdown,
      company: undefined,
    };
  }, [items, subtotal, gstMode, orderDiscountAmt, discountPctVal, roundoffValue, grandTotal,
      customer, invoiceDate, dueDate, hasBalanceDue, paymentType, posMode, vehicleNo,
      displayInvoiceNo, overridePreview, poNumber, poDate, showPurchaseOrder, showVehicleNo, showItemDescription]);

  // What the just-saved document offers in its Download/Print/Share menus — a
  // quotation prints unmarked, an invoice or proforma gets the configured
  // copies.
  // Layout, paper and copies come from the settings of the document's own type.
  // The saved document wins over the active tab, which can change before Print.
  const printSettings = useInvoiceSettingsForSale(savedPdfData?.sale_type);
  const previewSettings = useInvoiceSettingsForSale(SALE_TYPE_BY_POS_MODE[posMode]);
  const settingsPaperSize: ThermalPaperSize = toThermalPaperSize(printSettings?.printer_inch);
  const thermalPaperSize: ThermalPaperSize = printPaperSize ?? settingsPaperSize;
  const savedCopyTypes = invoiceCopyTypesForSale(printSettings?.invoice_copy_types, savedPdfData?.sale_type);
  const copyMark = invoiceCopyMark(renderCopyType, savedCopyTypes);

  // A thermal width in Invoice Settings makes Download/Share produce the
  // thermal receipt at that roll width — the same document Print puts on paper
  // — instead of the A4 template.
  const pdfIsThermal = !!printSettings?.printer_inch && printSettings.printer_inch !== "A4";

  /**
   * One PDF holding each requested copy in turn. An empty list means "no copy
   * marking" — the behavior from before copy types existed.
   */
  const generatePdfForCopies = useCallback(async (copies: string[]): Promise<jsPDF | null> => {
    const target = pdfIsThermal ? thermalRef : pdfRef;
    if (!target.current) return null;
    const list: Array<string | null> = copies.length > 0 ? copies : [null];
    let doc: jsPDF | null = null;
    try {
      for (const copy of list) {
        // flushSync, not a plain setState: the marking has to be in the DOM
        // before the capture below reads it.
        flushSync(() => setRenderCopyType(copy));
        doc = pdfIsThermal
          ? await renderThermalReceiptPdf(
              target.current,
              THERMAL_ROLL_MM[thermalPaperSize],
              THERMAL_PRINTABLE_MM[thermalPaperSize],
              doc,
            )
          : await renderPaginatedInvoicePdf(target.current, doc);
        if (!doc) return null;
      }
    } finally {
      flushSync(() => setRenderCopyType(null));
    }
    return doc;
  }, [pdfIsThermal, thermalPaperSize]);

  const handleDownloadInvoice = useCallback(async (copies: string[] = []) => {
    if (!savedPdfData) return;
    setDownloadLoading(true);
    try {
      const pdf = await generatePdfForCopies(copies);
      if (!pdf) return;
      // Named after the document, like its heading: "Quotation_QT-001.pdf".
      const label = saleDocumentLabel(savedPdfData.sale_type);
      const base = `${label}_${savedPdfData.sale_id ?? saveResult?.saleId ?? label.toLowerCase()}`;
      const fileName = copies.length === 0 ? `${base}.pdf`
        : copies.length === 1 ? `${base}_${copies[0]}.pdf`
        : `${base}_All_Copies.pdf`;
      pdf.save(fileName);
    } finally {
      setDownloadLoading(false);
    }
  }, [generatePdfForCopies, saveResult?.saleId, savedPdfData]);

  const handleShareInvoice = useCallback(async (copies: string[] = []) => {
    if (!savedPdfData) return;

    setShareLoading(true);
    try {
      const pdf = await generatePdfForCopies(copies);
      if (!pdf) return;

      const label = saleDocumentLabel(savedPdfData.sale_type);
      const base = `${label}_${savedPdfData.sale_id ?? saveResult?.saleId ?? label.toLowerCase()}`;
      const fileName = copies.length === 0 ? `${base}.pdf`
        : copies.length === 1 ? `${base}_${copies[0]}.pdf`
        : `${base}_All_Copies.pdf`;
      const blob = pdf.output("blob");
      const file = new File([blob], fileName, { type: "application/pdf" });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: `${label} ${savedPdfData.sale_id ?? ""}`.trim(),
            text: `${label} from ${savedPdfData.sale_id ?? "POS"}`,
          });
          return;
        } catch (error: any) {
          if (error?.name === "AbortError") return;
        }
      }

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } finally {
      setShareLoading(false);
    }
  }, [generatePdfForCopies, saveResult?.saleId, savedPdfData]);

  // "Invoice Type" in Invoice Settings decides how the Print button behaves:
  // A4 triggers the browser's print dialog on the generated PDF without ever
  // navigating away; any thermal width (3"/5", "4" handled defensively) prints
  // the thermal receipt.
  const handlePrintInvoice = useCallback(async (copies: string[] = []) => {
    if (printSettings?.printer_inch !== "A4") {
      handleThermalPrint(copies);
      return;
    }
    if (!savedPdfData) return;
    setPrintLoading(true);
    try {
      const pdf = await generatePdfForCopies(copies);
      if (!pdf) return;
      const blob = pdf.output("blob");
      const url = URL.createObjectURL(blob);
      // A hidden iframe (rather than window.open in a new tab) loads the PDF and
      // prints it in place — the user never leaves the current page/tab. Chrome's
      // built-in PDF viewer doesn't reliably fire the iframe's `load` event (a
      // long-standing quirk), so `onload` is only a fast path — a fallback timer
      // guarantees print() still fires on browsers where it never does.
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      iframe.src = url;
      let printed = false;
      const triggerPrint = () => {
        if (printed) return;
        printed = true;
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      };
      iframe.onload = triggerPrint;
      document.body.appendChild(iframe);
      setTimeout(triggerPrint, 1000);
      setTimeout(() => {
        iframe.remove();
        URL.revokeObjectURL(url);
      }, 60000);
    } finally {
      setPrintLoading(false);
    }
  }, [printSettings?.printer_inch, savedPdfData, generatePdfForCopies, handleThermalPrint]);

  // ── Shared qty/rate/discount editing controls ──────────────────
  // Used by both the desktop table row and the mobile/tablet card list so the
  // inline-edit behavior (refs, blur/keydown commit, F2-style shortcuts) has a
  // single implementation — only the surrounding layout differs per breakpoint.
  const renderQtyControl = (item: LineItem, rowIdx: number, isActive: boolean) => (
    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.3 }}>
      <IconButton size="small" onClick={() => updateQty(item.code, -1)} sx={{ width: 24, height: 24, bgcolor: "#F3F4F6", "&:hover": { bgcolor: "#FEE2E2" } }}><RemoveIcon sx={{ fontSize: 12 }} /></IconButton>
      {item.editingQty ? (
        <TextField inputRef={el => { qtyRefs.current[item.code] = el; }} value={item.qtyDraft ?? ""}
          onChange={e => setItems(prev => prev.map(i => i.code === item.code ? { ...i, qtyDraft: e.target.value.replace(/[^0-9.]/g, "") } : i))}
          onBlur={() => { if (editCancelledRef.current) { editCancelledRef.current = false; return; } const el = qtyRefs.current[item.code]; commitQtyDraft(item.code, el?.value ?? ""); setZone("TABLE"); setActiveRowIdx(rowIdx); }}
          onKeyDown={e => { if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); e.stopPropagation(); editCancelledRef.current = true; commitQtyDraft(item.code, (e.target as HTMLInputElement).value); (e.target as HTMLElement).blur(); setZone("TABLE"); setActiveRowIdx(rowIdx); } if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); editCancelledRef.current = true; setItems(prev => prev.map(i => i.code === item.code ? { ...i, editingQty: false, qtyDraft: undefined } : i)); (e.target as HTMLElement).blur(); setZone("TABLE"); setActiveRowIdx(rowIdx); } }}
          // Sized to what is being typed (min 2, max 8 digits' worth), so a
          // 6-digit quantity shows whole instead of clipping in a fixed box.
          size="small" inputProps={{ step: "any", style: { textAlign: "center", fontWeight: 800, fontSize: 14, padding: "2px 4px", width: `${Math.min(Math.max((item.qtyDraft ?? "").length, 2), 8) + 0.5}ch`, fontVariantNumeric: "tabular-nums" } }}
          sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1, "& fieldset": { borderColor: "#1976D2", borderWidth: 2 } } }} />
      ) : (
        <Box onClick={() => { setZone("TABLE"); setActiveRowIdx(rowIdx); if (isActive) startEditQty(item.code); }}
          sx={{ minWidth: 30, textAlign: "center", fontWeight: 800, fontSize: 14, px: 0.4, py: 0.2, borderRadius: 1, cursor: isActive ? "text" : "pointer", border: isActive ? "1.5px dashed #1976D2" : "1.5px dashed transparent", bgcolor: isActive ? "#E3F2FD" : "transparent", "&:hover": { border: "1.5px dashed #1976D2", bgcolor: "#E3F2FD" }, transition: "all 0.15s" }}>{item.qty}</Box>
      )}
      <IconButton size="small" onClick={() => updateQty(item.code, 1)} sx={{ width: 24, height: 24, bgcolor: "#F3F4F6", "&:hover": { bgcolor: "#DCFCE7" } }}><AddIcon sx={{ fontSize: 12 }} /></IconButton>
    </Box>
  );

  const renderRateControl = (item: LineItem, rowIdx: number, isActive: boolean) => (
    item.editingPrice ? (
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 0.4 }}>
        <Typography sx={{ fontSize: 13, color: "#9CA3AF", fontWeight: 700 }}>₹</Typography>
        <TextField inputRef={el => { priceRefs.current[item.code] = el; }} value={item.priceDraft ?? ""}
          onChange={e => setItems(prev => prev.map(i => i.code === item.code ? { ...i, priceDraft: e.target.value.replace(/[^0-9.]/g, "") } : i))}
          onBlur={() => { if (editCancelledRef.current) { editCancelledRef.current = false; return; } const el = priceRefs.current[item.code]; commitPriceDraft(item, el?.value ?? ""); setZone("TABLE"); setActiveRowIdx(rowIdx); }}
          onKeyDown={e => { if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); e.stopPropagation(); editCancelledRef.current = true; commitPriceDraft(item, (e.target as HTMLInputElement).value); (e.target as HTMLElement).blur(); setZone("TABLE"); setActiveRowIdx(rowIdx); } if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); editCancelledRef.current = true; setItems(prev => prev.map(i => i.code === item.code ? { ...i, editingPrice: false, priceDraft: undefined } : i)); (e.target as HTMLElement).blur(); setZone("TABLE"); setActiveRowIdx(rowIdx); } }}
          size="small" inputProps={{ style: { textAlign: "right", fontWeight: 700, fontSize: 13, padding: "2px 4px", width: 60 } }}
          sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1, "& fieldset": { borderColor: "#1976D2", borderWidth: 2 } }, width: 80 }} />
      </Box>
    ) : (
      <Box onClick={() => { setZone("TABLE"); setActiveRowIdx(rowIdx); if (isActive) startEditPrice(item.code); }}
        sx={{ display: "inline-flex", alignItems: "center", gap: 0.3, maxWidth: "100%", px: 0.6, py: 0.2, borderRadius: 1, cursor: isActive ? "text" : "pointer", border: isActive ? "1.5px dashed #1976D2" : "1.5px dashed transparent", bgcolor: isActive ? "#E3F2FD" : "transparent", "&:hover": { border: "1.5px dashed #1976D2", bgcolor: "#E3F2FD", "& .pedit": { opacity: 1 } }, transition: "all 0.15s" }}>
        <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#374151", minWidth: 0 }}><Amount value={INR(item.sellPrice)} /></Typography>
        <EditIcon className="pedit" sx={{ fontSize: 10, color: "#1976D2", opacity: isActive ? 0.6 : 0, transition: "opacity 0.15s", flexShrink: 0 }} />
      </Box>
    )
  );

  const renderDiscountControl = (item: LineItem, rowIdx: number, isActive: boolean) => (
    item.editingDiscount ? (
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 0.4 }}>
        <TextField
          inputRef={el => { discountRefs.current[item.code] = el; }}
          value={item.discountDraft ?? ""}
          onChange={e => setItems(prev => prev.map(i => i.code === item.code ? { ...i, discountDraft: e.target.value.replace(/[^0-9.]/g, "") } : i))}
          onBlur={() => {
            if (editCancelledRef.current) { editCancelledRef.current = false; return; }
            const el = discountRefs.current[item.code];
            const pct = Math.min(100, Math.max(0, parseFloat(el?.value ?? "") || 0));
            const flat = parseFloat(((pct * item.qty * item.sellPrice) / 100).toFixed(2));
            setItems(prev => prev.map(i => i.code === item.code ? { ...i, discountPct: pct, discount: flat, editingDiscount: false, discountDraft: undefined } : i));
            setZone("TABLE"); setActiveRowIdx(rowIdx);
          }}
          onKeyDown={e => {
            if (e.key === "Enter" || e.key === "Tab") {
              e.preventDefault(); e.stopPropagation();
              const pct = Math.min(100, Math.max(0, parseFloat((e.target as HTMLInputElement).value) || 0));
              const flat = parseFloat(((pct * item.qty * item.sellPrice) / 100).toFixed(2));
              editCancelledRef.current = true;
              setItems(prev => prev.map(i => i.code === item.code ? { ...i, discountPct: pct, discount: flat, editingDiscount: false, discountDraft: undefined } : i));
              (e.target as HTMLElement).blur(); setZone("TABLE"); setActiveRowIdx(rowIdx);
            }
            if (e.key === "Escape") {
              e.preventDefault(); e.stopPropagation();
              editCancelledRef.current = true;
              setItems(prev => prev.map(i => i.code === item.code ? { ...i, editingDiscount: false, discountDraft: undefined } : i));
              (e.target as HTMLElement).blur(); setZone("TABLE"); setActiveRowIdx(rowIdx);
            }
          }}
          size="small"
          inputProps={{ style: { textAlign: "right", fontWeight: 700, fontSize: 13, padding: "2px 4px", width: 40 } }}
          sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1, "& fieldset": { borderColor: "#C8102E", borderWidth: 2 } }, width: 70 }}
          InputProps={{ endAdornment: <Typography sx={{ fontSize: 12, color: "#9CA3AF", fontWeight: 700 }}>%</Typography> }}
        />
      </Box>
    ) : (
      <Box onClick={() => { setZone("TABLE"); setActiveRowIdx(rowIdx); if (isActive) startEditDiscount(item.code); }}
        sx={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-end", px: 0.6, py: 0.2, borderRadius: 1, cursor: isActive ? "text" : "pointer", border: isActive ? "1.5px dashed #C8102E" : "1.5px dashed transparent", bgcolor: isActive ? "#FFF1F3" : "transparent", "&:hover": { border: "1.5px dashed #C8102E", bgcolor: "#FFF1F3", "& .dedit": { opacity: 1 } }, transition: "all 0.15s" }}>
        {(item.discountPct ?? 0) > 0 ? (
          <>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.3 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#C8102E" }}>{item.discountPct}%</Typography>
              <EditIcon className="dedit" sx={{ fontSize: 10, color: "#C8102E", opacity: isActive ? 0.5 : 0, transition: "opacity 0.15s" }} />
            </Box>
            <Typography sx={{ fontSize: 10, color: "#C8102E", fontWeight: 500 }}>- {INR(item.discount ?? 0)}</Typography>
          </>
        ) : (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.3 }}>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#D1D5DB" }}>—</Typography>
            <EditIcon className="dedit" sx={{ fontSize: 10, color: "#C8102E", opacity: isActive ? 0.5 : 0, transition: "opacity 0.15s" }} />
          </Box>
        )}
      </Box>
    )
  );

  // ─────────────────────────────────────────────────────────────
  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ height: "100%", minHeight: 0, bgcolor: "#F5F6FA", display: "flex", flexDirection: "column", overflow: { xs: "auto", lg: "hidden" } }}>

        {/* ═══════════════════ MAIN TWO-COLUMN LAYOUT ═══════════════════ */}
        {/* Below `lg` this stacks to a column. Desktop relies on a fixed viewport
            height with internal scroll regions (minHeight:0 + overflow:hidden) —
            stacked on mobile/tablet that squeezes the item-entry column to nothing
            to make room for the summary column below it. `minHeight:"auto"` lets
            each section keep its natural content height instead, and the page
            scrolls as a whole (via the root Box's overflow, above). */}
        <Box sx={{ flex: 1, minHeight: { xs: "auto", lg: 0 }, display: "flex", gap: { xs: 0.75, md: 1 }, p: { xs: 0.5, sm: 0.75, md: 1 }, overflow: { xs: "visible", lg: "hidden" }, flexDirection: { xs: "column", lg: "row" } }}>

          {/* ─────────────────────── LEFT COLUMN ─────────────────────── */}
          <Box sx={{ flex: "1 1 auto", minWidth: 0, minHeight: { xs: "auto", lg: 0 }, display: "flex", flexDirection: "column", gap: { xs: 0.75, sm: 1 }, overflow: { xs: "visible", lg: "hidden" } }}>

            {/* Top row: Sale/Quotation tabs + Hold/Recall — stays a single row on
                every width (no wrap): the switcher and buttons shrink their padding/
                font on `xs` and drop the "[F9]"-style keyboard hints (meaningless on
                touch anyway) so all four controls keep fitting phone widths. */}
            <Box sx={{ bgcolor: "#fff", border: "1px solid #E5E7EB", borderRadius: 2, px: { xs: 1, md: 2 }, py: 0.75, display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: { xs: 42, md: 50 }, flexShrink: 0, flexWrap: "nowrap", gap: { xs: 0.5, md: 1 } }}>
              {/* One tab per sale type enabled in Settings → POS Settings, the
                  default one first — a branch that turned a type off gets no tab
                  for it, and a branch left with one type gets no switcher. */}
              <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.3, md: 0.5 }, bgcolor: "#F3F4F6", borderRadius: 2, p: 0.5, flexShrink: 0 }}>
                {orderedPosTypes.map((type) => {
                  const mode = POS_MODE_BY_TYPE[type];
                  const active = posMode === mode;
                  const accent = POS_MODE_THEME[mode].accent;
                  // Tabs stay open while editing a saved document (from Sales
                  // History) or converting a quotation; switching tab drops that
                  // document's data and starts a fresh one of the chosen type.
                  const locked = false;
                  return (
                    <Box key={type} onClick={() => {
                      if (locked) return;
                      posModeTouchedRef.current = true;
                      if (saleUuidFromUrl && !active) {
                        handleClear();
                        setSaleId(null);
                        navigate(location.pathname, { replace: true });
                      }
                      setPosMode(mode);
                    }} sx={{ display: "flex", alignItems: "center", gap: { xs: 0.4, md: 0.7 }, px: { xs: 1, md: 1.75 }, py: { xs: 0.4, md: 0.6 }, borderRadius: 1.5, cursor: locked ? "not-allowed" : "pointer", opacity: locked ? 0.45 : 1, bgcolor: active ? accent : "transparent", color: active ? "#fff" : "#6B7280", transition: "all 0.18s", "&:hover": { bgcolor: active ? accent : locked ? "transparent" : "#E5E7EB" } }}>
                      {mode === "SALE"
                        ? <ReceiptLongIcon sx={{ fontSize: { xs: 13, md: 15 } }} />
                        : <RequestQuoteIcon sx={{ fontSize: { xs: 13, md: 15 } }} />}
                      <Typography sx={{ fontSize: { xs: 10.5, md: 12 }, fontWeight: 700, letterSpacing: "0.04em" }}>{type}</Typography>
                    </Box>
                  );
                })}
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, md: 0.75 }, flexShrink: 0 }}>
                {!isNonSaleDoc && holdEnabled && (
                  <>
                  <Button size="small" disabled={holdSaving || items.length === 0}
                    startIcon={holdSaving ? <CircularProgress size={10} /> : <PauseCircleOutlineIcon sx={{ fontSize: { xs: 13, md: 16 } }} />}
                    onClick={handleHold}
                    sx={{ minWidth: { xs: 0, md: 82 }, height: { xs: 24, md: 28 }, px: { xs: 0.75, md: 1.25 }, borderRadius: 1.5, bgcolor: "#A5F3FC", color: "#0E7490", border: "1px solid #06B6D4", fontSize: { xs: 9, md: 11 }, fontWeight: 800, "&:hover": { bgcolor: "#67E8F9", borderColor: "#0891B2" }, "&.Mui-disabled": { bgcolor: "#A5F3FC", color: "#0E7490", borderColor: "#06B6D4", opacity: 0.75 } }}>
                    HOLD <Box component="span" sx={{ display: { xs: "none", md: "inline" }, fontSize: 9, opacity: 0.8, ml: 0.3 }}>[F9]</Box>
                  </Button>
                  <Badge badgeContent={heldOrders.length} invisible={heldOrders.length === 0} sx={{ "& .MuiBadge-badge": { fontSize: 8, minWidth: 14, height: 14, bgcolor: "#C8102E", color: "#fff", fontWeight: 800 } }}>
                    <Button size="small" startIcon={<PlayArrowIcon sx={{ fontSize: { xs: 11, md: 12 } }} />} onClick={() => { setHoldDialogOpen(true); refetchHolds(); }}
                      sx={{ minWidth: { xs: 0, md: 80 }, height: { xs: 24, md: 26 }, px: { xs: 0.75, md: 1 }, borderRadius: 1.25, border: "1px solid #E5E7EB", bgcolor: heldOrders.length > 0 ? "#4B5563" : "#F3F4F6", color: heldOrders.length > 0 ? "#fff" : "#9CA3AF", fontSize: { xs: 9, md: 10 }, fontWeight: 800, "&:hover": { bgcolor: heldOrders.length > 0 ? "#374151" : "#E5E7EB" } }}>
                      RECALL
                    </Button>
                  </Badge>
                  </>
                )}
              </Box>
            </Box>

            {/* Search row */}
            <Paper elevation={0} sx={{ borderRadius: 2, p: { xs: 1.1, md: 1.75 }, bgcolor: "#fff", position: "relative", zIndex: 100, transition: "border-color 0.2s", flexShrink: 0, border: zone === "SEARCH" ? `2px solid ${modeAccent}` : "2px solid #E5E7EB", boxShadow: zone === "SEARCH" ? `0 0 0 3px ${modeTheme.focusRing}` : "none" }}>
              <Box sx={{ display: "flex", gap: { xs: 0.75, md: 1.5 }, alignItems: "flex-end", flexWrap: { xs: "wrap", md: "nowrap" } }}>
                <Box sx={{ flex: 1, minWidth: { xs: "100%", md: 0 }, position: "relative" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.3 }}>
                    <Typography sx={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.1em", color: modeAccent }}>ITEM ID / NAME</Typography>
                    <Kbd>F2</Kbd>
                    {/* Catalogue sync status is a nice-to-have, not actionable on a phone screen —
                        keep it off mobile so the label row doesn't fight the input for width. */}
                    <Box sx={{ display: { xs: "none", sm: "inline-flex" } }}>
                      {catalogueLoading
                        ? <Typography sx={{ fontSize: 9, color: "#9CA3AF", ml: 0.5 }}>syncing…</Typography>
                        : catalogueTotal > 0 && <Typography sx={{ fontSize: 9, color: "#10B981", ml: 0.5 }}>● {catalogueTotal.toLocaleString()} items</Typography>
                      }
                    </Box>
                  </Box>
                  <TextField
                    inputRef={codeRef} value={codeInput}
                    onChange={e => setCodeInput(e.target.value)}
                    onFocus={() => { setZone("SEARCH"); setSearchFocus("CODE"); if (!catalogueLoading && codeInput.trim()) setShowSuggestions(true); }}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                    placeholder="Search by item ID, name, category — or scan a barcode/QR…" size="small" fullWidth autoComplete="off"
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><QrCodeScannerIcon sx={{ color: modeAccent, fontSize: 18 }} /></InputAdornment>,
                      endAdornment: codeInput
                        ? <InputAdornment position="end"><IconButton size="small" onMouseDown={e => { e.preventDefault(); setCodeInput(""); setShowSuggestions(false); codeRef.current?.focus(); }}><CloseIcon sx={{ fontSize: 13, color: "#9CA3AF" }} /></IconButton></InputAdornment>
                        : <InputAdornment position="end"><SearchIcon sx={{ fontSize: 15, color: "#D1D5DB" }} /></InputAdornment>,
                      sx: { borderRadius: 1.5, bgcolor: "#FAFAFA", fontSize: 13 },
                    }}
                    sx={{ "& .MuiOutlinedInput-root": { "& fieldset": { borderColor: isSearchActive("CODE") ? modeAccent : "#E5E7EB", borderWidth: isSearchActive("CODE") ? 2 : 1 }, "&:hover fieldset": { borderColor: modeAccent }, "&.Mui-focused fieldset": { borderColor: modeAccent } } }}
                  />
                  {showSuggestions && (
                    <Paper elevation={8} sx={{ position: "absolute", top: "calc(100% + 2px)", left: 0, right: 0, borderRadius: "0 0 8px 8px", overflow: "hidden", zIndex: 9999, border: "1px solid #E0E0E0", borderTop: "none", boxShadow: "0 8px 32px rgba(0,0,0,0.12)" }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", px: 1.5, py: 0.6, bgcolor: "#F5F5F5", borderBottom: "1px solid #E5E7EB" }}>
                        <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#374151" }}>Item Name</Typography>
                        <IconButton size="small" onMouseDown={e => { e.preventDefault(); setShowSuggestions(false); }} sx={{ p: 0.2 }}><CloseIcon sx={{ fontSize: 13, color: "#9CA3AF" }} /></IconButton>
                      </Box>
                      {codeInput.trim() && suggestions.length === 0 && <Box sx={{ py: 3, textAlign: "center" }}><Typography sx={{ fontSize: 12, color: "#9CA3AF" }}>No items found for "{codeInput.trim()}"</Typography></Box>}
                      {suggestions.length > 0 && (
                        <Box ref={suggestionListRef} sx={{ maxHeight: 300, overflowY: "auto", bgcolor: "#fff" }}>
                          {suggestions.map((p, idx) => (
                            <Box key={p.item_id} onMouseDown={() => selectSuggestion(p)}
                              sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 1.5, py: 0.75, cursor: "pointer", gap: 1.5, bgcolor: idx === suggestionIdx ? "#EFF6FF" : "#fff", borderBottom: "1px solid #F3F4F6", borderLeft: idx === suggestionIdx ? "3px solid #3B82F6" : "3px solid transparent", "&:hover": { bgcolor: "#F9FAFB", borderLeft: "3px solid #6B7280" }, transition: "all 0.08s" }}>
                              <Box sx={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 1 }}>
                                <Box sx={{ flexShrink: 0, bgcolor: "#F3F4F6", border: "1px solid #E5E7EB", borderRadius: 1, px: 0.7, py: 0.15 }}>
                                  <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#374151", whiteSpace: "nowrap" }}>{p.item_id}</Typography>
                                </Box>
                                <Typography sx={{ fontSize: 13, fontWeight: 500, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                  <Highlight text={p.item_name} query={codeInput} />
                                </Typography>
                              </Box>
                              <Box sx={{ textAlign: "right", flexShrink: 0 }}>
                                <Typography sx={{ fontSize: 13, fontWeight: 700, color: idx === suggestionIdx ? "#1D4ED8" : "#111827" }}>₹{Number(p.sell_price).toLocaleString("en-IN")}</Typography>
                                <Typography sx={{ fontSize: 9, color: p.tax_inclusive ? "#D97706" : "#9CA3AF", fontWeight: p.tax_inclusive ? 700 : 400, lineHeight: 1 }}>/ per {p.unit || "NOS"}</Typography>
                              </Box>
                            </Box>
                          ))}
                        </Box>
                      )}
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", px: 1.5, py: 0.85, bgcolor: "#FCFCFD", borderTop: "1px solid #EEF2F7" }}>
                        <Typography sx={{ fontSize: 9, color: "#9CA3AF", fontWeight: 700 }}>Type to search by item id, name or category</Typography>
                        <Button size="small" variant="contained" onMouseDown={(e) => { e.preventDefault(); setShowSuggestions(false); setAddItemOpen(true); }} sx={{ bgcolor: modeAccent, fontSize: 9, fontWeight: 800, borderRadius: 1.5, px: 1.1, py: 0.45, "&:hover": { bgcolor: modeTheme.accentHover } }}>+ Add Menu Item</Button>
                      </Box>
                    </Paper>
                  )}
                </Box>
                <Button variant="contained" startIcon={<AddShoppingCartIcon />} onClick={() => handleAddItem()}
                  sx={{ flex: { xs: 1, md: "initial" }, bgcolor: modeAccent, color: "#fff", px: { xs: 1.5, md: 2.5 }, py: 0.9, fontSize: { xs: 12, md: 13 }, fontWeight: 700, borderRadius: 1.5, minHeight: 38, whiteSpace: "nowrap", boxShadow: `0 4px 14px ${modeTheme.shadow}`, "&:hover": { bgcolor: modeTheme.accentHover }, "&:active": { transform: "scale(0.97)" } }}>
                  ADD ITEM <Box component="span" sx={{ display: { xs: "none", md: "inline" }, fontSize: 10, opacity: 0.8, ml: 0.4 }}>[Enter]</Box>
                </Button>
                {items.length > 0 && (
                  <Button variant="outlined" startIcon={<DeleteOutlineIcon sx={{ fontSize: 16 }} />} onClick={handleClear}
                    sx={{ borderColor: "#E5E7EB", color: "#6B7280", px: { xs: 1.1, md: 1.75 }, py: 0.9, fontSize: { xs: 11, md: 12 }, fontWeight: 700, borderRadius: 1.5, minHeight: 38, whiteSpace: "nowrap", "&:hover": { borderColor: "#C8102E", color: "#C8102E", bgcolor: "#FEF2F2" } }}>
                    CLEAR <Box component="span" sx={{ display: { xs: "none", md: "inline" }, fontSize: 10, opacity: 0.8, ml: 0.4 }}>[F4]</Box>
                  </Button>
                )}
                {isMobileOrTablet && (
                  <Tooltip title="Scan with camera">
                    <IconButton size="small" onClick={() => setCameraScanOpen(true)}
                      sx={{ flexShrink: 0, border: "1px solid #E5E7EB", borderRadius: 1.5, color: modeAccent, height: 38, width: 38 }}>
                      <CameraAltOutlinedIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Paper>

          {/* ORDER TABLE */}
          <Paper elevation={0} sx={{ flex: 1, minHeight: { xs: "auto", lg: 0 }, display: "flex", flexDirection: "column", border: zone === "TABLE" ? "2px solid #1976d2" : "1px solid #E5E7EB", borderRadius: 2, overflow: "hidden", transition: "border 0.2s", boxShadow: zone === "TABLE" ? "0 0 0 3px rgba(245,158,11,0.1)" : "none" }}>
            {isCompactTable ? (
              /* Below `lg` an 11-column table doesn't work on touch even with horizontal
                 scroll — each item renders as its own card instead, with the qty/rate/
                 discount controls reused as-is from renderQtyControl/renderRateControl/
                 renderDiscountControl so the editing behavior stays identical to desktop. */
              <Box sx={{ flex: 1, minHeight: "auto", display: "flex", flexDirection: "column" }}>
                {items.length === 0 ? (
                  <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1, color: "#D1D5DB", py: 6 }}>
                    <KeyboardReturnIcon sx={{ fontSize: 32 }} />
                    <Typography sx={{ fontSize: 13 }}>Search and add items above</Typography>
                  </Box>
                ) : (
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 0.85, p: 1 }}>
                    {items.map((item, rowIdx) => {
                      const isActive  = zone === "TABLE" && activeRowIdx === rowIdx;
                      const itemGst   = round2((item.qty * item.unitPrice * item.gstPct) / 100);
                      const itemTotal = round2(item.qty * item.unitPrice + itemGst - (item.discount ?? 0));
                      return (
                        <Fade in key={item.code}>
                          <Paper
                            data-rowcode={item.code}
                            elevation={0}
                            onClick={() => { setZone("TABLE"); setActiveRowIdx(rowIdx); }}
                            sx={{
                              border: isActive ? "1.5px solid #1976D2" : "1px solid #E5E7EB",
                              borderRadius: 2, p: 1.1, cursor: "pointer", transition: "background 0.2s, border-color 0.2s",
                              bgcolor: flashRow === item.code ? "#FFF1F3" : isActive ? "#E3F2FD" : "#fff",
                            }}
                          >
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
                              <Box sx={{ minWidth: 0 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 0.6 }}>
                                  <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#9CA3AF" }}>{item.code}</Typography>
                                  {item.category && (
                                    <>
                                      <Box sx={{ width: 3, height: 3, borderRadius: "50%", bgcolor: "#D1D5DB" }} />
                                      <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: CAT_COLOR[item.category] ?? "#6B7280" }}>{item.category}</Typography>
                                    </>
                                  )}
                                </Box>
                                <Typography sx={{ fontSize: 14, fontWeight: isActive ? 800 : 700, color: "#1A1A2E", lineHeight: 1.3 }}>{item.description}</Typography>
                                {showItemDescription && <TextField
                                  value={item.itemDescription ?? ""}
                                  onChange={e => updateItemDescription(item.code, e.target.value)}
                                  onKeyDown={e => e.stopPropagation()}
                                  placeholder="Add description..."
                                  size="small"
                                  variant="outlined"
                                  fullWidth
                                  multiline
                                  maxRows={2}
                                  sx={{
                                    mt: 0.5,
                                    "& .MuiOutlinedInput-root": { fontSize: 12, bgcolor: "#fff", minHeight: 38, padding: "3px 6px", alignItems: "flex-start", "& fieldset": { borderColor: "#E5E7EB" } },
                                    "& .MuiOutlinedInput-input": { padding: 0 },
                                  }}
                                />}
                              </Box>
                              <IconButton size="small" onClick={e => { e.stopPropagation(); removeItem(item.code); }} sx={{ flexShrink: 0, color: "#D1D5DB", p: 0.4, "&:hover": { color: "#C8102E", bgcolor: "#FEE2E2" } }}><DeleteOutlineIcon sx={{ fontSize: 16 }} /></IconButton>
                            </Box>

                            <Divider sx={{ my: 0.85 }} />

                            <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 1.5, flexWrap: "wrap" }} onClick={e => e.stopPropagation()}>
                              <Box>
                                <Typography sx={{ fontSize: 9, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", mb: 0.2 }}>Qty</Typography>
                                {renderQtyControl(item, rowIdx, isActive)}
                              </Box>
                              <Box sx={{ textAlign: "right" }}>
                                <Typography sx={{ fontSize: 9, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", mb: 0.2 }}>Rate</Typography>
                                {renderRateControl(item, rowIdx, isActive)}
                              </Box>
                            </Box>

                            <Divider sx={{ my: 0.85 }} />

                            {/* Secondary specs flow naturally instead of a rigid 2-col grid — a
                                short value (e.g. "—" for no discount) no longer leaves a whole
                                half-width cell looking empty. */}
                            <Box sx={{ display: "flex", flexWrap: "wrap", rowGap: 0.6, columnGap: 2 }}>
                              {/* <Box>
                                <Typography sx={{ fontSize: 9, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase" }}>MRP</Typography>
                                <Typography sx={{ fontSize: 12.5, color: "#9CA3AF" }}>₹{item.mrp.toLocaleString("en-IN")}</Typography>
                              </Box> */}
                              <Box>
                                <Typography sx={{ fontSize: 9, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase" }}>Unit Price</Typography>
                                <Typography sx={{ fontSize: 12.5, color: "#374151", fontWeight: 600 }}>{INR(item.unitPrice)}</Typography>
                              </Box>
                              <Box>
                                <Typography sx={{ fontSize: 9, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase" }}>Tax (GST {item.gstPct}%)</Typography>
                                <Typography sx={{ fontSize: 12.5, color: "#374151", fontWeight: 700 }}>{INR(itemGst)}</Typography>
                              </Box>
                              <Box onClick={e => e.stopPropagation()}>
                                <Typography sx={{ fontSize: 9, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", mb: 0.2 }}>Discount</Typography>
                                {renderDiscountControl(item, rowIdx, isActive)}
                              </Box>
                            </Box>

                            <Divider sx={{ my: 0.85 }} />

                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#6B7280" }}>Total</Typography>
                              <Typography sx={{ fontSize: 16, fontWeight: 800, color: isActive ? "#0D47A1" : "#1A1A2E" }}>{INR(itemTotal)}</Typography>
                            </Box>
                          </Paper>
                        </Fade>
                      );
                    })}
                  </Box>
                )}

                {/* Quick glance total — the full breakdown (subtotal, discount, tax,
                    round off) already lives in the SUMMARY card just below, so this
                    strip only needs the two numbers useful while scrolling the list. */}
                {items.length > 0 && (
                  <Box sx={{ borderTop: "1px solid #E5E7EB", bgcolor: "#F8FAFC", p: 1.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#6B7280" }}>{items.length} item{items.length > 1 ? "s" : ""}</Typography>
                    <Typography sx={{ fontSize: 14, fontWeight: 800, color: "#000" }}>Total: {INR(totalAmtRow)}</Typography>
                  </Box>
                )}
              </Box>
            ) : (
              /* One horizontal scroller around the body and the totals row, so
                 below CART_TABLE_MIN_WIDTH they slide sideways together and stay
                 column-aligned; above it neither scrolls and the columns just
                 widen. The body scrolls vertically inside it. */
              <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflowX: "auto", overflowY: "hidden", ...cartScrollbarSx, scrollbarGutter: "auto" }}>
                <Box sx={{ flex: 1, minHeight: 0, minWidth: CART_TABLE_MIN_WIDTH, overflowY: "auto", overflowX: "hidden", ...cartScrollbarSx }}>
                  <Table size="small" stickyHeader sx={{ borderCollapse: "separate", tableLayout: "fixed", width: "100%" }}>
                    <CartColGroup />
                    <TableHead>
                      <TableRow sx={{ "& .MuiTableCell-root": { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", px: 1 } }}>
                        <TableCell sx={{ p: 0 }} />
                        <TableCell sx={{ fontSize: 12 }}>ITEM ID</TableCell>
                        <TableCell sx={{ fontSize: 12 }}>DESCRIPTION</TableCell>
                        {/* "TAX AMT (GST %)" never fit this column and printed as an
                            ellipsis — the per-row chip carries the rate anyway. */}
                        <TableCell align="right" sx={{ fontSize: 12 }}>TAX (GST%)</TableCell>
                        {/* <TableCell align="right" sx={{ fontSize: 12 }}>MRP (₹)</TableCell> */}
                        <TableCell align="center" sx={{ fontSize: 12 }}><Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.4 }}>QTY <Kbd>Q</Kbd></Box></TableCell>
                        <TableCell align="right" sx={{ fontSize: 12 }}><Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 0.4 }}>RATE <Kbd>P</Kbd></Box></TableCell>
                        <TableCell align="right" sx={{ fontSize: 12 }}>UNIT PRICE</TableCell>
                        <TableCell align="right" sx={{ fontSize: 12 }}><Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 0.4 }}>DISC % <Kbd>D</Kbd></Box></TableCell>
                        <TableCell align="right" sx={{ fontSize: 12 }}>TOTAL</TableCell>
                        <TableCell />
                      </TableRow>
                    </TableHead>
                    <TableBody ref={tableBodyRef}>
                      {items.length === 0 && (
                        <TableRow>
                          {/* Span exactly the columns the colgroup declares. A
                              hard-coded count went stale when MRP was dropped:
                              the spare 11th column had no <col> width, so under
                              the fixed layout it took half the free space from
                              DESCRIPTION and left a blank strip at the right. */}
                          <TableCell colSpan={CART_COL_WIDTHS.length} align="center" sx={{ py: 6 }}>
                            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1, color: "#D1D5DB" }}>
                              <KeyboardReturnIcon sx={{ fontSize: 32 }} />
                              <Typography sx={{ fontSize: 13 }}>Search and add items above</Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      )}
                      {items.map((item, rowIdx) => {
                        const isActive  = zone === "TABLE" && activeRowIdx === rowIdx;
                        const itemGst   = round2((item.qty * item.unitPrice * item.gstPct) / 100);
                        const itemTotal = round2(item.qty * item.unitPrice + itemGst - (item.discount ?? 0));
                        return (
                          <Fade in key={item.code}>
                            <TableRow data-rowcode={item.code} onClick={() => { setZone("TABLE"); setActiveRowIdx(rowIdx); }}
                              sx={{ bgcolor: flashRow === item.code ? "#FFF1F3" : isActive ? "#E3F2FD" : "transparent", cursor: "pointer", transition: "background 0.2s", "&:hover": { bgcolor: isActive ? "#E3F2FD" : "#F5F5F5" } }}>
                              <TableCell sx={{ p: 0 }}><Box sx={{ width: 4, minHeight: 40, bgcolor: isActive ? "#1976D2" : "transparent", borderRadius: "0 2px 2px 0", transition: "background 0.2s" }} /></TableCell>
                              <TableCell sx={{ overflow: "hidden" }}>
                                {/* Always one line, so every row keeps the same
                                    height. The column fits a full barcode; a
                                    wordier id ("Oil Extraction 20KG") ends in an
                                    ellipsis instead of spilling across the
                                    description, and `title` keeps the full value
                                    reachable on hover. */}
                                <Typography
                                  title={item.code}
                                  sx={{ fontSize: 12, fontWeight: 700, color: "#374151", lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                                >
                                  {item.code}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography sx={{ fontSize: 13, fontWeight: isActive ? 800 : 700, color: "#1A1A2E", lineHeight: 1.3, overflowWrap: "anywhere" }}>{item.description}</Typography>
                                {item.category && <Typography sx={{ fontSize: 10, fontWeight: 700, color: CAT_COLOR[item.category] ?? "#6B7280" }}>{item.category}</Typography>}
                                {showItemDescription && <TextField
                                  value={item.itemDescription ?? ""}
                                  onChange={e => updateItemDescription(item.code, e.target.value)}
                                  onClick={e => e.stopPropagation()}
                                  onKeyDown={e => e.stopPropagation()}
                                  placeholder="Add description..."
                                  size="medium"
                                  variant="outlined"
                                  fullWidth

                                  multiline
                                  maxRows={3}
                                  sx={{
                                    mt: 0.5,
                                    verticalAlign: "top",
                                    "& .MuiOutlinedInput-root": { fontSize: 12, bgcolor: "#fff", minHeight: 50, padding: "4px 6px", alignItems: "flex-start", "& fieldset": { borderColor: "#E5E7EB" } },
                                    "& .MuiOutlinedInput-input": { padding: 0.3 },
                                  }}
                                />}
                              </TableCell>
                              <TableCell align="right">
                                <Typography sx={{ fontSize: 13, color: "#374151", fontWeight: 700, lineHeight: 1.2 }}><Amount value={INR(itemGst)} /></Typography>
                                <Box component="span" sx={{ display: "inline-block", fontSize: 9.5, fontWeight: 700, color: "#6B7280", bgcolor: "#F3F4F6", borderRadius: 999, px: 0.7, py: 0.05, mt: 0.2 }}>GST {item.gstPct}%</Box>
                              </TableCell>
                              {/* <TableCell align="right"><Typography sx={{ fontSize: 13, color: "#9CA3AF", whiteSpace: "nowrap" }}>₹{item.mrp.toLocaleString("en-IN")}</Typography></TableCell> */}

                              {/* QTY */}
                              <TableCell align="center" onClick={e => e.stopPropagation()}>
                                {renderQtyControl(item, rowIdx, isActive)}
                              </TableCell>

                              {/* RATE */}
                              <TableCell align="right" onClick={e => e.stopPropagation()}>
                                {renderRateControl(item, rowIdx, isActive)}
                              </TableCell>

                              {/* UNIT PRICE EX.TAX */}
                              <TableCell align="right"><Typography sx={{ fontSize: 13, fontWeight: 600, color: "#374151" }}><Amount value={INR(item.unitPrice)} /></Typography></TableCell>

                              {/* DISCOUNT % */}
                              <TableCell align="right" onClick={e => e.stopPropagation()}>
                                {renderDiscountControl(item, rowIdx, isActive)}
                              </TableCell>

                              {/* TOTAL */}
                              <TableCell align="right">
                                <Typography sx={{ fontSize: 13, fontWeight: 700, color: isActive ? "#0D47A1" : "#1A1A2E" }}><Amount value={INR(itemTotal)} /></Typography>
                              </TableCell>
                              <TableCell onClick={e => e.stopPropagation()}><IconButton size="small" onClick={() => removeItem(item.code)} sx={{ color: "#D1D5DB", "&:hover": { color: "#C8102E", bgcolor: "#FEE2E2" } }}><DeleteOutlineIcon sx={{ fontSize: 15 }} /></IconButton></TableCell>
                            </TableRow>
                          </Fade>
                        );
                      })}
                    </TableBody>
                  </Table>
                </Box>

                {/* Total row pinned to bottom */}
                <Box sx={{ flexShrink: 0, minWidth: CART_TABLE_MIN_WIDTH, overflowY: "hidden", overflowX: "hidden", ...cartScrollbarSx }}>
                <Table size="small" sx={{ borderCollapse: "separate", tableLayout: "fixed", width: "100%" }}>
                  <CartColGroup />
                  <TableBody>
                    <TableRow sx={{ bgcolor: "#F8FAFC", "& .MuiTableCell-root": { borderTop: "2px solid #E5E7EB", borderBottom: "none", py: 1, height: 34, bgcolor: "#F8FAFC" } }}>
                      <TableCell sx={{ p: 0 }} /><TableCell />
                      <TableCell><Typography sx={{ fontSize: 13, fontWeight: 800, color: "#374151" }}>Total</Typography></TableCell>
                      {/* One cell per column, in header order — see CART_COL_WIDTHS. */}
                      <TableCell align="right"><Typography sx={{ fontSize: 13, fontWeight: 600, color: "#374151" }}><Amount value={INR(items.length > 0 ? totalGstRow : 0)} /></Typography></TableCell>
                      <TableCell align="center"><Typography sx={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>{items.length > 0 ? totalUnits : 0}</Typography></TableCell>
                      <TableCell align="right" />
                      <TableCell align="right"><Typography sx={{ fontSize: 13, fontWeight: 600, color: "#374151" }}><Amount value={INR(items.length > 0 ? subtotal : 0)} /></Typography></TableCell>
                      <TableCell align="right">
                        {items.length > 0 && itemDiscountTotal > 0
                          ? <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#C8102E" }}>- <Amount value={INR(itemDiscountTotal)} /></Typography>
                          : <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#D1D5DB" }}>—</Typography>
                        }
                      </TableCell>
                      <TableCell align="right"><Typography sx={{ fontSize: 13, fontWeight: 700, color: "#000" }}><Amount value={INR(items.length > 0 ? totalAmtRow : 0)} /></Typography></TableCell>
                      <TableCell />
                    </TableRow>
                  </TableBody>
                </Table>
                </Box>
              </Box>
            )}
          </Paper>

            {/* Customer panel — search row + Bill To / Ship To cards */}
            <Paper elevation={0} sx={{ flexShrink: 0, border: zone === "CUSTOMER" ? `2px solid ${modeAccent}` : "1px solid #E5E7EB", borderRadius: 2.5, p: { xs: 1.75, sm: 2.25 },  bgcolor: "#fff", transition: "border 0.2s, box-shadow 0.2s", position: "relative", boxShadow: zone === "CUSTOMER" ? `0 0 0 3px ${modeTheme.focusRing}` : "none" }}>
              {/* Header — title left, ledger + add/edit actions right */}
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, mb: 1, flexWrap: "wrap" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                  <PersonSearchIcon sx={{ fontSize: 18, color: modeAccent }} />
                  <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#1F2937" }}>Customer Details</Typography>
                  {customer.id && <Chip label="Clear" size="small" onDelete={() => { setCustomer(EMPTY_CUSTOMER); setSelectedApiCustomer(null); setCustomerQuery(""); clearCustomerResults(); }} sx={{ fontSize: 9, height: 18, bgcolor: "#FEE2E2", color: "#C8102E", fontWeight: 700 }} />}
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Button disabled={!customer.id} size="small" variant="outlined" onClick={() => setCustomerLedgerOpen(true)} sx={{ borderColor: "#D1D5DB", color: "#374151", fontSize: 11, fontWeight: 600, px: 1.5, py: 0.6, borderRadius: 1.5, minWidth: 0, whiteSpace: "nowrap", textTransform: "none", "&:hover": { borderColor: modeAccent, color: modeAccent, bgcolor: modeBg } }}>View Ledger / History</Button>
                  <Button size="small" variant="contained" disabled={customer.id ? !canEditCustomer : !canCreateCustomer} onClick={() => setAddCustomerOpen(true)} sx={{ bgcolor: modeAccent, fontSize: 11, fontWeight: 700, borderRadius: 1.5, px: 1.75, py: 0.6, whiteSpace: "nowrap", textTransform: "none", boxShadow: "none", "&:hover": { bgcolor: modeTheme.accentHover, boxShadow: "none" } }}>{customer.id ? "Edit Customer" : "+ Add Customer"}</Button>
                </Box>
              </Box>

              {/* Search / autocomplete row — one field searches by name, company or mobile.
                  Vehicle No only joins the row when POS settings enable it. */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: showVehicleNo ? "minmax(0,1.3fr) auto minmax(0,1fr) auto minmax(0,1fr)" : "minmax(0,1.3fr) auto minmax(0,1fr)" }, columnGap: 1.5, rowGap: 0.75, alignItems: "center" }}>
                <Box sx={{ position: "relative" }}>
                  <TextField inputRef={customerNameRef} value={customerQuery} onChange={e => handleCustomerQueryChange(e.target.value)} onFocus={() => { setZone("CUSTOMER"); if (customer.id) { setCustomerQuery(""); clearCustomerResults(); } else if (customerQuery.trim()) { setCustomerSuggestionsOpen(true); setCustomerSuggestionIdx(-1); } }} onBlur={() => setTimeout(() => setCustomerSuggestionsOpen(false), 180)} placeholder="Search by name, company or mobile" size="small" autoComplete="off" fullWidth InputProps={{ endAdornment: <InputAdornment position="end"><SearchIcon sx={{ fontSize: 16, color: "#6B7280" }} /></InputAdornment> }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.75, fontSize: 12, bgcolor: "#fff", "& fieldset": { borderColor: "#E2E8F0" }, "&:hover fieldset": { borderColor: modeAccent }, "&.Mui-focused fieldset": { borderColor: modeAccent } } }} inputProps={{ style: { padding: "7px 12px", fontWeight: 600 } }} />

                  {customerSuggestionsOpen && customerQuery.trim() && (
                    <Paper elevation={8} sx={{ position: "absolute", bottom: "calc(100% + 4px)", left: 0, right: 0, zIndex: 9998, borderRadius: 2, border: "1px solid #E5E7EB", overflow: "hidden", boxShadow: "0 -16px 40px rgba(15,23,42,0.16)" }}>
                      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, px: 1.5, py: 1, bgcolor: modeAccent }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.7, minWidth: 0 }}>
                          <PersonSearchIcon sx={{ fontSize: 14, color: "#fff", flexShrink: 0 }} />
                          <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: "#fff", letterSpacing: "0.07em" }}>CUSTOMER SEARCH</Typography>
                            <Typography sx={{ fontSize: 9.5, fontWeight: 600, color: "#fff", whiteSpace: "nowrap" }}>Select to auto-fill mobile, address and GSTIN.</Typography>
                          </Box>
                        </Box>
                        {customerLoading
                          ? <CircularProgress size={12} sx={{ color: "#fff" }} />
                          : <Box sx={{ px: 0.9, py: 0.25, borderRadius: 999, bgcolor: "rgba(255,255,255,0.18)" }}>
                              <Typography sx={{ fontSize: 9, fontWeight: 800, color: "#fff", whiteSpace: "nowrap" }}>{customerResults.length} result{customerResults.length !== 1 ? "s" : ""}</Typography>
                            </Box>
                        }
                      </Box>
                      {!customerLoading && customerResults.length === 0
                        ? <Box sx={{ px: 2, py: 3, textAlign: "center" }}><Typography sx={{ fontSize: 12, color: "#9CA3AF" }}>No matching customers found.</Typography></Box>
                        : <Box ref={customerSuggestionListRef} sx={{ maxHeight: 280, overflowY: "auto", bgcolor: "#fff" }}>
                            {customerResults.map((c, idx) => (
                              <Box key={c.cust_uuid} onMouseDown={() => handleSelectCustomer(c)} sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 1, px: 1.5, py: 1.1, borderBottom: "1px solid #F8FAFC", cursor: "pointer", bgcolor: idx === customerSuggestionIdx ? modeTheme.tint : "#fff", borderLeft: idx === customerSuggestionIdx ? `3px solid ${modeAccent}` : "3px solid transparent", "&:hover": { bgcolor: modeTheme.tint } }}>
                                <Box sx={{ minWidth: 0 }}>
                                  {c.cust_name && <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#1F2937", lineHeight: 1.3 }}>{c.cust_name}</Typography>}
                                  {c.cpy_name && <Typography sx={{ fontSize: 11, fontWeight: 600, color: c.cust_name ? "#6B7280" : "#1F2937", lineHeight: 1.3 }}>{c.cust_name ? `🏢 ${c.cpy_name}` : c.cpy_name}</Typography>}
                                  <Typography sx={{ fontSize: 10, color: "#9CA3AF", mt: 0.2 }}>{primaryMobile(c)}{c.city ? ` • ${c.city}` : ""}</Typography>
                                </Box>
                                {c.gst && <Typography sx={{ fontSize: 9, fontWeight: 700, color: "#6B7280", whiteSpace: "nowrap" }}>{c.gst}</Typography>}
                              </Box>
                            ))}
                          </Box>
                      }
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", px: 1.5, py: 0.85, bgcolor: "#FCFCFD", borderTop: "1px solid #EEF2F7" }}>
                        <Typography sx={{ fontSize: 9, color: "#9CA3AF", fontWeight: 700 }}>Type to search by name or mobile</Typography>
                        <Button size="small" variant="contained" disabled={!canCreateCustomer} onClick={() => { setCustomerSuggestionsOpen(false); setSelectedApiCustomer(null); setAddCustomerOpen(true); }} sx={{ bgcolor: modeAccent, fontSize: 9, fontWeight: 800, borderRadius: 1.5, px: 1.1, py: 0.45, "&:hover": { bgcolor: modeTheme.accentHover } }}>+ Add New</Button>
                      </Box>
                    </Paper>
                  )}
                </Box>
                <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#6B7280", whiteSpace: "nowrap", display: { xs: "none", sm: "block" } }}>GSTIN / UIN</Typography>
                <TextField
                  value={customer.gstin}
                  placeholder="GSTIN / UIN"
                  size="small"
                  fullWidth
                  InputProps={{ readOnly: true }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.75, fontSize: 12, bgcolor: "#fff", "& fieldset": { borderColor: "#E2E8F0" } } }}
                  inputProps={{ style: { padding: "7px 12px", fontWeight: 600, letterSpacing: "0.03em" } }}
                />
                {showVehicleNo && (
                  <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#6B7280", whiteSpace: "nowrap", display: { xs: "none", sm: "block" } }}>Vehicle No</Typography>
                )}
                {showVehicleNo && (
                  <TextField
                    value={vehicleNo}
                    onChange={e => setVehicleNo(e.target.value.toUpperCase())}
                    onFocus={() => setZone("CUSTOMER")}
                    placeholder="Vehicle No"
                    size="small"
                    fullWidth
                    autoComplete="off"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LocalShippingOutlinedIcon sx={{ fontSize: 14, color: "#9CA3AF" }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.75, fontSize: 12, bgcolor: "#fff", "& fieldset": { borderColor: "#E2E8F0" }, "&:hover fieldset": { borderColor: modeAccent }, "&.Mui-focused fieldset": { borderColor: modeAccent } } }}
                    inputProps={{ style: { padding: "7px 12px", fontWeight: 600, letterSpacing: "0.03em" }, maxLength: 20 }}
                  />
                )}
              </Box>

              {/* Bill To / Ship To visual cards (read-only summary of the same customer record) */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5, mt: 1.25 }}>
                {[
                  {
                    key: "bill",
                    title: "Bill To",
                    icon: <DescriptionOutlinedIcon sx={{ fontSize: 15, color: modeAccent }} />,
                    address: customer.address || "No address on file",
                    // Billing comes from the selected customer — pick a different one.
                    onEdit: () => { setCustomerQuery(""); clearCustomerResults(); customerNameRef.current?.focus(); },
                    editDisabled: false,
                  },
                  {
                    key: "ship",
                    title: "Ship To",
                    icon: <LocalShippingOutlinedIcon sx={{ fontSize: 15, color: modeAccent }} />,
                    address: shipSameAsBilling ? (customer.address || "No address on file") : (customer.shippingAddress || "No shipping address on file"),
                    // The shipping address lives on the customer record.
                    onEdit: () => setAddCustomerOpen(true),
                    editDisabled: !customer.id || !canEditCustomer,
                  },
                ].map(card => (
                  <Box key={card.key} sx={{ border: "1px solid #E5E7EB", borderRadius: 2, bgcolor: "#fff", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, px: 1.25, py: 0.6, bgcolor: "#F9FAFB", borderBottom: "1px solid #EEF0F3" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.7 }}>
                        {card.icon}
                        <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#1F2937" }}>
                          {card.title}
                          {card.key === "ship" && <Box component="span" sx={{ fontWeight: 500, color: "#9CA3AF" }}> (Optional)</Box>}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        {card.key === "ship" && (
                          // Mirrors the customer record's own flag — change it via Edit Customer.
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <Box sx={{ width: 13, height: 13, borderRadius: 0.5, border: `1.5px solid ${shipSameAsBilling ? modeAccent : "#D1D5DB"}`, bgcolor: shipSameAsBilling ? modeAccent : "#fff", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 9, fontWeight: 900, lineHeight: 1 }}>
                              {shipSameAsBilling && "✓"}
                            </Box>
                            <Typography sx={{ fontSize: 11, color: "#374151", fontWeight: 500, whiteSpace: "nowrap" }}>Same as Billing</Typography>
                          </Box>
                        )}
                        <IconButton size="small" disabled={card.editDisabled} onClick={card.onEdit} sx={{ p: 0.3, color: "#6B7280", "&:hover": { color: modeAccent, bgcolor: modeBg } }}>
                          <EditIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Box>
                    </Box>
                    {/* No fixed height — the card grows with whatever the customer has on file */}
                    <Box sx={{ px: 1.25, py: 0.9, minHeight: 90 }}>
                      {customer.name && <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#1F2937", lineHeight: 1.3 }}>{customer.name}</Typography>}
                      {customer.mobile && <Typography sx={{ fontSize: 11, color: "#6B7280", mt: 0.2 }}>{customer.mobile}</Typography>}
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0.5, mt: 0.4 }}>
                        <LocationOnOutlinedIcon sx={{ fontSize: 14, color: "#9CA3AF", mt: "1px", flexShrink: 0 }} />
                        <Typography sx={{ fontSize: 11, fontWeight: 600, color: customer.id ? "#374151" : "#9CA3AF", lineHeight: 1.35 }}>{card.address}</Typography>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Paper>
        </Box>

          {/* ─────────────────────── RIGHT COLUMN (SIDEBAR) ─────────────────────── */}
          <Box sx={{ width: { xs: "100%", lg: 340, xl: 360 }, flexShrink: 0, minHeight: { xs: "auto", lg: 0 }, display: "flex", flexDirection: "column", gap: { xs: 0.6, sm: 0.75 }, overflow: { xs: "visible", lg: "hidden" } }}>

          <Box sx={{ flex: "1 1 auto", minHeight: { xs: "auto", lg: 0 }, overflowY: { xs: "visible", lg: "auto" }, display: "flex", flexDirection: "column", gap: { xs: 1, sm: 1.25 } }}>

            {/* SUMMARY card */}
            <Paper elevation={0} sx={{ border: "1px solid #E5E7EB", borderRadius: 2.5, p: 2.25, bgcolor: "#fff" }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, mb: 2 }}>
                <Typography sx={{ fontSize: 14.5, fontWeight: 800, letterSpacing: "0.06em", color: "#374151" }}>SUMMARY</Typography>
                <Box onClick={handleOpenPicker}
                  sx={{ display: "flex", alignItems: "center", gap: 0.6, bgcolor: modeTheme.chipBg, border: `1px solid ${modeTheme.accent}`, borderRadius: 1.5, px: 1, py: 0.4, transition: "all 0.2s", cursor: "pointer", whiteSpace: "nowrap", position: "relative" }}>
                  <CalendarTodayIcon sx={{ fontSize: 14, color: modeTheme.accent, flexShrink: 0 }} />
                  <Typography sx={{ fontSize: 10, color: modeTheme.accent, fontWeight: 700, letterSpacing: "0.04em" }}>
                    DATE
                  </Typography>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: modeTheme.accent, whiteSpace: "nowrap" }}>
                    {invoiceDate ? formatDateDisplay(invoiceDate) : "Select date"}
                  </Typography>
                  <input ref={inputRef} type="date" value={invoiceDate} onChange={(e) => { invoiceDatePickedRef.current = true; setInvoiceDate(e.target.value); }} style={{ position: "absolute", opacity: 0, pointerEvents: "none" }} />
                </Box>
              </Box>

              {/* Document number and — when POS settings collect it — the
                  buyer's PO reference. These are optional metadata rather than
                  figures, so they sit above the money rows in one boxed
                  group. */}
              <Box data-pos-meta-fields sx={{ border: "1px solid #E5E7EB", borderRadius: 2, p: 1.25, mb: 1.75, display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", columnGap: 2, rowGap: 1, alignItems: "center" }}>
                <Box sx={{ display: "contents" }}>
                  <Typography sx={{ gridColumn: 1, fontSize: 13.5, color: "#6B7280", whiteSpace: "nowrap" }}>{invoiceNoLabel}</Typography>
                  <TextField
                    inputRef={invoiceNoInputRef}
                    value={displayInvoiceNo}
                    // Digits only while overriding: the endpoint takes the
                    // running number, and the rendered id around it is the
                    // server's to compose.
                    onChange={(e) => { setInvoiceNoTouched(true); setInvoiceNo(e.target.value.replace(/[^0-9]/g, "")); }}
                    placeholder={docSequence || saleId ? "Auto" : "Loading…"}
                    size="small"
                    InputProps={{
                      readOnly: !invoiceNoEditing,
                      startAdornment: invoiceNoEditing && activeAffixes.prefix ? (
                        <InputAdornment position="start" disablePointerEvents sx={{ mr: 0 }}>
                          <Typography sx={affixAdornmentSx}>{activeAffixes.prefix}</Typography>
                        </InputAdornment>
                      ) : undefined,
                      // The suffix (mid-edit) and the renumber button share the
                      // end of the field, so the button sits inside the box and
                      // the row stays the same width as the PO fields below.
                      endAdornment: canOverrideNumber || (invoiceNoEditing && activeAffixes.suffix) ? (
                        <InputAdornment position="end" sx={{ ml: 0 }}>
                          {invoiceNoEditing && activeAffixes.suffix && (
                            <Typography sx={{ ...affixAdornmentSx, pointerEvents: "none" }}>{activeAffixes.suffix}</Typography>
                          )}
                          {/* Renumbering only applies to a new document —
                              reopening a saved one shows its id with no way
                              to change it. */}
                          {canOverrideNumber && (
                            <Tooltip title={invoiceNoEditing ? "Done" : `Set ${posTypeLabel.toLowerCase()} number`}>
                              <IconButton
                                size="small"
                                disabled={!docSequence}
                                onClick={() => {
                                  const next = !invoiceNoEditing;
                                  setInvoiceNoEditing(next);
                                  // Seed with the number the counter would have
                                  // used, padded as it prints, so skipping ahead
                                  // is a one-character edit and the field still
                                  // reads as the id it was showing a moment ago.
                                  if (next) {
                                    setInvoiceNoTouched(true);
                                    setInvoiceNo(docSequence?.next_seq ? padSeq(docSequence.next_seq) : "");
                                    setTimeout(() => invoiceNoInputRef.current?.focus(), 10);
                                  } else {
                                    // Done: re-pad whatever was typed, so "12"
                                    // settles as "012" rather than looking like
                                    // another id.
                                    const typed = parseInt(invoiceNo, 10);
                                    if (Number.isInteger(typed) && typed > 0) setInvoiceNo(padSeq(typed));
                                  }
                                }}
                                sx={{ ml: 0.5, p: 0.4, borderRadius: 1, color: invoiceNoEditing ? modeAccent : "#9CA3AF", bgcolor: invoiceNoEditing ? modeBg : "transparent", "&:hover": { color: modeAccent, bgcolor: modeBg }, "&.Mui-disabled": { color: "#D1D5DB" } }}>
                                <EditIcon sx={{ fontSize: 14 }} />
                              </IconButton>
                            </Tooltip>
                          )}
                        </InputAdornment>
                      ) : undefined,
                    }}
                    inputMode={invoiceNoEditing ? "numeric" : undefined}
                    // With the button inside, the right padding is the
                    // button's own margin rather than the input's 10px.
                    sx={{ gridColumn: 2, width: "100%", minWidth: 0, "& .MuiOutlinedInput-root": { borderRadius: 1.5, bgcolor: invoiceNoEditing ? "#fff" : "#F8FAFC", ...(canOverrideNumber && { pr: 0.5 }), ...(invoiceNoEditing && { justifyContent: "flex-end", pl: 1.25 }), "& fieldset": { borderColor: "#E5E7EB" }, "&:hover fieldset": { borderColor: invoiceNoEditing ? modeAccent : "#E5E7EB" }, "&.Mui-focused fieldset": { borderColor: modeAccent } } }}
                    inputProps={{ style: { padding: invoiceNoEditing ? "6px 0" : canOverrideNumber ? "6px 0 6px 10px" : "6px 10px", width: invoiceNoEditing ? invoiceNoEditWidth : undefined, fontSize: 12.5, fontWeight: 900, color: "#111827", textAlign: "right", letterSpacing: "0.02em" }, maxLength: 12 }}
                  />
                </Box>

                {/* Overriding is not just this one document: the server rolls
                    its counter to match, so everything after continues from
                    here. Worth saying before they save. */}
                {/* {invoiceNoTouched && canOverrideNumber && (
                  <Typography sx={{ gridColumn: "1 / -1", fontSize: 10.5, color: invoiceNoOverride ? "#6B7280" : "#C8102E", mt: -0.5, textAlign: "right", lineHeight: 1.4 }}>
                    {invoiceNoOverride
                      ? <>Saves as <Box component="span" sx={{ fontWeight: 800, color: "#111827" }}>{overridePreview}</Box> · next is {invoiceNoOverride + 1}</>
                      : "Enter a whole number above zero"}
                  </Typography>
                )} */}

                {showPurchaseOrder && (
                <Box sx={{ display: "contents" }}>
                  <Typography sx={{ gridColumn: 1, fontSize: 13.5, color: "#6B7280", whiteSpace: "nowrap" }}>PO Number</Typography>
                  <TextField
                    value={poNumber}
                    onChange={(e) => setPoNumber(e.target.value.toUpperCase())}
                    placeholder="PO Number"
                    size="small"
                    autoComplete="off"
                    sx={{ gridColumn: 2, width: "100%", minWidth: 0, "& .MuiOutlinedInput-root": { borderRadius: 1.5, bgcolor: "#fff", "& fieldset": { borderColor: "#E5E7EB" }, "&:hover fieldset": { borderColor: modeAccent }, "&.Mui-focused fieldset": { borderColor: modeAccent } } }}
                    inputProps={{ style: { padding: "6px 10px", fontSize: 12.5, fontWeight: 700, color: "#111827", textAlign: "right", letterSpacing: "0.02em" }, maxLength: 40 }}
                  />
                </Box>
                )}

                {showPurchaseOrder && (
                <Box sx={{ display: "contents" }}>
                  <Typography sx={{ gridColumn: 1, fontSize: 13.5, color: "#6B7280", whiteSpace: "nowrap" }}>PO Date</Typography>
                  <Box
                    onClick={handleOpenPoDatePicker}
                    sx={{ position: "relative", display: "flex", alignItems: "center", gap: 0.6, gridColumn: 2, minWidth: 0, height: 31, px: 1.25, borderRadius: 1.5, border: "1px solid #E5E7EB", bgcolor: "#fff", cursor: "pointer", "&:hover": { borderColor: modeAccent } }}>
                    <CalendarTodayIcon sx={{ fontSize: 14, color: poDate ? modeAccent : "#9CA3AF", flexShrink: 0 }} />
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: poDate ? "#111827" : "#9CA3AF", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {poDate ? formatDateDisplay(poDate) : "Select date"}
                    </Typography>
                    {poDate && (
                      <IconButton
                        size="small"
                        onClick={(e) => { e.stopPropagation(); setPoDate(""); }}
                        sx={{ p: 0.2, ml: "auto", color: "#9CA3AF", "&:hover": { color: modeAccent } }}>
                        <CloseIcon sx={{ fontSize: 12 }} />
                      </IconButton>
                    )}
                    <input
                      ref={poDateInputRef}
                      type="date"
                      value={poDate}
                      onChange={(e) => setPoDate(e.target.value)}
                      style={{ position: "absolute", opacity: 0, pointerEvents: "none", width: 0, height: 0 }}
                    />
                  </Box>
                </Box>
                )}
              </Box>

              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.6 }}>
                <Typography sx={{ fontSize: 13.5, color: "#6B7280" }}>Total Items</Typography>
                <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#111827" }}>{items.length}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.6 }}>
                <Typography sx={{ fontSize: 13.5, color: "#6B7280" }}>Sub Total</Typography>
                <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#111827" }}>{INR(items.length > 0 ? subtotal : 0)}</Typography>
              </Box>

              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.6, gap: 1 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, minWidth: 0 }}>
                  <Typography sx={{ fontSize: 13.5, color: "#6B7280", whiteSpace: "nowrap" }}>
                    Discount{gstMode === "before" && " (Before GST)"}
                  </Typography>
                  {hasDiscount && discountPctLabel && (
                    <Box component="span" sx={{ px: 0.75, py: 0.1, borderRadius: 999, bgcolor: "#FEE2E2", color: "#C8102E", fontSize: 11, fontWeight: 800, lineHeight: 1.5 }}>
                      {discountPctLabel}
                    </Box>
                  )}
                </Box>
                {hasDiscount ? (
                  <Box onClick={() => setDiscountModalOpen(true)}
                    sx={{ display: "flex", alignItems: "center", gap: 0.4, pl: 1, pr: 0.5, py: 0.3, borderRadius: 999, bgcolor: "#FEE2E2", cursor: "pointer", "&:hover": { bgcolor: "#FECACA" }, transition: "background 0.15s" }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: "#C8102E", whiteSpace: "nowrap" }}>
                      - ₹{discountTotalAmt.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </Typography>
                    <IconButton size="small"
                      onClick={(e) => { e.stopPropagation(); setDiscountPct("0"); setDiscount("0"); }}
                      sx={{ p: 0.2, color: "#C8102E", "&:hover": { bgcolor: "#FCA5A5" } }}>
                      <CloseIcon sx={{ fontSize: 12 }} />
                    </IconButton>
                  </Box>
                ) : (
                  <Button onClick={() => setDiscountModalOpen(true)} disabled={items.length === 0} size="small" startIcon={<AddCircleOutlineIcon sx={{ fontSize: 15 }} />}
                    sx={{ minWidth: 0, px: 1.25, py: 0.35, fontSize: 10.5, fontWeight: 500, color: modeAccent, borderRadius: 999, bgcolor: modeBg, "&:hover": { bgcolor: "#FEE2E2" }, "&.Mui-disabled": { color: "#B0B7C4", bgcolor: "#F3F4F6" } }}>
                    Add Discount
                  </Button>
                )}
              </Box>

              {gstAmount > 0 && (
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.6 }}>
                  <Typography sx={{ fontSize: 13.5, color: "#6B7280" }}>Tax (GST)</Typography>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#111827" }}>{INR(gstAmount)}</Typography>
                </Box>
              )}

              {!isNonSaleDoc && (
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                  <Typography sx={{ fontSize: 13.5, color: "#6B7280" }}>Round Off</Typography>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: roundoffValue > 0 ? "#16A34A" : "#C8102E" }}>
                    {roundoffValue > 0 ? "+" : ""}{roundoffValue.toFixed(2)}
                  </Typography>
                </Box>
              )}

              {/* TOTAL AMOUNT highlighted bar */}
              <Box sx={{ bgcolor: modeTheme.totalBg, border: `1px solid ${modeTheme.totalBorder}`, borderRadius: 2, px: 1.5, py: 1.1, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", rowGap: 0.25, columnGap: 1, mb: 2 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.05em", color: modeTheme.totalText, whiteSpace: "nowrap" }}>TOTAL AMOUNT</Typography>
                <Typography sx={{ fontSize: 20, fontWeight: 900, color: modeTheme.totalText, whiteSpace: "nowrap" }}>{INR(grandTotal)}</Typography>
              </Box>

              {!isNonSaleDoc && (
                <>
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.4, mb: 0.6 }}>
                      <Typography sx={{ fontSize: 11.5, color: "#9CA3AF", fontWeight: 700, letterSpacing: "0.05em" }}>RECEIVED AMOUNT</Typography>
                      <Tooltip title={`Total due: ${INR(grandTotal)}`}>
                        <InfoOutlinedIcon sx={{ fontSize: 13, color: "#D1D5DB" }} />
                      </Tooltip>
                    </Box>
                    <TextField
                      inputRef={receivedRef}
                      value={receivedAmount}
                      onChange={e => { setReceivedDirty(true); setReceivedAmount(e.target.value.replace(/[^0-9.]/g, "")); }}
                      onFocus={() => { setZone("FOOTER"); setFooterFocus("RECEIVED"); }}
                      placeholder="0.00" size="small" fullWidth
                      InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                      inputProps={{ style: { fontWeight: 800, fontSize: 16, textAlign: "right" } }}
                      sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5, "& fieldset": { borderColor: isFooterActive("RECEIVED") ? "#C8102E" : "#E5E7EB", borderWidth: isFooterActive("RECEIVED") ? 2 : 1 }, "&:hover fieldset": { borderColor: "#C8102E" } } }}
                    />
                  </Box>

                  {hasBalanceDue && (
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Typography sx={{ fontSize: 13.5, color: "#6B7280" }}>Balance Due</Typography>
                      <Typography sx={{ fontSize: 15, fontWeight: 800, color: "#C8102E" }}>
                        {INR(grandTotal - received)}
                      </Typography>
                    </Box>
                  )}

                  {/* Status and due date sit right under Balance Due — the date
                      only exists when there is a balance, and it is that
                      balance the status describes. */}
                  <Box sx={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 1.5, mt: 1.75, pt: 1.75, borderTop: "1px dashed #E5E7EB" }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: 11.5, color: "#9CA3AF", fontWeight: 600, letterSpacing: "0.05em", mb: 0.75, whiteSpace: "nowrap" }}>PAYMENT STATUS</Typography>
                      {/* Same height as the date box, so the two values line up. */}
                      <Typography sx={{ height: 33, display: "flex", alignItems: "center", fontSize: 14, fontWeight: 800, color: status.color, letterSpacing: "0.03em" }}>{status.label}</Typography>
                    </Box>

                    {hasBalanceDue && (
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontSize: 11.5, color: "#9CA3AF", fontWeight: 600, letterSpacing: "0.05em", mb: 0.75, whiteSpace: "nowrap" }}>DUE DATE</Typography>
                        <Box
                          onClick={() => { setZone("FOOTER"); handleOpenDueDatePicker(); }}
                          sx={{
                            position: "relative",
                            display: "flex", alignItems: "center", gap: 0.6,
                            minWidth: 140, height: 33,
                            px: 1.25,
                            borderRadius: 1.5,
                            border: "1px solid #E5E7EB",
                            bgcolor: "#fff",
                            cursor: "pointer",
                            "&:hover": { borderColor: "#C8102E" },
                          }}
                        >
                          <CalendarTodayIcon sx={{ fontSize: 14, color: "#6B7280" }} />
                          <Typography sx={{ fontSize: "13.5px", fontWeight: 600, color: "#111827" }}>
                            {dueDate ? formatDateDisplay(dueDate) : "Select date"}
                          </Typography>
                          <input
                            ref={dueDateInputRef}
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            min={invoiceDate}
                            style={{ position: "absolute", opacity: 0, pointerEvents: "none", width: 0, height: 0 }}
                          />
                        </Box>
                      </Box>
                    )}
                  </Box>

                  {/* Payment type + reference, each under its own dashed divider
                      so the card reads as one continuous settlement flow. */}
                  <Box sx={{ mt: 1.75, pt: 1.75, borderTop: "1px dashed #E5E7EB" }}>
                    <Typography sx={{ fontSize: 11.5, color: "#9CA3AF", fontWeight: 600, letterSpacing: "0.05em", mb: 0.75 }}>PAYMENT TYPE</Typography>
                    <Select value={paymentType} onChange={e => setPaymentType(e.target.value as PaymentType)} onFocus={() => { setZone("FOOTER"); setFooterFocus("PAYMENT_TYPE"); }}
                      size="small" fullWidth
                      renderValue={(val) => {
                        const Icon = PAYMENT_TYPE_ICON[val as PaymentType];
                        return (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                            <Icon sx={{ fontSize: 18, color: modeAccent }} />
                            <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#111827" }}>{val}</Typography>
                          </Box>
                        );
                      }}
                      sx={{ borderRadius: 1.5, "& .MuiSelect-select": { py: "8px" }, "& fieldset": { borderColor: isFooterActive("PAYMENT_TYPE") ? "#C8102E" : "#E5E7EB", borderWidth: isFooterActive("PAYMENT_TYPE") ? 2 : 1 }, "&:hover fieldset": { borderColor: "#C8102E" } }}>
                      {enabledPaymentTypes.map(val => {
                        const Icon = PAYMENT_TYPE_ICON[val];
                        return (
                          <MenuItem key={val} value={val} sx={{ gap: 1, fontSize: 13.5, fontWeight: 600 }}>
                            <Icon sx={{ fontSize: 18, color: "#6B7280" }} />
                            {val}
                          </MenuItem>
                        );
                      })}
                    </Select>
                  </Box>

                  <Box sx={{ mt: 1.75, pt: 1.75, borderTop: "1px dashed #E5E7EB" }}>
                    <Typography sx={{ fontSize: 11.5, color: "#9CA3AF", fontWeight: 600, letterSpacing: "0.05em", mb: 0.75 }}>REFERENCE NO.</Typography>
                    <TextField inputRef={refNoRef} value={referenceNo} onChange={e => setReferenceNo(e.target.value)} onFocus={() => { setZone("FOOTER"); setFooterFocus("REF_NO"); }} placeholder="Transaction ID" size="small" fullWidth
                      inputProps={{ style: { padding: "8px 10px", fontSize: 13.5 } }}
                      sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5, "& fieldset": { borderColor: isFooterActive("REF_NO") ? "#C8102E" : "#E5E7EB", borderWidth: isFooterActive("REF_NO") ? 2 : 1 }, "&:hover fieldset": { borderColor: "#C8102E" } } }} />
                  </Box>
                </>
              )}
            </Paper>

          </Box>

            {/* Note + Preview row (kept alongside payment/summary controls) */}
            <Box sx={{ display: "flex", gap: 1 }}>
              {/* <Button onClick={() => setNoteModalOpen(true)} variant="outlined" startIcon={<NoteAltOutlinedIcon sx={{ fontSize: 14 }} />}
                sx={{ flex: 1, minWidth: 0, justifyContent: "flex-start", borderRadius: 2, py: 0.85, px: 1.5, fontSize: 12, fontWeight: 700, color: hasNote ? "#16A34A" : "#6B7280", borderColor: hasNote ? "#86EFAC" : "#E5E7EB", borderWidth: hasNote ? 1.5 : 1, bgcolor: hasNote ? "#F0FDF4" : "#FAFAFA", "&:hover": { borderColor: "#6EE7B7", bgcolor: "#F0FDF4", color: "#16A34A" }, transition: "all 0.18s", textTransform: "none", gap: 0.5 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flex: 1 }}>
                  <span>Note</span>
                  <Box component="span" sx={{ fontSize: 9, opacity: 0.55 }}>[F7]</Box>
                </Box>
                {hasNote && <Chip label="Added" size="small" sx={{ height: 18, fontSize: 10, fontWeight: 700, bgcolor: "#DCFCE7", color: "#166534", border: "none", ml: 0.5 }} />}
              </Button> */}

              {/* Same outlined shape as Note so the pair reads as one row.
                  An empty cart has nothing to preview, hence the disabled state. */}
              <Button onClick={() => setPreviewOpen(true)} disabled={items.length === 0} variant="outlined" startIcon={<VisibilityOutlinedIcon sx={{ fontSize: 14 }} />}
                sx={{ flex: 1, minWidth: 0, justifyContent: "flex-start", borderRadius: 2, py: 0.85, px: 1.5, fontSize: 12, fontWeight: 700, color: "#6B7280", borderColor: "#E5E7EB", bgcolor: "#FAFAFA", "&:hover": { borderColor: modeAccent, bgcolor: modeBg, color: modeAccent }, "&.Mui-disabled": { bgcolor: "#fff", color: "#C7CDD6", borderColor: "#EEF1F5" }, transition: "all 0.18s", textTransform: "none", gap: 0.5 }}>
                Preview
              </Button>
            </Box>

            {/* PRINT + SAVE row */}
            <Box sx={{ display: "flex", gap: 1, alignItems: "stretch" }}>
              <Tooltip title={printEnabled ? "Print ON" : "Print OFF"}>
                <Box onClick={() => setPrintEnabled(p => !p)}
                  sx={{ width: 92, display: "flex", alignItems: "center", justifyContent: "center", gap: 0.75, border: "1px solid #E5E7EB", borderRadius: 2, cursor: "pointer", bgcolor: "#F9FAFB", "&:hover": { bgcolor: "#F3F4F6" }, transition: "background 0.15s", flexShrink: 0 }}>
                  <Box sx={{ width: 34, height: 18, borderRadius: 999, bgcolor: printEnabled ? modeAccent : "#D1D5DB", display: "flex", alignItems: "center", justifyContent: printEnabled ? "flex-end" : "flex-start", px: 0.3, transition: "background 0.15s" }}>
                    <Box sx={{ width: 14, height: 14, borderRadius: "50%", bgcolor: "#fff", boxShadow: "0 1px 2px rgba(0,0,0,0.25)", transition: "all 0.15s" }} />
                  </Box>
                  <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#6B7280", letterSpacing: "0.05em" }}>PRINT</Typography>
                </Box>
              </Tooltip>
              <Button variant="contained"
                startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon sx={{ fontSize: 18 }} />}
                onClick={handleSave} disabled={!canSave || saving || items.length === 0 || received > grandTotal + 0.01}
                sx={{ ...footerOutline("SAVE"), flex: 1, minWidth: 0, bgcolor: modeAccent, color: "#fff", fontSize: 14, fontWeight: 800, py: 0.9, px: 2, borderRadius: 2, boxShadow: `0 4px 18px rgba(200,16,46,0.35)`, "&:hover": { bgcolor: modeAccent }, "&:active": { transform: "scale(0.98)" }, "&.Mui-disabled": { bgcolor: "#E5E7EB", color: "#9CA3AF", boxShadow: "none" }, transition: "all 0.15s" }}>
                {saving ? "SAVING…" : isNonSaleDoc ? `SAVE ${posTypeLabel.toUpperCase()}` : "SAVE"}{" "}
                <Box component="span" sx={{ fontSize: 11, opacity: 0.85, ml: 0.5 }}>[F8]</Box>
              </Button>
            </Box>
          </Box>
        </Box>

        {/* MODALS */}
        {/* <DiscountModal open={discountModalOpen} onClose={() => setDiscountModalOpen(false)} discountPct={discountPct} discount={discount} modeAccent={modeAccent} gstMode={gstMode} onApply={(pct, amt, mode) => { setDiscountPct(pct); setDiscount(amt); setGstMode(mode); }} /> */}
        <DiscountModal 
  open={discountModalOpen} 
  onClose={() => setDiscountModalOpen(false)} 
  discountPct={discountPct}
  discount={discount}
  modeAccent={modeAccent}
  gstMode={gstMode}
  // Before GST the discount is taken on the taxable value and the tax shrinks with it
  baseAmount={gstMode === "before" ? subtotal : subtotal + grossGstAmount}
  previousTotal={subtotal + grossGstAmount - itemDiscountTotal}
  gstRatio={subtotal > 0 ? grossGstAmount / subtotal : 0}
  onApply={(pct, amt, mode) => { 
    setDiscountPct(pct); 
    setDiscount(amt); 
    setGstMode(mode); 
  }} 
/>
        <NoteModal open={noteModalOpen} onClose={() => setNoteModalOpen(false)} orderNote={orderNote} onApply={note => setOrderNote(note)} />

        {/* HOLD DIALOG */}
        <SidePanel open={holdDialogOpen && holdEnabled} onClose={() => setHoldDialogOpen(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: "16px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)" } }}>
          <Box sx={{ px: 3, py: 0.5, borderBottom: "1px solid #F1F5F9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: 18, fontWeight: 800 }}>Hold Orders</Typography>
            <IconButton onClick={() => setHoldDialogOpen(false)} sx={{ color: "#6B7280", "&:hover": { bgcolor: "#F3F4F6", color: "#111827" } }}><CloseIcon /></IconButton>
          </Box>
          <Box sx={{ px: 3, py: 1.5 }}>
            <TextField fullWidth size="small" placeholder="Search by Hold ID, Customer Name or Amount... (Alt + S)"
              InputProps={{ startAdornment: <SearchIcon sx={{ fontSize: 18, color: "#9CA3AF", mr: 1 }} /> }}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px", bgcolor: "#fff", fontSize: 13 } }} />
          </Box>
          {/* The 6-column grid below doesn't reflow at phone dialog widths — scroll it
              horizontally there instead of clipping the ACTION column. */}
          <Box sx={{ overflowX: { xs: "auto", sm: "hidden" } }}>
          <Box sx={{ minWidth: { xs: 620, sm: "auto" } }}>
          <Box sx={{ display: "grid", gridTemplateColumns: "1.2fr 1.2fr 1.5fr 1fr 1fr 1fr", px: 3, py: 0.75, fontSize: 11, fontWeight: 700, color: "#6B7280", bgcolor: "#FAFAFA", borderTop: "1px solid #F1F5F9", borderBottom: "2px solid #E5E7EB", letterSpacing: "0.05em" }}>
            <span>HOLD ID</span><span>DATE & TIME</span><span>CUSTOMER</span><span>ITEMS</span><span>TOTAL</span><span style={{ textAlign: "center" }}>ACTION</span>
          </Box>
          <Box sx={{ maxHeight: 360, overflowY: "auto" }}>
            {heldOrders.length === 0 && (
              <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", py: 6, gap: 1 }}>
                <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#6B7280" }}>No hold items</Typography>
                <Typography sx={{ fontSize: 12, color: "#9CA3AF" }}>Orders you hold will appear here.</Typography>
              </Box>
            )}
            {heldOrders.map((order, index) => {
              const totalAmount = order.items.reduce((sum, i) => sum + i.qty * i.sellPrice, 0);
              return (
                <React.Fragment key={order.id}>
                  <Box sx={{ display: "grid", gridTemplateColumns: "1.2fr 1.2fr 1.5fr 1fr 1fr 1fr", px: 3, py: 1, alignItems: "center", transition: "background 0.15s", "&:hover": { bgcolor: "#FAFAFA" } }}>
                    <Typography sx={{ fontWeight: 800, color: "#C8102E", fontSize: 12 }}>#{order.label}</Typography>
                    <Typography sx={{ fontSize: 12, color: "#374151" }}>
                      {order.time.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} • {order.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </Typography>
                    <Typography sx={{ fontSize: 12, fontWeight: 500 }}>{order.customer?.name || "—"}</Typography>
                    <Typography sx={{ fontSize: 12, color: "#6B7280" }}>{order.items.length} items</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>₹{totalAmount.toLocaleString("en-IN")}</Typography>
                    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 1 }}>
                      <IconButton size="small" onClick={() => handleDeleteHold(order.id)} sx={{ color: "#EF4444", p: 0.5, "&:hover": { bgcolor: "#FEE2E2" } }}><DeleteOutlineIcon sx={{ fontSize: 16 }} /></IconButton>
                      <Button size="small" onClick={() => handleRecall(order)} sx={{ bgcolor: "#C8102E", color: "#fff", fontWeight: 700, fontSize: 10, px: 2, py: 0.4, minWidth: 0, borderRadius: "6px", boxShadow: "0 2px 8px rgba(200,16,46,0.3)", "&:hover": { bgcolor: "#A50D26", transform: "translateY(-1px)" }, "&:active": { transform: "scale(0.96)" } }}>RECALL</Button>
                    </Box>
                  </Box>
                  {index < heldOrders.length - 1 && <Divider sx={{ mx: 3, borderColor: "#F1F5F9" }} />}
                </React.Fragment>
              );
            })}
          </Box>
          </Box>
          </Box>
        </SidePanel>

        {/* SAVE RESULT DIALOG */}
        <Dialog open={!!saveResult?.open} onClose={handleCloseSaveResult} maxWidth={saveResult?.success ? "sm" : "xs"} fullWidth TransitionComponent={Fade}
          PaperProps={{ sx: { borderRadius: "20px", boxShadow: "0 24px 70px rgba(0,0,0,0.18)", overflow: "visible" } }}>
          {saveResult?.success ? (
            <>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2, px: 3, pt: 3, pb: 2 }}>
                <Box sx={{ position: "relative", width: 52, height: 52, flexShrink: 0 }}>
                  <Box sx={{ bgcolor: "#DCFCE7", borderRadius: "50%", width: 52, height: 52, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <CheckCircleIcon sx={{ color: "#16A34A", fontSize: 34 }} />
                  </Box>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontWeight: 800, fontSize: 19, color: "#111827" }}>
                    {`${posTypeLabel} Created!`}
                  </Typography>
                  <Typography sx={{ fontSize: 15, mt: 0.25 }}>
                    <Box component="span" sx={{ color: "#16A34A", fontWeight: 800 }}>{INR(saveResult.grandTotal ?? 0)}</Box>
                    <Box component="span" sx={{ color: "#6B7280", ml: 0.75 }}>saved 🎉</Box>
                  </Typography>
                </Box>
                <IconButton size="small" onClick={handleCloseSaveResult} sx={{ alignSelf: "flex-start", color: "#9CA3AF" }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
              </Box>

              <Divider sx={{ borderColor: "#F1F5F9" }} />

              <DialogContent sx={{ px: 3, py: 2 }}>
                <Box sx={{ display: "flex", alignItems: "stretch" }}>
                  <Box sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 0.5 }}>
                    <Box sx={{ bgcolor: "#DCFCE7", borderRadius: "10px", width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <ReceiptLongIcon sx={{ color: "#16A34A", fontSize: 18 }} />
                    </Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#111827" }}>{saveResult.saleId}</Typography>
                    <Typography sx={{ fontSize: 11, color: "#9CA3AF" }}>Invoice No.</Typography>
                  </Box>
                  <Divider orientation="vertical" flexItem sx={{ borderColor: "#F1F5F9", mx: 1 }} />
                  <Box sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 0.5 }}>
                    <Box sx={{ bgcolor: "#DCFCE7", borderRadius: "10px", width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <CurrencyRupeeIcon sx={{ color: "#16A34A", fontSize: 18 }} />
                    </Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#111827" }}>{INR(saveResult.grandTotal ?? 0)}</Typography>
                    <Typography sx={{ fontSize: 11, color: "#9CA3AF" }}>Total Amount</Typography>
                  </Box>
                  <Divider orientation="vertical" flexItem sx={{ borderColor: "#F1F5F9", mx: 1 }} />
                  <Box sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 0.5 }}>
                    <Box sx={{ bgcolor: "#DCFCE7", borderRadius: "10px", width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <CalendarTodayIcon sx={{ color: "#16A34A", fontSize: 16 }} />
                    </Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#111827" }}>
                      {invoiceDate ? new Date(invoiceDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-"}
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: "#9CA3AF" }}>Date</Typography>
                  </Box>
                </Box>

                {!isNonSaleDoc && (saveResult.change ?? 0) > 0 && (
                  <Box sx={{ display: "flex", justifyContent: "space-between", bgcolor: "#DBEAFE", borderRadius: 1.5, px: 1.5, py: 0.8, mt: 2 }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1D4ED8" }}>💵 Return Change</Typography>
                    <Typography sx={{ fontSize: 14, fontWeight: 800, color: "#1D4ED8" }}>{INR(saveResult.change ?? 0)}</Typography>
                  </Box>
                )}
              </DialogContent>

              <Divider sx={{ borderColor: "#F1F5F9", mb: 2 }} />

              <DialogActions sx={{ px: 3, pb: 3, pt: 0, gap: 1, flexWrap: "nowrap" }}>
                <Tooltip title={savedPdfData ? "Download invoice" : "Preparing invoice..."}>
                  <span style={{ flex: "1 1 0" }}>
                    <InvoiceCopyActions
                      fullWidth
                      label="Download"
                      icon={<Download sx={{ fontSize: 18 }} />}
                      copyTypes={savedCopyTypes}
                      onRun={handleDownloadInvoice}
                      busy={downloadLoading}
                      disabled={!savedPdfData}
                      buttonSx={{ borderRadius: 2, fontWeight: 600, whiteSpace: "nowrap", border: "1px solid #E5E7EB", color: "#374151", textTransform: "none" }}
                    />
                  </span>
                </Tooltip>
                <Tooltip title={savedPdfData ? "Share invoice" : "Preparing invoice..."}>
                  <span style={{ flex: "1 1 0" }}>
                    <InvoiceCopyActions
                      fullWidth
                      label="Share"
                      icon={<ShareIcon sx={{ fontSize: 18 }} />}
                      copyTypes={savedCopyTypes}
                      onRun={handleShareInvoice}
                      busy={shareLoading}
                      disabled={!savedPdfData}
                      buttonSx={{ borderRadius: 2, fontWeight: 600, whiteSpace: "nowrap", border: "1px solid #E5E7EB", color: "#374151", textTransform: "none" }}
                    />
                  </span>
                </Tooltip>
                {printEnabled && (
                  <Tooltip title={printSettings?.printer_inch === "A4" && !savedPdfData ? "Preparing invoice..." : "Print invoice"}>
                    <span style={{ flex: "1 1 0" }}>
                      <InvoiceCopyActions
                        fullWidth
                        label="Print"
                        icon={<PrintOutlinedIcon sx={{ fontSize: 18 }} />}
                        copyTypes={savedCopyTypes}
                        onRun={handlePrintInvoice}
                        busy={printLoading}
                        disabled={printSettings?.printer_inch === "A4" && !savedPdfData}
                        buttonSx={{ borderRadius: 2, fontWeight: 600, whiteSpace: "nowrap", border: "1px solid #E5E7EB", color: "#374151", textTransform: "none" }}
                      />
                    </span>
                  </Tooltip>
                )}
                <Button variant="contained" onClick={handleCloseSaveResult} startIcon={saveResult?.returnTo ? <HistoryIcon /> : <AddIcon />}
                  sx={{ bgcolor: "#16A34A", "&:hover": { bgcolor: "#15803D" }, borderRadius: 2, fontWeight: 700, flex: "1.4 1 0", whiteSpace: "nowrap", textTransform: "none" }} autoFocus>
                  {saveResult?.returnTo ? "Sales History" : "New Sale"}
                </Button>
              </DialogActions>
            </>
          ) : (
            <>
              <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 0 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Box sx={{ bgcolor: "#FEE2E2", borderRadius: "50%", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <CloseIcon sx={{ color: "#C8102E", fontSize: 20 }} />
                  </Box>
                  <Typography sx={{ fontWeight: 700, fontSize: 16 }}>Save Failed</Typography>
                </Box>
                <IconButton size="small" onClick={handleCloseSaveResult}><CloseIcon sx={{ fontSize: 16 }} /></IconButton>
              </DialogTitle>
              <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ bgcolor: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 2, p: 1.5 }}>
                  <Typography sx={{ fontSize: 13, color: "#DC2626" }}>{saveResult?.message}</Typography>
                </Box>
              </DialogContent>
              <DialogActions sx={{ px: 2, pb: 2, gap: 1 }}>
                <Button variant="contained" onClick={handleCloseSaveResult}
                  sx={{ bgcolor: "#C8102E", "&:hover": { bgcolor: "#A50D26" }, borderRadius: 2, fontWeight: 700, flex: 1 }} autoFocus>
                  Dismiss
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>

        {savedPdfData && (
          <Box sx={{ position: "fixed", left: -10000, top: 0, width: 794, pointerEvents: "none", opacity: 0 }}>
            {printSettings?.invoice_template === "modern2" ? (
              <InvoicePDFTemplateModern2 ref={pdfRef} data={savedPdfData} copyType={copyMark} />
            ) : printSettings?.invoice_template === "modern" ? (
              <InvoicePDFTemplateModern ref={pdfRef} data={savedPdfData} copyType={copyMark} />
            ) : (
              <InvoicePDFTemplate ref={pdfRef} data={savedPdfData} copyType={copyMark} hideTaxBreakdown={printSettings?.invoice_template === "classic2"} />
            )}
          </Box>
        )}
        {savedPdfData && (
          <Box sx={{ position: "fixed", left: -10000, top: 0, pointerEvents: "none", opacity: 0 }}>
            <ThermalInvoiceTemplate ref={thermalRef} data={savedPdfData} paperSize={thermalPaperSize} copyType={copyMark} />
          </Box>
        )}

        {/* INVOICE PREVIEW — the cart as it will print, before it is saved */}
        <SidePanel open={previewOpen} onClose={() => setPreviewOpen(false)} fullWidth maxWidth="lg"
          PaperProps={{ sx: { borderRadius: 3, maxHeight: "92vh" } }}>
          <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 2.5, py: 1.5, borderBottom: "1px solid #F1F5F9" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <VisibilityOutlinedIcon sx={{ fontSize: 20, color: modeAccent }} />
              <Typography sx={{ fontWeight: 800, fontSize: 16 }}>{posTypeLabel} Preview</Typography>
              <Typography sx={{ fontSize: 12, color: "#9CA3AF" }}>Not saved yet</Typography>
            </Box>
            <IconButton size="small" onClick={() => setPreviewOpen(false)}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
          </DialogTitle>
          <DialogContent sx={{ bgcolor: "#F1F5F9", p: 2, overflow: "auto" }}>
            {previewPdfData && (
              <Box sx={{ width: 794, mx: "auto", bgcolor: "#fff", boxShadow: "0 8px 30px rgba(15,23,42,0.12)" }}>
                {previewSettings?.invoice_template === "modern2" ? (
                  <InvoicePDFTemplateModern2 data={previewPdfData} />
                ) : previewSettings?.invoice_template === "modern" ? (
                  <InvoicePDFTemplateModern data={previewPdfData} />
                ) : (
                  <InvoicePDFTemplate data={previewPdfData} hideTaxBreakdown={previewSettings?.invoice_template === "classic2"} />
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: "1px solid #F1F5F9" }}>
            <Button onClick={() => setPreviewOpen(false)} sx={{ fontWeight: 700, color: "#6B7280" }}>Close</Button>
          </DialogActions>
        </SidePanel>

        <CustomerLedgerDialog open={customerLedgerOpen} onClose={() => setCustomerLedgerOpen(false)} custUuid={customer.id} customerName={customer.name || "—"} />
        <AddNewCustomerDialog
          open={addCustomerOpen}
          onClose={() => setAddCustomerOpen(false)}
          editingCustomer={selectedApiCustomer}
          onSaved={(saved) => {
            const custName    = saved.cust_name?.trim() ?? "";
            const cpyName     = saved.cpy_name?.trim()  ?? "";
            const displayName = custName && cpyName ? `${custName} / ${cpyName}` : custName || cpyName;
            const c: ApiCustomer = { ...saved, same_as_billing_address: (saved as any).same_as_billing_address ?? !saved.shipping_address };
            setCustomer({ id: c.cust_uuid, name: displayName, mobile: primaryMobile(c), address: customerAddress(c), gstin: c.gst ?? "", shippingAddress: customerShippingAddress(c), sameAsBillingAddress: c.same_as_billing_address });
            setSelectedApiCustomer(c);
            setShipSameAsBilling(c.same_as_billing_address);
            setCustomerQuery(displayName);
          }}
        />
        <AddItemModal open={addItemOpen} onClose={() => setAddItemOpen(false)} onSave={handleAddItemSaved} />
        <CameraBarcodeScanner
          open={cameraScanOpen}
          onClose={() => setCameraScanOpen(false)}
          onScan={handleScanCode}
        />
        <SuccessToast message={scanMsg} severity={toastSeverity} onClose={() => setScanMsg("")} />
        <InsufficientStockDialog
          info={stockPrompt}
          onClose={() => setStockPrompt(null)}
          onAdjusted={handleStockAdjusted}
        />
        <UpdateItemPriceDialog
          change={priceChange}
          saving={savingItemPrice}
          onKeepForBill={() => setPriceChange(null)}
          onUpdateItem={() => { if (priceChange) saveMenuItem({ item_uuid: priceChange.uuid, sell_price: priceChange.newPrice }); }}
        />
      </Box>
    </ThemeProvider>
  );
}
