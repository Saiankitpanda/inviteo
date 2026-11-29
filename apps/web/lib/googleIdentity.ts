export type GoogleIdentity = {
  email: string;
  name: string | null;
  picture: string | null;
  subject: string | null;
};

/**
 * Accept a Google tokeninfo payload only when it was issued for inviteo's
 * web client and the email is present and verified.
 */
export function googleIdentityFromTokenInfo(
  payload: Record<string, unknown> | null | undefined,
  clientId: string,
): GoogleIdentity | null {
  if (!payload || typeof payload !== 'object') return null;
  if (payload.error || payload.error_description) return null;
  const aud = typeof payload.aud === 'string' ? payload.aud : '';
  const azp = typeof payload.azp === 'string' ? payload.azp : '';
  if (aud && aud !== clientId) return null;
  if (!aud && azp !== clientId) return null;
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (!email.includes('@')) return null;
  const verified = payload.email_verified;
  if (verified === false || verified === 'false') return null;
  return {
    email,
    name: typeof payload.name === 'string' && payload.name.trim() ? payload.name.trim() : null,
    picture: typeof payload.picture === 'string' && payload.picture.trim() ? payload.picture.trim() : null,
    subject: typeof payload.sub === 'string' && payload.sub.trim() ? payload.sub.trim() : null,
  };
}
