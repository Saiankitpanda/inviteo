/**
 * Public-marketing path classification for the shared chrome (Navbar, Footer).
 *
 * The Navbar and Footer are rendered by AppChrome on every non-invitation
 * page, including the authenticated host workspace. Marketing navigation and
 * the four-column publisher footer must only appear on public information
 * pages — never inside the dashboard, editor, auth or trust-action flows.
 */

/** Prefixes that are never public-marketing surfaces. */
const NON_PUBLIC_PREFIXES = [
  '/app', // host workspace: dashboard, editor, templates, settings…
  '/login',
  '/admin',
  '/dev',
  '/sample', // demo guest RSVP experience
  '/i', // guest invitations (chrome suppressed there anyway)
  '/api',
  '/account', // account-deletion flow
  '/report', // trust-action form
];

export function isPublicMarketingPath(pathname: string): boolean {
  const path = (pathname || '').split('?')[0].split('#')[0];
  if (path === '/') return true;
  if (!path.startsWith('/')) return false;
  return !NON_PUBLIC_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
}
