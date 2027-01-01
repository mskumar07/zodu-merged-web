// Sizes the text of a label in mm. Kept apart from the view so it can be tested.

const LINE_HEIGHT = 1.15;
// Average bold-capital width relative to the font size, when text can't be measured.
const FALLBACK_CHAR_EM = 0.72;

let ctx: CanvasRenderingContext2D | null | undefined;

/** Width of `text` relative to its font size, in the font labels print with. */
export function textEm(text: string, bold = false): number {
  if (ctx === undefined) {
    ctx = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  }
  if (!ctx) return text.length * FALLBACK_CHAR_EM;
  ctx.font = `${bold ? '700' : '400'} 100px Arial, Helvetica, sans-serif`;
  return ctx.measureText(text).width / 100;
}

/** Outline that thickens the company name: one printer dot at most, less on small text. */
export const companyStrokeMm = (fontMm: number) => Math.min(0.125, fontMm * 0.05);

export interface HeaderFit { fontMm: number; lines: 1 | 2; heightMm: number; gapMm: number }

/**
 * The company name across the top of a label: as large as its band allows on
 * one line, or on two when one would make it much smaller. A small stacked label
 * has no height to spare, so there it stays on one line while readable.
 */
export function fitHeader(name: string, widthMm: number, heightMm: number, stacked: boolean): HeaderFit {
  const full = Math.min(6.5, Math.max(1.6, heightMm * (stacked ? 0.12 : 0.14)));
  const small = full * 0.7;
  // The outline adds its own width on both ends.
  const oneLine = widthMm / (textEm(name, true) + 0.1);
  const lines = oneLine < (stacked && heightMm < 30 ? Math.min(1.4, small) : small) ? 2 : 1;
  // Words rarely split evenly, so two lines hold a little less than double.
  const fontMm = lines === 1 ? Math.min(full, oneLine) : Math.max(1, Math.min(small, oneLine * 1.6));
  return { fontMm, lines, heightMm: fontMm * LINE_HEIGHT * lines, gapMm: Math.max(0.8, heightMm * 0.04) };
}

interface StackedText {
  maxFs: number;
  width: number;
  height: number;
  lineGap: number;
  code: boolean;
  name: string;
  category: boolean;
  price: boolean;
  logoMm: number;
}

/** Largest font (up to `maxFs`) at which every line under the code fits `height`. */
export function stackedFontMm(t: StackedText): number {
  const fits = (fs: number) => {
    const nameLines = t.name ? (textEm(t.name) * fs > t.width ? 2 : 1) : 0;
    const rows = (t.code ? 1 : 0) + (t.name ? 1 : 0) + (t.category ? 1 : 0)
      + (t.price ? 1 : 0) + (t.logoMm ? 1 : 0);
    const used = t.logoMm + Math.max(0, rows - 1) * t.lineGap + LINE_HEIGHT * fs * (
      (t.code ? 1 : 0) + nameLines + (t.category ? 0.85 : 0) + (t.price ? 1.1 : 0)
    );
    return used <= t.height;
  };
  let fs = t.maxFs;
  while (fs > 1 && !fits(fs)) fs -= 0.05;
  return fs;
}
