import type React from "react";

// Background patterns and motion helpers for the landing page.

const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** Soft dot grid. Use with backgroundSize, e.g. "22px 22px". */
export const dotPattern = (color = "rgba(11,27,63,0.16)", r = 1.1) =>
  `radial-gradient(circle, ${color} ${r}px, transparent ${r + 0.4}px)`;

/**
 * Tileable line-art of billing motifs: a receipt, a rupee coin, a percent badge,
 * a barcode, a price tag, a card and a calculator. Tile size is 280×280.
 */
export const billingPattern = (color = "#0b1b3f", opacity = 0.06) =>
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="0 0 280 280" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <g transform="translate(24 26) rotate(-6)">
    <path d="M0 0h40v54l-6.7-4-6.6 4-6.7-4-6.7 4-6.6-4L0 54z"/>
    <path d="M8 11h24M8 19h24M8 27h14M8 39h10M26 39h6"/>
  </g>
  <g transform="translate(176 22)">
    <circle cx="18" cy="18" r="18"/>
    <path transform="translate(6 6)" d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3M9 13c6.667 0 6.667-10 0-10"/>
  </g>
  <g transform="translate(112 64)">
    <circle cx="13" cy="13" r="13"/>
    <path d="M8 18L18 8"/><circle cx="9" cy="9" r="1.4"/><circle cx="17" cy="17" r="1.4"/>
  </g>
  <g transform="translate(120 132)">
    <path d="M0 0v28M5 0v28M8 0v28M14 0v28M17 0v28M23 0v28M27 0v28M32 0v28M36 0v28"/>
    <path stroke-width="3" d="M11 0v28M30 0v28"/>
  </g>
  <g transform="translate(26 170) rotate(8) scale(1.5)">
    <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/>
    <circle cx="7.5" cy="7.5" r=".8"/>
  </g>
  <g transform="translate(104 214) rotate(-4)">
    <rect width="46" height="30" rx="4"/><path d="M0 9h46M7 22h12"/>
  </g>
  <g transform="translate(212 162) rotate(5)">
    <rect width="34" height="44" rx="5"/><rect x="6" y="6" width="22" height="9" rx="1.5"/>
    <path stroke-width="2.6" d="M9 24h.01M17 24h.01M25 24h.01M9 31h.01M17 31h.01M25 31h.01M9 38h.01M17 38h.01M25 38h.01"/>
  </g>
  <circle cx="86" cy="118" r="1.6"/><circle cx="238" cy="110" r="1.6"/><circle cx="190" cy="256" r="1.6"/><circle cx="60" cy="250" r="1.6"/>
</svg>`);

/** Faint square grid. Use with backgroundSize, e.g. "44px 44px". */
export const gridPattern = (color = "rgba(11,27,63,0.05)") =>
  `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`;

/** Diagonal hatch lines, for small accent patches. Use with backgroundSize, e.g. "14px 14px". */
export const hatchPattern = (color = "rgba(11,27,63,0.08)") =>
  `repeating-linear-gradient(135deg, ${color} 0 1px, transparent 1px 7px)`;

/**
 * Zig-zag "torn receipt" edge: triangles pointing up (bottom of a section) or down (top).
 * Each tooth carries a hairline outline so the cut still reads between two pale sections.
 */
export const receiptEdge = (color: string, direction: "up" | "down" = "up", line = "rgba(11,27,63,0.14)") =>
  svgUrl(
    direction === "up"
      ? `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="12"><path d="M0 12L12 1l12 11z" fill="${color}"/><path d="M0 12L12 1l12 11" fill="none" stroke="${line}" stroke-width="1"/></svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="12"><path d="M0 0l12 11L24 0z" fill="${color}"/><path d="M0 0l12 11L24 0" fill="none" stroke="${line}" stroke-width="1"/></svg>`,
  );

// ── Scroll reveal ────────────────────────────────────────────────────────────

const EASE = "cubic-bezier(.2,.7,.2,1)";

/** Transition used by revealed elements; elements with their own transition must include it. */
export const REVEAL_TRANSITION = `opacity .6s ${EASE} var(--reveal-delay, 0ms), translate .6s ${EASE} var(--reveal-delay, 0ms)`;

/** Props that opt an element into the fade-up reveal. `i` staggers siblings. */
export const reveal = (i = 0) => ({
  "data-reveal": "",
  style: { "--reveal-delay": `${Math.min(i, 8) * 70}ms` } as React.CSSProperties,
});

/** Global keyframes and reveal rules, scoped to the landing page's scroll root. */
export const landingGlobalCss = (rootId: string) => `
  #${rootId} :where([data-reveal]) { opacity: 0; translate: 0 18px; transition: ${REVEAL_TRANSITION}; }
  #${rootId} :where([data-reveal][data-revealed]) { opacity: 1; translate: none; }

  @keyframes lp-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -8px; } }
  @keyframes lp-drift { 0% { translate: 0 0; scale: 1; } 100% { translate: 24px 16px; scale: 1.06; } }
  @keyframes lp-shine { 0% { background-position: 0% 50%; } 100% { background-position: 100% 50%; } }
  @keyframes lp-sway { 0%, 100% { translate: 0 0; rotate: 0deg; } 50% { translate: 0 -10px; rotate: 6deg; } }
  @keyframes lp-pop { from { opacity: 0; translate: 0 6px; } to { opacity: 1; translate: 0 0; } }

  @media (prefers-reduced-motion: reduce) {
    #${rootId} *, #${rootId} *::before, #${rootId} *::after {
      animation: none !important;
      transition-duration: .01ms !important;
      transition-delay: 0ms !important;
    }
    #${rootId} [data-reveal] { opacity: 1; translate: none; }
  }
`;

/** Reveals every [data-reveal] element inside `root` as it scrolls into view. Returns a cleanup. */
export function observeReveals(root: HTMLElement): () => void {
  const els = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
  const show = (el: Element) => el.setAttribute("data-revealed", "");
  if (typeof IntersectionObserver === "undefined") {
    els.forEach(show);
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          show(e.target);
          io.unobserve(e.target);
        }
      }
    },
    { root, rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
  );
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}
