/**
 * Centralized, conservative advertising policy for inviteo.
 *
 * Single source of truth for WHERE ads may ever render and WHEN ad-serving
 * JavaScript may load. Nothing in the app renders an ad unit except
 * `components/ads/AdSlot`, and every path in this file is checked there.
 *
 * Rules (per publisher-policy review):
 *  - Ad serving is OFF until the operator sets NEXT_PUBLIC_ADS_ENABLED=true.
 *  - Ads render only on substantial, reviewed public publisher-content pages.
 *  - Never on: auth, dashboards, editors, guest invitations/RSVP, contact
 *    forms, legal pages, error/empty/loading states.
 *  - User-generated invitation pages are always ad-ineligible.
 *
 * Verification (site claim) is separate from serving: the
 * `<meta name="google-adsense-account">` tag stays site-wide; the
 * adsbygoogle script is injected only by `AdSenseLoader` on eligible paths.
 */

/** Publisher ID — verified against the existing production `<meta>` tag and `ads.txt`. */
export const ADSENSE_PUBLISHER_ID = 'ca-pub-6051554277615278';

/** Master switch. Off unless the operator enables it. */
export const ADS_ENABLED = process.env.NEXT_PUBLIC_ADS_ENABLED === 'true';

/**
 * Ad-eligible routes. Reviewed, substantial public publisher-content pages
 * only. Add pages here deliberately — never bulk-match.
 */
const AD_ELIGIBLE_PATHS = new Set(['/', '/about']);

/** Normalize a pathname for policy checks (strip query/hash/trailing slash). */
export function normalizeAdPath(pathname: string): string {
  let path = (pathname || '').split('?')[0].split('#')[0];
  while (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  return path || '/';
}

/** Whether ad units may render on this pathname (also false while disabled). */
export function isAdEligiblePath(pathname: string): boolean {
  if (!ADS_ENABLED) return false;
  return AD_ELIGIBLE_PATHS.has(normalizeAdPath(pathname));
}

/**
 * Ad unit slot id for a pathname, or null when no slot is configured /
 * the path is ineligible. Slot ids come from env; empty = not configured.
 */
export function adSlotIdForPath(pathname: string): string | null {
  if (!isAdEligiblePath(pathname)) return null;
  const path = normalizeAdPath(pathname);
  if (path === '/') return process.env.NEXT_PUBLIC_ADSENSE_HOME_SLOT || null;
  if (path === '/about') return process.env.NEXT_PUBLIC_ADSENSE_ABOUT_SLOT || null;
  return null;
}

/** Whether the adsbygoogle loader script may be injected on this pathname. */
export function isAdLoaderEligiblePath(pathname: string): boolean {
  return isAdEligiblePath(pathname);
}
