import { describe, expect, it } from 'vitest';
import {
  INVITEO_GOOGLE_SITE_VERIFICATION,
  resolveGoogleSiteVerification,
} from '../lib/googleSiteVerification';

describe('resolveGoogleSiteVerification', () => {
  it('uses the full Search Console token by default', () => {
    expect(resolveGoogleSiteVerification(undefined)).toBe(
      'ZNm_nHBZSkquCi20E9iP8qFZELDGvSKCDo1cdd7oLJU'
    );
  });

  it('strips the DNS prefix and ignores a truncated earlier paste', () => {
    expect(
      resolveGoogleSiteVerification(
        'google-site-verification=ZNm_nHBZSkqCi20E9iP8qFZELDGvSKCDo1c'
      )
    ).toBe(INVITEO_GOOGLE_SITE_VERIFICATION);
  });

  it('keeps a complete env override', () => {
    const next = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
    expect(resolveGoogleSiteVerification(next)).toBe(next);
  });
});
