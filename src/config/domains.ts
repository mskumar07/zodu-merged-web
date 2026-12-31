/**
 * Production serves this one build on two addresses: the landing page on the
 * main domain (zodu.in, www.zodu.in) and everything else on the billing domain
 * (billing.zodu.in). The saved login is per address, so /login and every screen
 * after it must be on the billing one.
 *
 * VITE_BILLING_URL is set only in .env.production; without it (local, UAT)
 * nothing is redirected.
 */
const BILLING_URL = String(import.meta.env.VITE_BILLING_URL ?? "").trim();

/**
 * Where `path` belongs, if not on the address it was opened on:
 * a full URL (leave the main domain for billing), "/login" (the billing domain
 * has no landing page), or null to stay.
 */
export function domainRedirect(hostname: string, path: string, billingUrl: string = BILLING_URL): string | null {
  if (!billingUrl) return null;
  const billing = new URL(billingUrl);
  const mainHost = billing.hostname.replace(/^billing\./, "");
  const isLanding = path === "/" || path.startsWith("/?") || path.startsWith("/#");

  if (hostname === billing.hostname) return isLanding ? "/login" : null;
  if (hostname === mainHost || hostname === `www.${mainHost}`) return isLanding ? null : `${billing.origin}${path}`;
  return null;
}
