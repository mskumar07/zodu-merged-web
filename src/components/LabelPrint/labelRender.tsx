import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import QRCode from 'react-qr-code';
import JsBarcode from 'jsbarcode';
import { companyStrokeMm, fitHeader, stackedFontMm } from './labelFit';

// ─── Types ────────────────────────────────────────────────────

export type CodeType = 'qr' | 'code128' | 'ean13';
export type LabelType = 1 | 2;

export interface LabelOptions {
  showCompany: boolean;
  showCode: boolean;
  showName: boolean;
  showPrice: boolean;
  showCategory: boolean;
  showLogo: boolean;
  showBorder: boolean;
}

export interface LabelSize { id: string; label: string; w: number; h: number }

export interface LabelItem {
  /** Value encoded in the QR / barcode and printed as the item code. */
  code: string;
  /** Numeric barcode on the item, preferred for EAN-13. */
  barcode?: string | null;
  name: string;
  price: number;
  category?: string | null;
}

// Only the two label rolls the supported label printers take.
export const LABEL_SIZES: LabelSize[] = [
  { id: '50x25', label: '50 mm x 25 mm', w: 50, h: 25 },
  { id: '100x75', label: '100 mm x 75 mm', w: 100, h: 75 },
];

export const DEFAULT_LABEL_OPTIONS: LabelOptions = {
  showCompany: true, showCode: true, showName: true, showPrice: true,
  showCategory: false, showLogo: false, showBorder: false,
};

// ─── Barcode SVG (cached) ─────────────────────────────────────

// The bars only, as numbers: rendered by React below, never injected as HTML,
// so nothing in an item's code or barcode can reach the page as markup.
interface BarcodeShape {
  width: number;
  height: number;
  bars: { x: number; y: number; w: number; h: number }[];
}

const barcodeCache = new Map<string, BarcodeShape | null>();

/** The bars of the barcode, or null when the value is invalid for the format. */
function barcodeShape(value: string, format: 'CODE128' | 'EAN13'): BarcodeShape | null {
  const key = `${format}|${value}`;
  if (barcodeCache.has(key)) return barcodeCache.get(key)!;
  let out: BarcodeShape | null = null;
  try {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    JsBarcode(svg, value, { format, displayValue: false, margin: 0, width: 2, height: 60, background: 'transparent' });
    const num = (el: Element, name: string) => Number.parseFloat(el.getAttribute(name) ?? '') || 0;
    const width = num(svg, 'width');
    const height = num(svg, 'height');
    // Bars are <rect>s inside <g transform="translate(x, y)"> groups.
    const bars = Array.from(svg.querySelectorAll('g rect')).map((rect) => {
      const shift = /translate\(\s*([\d.]+)[ ,]+([\d.]+)/.exec(rect.parentElement?.getAttribute('transform') ?? '');
      return {
        x: num(rect, 'x') + (shift ? Number(shift[1]) : 0),
        y: num(rect, 'y') + (shift ? Number(shift[2]) : 0),
        w: num(rect, 'width'),
        h: num(rect, 'height'),
      };
    });
    out = width > 0 && height > 0 && bars.length > 0 ? { width, height, bars } : null;
  } catch {
    out = null;
  }
  barcodeCache.set(key, out);
  return out;
}

const isEan13Value = (v?: string | null) => !!v && /^\d{12,13}$/.test(v);

// ─── Label view (shared by the preview and the print output) ──

interface LabelViewProps {
  item: LabelItem;
  codeType: CodeType;
  labelType: LabelType;
  options: LabelOptions;
  size: LabelSize;
  logoUrl?: string;
  /** Printed across the top of the label. */
  companyName?: string;
}

const fmtPrice = (n: number) =>
  `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function CodeGraphic({ item, codeType, boxW, boxH }: {
  item: LabelItem; codeType: CodeType; boxW: number; boxH: number;
}) {
  const box: React.CSSProperties = {
    width: `${boxW}mm`, height: `${boxH}mm`, flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  };
  if (codeType === 'qr') {
    const side = Math.min(boxW, boxH);
    return (
      <div style={box}>
        <QRCode value={item.code || ' '} size={256} level="M"
          style={{ width: `${side}mm`, height: `${side}mm` }} />
      </div>
    );
  }
  const value = codeType === 'ean13'
    ? (isEan13Value(item.barcode) ? item.barcode! : isEan13Value(item.code) ? item.code : '')
    : (item.barcode || item.code);
  const shape = value ? barcodeShape(value, codeType === 'ean13' ? 'EAN13' : 'CODE128') : null;
  if (!shape) {
    return <div style={{ ...box, fontSize: '2mm', color: '#b91c1c', textAlign: 'center' }}>
      {codeType === 'ean13' ? 'No valid EAN-13' : 'Invalid code'}
    </div>;
  }
  // Barcodes are wide and flat, so they take 70% of the box height.
  return <div style={{ ...box, height: `${boxH * 0.7}mm` }}>
    <svg viewBox={`0 0 ${shape.width} ${shape.height}`} preserveAspectRatio="none"
      style={{ width: '100%', height: '100%', display: 'block' }}>
      {shape.bars.map((b, i) => <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} fill="#000" />)}
    </svg>
  </div>;
}

export const LabelView = React.memo(function LabelView(
  { item, codeType, labelType, options, size, logoUrl, companyName }: LabelViewProps,
) {
  const { w, h } = size;
  // Label printers can't print right up to the edge (about 1.5–2 mm is lost on
  // every side), so content keeps a 2 mm minimum margin instead of being clipped.
  const pad = Math.max(2, h * 0.06);
  const innerW = w - pad * 2;
  const fullH = h - pad * 2;
  const horizontal = labelType === 2;

  // The company name heads the label over its full width; the code and text are
  // arranged in what is left under it.
  const company = options.showCompany ? (companyName ?? '').trim() : '';
  const header = company ? fitHeader(company, innerW, fullH, !horizontal) : null;
  const innerH = header ? fullH - header.heightMm - header.gapMm : fullH;

  // Type 2: code on the left, text on the right. Type 1: code on top, text below.
  // Under a header there is less height, so stacked text shrinks to what is left.
  const stackedUnderHeader = !horizontal && !!header;
  const codeW = horizontal ? Math.min(innerH, innerW * 0.45) : innerW;
  const gap = stackedUnderHeader ? pad / 2 : pad;
  const lineGap = h * 0.015;
  const codeH = horizontal ? innerH : innerH * (stackedUnderHeader ? 0.5 : 0.55);
  // Scales with the label, capped so the 100 x 75 label doesn't get poster-size text.
  const maxFs = Math.min(4.2, Math.max(1.8, h * 0.08));
  const fs = stackedUnderHeader
    ? stackedFontMm({
      maxFs, width: innerW, height: innerH - codeH - gap, lineGap,
      code: options.showCode, name: options.showName ? item.name : '',
      category: options.showCategory && !!item.category, price: options.showPrice,
      logoMm: options.showLogo && logoUrl ? h * 0.14 : 0,
    })
    : maxFs;

  const text: React.CSSProperties = {
    margin: 0, lineHeight: 1.15, overflow: 'hidden', color: '#000',
    fontFamily: 'Arial, Helvetica, sans-serif', wordBreak: 'break-word',
  };

  return (
    <div style={{
      width: `${w}mm`, height: `${h}mm`, boxSizing: 'border-box', padding: `${pad}mm`,
      background: '#fff', overflow: 'hidden', display: 'flex', flexDirection: 'column',
    }}>
      {header && (
        <p style={{
          ...text, flexShrink: 0, textAlign: 'center', marginBottom: `${header.gapMm}mm`,
          fontSize: `${header.fontMm}mm`, fontWeight: 700,
          // Bold alone is hardly thicker than regular on a 203 dpi head.
          WebkitTextStroke: `${companyStrokeMm(header.fontMm)}mm #000`,
          ...(header.lines === 1
            ? { whiteSpace: 'nowrap' }
            : { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }),
        }}>{company}</p>
      )}
      <div style={{
        flex: 1, minHeight: 0, display: 'flex',
        flexDirection: horizontal ? 'row' : 'column', alignItems: 'center', gap: `${gap}mm`,
      }}>
        <CodeGraphic item={item} codeType={codeType} boxW={codeW} boxH={codeH} />
        <div style={{
          flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column',
          justifyContent: 'center', gap: `${lineGap}mm`,
          textAlign: horizontal ? 'left' : 'center', width: horizontal ? undefined : '100%',
        }}>
          {options.showLogo && logoUrl && (
            <img src={logoUrl} alt="" style={{
              height: `${h * 0.14}mm`, maxWidth: '100%', objectFit: 'contain',
              alignSelf: horizontal ? 'flex-start' : 'center',
            }} />
          )}
          {options.showCode && (
            <p style={{ ...text, fontSize: `${fs}mm`, fontWeight: 700 }}>{item.code}</p>
          )}
          {options.showName && (
            <p style={{
              ...text, fontSize: `${fs}mm`, display: '-webkit-box',
              WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
            }}>{item.name}</p>
          )}
          {options.showCategory && item.category && (
            <p style={{ ...text, fontSize: `${fs * 0.85}mm`, color: '#444' }}>{item.category}</p>
          )}
          {options.showPrice && (
            <p style={{ ...text, fontSize: `${fs * 1.1}mm`, fontWeight: 700 }}>{fmtPrice(item.price)}</p>
          )}
        </div>
      </div>
    </div>
  );
});

// ─── Print ────────────────────────────────────────────────────

/** Default gap between two labels on the roll, in mm (the backing showing between stickers). */
export const DEFAULT_LABEL_GAP_MM = 2;

// The band a thermal head can actually print: a 2-inch (58 mm) head prints 48 mm,
// a 4-inch head 104 mm. A page wider than this gets shrunk to fit by the browser,
// which also shrinks the label spacing so every label drifts further off its sticker.
const PRINTABLE_2IN_MM = 48;
const PRINTABLE_4IN_MM = 104;

/** The label as it is drawn on the printer: never wider than the head's printable band. */
export function printableLabelSize(size: LabelSize): LabelSize {
  const maxW = size.w <= 58 ? PRINTABLE_2IN_MM : PRINTABLE_4IN_MM;
  return size.w <= maxW ? size : { ...size, w: maxW };
}

/**
 * Prints the labels through a hidden iframe (no popup needed) as ONE continuous
 * portrait page, labels stacked at the roll's pitch (label height + gap).
 *
 * Not one page per label: a 50 x 25 mm page is wider than it is tall, so Chrome
 * printed it landscape across the driver's 58 x 210 mm roll paper — the label came
 * out sideways in a corner, and each page fed ~58 mm, i.e. a blank label after every
 * printed one. A tall page is always portrait, exactly as receipts print.
 */
export async function printLabels(
  items: LabelItem[],
  props: Omit<LabelViewProps, 'item'>,
  /** Backing between two stickers, in mm — sets the pitch labels are stacked at. */
  gapMm = DEFAULT_LABEL_GAP_MM,
): Promise<void> {
  if (!items.length) return;
  const size = printableLabelSize(props.size);
  const { w, h } = size;
  const pitch = h + Math.max(0, gapMm);
  // The page must stay taller than it is wide or Chrome turns it landscape again, so a
  // short run (one 50 x 25 label) gets a trailing empty slot — it only feeds a blank label.
  const slots = Math.max(items.length, Math.ceil((w + 1) / pitch));
  const body = Array.from({ length: slots }, (_, i) => {
    const item = items[i];
    return `<div class="slot">${item ? renderToStaticMarkup(<LabelView {...props} size={size} item={item} />) : ''}</div>`;
  }).join('');

  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument!;
  doc.open();
  doc.write(`<!doctype html><html><head><meta charset="utf-8"><title>Labels</title>
<style>
  @page { size: ${w}mm ${(slots * pitch).toFixed(2)}mm; margin: 0; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; }
  .slot { width: ${w}mm; height: ${pitch}mm; overflow: hidden; }
</style></head><body>${body}</body></html>`);
  doc.close();

  // Let a logo (the only external resource) finish loading before printing.
  await Promise.all(
    Array.from(doc.images).map((img) =>
      img.complete ? Promise.resolve() : new Promise<void>((r) => { img.onload = img.onerror = () => r(); }),
    ),
  );

  const win = iframe.contentWindow!;
  win.onafterprint = () => iframe.remove();
  win.focus();
  win.print();
  // Fallback cleanup for browsers that never fire afterprint.
  setTimeout(() => iframe.remove(), 60_000);
}
