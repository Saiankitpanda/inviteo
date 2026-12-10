/**
 * One Google connection for Drive, Meet, and Calendar.
 * A saved token is reused. Otherwise Google is asked silently, and a window
 * opens only when Google requires a new permission.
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
/**
 * Drive and Calendar are granted together in ONE consent step, so a host
 * consents once and every later Meet/Drive generation reuses the saved token
 * silently — no repeated popups.
 */
export const WORKSPACE_SCOPES = `${DRIVE_SCOPE} ${CALENDAR_EVENTS_SCOPE}`;
export const GOOGLE_OAUTH_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID ||
  '284008052369-nft03ip5do41nln00g3nnbfe8bpevsqn.apps.googleusercontent.com';

const TOKEN_KEY = 'inviteo-google-access-token';
const TOKEN_EXP_KEY = 'inviteo-google-access-token-exp';
const GRANTED_KEY = 'inviteo-google-scopes-granted';
const GOOGLE_EMAIL_KEY = 'inviteo-google-email';
const GSI_SRC = 'https://accounts.google.com/gsi/client';
const LOGIN_SCOPES = 'openid email profile';

/** Sign-in consent. Host sign-in optionally includes Drive + Calendar in the
 * same single consent, so Meet/Drive generation never pops up later. Guests
 * (next=/i/…) keep the basic scopes only. */
export function googleLoginConsent(includeWorkspace = false): {
  scope: string;
  include_granted_scopes: false;
} {
  return {
    scope: includeWorkspace ? `${LOGIN_SCOPES} ${WORKSPACE_SCOPES}` : LOGIN_SCOPES,
    include_granted_scopes: false,
  };
}
const TOKEN_TTL_MS = 50 * 60 * 1000;

const SILENT_RETRY = new Set([
  'interaction_required',
  'consent_required',
  'login_required',
  'immediate_failed',
]);

type TokenResponse = {
  access_token?: string;
  expires_in?: number;
  error?: string;
};

type TokenClient = {
  requestAccessToken: (override?: { prompt?: string }) => void;
};

type GoogleIdMoment = {
  isDisplayed?: () => boolean;
  isNotDisplayed: () => boolean;
  isSkippedMoment: () => boolean;
  isDismissedMoment: () => boolean;
  getNotDisplayedReason: () => string;
  getSkippedReason: () => string;
  getDismissedReason: () => string;
};

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            include_granted_scopes?: boolean;
            callback: (response: TokenResponse) => void;
            error_callback?: (error: { type?: string; message?: string }) => void;
          }) => TokenClient;
        };
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
            itp_support?: boolean;
            use_fedcm_for_prompt?: boolean;
            context?: 'signin' | 'signup' | 'use';
          }) => void;
          prompt: (listener?: (notification: GoogleIdMoment) => void) => void;
          cancel: () => void;
        };
      };
    };
  }
}

export function saveGoogleLoginHint(email: string | null | undefined) {
  if (!email || typeof window === 'undefined') return;
  try {
    localStorage.setItem(GOOGLE_EMAIL_KEY, email.trim());
  } catch {
    // ignore
  }
}

export function readGoogleLoginHint(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(GOOGLE_EMAIL_KEY) || null;
  } catch {
    return null;
  }
}

export function buildInviteoGoogleProvider(
  loginHint?: string | null,
  includeWorkspace = false,
): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.addScope('email');
  provider.addScope('profile');
  if (includeWorkspace) {
    provider.addScope(DRIVE_SCOPE);
    provider.addScope(CALENDAR_EVENTS_SCOPE);
  }
  const hint = (loginHint || readGoogleLoginHint() || '').trim();
  provider.setCustomParameters(hint ? { login_hint: hint } : { prompt: 'select_account' });
  return provider;
}

export function accessTokenFromCredential(result: UserCredential): string | null {
  return GoogleAuthProvider.credentialFromResult(result)?.accessToken || null;
}

function stores(): Storage[] {
  if (typeof window === 'undefined') return [];
  const found: Storage[] = [];
  for (const kind of ['localStorage', 'sessionStorage'] as const) {
    try {
      found.push(window[kind]);
    } catch {
      // private mode
    }
  }
  return found;
}

export function cacheGoogleAccessToken(
  token: string | null | undefined,
  emailOrTtl?: string | null | number,
) {
  if (!token || typeof window === 'undefined') return;
  const ttl = typeof emailOrTtl === 'number' ? emailOrTtl : TOKEN_TTL_MS;
  const email = typeof emailOrTtl === 'string' ? emailOrTtl : null;
  const exp = String(Date.now() + Math.max(60_000, ttl - 60_000));
  for (const store of stores()) {
    try {
      store.setItem(TOKEN_KEY, token);
      store.setItem(TOKEN_EXP_KEY, exp);
      store.setItem(GRANTED_KEY, '1');
    } catch {
      // quota
    }
  }
  if (email) saveGoogleLoginHint(email);
}

export function readCachedGoogleAccessToken(): string | null {
  for (const store of stores()) {
    try {
      const token = store.getItem(TOKEN_KEY);
      const exp = Number(store.getItem(TOKEN_EXP_KEY) || 0);
      if (token && exp && Date.now() <= exp) return token;
    } catch {
      // ignore
    }
  }
  return null;
}

export function hasCachedGoogleAccessToken(): boolean {
  return Boolean(readCachedGoogleAccessToken());
}

export function hasRememberedGoogleConnection(): boolean {
  if (hasCachedGoogleAccessToken()) return true;
  try {
    return window.localStorage.getItem(GRANTED_KEY) === '1';
  } catch {
    return false;
  }
}

export function clearCachedGoogleAccessToken() {
  for (const store of stores()) {
    try {
      store.removeItem(TOKEN_KEY);
      store.removeItem(TOKEN_EXP_KEY);
    } catch {
      // ignore
    }
  }
}

export function clearGoogleConnection() {
  clearCachedGoogleAccessToken();
  for (const store of stores()) {
    try {
      store.removeItem(GRANTED_KEY);
    } catch {
      // ignore
    }
  }
}

export function googleErrorCode(err: unknown): string {
  if (!err || typeof err !== 'object') return '';
  const record = err as { code?: string; type?: string; message?: string; error?: string };
  return String(record.code || record.type || record.error || record.message || '');
}

export function canRetryGoogleConsent(err: unknown): boolean {
  return SILENT_RETRY.has(googleErrorCode(err));
}

export async function acquireGoogleAccessToken(
  request: (prompt: '' | 'consent') => Promise<{ token: string; expiresInMs: number }>,
): Promise<string> {
  const cached = readCachedGoogleAccessToken();
  if (cached) return cached;
  try {
    const silent = await request('');
    cacheGoogleAccessToken(silent.token, silent.expiresInMs);
    return silent.token;
  } catch (err) {
    if (!canRetryGoogleConsent(err)) throw err;
  }
  const consented = await request('consent');
  cacheGoogleAccessToken(consented.token, consented.expiresInMs);
  return consented.token;
}

const ID_PROMPT_FALLBACK = new Set([
  'prompt_unavailable',
  'browser_not_supported',
  'opt_out_or_no_session',
  'suppressed_by_user',
  'unregistered_origin',
  'invalid_client',
  'missing_client_id',
  'secure_http_required',
  'unknown_reason',
  'google_loading',
]);

export function shouldFallbackFromGoogleIdPrompt(code: string): boolean {
  return ID_PROMPT_FALLBACK.has(code);
}

let googleIdReady = false;
let googleIdHandlers: { resolve: (idToken: string) => void; reject: (error: unknown) => void } | null = null;

function settleGoogleId(run: (handlers: { resolve: (idToken: string) => void; reject: (error: unknown) => void }) => void) {
  const handlers = googleIdHandlers;
  if (!handlers) return;
  googleIdHandlers = null;
  run(handlers);
}

/**
 * Safari/Firefox card: "Sign in to inviteo.me with Google".
 * The callback credential is a Google ID token for Firebase.
 * Must run in the same turn as the tap, so the script is preloaded.
 */
export function requestGoogleLoginIdToken(): Promise<string> {
  const id = typeof window !== 'undefined' ? window.google?.accounts?.id : undefined;
  if (!id) {
    preloadGoogleIdentity();
    return Promise.reject(
      Object.assign(new Error('Google is still loading. Tap Continue with Google again.'), {
        code: 'google_loading',
      }),
    );
  }
  return new Promise((resolve, reject) => {
    googleIdHandlers = { resolve, reject };
    if (!googleIdReady) {
      id.initialize({
        client_id: GOOGLE_OAUTH_CLIENT_ID,
        callback: (response) => {
          settleGoogleId((handlers) => {
            if (!response?.credential) {
              handlers.reject(
                Object.assign(new Error('Google did not return an account.'), { code: 'missing_token' }),
              );
              return;
            }
            handlers.resolve(response.credential);
          });
        },
        auto_select: false,
        cancel_on_tap_outside: false,
        itp_support: true,
        use_fedcm_for_prompt: true,
        context: 'signup',
      });
      googleIdReady = true;
    }
    try {
      id.prompt((notification) => {
        if (notification.isDisplayed?.()) return;
        if (notification.isDismissedMoment()) {
          const reason = notification.getDismissedReason() || '';
          if (reason === 'credential_returned') return;
          settleGoogleId((handlers) => {
            handlers.reject(Object.assign(new Error('Google sign-in was closed.'), { code: 'popup_closed' }));
          });
          return;
        }
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          const reason = notification.isNotDisplayed()
            ? notification.getNotDisplayedReason()
            : notification.getSkippedReason();
          settleGoogleId((handlers) => {
            handlers.reject(
              Object.assign(new Error(reason || 'Google prompt was not shown.'), {
                code: reason || 'prompt_unavailable',
              }),
            );
          });
        }
      });
    } catch (err) {
      settleGoogleId((handlers) => handlers.reject(err));
    }
  });
}

export function preloadGoogleIdentity(): void {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    window.google?.accounts?.oauth2
  ) {
    return;
  }
  if (document.querySelector(`script[src="${GSI_SRC}"]`)) return;
  const script = document.createElement('script');
  script.src = GSI_SRC;
  script.async = true;
  document.head.appendChild(script);
}

/**
 * Opens Google on this site (continue to inviteo.me) and returns an access
 * token. Must run in the same turn as the click, so the script is preloaded.
 * The token is for Firebase sign-in; with `includeWorkspace` it also covers
 * Drive + Calendar and is cached so Meet/Drive generation stays silent.
 */
export function requestGoogleLoginAccessToken(includeWorkspace = false): Promise<string> {
  const oauth = typeof window !== 'undefined' ? window.google?.accounts?.oauth2 : undefined;
  if (!oauth) {
    preloadGoogleIdentity();
    return Promise.reject(
      Object.assign(new Error('Google is still loading. Tap Continue with Google again.'), {
        code: 'google_loading',
      }),
    );
  }
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (run: () => void) => {
      if (settled) return;
      settled = true;
      run();
    };
    const consent = googleLoginConsent(includeWorkspace);
    const client = oauth.initTokenClient({
      client_id: GOOGLE_OAUTH_CLIENT_ID,
      scope: consent.scope,
      include_granted_scopes: consent.include_granted_scopes,
      callback: (response) => {
        finish(() => {
          if (response.error || !response.access_token) {
            reject(
              Object.assign(new Error(response.error || 'Google did not return an access token.'), {
                code: response.error || 'missing_token',
              }),
            );
            return;
          }
          if (includeWorkspace) {
            const ttl =
              typeof response.expires_in === 'number' && response.expires_in > 60
                ? (response.expires_in - 60) * 1000
                : TOKEN_TTL_MS;
            cacheGoogleAccessToken(response.access_token, ttl);
          }
          resolve(response.access_token);
        });
      },
      error_callback: (error) => {
        finish(() => {
          reject(
            Object.assign(new Error(error.message || error.type || 'Google sign-in was interrupted.'), {
              code: error.type || 'google_error',
            }),
          );
        });
      },
    });
    try {
      client.requestAccessToken({ prompt: 'select_account' });
    } catch (err) {
      finish(() => reject(err));
    }
  });
}

export async function getGoogleAccessToken(user?: User | null): Promise<string> {
  if (user?.email) saveGoogleLoginHint(user.email);
  const cached = readCachedGoogleAccessToken();
  if (cached) return cached;
  // One combined consent the first time, silent reuse afterwards.
  return requestGoogleScopedAccessToken();
}

/**
 * One Google token request (no cache lookup, no consent fallback).
 */
function requestGoogleWorkspaceToken(prompt: '' | 'consent'): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const oauth = typeof window !== 'undefined' ? window.google?.accounts?.oauth2 : undefined;
    if (!oauth) {
      preloadGoogleIdentity();
      reject(
        Object.assign(new Error('Google is still loading. Tap the button again in a moment.'), {
          code: 'google_loading',
        }),
      );
      return;
    }
    let settled = false;
    const finish = (run: () => void) => {
      if (settled) return;
      settled = true;
      run();
    };
    const client = oauth.initTokenClient({
      client_id: GOOGLE_OAUTH_CLIENT_ID,
      // Drive + Calendar in one consent: a single grant covers Meet AND photos.
      scope: WORKSPACE_SCOPES,
      include_granted_scopes: true,
      callback: (response) => {
        finish(() => {
          if (response.error || !response.access_token) {
            reject(
              Object.assign(
                new Error(response.error || 'Google did not return an access token.'),
                { code: response.error || 'missing_token' },
              ),
            );
            return;
          }
          const ttl =
            typeof response.expires_in === 'number' && response.expires_in > 60
              ? (response.expires_in - 60) * 1000
              : TOKEN_TTL_MS;
          cacheGoogleAccessToken(response.access_token, ttl);
          resolve(response.access_token);
        });
      },
      error_callback: (error) => {
        finish(() => {
          reject(
            Object.assign(new Error(error.message || error.type || 'Google consent was interrupted.'), {
              code: error.type || 'google_error',
            }),
          );
        });
      },
    });
    try {
      client.requestAccessToken({ prompt });
    } catch (err) {
      finish(() => reject(err));
    }
  });
}

/**
 * Click-time consent for the extended Drive/Calendar scopes. Sign-in still
 * asks only for basic scopes; the FIRST tap on "Generate Google Meet" or
 * "Generate upload link" opens ONE combined consent, and every later tap
 * reuses the saved token without any popup. The `scope` argument is accepted
 * for backwards compatibility and ignored — both scopes are always requested
 * together so the consent happens exactly once.
 */
export function requestGoogleScopedAccessToken(_scope?: string): Promise<string> {
  const cached = readCachedGoogleAccessToken();
  if (cached) return Promise.resolve(cached);
  return requestGoogleWorkspaceToken('').catch((err) => {
    if (!canRetryGoogleConsent(err)) throw err;
    return requestGoogleWorkspaceToken('consent');
  });
}

/**
 * Pre-fetches the workspace token silently (never shows consent on its own)
 * so the Generate buttons resolve instantly. Consent still waits for an
 * explicit tap.
 */
export function warmGoogleWorkspaceToken(): void {
  if (typeof window === 'undefined' || readCachedGoogleAccessToken()) return;
  const silentOnly = () => requestGoogleWorkspaceToken('').catch(() => {
    // The real request happens on the button tap if this is not possible yet.
  });
  if (window.google?.accounts?.oauth2) {
    silentOnly();
    return;
  }
  preloadGoogleIdentity();
  const script = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SRC}"]`);
  if (script) {
    script.addEventListener('load', silentOnly, { once: true });
  }
}

export async function signInWithGooglePopupOrRedirect(): Promise<{
  result: UserCredential | null;
  redirected: boolean;
}> {
  const provider = buildInviteoGoogleProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    cacheGoogleAccessToken(accessTokenFromCredential(result), result.user?.email);
    return { result, redirected: false };
  } catch (err: unknown) {
    const code = googleErrorCode(err);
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
    if (result) cacheGoogleAccessToken(accessTokenFromCredential(result), result.user?.email);
    return result;
  } catch {
    return null;
  }
}
