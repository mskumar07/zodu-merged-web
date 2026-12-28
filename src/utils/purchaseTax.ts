/**
 * Purchase prices are typed with GST already included.
 *
 * The backend stores each line the other way round (price before GST, plus the tax),
 * and works out subtotals and returns from that. These helpers convert between the two.
 */
const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Line total. GST is already inside the price, so nothing is added. */
export const purchaseLineTotal = (qty: number, priceInclGst: number) => round2(qty * priceInclGst);

/**
 * Splits a line into what the backend stores. The price is kept to 2 decimals there, so the
 * tax takes up the rounding: qty × purchase_price + tax_amount is always the line total.
 */
export function splitPurchaseLine(qty: number, priceInclGst: number, gstPct: number) {
  if (!(gstPct > 0)) return { purchase_price: priceInclGst, tax_amount: 0, cgst: 0, sgst: 0 };
  const purchase_price = round2(priceInclGst / (1 + gstPct / 100));
  const tax_amount = Math.max(0, round2(purchaseLineTotal(qty, priceInclGst) - round2(qty * purchase_price)));
  const cgst = round2(tax_amount / 2);
  return { purchase_price, tax_amount, cgst, sgst: round2(tax_amount - cgst) };
}

interface StoredPurchaseLine {
  qty: number | string;
  purchase_price: number | string;
  gst_percentage?: number | string | null;
  tax_amount?: number | string | null;
}

/** GST on a stored line; worked out from the rate when the line has no tax saved. */
export function storedLineTax(line: StoredPurchaseLine) {
  if (line.tax_amount != null) return Number(line.tax_amount) || 0;
  return (Number(line.qty) * Number(line.purchase_price) * (Number(line.gst_percentage) || 0)) / 100;
}

/** Price per unit including GST for a stored line, such that qty × price gives the stored total. */
export function storedPriceInclGst(line: StoredPurchaseLine) {
  const qty = Number(line.qty);
  const price = Number(line.purchase_price) || 0;
  if (!(qty > 0)) return price;
  const total = round2(round2(qty * price) + storedLineTax(line));
  const perUnit = total / qty;
  const rounded = round2(perUnit);
  // Lines saved before prices were GST-inclusive may not divide evenly; keep their total exact.
  return round2(rounded * qty) === total ? rounded : Number(perUnit.toFixed(6));
}
