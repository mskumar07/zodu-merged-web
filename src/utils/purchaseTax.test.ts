import { describe, expect, it } from "vitest";
import { purchaseLineTotal, splitPurchaseLine, storedLineTax, storedPriceInclGst } from "./purchaseTax";

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

describe("purchase prices include GST", () => {
  it("keeps a 629 item at 18% at 629", () => {
    expect(purchaseLineTotal(1, 629)).toBe(629);
    expect(splitPurchaseLine(1, 629, 18)).toEqual({ purchase_price: 533.05, tax_amount: 95.95, cgst: 47.98, sgst: 47.97 });
  });

  it("stores no tax for a 0% item", () => {
    expect(splitPurchaseLine(2, 100, 0)).toEqual({ purchase_price: 100, tax_amount: 0, cgst: 0, sgst: 0 });
  });

  it("adds back up to the line total, and reopens at the typed price", () => {
    for (const gst of [0, 5, 12, 18, 28]) for (const qty of [1, 2, 3, 7, 10, 100, 2.5]) for (const price of [1, 9.99, 33.33, 629, 5129.5]) {
      const s = splitPurchaseLine(qty, price, gst);
      expect(r2(r2(qty * s.purchase_price) + s.tax_amount)).toBe(purchaseLineTotal(qty, price));
      expect(r2(s.cgst + s.sgst)).toBe(s.tax_amount);
      expect(storedPriceInclGst({ qty, gst_percentage: gst, ...s })).toBe(price);
    }
  });

  it("keeps the total of a purchase saved the old way (GST on top)", () => {
    expect(storedPriceInclGst({ qty: "1", purchase_price: "629.00", gst_percentage: "18", tax_amount: "113.22" })).toBe(742.22);
    const old = { qty: "100", purchase_price: "33.33", gst_percentage: "18", tax_amount: "599.94" };
    expect(purchaseLineTotal(100, storedPriceInclGst(old))).toBe(3932.94);
  });

  it("works tax out from the rate when none was saved", () => {
    expect(storedLineTax({ qty: 2, purchase_price: 100, gst_percentage: 18, tax_amount: null })).toBe(36);
  });
});
