import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  acquireGoogleAccessToken,
  cacheGoogleAccessToken,
  canRetryGoogleConsent,
  clearGoogleConnection,
  getGoogleAccessToken,
  googleLoginConsent,
  readCachedGoogleAccessToken,
  shouldFallbackFromGoogleIdPrompt,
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

  it('asks Google only for name and email, never Drive or Calendar', async () => {
    installStorage();
    expect(googleLoginConsent()).toEqual({
      scope: 'openid email profile',
      include_granted_scopes: false,
    });
    await expect(getGoogleAccessToken()).rejects.toThrow(/does not ask Google/);
  });

  it('forgets the connection on sign-out', () => {
    installStorage();
    cacheGoogleAccessToken('saved-token', 10 * 60 * 1000);
    clearGoogleConnection();
    expect(readCachedGoogleAccessToken()).toBeNull();
  });
});
