import { describe, it, expect } from 'vitest';
import {
  INVITE_THEMES,
  FONT_OPTIONS,
  BACKGROUND_EFFECTS,
  getThemeById,
  pickRandomThemeSelection,
} from '../lib/themes';
import {
  hashEventPassword,
  verifyEventPassword,
  signUnlockCookie,
  verifyUnlockCookie,
} from '../lib/server/password';
import { checkRateLimit } from '../lib/server/rateLimit';
import { generateEventSuggestions } from '../lib/ai/service';
import { NextRequest } from 'next/server';

describe('Inviteo 2.0 Theme Engine', () => {
  it('provides 20 distinct themes with required contrast/color tokens', () => {
    expect(INVITE_THEMES.length).toBe(20);
    const ids = new Set(INVITE_THEMES.map((t) => t.id));
    expect(ids.size).toBe(20);
    for (const theme of INVITE_THEMES) {
      expect(theme.colors.canvas).toBeTruthy();
      expect(theme.colors.text).toBeTruthy();
      expect(theme.colors.primary).toBeTruthy();
      expect(theme.coverPath).toMatch(/^\/assets\/covers\/.+\.svg$/);
    }
  });

  it('provides font pairings, background effects, and a valid random theme generator', () => {
    expect(FONT_OPTIONS.length).toBeGreaterThanOrEqual(6);
    expect(BACKGROUND_EFFECTS.length).toBeGreaterThanOrEqual(6);
    const pick = pickRandomThemeSelection();
    expect(getThemeById(pick.themeId).id).toBe(pick.themeId);
  });
});

describe('Inviteo 2.0 Password Hashing & Unlock Cookie', () => {
  it('hashes event passwords with scrypt and verifies in constant time', () => {
    const hash = hashEventPassword('secret-party-2026');
    expect(hash.startsWith('scrypt$')).toBe(true);
    expect(verifyEventPassword('secret-party-2026', hash)).toBe(true);
    expect(verifyEventPassword('wrong-password', hash)).toBe(false);
  });

  it('signs and verifies scoped unlock cookies', () => {
    const cookie = signUnlockCookie('tok123', 'evt456');
    expect(verifyUnlockCookie(cookie, 'tok123', 'evt456')).toBe(true);
    expect(verifyUnlockCookie(cookie, 'tok123', 'otherEvent')).toBe(false);
    expect(verifyUnlockCookie('tampered', 'tok123', 'evt456')).toBe(false);
  });
});

describe('Inviteo 2.0 Rate Limiter', () => {
  it('blocks requests exceeding the window limit with 429', () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000)).toBeNull();
    expect(checkRateLimit(key, 2, 60_000)).toBeNull();
    const blocked = checkRateLimit(key, 2, 60_000);
    expect(blocked).not.toBeNull();
    expect(blocked?.status).toBe(429);
  });
});

describe('Inviteo 2.0 Provider-Independent AI Service', () => {
  it('returns validated structured JSON suggestions from natural language', async () => {
    const result = await generateEventSuggestions('Diwali rooftop party with friends');
    expect(result.title.length).toBeGreaterThan(0);
    expect(result.themeId).toBe('diwali-glow');
    expect(result.questionnaires.length).toBeGreaterThan(0);
    expect(result.activityIdeas.length).toBeGreaterThan(0);
    expect(result.provider).toBe('deterministic-fallback');
  });
});
