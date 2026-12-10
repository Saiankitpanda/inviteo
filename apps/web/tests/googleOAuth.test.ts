import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  acquireGoogleAccessToken,
  buildInviteoGoogleProvider,
  CALENDAR_EVENTS_SCOPE,
  cacheGoogleAccessToken,
  canRetryGoogleConsent,
  clearGoogleConnection,
  DRIVE_SCOPE,
  getGoogleAccessToken,
  googleLoginConsent,
  readCachedGoogleAccessToken,
  requestGoogleScopedAccessToken,
  shouldFallbackFromGoogleIdPrompt,
  warmGoogleWorkspaceToken,
  WORKSPACE_SCOPES,
} from '../lib/googleOAuth';

function installStorage() {
  const store = new Map<string, string>();
  const storage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('localStorage', storage);
  vi.stubGlobal('sessionStorage', storage);
  return store;
}

/**
 * Installs a fake Google Identity Services oauth2 client. `respond(prompt)`
 * returns the token response synchronously; every request is recorded.
 */
function installGoogleOAuthMock(
  respond: (prompt: string) => { access_token?: string; error?: string; expires_in?: number },
) {
  const calls: Array<{ prompt: string; scope: string }> = [];
  let capturedScope = '';
  let callback: (response: unknown) => void = () => {};
  const oauth = {
    initTokenClient: (config: {
      scope: string;
      callback: (response: unknown) => void;
      error_callback?: () => void;
    }) => {
      capturedScope = config.scope;
      callback = config.callback;
      return {
        requestAccessToken: (opts: { prompt: string }) => {
          calls.push({ prompt: opts.prompt, scope: capturedScope });
          callback(respond(opts.prompt));
        },
      };
    },
  };
  vi.stubGlobal('window', Object.assign({}, globalThis, { google: { accounts: { oauth2: oauth } } }));
  return { calls, getScope: () => capturedScope };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('google connection reuse', () => {
  it('reuses a saved token and does not ask Google again', async () => {
    installStorage();
    cacheGoogleAccessToken('saved-token', 10 * 60 * 1000);
    const request = vi.fn();
    await expect(acquireGoogleAccessToken(request)).resolves.toBe('saved-token');
    expect(request).not.toHaveBeenCalled();
  });

  it('asks silently first, then once with consent, and saves the result', async () => {
    installStorage();
    const request = vi
      .fn()
      .mockRejectedValueOnce(Object.assign(new Error('interaction_required'), { code: 'interaction_required' }))
      .mockResolvedValueOnce({ token: 'fresh-token', expiresInMs: 10 * 60 * 1000 });
    await expect(acquireGoogleAccessToken(request)).resolves.toBe('fresh-token');
    expect(request.mock.calls.map((call) => call[0])).toEqual(['', 'consent']);
    expect(readCachedGoogleAccessToken()).toBe('fresh-token');
    request.mockClear();
    await expect(acquireGoogleAccessToken(request)).resolves.toBe('fresh-token');
    expect(request).not.toHaveBeenCalled();
  });

  it('does not open a second consent window after the person closes Google', async () => {
    installStorage();
    const request = vi.fn().mockRejectedValue(Object.assign(new Error('access_denied'), { code: 'access_denied' }));
    await expect(acquireGoogleAccessToken(request)).rejects.toThrow('access_denied');
    expect(request).toHaveBeenCalledTimes(1);
    expect(canRetryGoogleConsent(Object.assign(new Error('x'), { code: 'interaction_required' }))).toBe(true);
  });

  it('opens the Google window when the inviteo card cannot be shown', () => {
    expect(shouldFallbackFromGoogleIdPrompt('browser_not_supported')).toBe(true);
    expect(shouldFallbackFromGoogleIdPrompt('popup_closed')).toBe(false);
  });

  it('asks Google only for name and email at sign-in; workspace consent is separate', async () => {
    installStorage();
    expect(googleLoginConsent()).toEqual({
      scope: 'openid email profile',
      include_granted_scopes: false,
    });
    // No saved workspace token and Google not loaded yet: a retryable message
    // surfaces instead of a thrown "paste a link" error.
    await expect(getGoogleAccessToken()).rejects.toThrow(/still loading/);
  });

  it('requests one combined Drive+Calendar consent and reuses the cached token', async () => {
    installStorage();
    const { calls, getScope } = installGoogleOAuthMock(() => ({
      access_token: 'ws-token',
      expires_in: 3599,
    }));
    await expect(requestGoogleScopedAccessToken()).resolves.toBe('ws-token');
    expect(getScope()).toBe(WORKSPACE_SCOPES);
    expect(calls.map((call) => call.prompt)).toEqual(['']);
    expect(readCachedGoogleAccessToken()).toBe('ws-token');
    // A second tap (Meet or Drive) never asks Google again.
    await expect(requestGoogleScopedAccessToken()).resolves.toBe('ws-token');
    expect(calls).toHaveLength(1);
  });

  it('retries exactly once with consent when Google needs interaction', async () => {
    installStorage();
    const { calls } = installGoogleOAuthMock((prompt) =>
      prompt === ''
        ? { error: 'interaction_required' }
        : { access_token: 'fresh-token', expires_in: 3599 },
    );
    await expect(requestGoogleScopedAccessToken()).resolves.toBe('fresh-token');
    expect(calls.map((call) => call.prompt)).toEqual(['', 'consent']);
    expect(readCachedGoogleAccessToken()).toBe('fresh-token');
  });

  it('warm-up is silent-only and never opens a consent window on its own', async () => {
    installStorage();
    const { calls } = installGoogleOAuthMock(() => ({ error: 'interaction_required' }));
    warmGoogleWorkspaceToken();
    await Promise.resolve();
    expect(calls.map((call) => call.prompt)).toEqual(['']);
    // With a saved token it does nothing at all.
    cacheGoogleAccessToken('ws-token', 10 * 60 * 1000);
    warmGoogleWorkspaceToken();
    expect(calls).toHaveLength(1);
  });

  it('host sign-in includes Drive+Calendar in ONE consent; guests stay basic', () => {
    installStorage();
    expect(googleLoginConsent()).toEqual({
      scope: 'openid email profile',
      include_granted_scopes: false,
    });
    expect(googleLoginConsent(true)).toEqual({
      scope: `openid email profile ${WORKSPACE_SCOPES}`,
      include_granted_scopes: false,
    });
    const guest = buildInviteoGoogleProvider(null, false);
    expect(guest.getScopes()).not.toContain(DRIVE_SCOPE);
    expect(guest.getScopes()).not.toContain(CALENDAR_EVENTS_SCOPE);
    const host = buildInviteoGoogleProvider(null, true);
    expect(host.getScopes()).toContain(DRIVE_SCOPE);
    expect(host.getScopes()).toContain(CALENDAR_EVENTS_SCOPE);
  });

  it('forgets the connection on sign-out', () => {
    installStorage();
    cacheGoogleAccessToken('saved-token', 10 * 60 * 1000);
    clearGoogleConnection();
    expect(readCachedGoogleAccessToken()).toBeNull();
  });
});
