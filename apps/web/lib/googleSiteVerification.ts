/** Search Console DNS TXT / HTML tag token for inviteo.me. Public by design. */
export const INVITEO_GOOGLE_SITE_VERIFICATION =
  'ZNm_nHBZSkquCi20E9iP8qFZELDGvSKCDo1cdd7oLJU';

/**
 * Prefer a complete env override, but never keep a truncated token that
 * Vercel may already have stored from an earlier incomplete paste.
 */
export function resolveGoogleSiteVerification(
  raw = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
): string {
  const fromEnv = raw?.trim().replace(/^google-site-verification=/i, '') ?? '';
  if (fromEnv.length >= INVITEO_GOOGLE_SITE_VERIFICATION.length) {
    return fromEnv;
  }
  return INVITEO_GOOGLE_SITE_VERIFICATION;
}
