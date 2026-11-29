import { NextRequest, NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase/admin';
import { googleIdentityFromTokenInfo, type GoogleIdentity } from '@/lib/googleIdentity';
import { checkRateLimit, getClientIp } from '@/lib/server/rateLimit';

const GOOGLE_OAUTH_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID ||
  '284008052369-nft03ip5do41nln00g3nnbfe8bpevsqn.apps.googleusercontent.com';

export const dynamic = 'force-dynamic';

const TOKENINFO = 'https://oauth2.googleapis.com/tokeninfo';
const USERINFO = 'https://www.googleapis.com/oauth2/v3/userinfo';

async function readTokenInfo(body: Record<string, string>): Promise<Record<string, unknown> | null> {
  const res = await fetch(TOKENINFO, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body),
  });
  const payload = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok || !payload || payload.error) return payload;
  return payload;
}

async function identityForAccessToken(accessToken: string): Promise<GoogleIdentity | null> {
  const payload = await readTokenInfo({ access_token: accessToken });
  const direct = googleIdentityFromTokenInfo(payload, GOOGLE_OAUTH_CLIENT_ID);
  if (direct) return direct;
  const aud = payload && typeof payload.aud === 'string' ? payload.aud : '';
  const azp = payload && typeof payload.azp === 'string' ? payload.azp : '';
  if (aud !== GOOGLE_OAUTH_CLIENT_ID && azp !== GOOGLE_OAUTH_CLIENT_ID) return null;
  const userRes = await fetch(USERINFO, { headers: { Authorization: `Bearer ${accessToken}` } });
  const profile = (await userRes.json().catch(() => null)) as Record<string, unknown> | null;
  if (!profile) return null;
  return googleIdentityFromTokenInfo(
    {
      aud: GOOGLE_OAUTH_CLIENT_ID,
      email: profile.email,
      email_verified: profile.email_verified,
      name: profile.name,
      picture: profile.picture,
      sub: profile.sub,
    },
    GOOGLE_OAUTH_CLIENT_ID,
  );
}

async function userForIdentity(identity: GoogleIdentity) {
  try {
    return await adminAuth.getUserByEmail(identity.email);
  } catch (err: unknown) {
    const code = err && typeof err === 'object' && 'code' in err ? String((err as { code?: string }).code) : '';
    if (code !== 'auth/user-not-found') throw err;
  }
  return adminAuth.createUser({
    email: identity.email,
    emailVerified: true,
    displayName: identity.name || undefined,
    photoURL: identity.picture || undefined,
  });
}

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(`google-auth:${getClientIp(req)}`, 12, 15 * 60 * 1000);
  if (limited) return limited;

  try {
    const body = await req.json().catch(() => ({}));
    const idToken = typeof body.idToken === 'string' ? body.idToken.trim() : '';
    const accessToken = typeof body.accessToken === 'string' ? body.accessToken.trim() : '';
    if ((!idToken && !accessToken) || idToken.length > 8192 || accessToken.length > 8192) {
      return NextResponse.json({ success: false, error: 'Google did not return an account.' }, { status: 400 });
    }

    const identity = idToken
      ? googleIdentityFromTokenInfo(await readTokenInfo({ id_token: idToken }), GOOGLE_OAUTH_CLIENT_ID)
      : await identityForAccessToken(accessToken);
    if (!identity) {
      return NextResponse.json(
        { success: false, error: 'Google could not confirm this account for inviteo.' },
        { status: 401 },
      );
    }

    const user = await userForIdentity(identity);
    const customToken = await adminAuth.createCustomToken(user.uid);
    return NextResponse.json({
      success: true,
      customToken,
      email: identity.email,
      name: identity.name,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Could not save your Google account.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
