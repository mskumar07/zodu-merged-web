import { describe, expect, it } from "vitest";
import { companyStrokeMm, fitHeader, stackedFontMm } from "./labelFit";

const LONG = "SRI MURUGAN TWO WHEELER SPARES AND SERVICE CENTRE";

describe("company name on a label", () => {
  it("spans the top on one line, or two when the name is long", () => {
    const short = fitHeader("ZODU", 44, 21, false);
    expect(short.lines).toBe(1);
    expect(short.fontMm).toBeCloseTo(21 * 0.14);
    const long = fitHeader(LONG, 44, 21, false);
    expect(long.lines).toBe(2);
    expect(long.fontMm).toBeLessThan(short.fontMm);
    // Most of the label stays free for the code, name and price.
    for (const h of [short, long, fitHeader(LONG, 44, 21, true)]) {
      expect(h.heightMm + h.gapMm).toBeLessThan(21 * 0.3);
      expect(h.fontMm).toBeGreaterThanOrEqual(1);
    }
  });

  it("shrinks the stacked text only when the height runs out", () => {
    const text = {
      maxFs: 2, width: 44, lineGap: 0.375, code: true,
      name: "CHAIN LUBE 100ML GOLD", category: false, price: true, logoMm: 0,
    };
    expect(stackedFontMm({ ...text, height: 30 })).toBe(2);
    expect(stackedFontMm({ ...text, height: 7 })).toBeLessThan(2);
  });

  it("thickens by one printer dot at most", () => {
    expect(companyStrokeMm(4.2)).toBe(0.125);
    expect(companyStrokeMm(1)).toBeCloseTo(0.05);
  });
});
