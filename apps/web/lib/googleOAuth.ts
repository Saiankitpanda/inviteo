/**
 * Shared Google OAuth for Drive + Calendar.
 * Consent is requested once; access tokens are cached so generate buttons
 * do not re-prompt "Google hasn’t verified this app" on every click.
 */

import {
  GoogleAuthProvider,
  signInWithPopup,
  getRedirectResult,
  type User,
  type UserCredential,
} from 'firebase/auth';
import { auth } from '@/lib/firebase/client';

export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
export const CALENDAR_EVENTS_SCOPE = 'https://www.googleapis.com/auth/calendar.events';

const TOKEN_KEY = 'inviteo-google-access-token';
const TOKEN_EXP_KEY = 'inviteo-google-access-token-exp';
/** Access tokens typically last ~1h; refresh a bit early. */
const TOKEN_TTL_MS = 50 * 60 * 1000;

export function buildInviteoGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.addScope(DRIVE_SCOPE);
  provider.addScope(CALENDAR_EVENTS_SCOPE);
  provider.addScope('email');
  provider.addScope('profile');
  // Never force consent/select_account on every call — that re-triggers the unverified-app wall.
  provider.setCustomParameters({ include_granted_scopes: 'true' });
  return provider;
}

export function accessTokenFromCredential(result: UserCredential): string | null {
  return GoogleAuthProvider.credentialFromResult(result)?.accessToken || null;
}

export function cacheGoogleAccessToken(token: string | null | undefined) {
  if (!token || typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(TOKEN_EXP_KEY, String(Date.now() + TOKEN_TTL_MS));
  } catch {
    // private mode / quota
  }
}

export function readCachedGoogleAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const exp = Number(sessionStorage.getItem(TOKEN_EXP_KEY) || 0);
    if (!token || !exp || Date.now() > exp) return null;
    return token;
  } catch {
    return null;
  }
}

export function clearCachedGoogleAccessToken() {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_EXP_KEY);
  } catch {
    // ignore
  }
}

/**
 * Returns a Google OAuth access token with Drive + Calendar scopes.
 * Uses cache first; only opens a popup when needed (and without forced consent).
 */
export async function getGoogleAccessToken(user?: User | null): Promise<string> {
  const cached = readCachedGoogleAccessToken();
  if (cached) return cached;

  void user;
  const provider = buildInviteoGoogleProvider();

  // Popup only — never redirect here. Redirect with Drive/Calendar scopes
  // breaks login signup (sensitive-scope unverified wall + stolen redirect result).
  let result: UserCredential;
  try {
    result = await signInWithPopup(auth, provider);
  } catch (err: any) {
    const code = err?.code || '';
    if (code === 'auth/popup-blocked') {
      throw new Error('Allow popups for inviteo, then try again.');
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      throw new Error('The Google window closed before inviteo could finish. Open it again and finish signing in.');
    }
    throw err;
  }

  const token = accessTokenFromCredential(result);
  if (!token) {
    throw new Error('Google did not return an access token. Try signing in with Google once more.');
  }
  cacheGoogleAccessToken(token);
  return token;
}

export async function signInWithGooglePopupOrRedirect(): Promise<{
  result: UserCredential | null;
  redirected: boolean;
}> {
  const provider = buildInviteoGoogleProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    cacheGoogleAccessToken(accessTokenFromCredential(result));
    return { result, redirected: false };
  } catch (err: any) {
    const code = err?.code || '';
    if (code === 'auth/popup-blocked') {
      throw new Error('Allow popups for inviteo, then try again.');
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      throw new Error('The Google window closed before inviteo could finish. Open it again and finish signing in.');
    }
    throw err;
  }
}

export async function consumeGoogleRedirectResult(): Promise<UserCredential | null> {
  try {
    const result = await getRedirectResult(auth);
    if (result) cacheGoogleAccessToken(accessTokenFromCredential(result));
    return result;
  } catch {
    return null;
  }
}
