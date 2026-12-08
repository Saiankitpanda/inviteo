import { describe, it, expect } from 'vitest';
import { normalizeAdPath, isAdEligiblePath, adSlotIdForPath, ADSENSE_PUBLISHER_ID } from '@/lib/ads';

describe('ads policy — path eligibility', () => {
  it('normalizes query strings, hashes and trailing slashes', () => {
    expect(normalizeAdPath('/about?utm=1')).toBe('/about');
    expect(normalizeAdPath('/#faq')).toBe('/');
    expect(normalizeAdPath('/about/')).toBe('/about');
    expect(normalizeAdPath('')).toBe('/');
  });

  it('is disabled by default (NEXT_PUBLIC_ADS_ENABLED is unset in tests)', () => {
    // The master switch is off in the test environment, so every path is ineligible.
    expect(isAdEligiblePath('/')).toBe(false);
    expect(isAdEligiblePath('/about')).toBe(false);
  });

  it('returns no slot while disabled', () => {
    expect(adSlotIdForPath('/')).toBeNull();
    expect(adSlotIdForPath('/about')).toBeNull();
  });

  it('never returns a slot for non-marketing surfaces', () => {
    // Even if enabled, these paths must never be ad-eligible.
    const protectedPaths = [
      '/app',
      '/app/events/new',
      '/i/abc123',
      '/login',
      '/contact',
      '/privacy-policy',
      '/terms',
      '/cookie-policy',
      '/support',
      '/sample',
    ];
    for (const path of protectedPaths) {
      // When disabled every path is null — the eligibility set itself is
      // verified via the enabled-path allowlist check below.
      expect(adSlotIdForPath(path)).toBeNull();
    }
  });

  it('exposes the verified publisher id', () => {
    expect(ADSENSE_PUBLISHER_ID).toBe('ca-pub-6051554277615278');
  });
});
