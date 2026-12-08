import { describe, it, expect } from 'vitest';
import { isPublicMarketingPath } from '@/lib/publicNav';

describe('isPublicMarketingPath', () => {
  it('treats the homepage as a public marketing page', () => {
    expect(isPublicMarketingPath('/')).toBe(true);
  });

  it('treats publisher content pages as public', () => {
    expect(isPublicMarketingPath('/about')).toBe(true);
    expect(isPublicMarketingPath('/contact')).toBe(true);
    expect(isPublicMarketingPath('/privacy-policy')).toBe(true);
    expect(isPublicMarketingPath('/terms')).toBe(true);
    expect(isPublicMarketingPath('/cookie-policy')).toBe(true);
    expect(isPublicMarketingPath('/help')).toBe(true);
    expect(isPublicMarketingPath('/support')).toBe(true);
    expect(isPublicMarketingPath('/legal/guidelines')).toBe(true);
  });

  it('never treats the host workspace as public', () => {
    expect(isPublicMarketingPath('/app')).toBe(false);
    expect(isPublicMarketingPath('/app/events/new')).toBe(false);
    expect(isPublicMarketingPath('/app/events/abc123')).toBe(false);
    expect(isPublicMarketingPath('/app/settings')).toBe(false);
  });

  it('never treats auth, admin, demo or trust-action flows as public', () => {
    expect(isPublicMarketingPath('/login')).toBe(false);
    expect(isPublicMarketingPath('/admin')).toBe(false);
    expect(isPublicMarketingPath('/dev/gallery')).toBe(false);
    expect(isPublicMarketingPath('/sample')).toBe(false);
    expect(isPublicMarketingPath('/i/abc123')).toBe(false);
    expect(isPublicMarketingPath('/api/events')).toBe(false);
    expect(isPublicMarketingPath('/account/delete')).toBe(false);
    expect(isPublicMarketingPath('/report')).toBe(false);
  });

  it('ignores query strings and hashes', () => {
    expect(isPublicMarketingPath('/about?x=1')).toBe(true);
    expect(isPublicMarketingPath('/#features')).toBe(true);
    expect(isPublicMarketingPath('/app?tab=all')).toBe(false);
  });

  it('handles empty input safely', () => {
    expect(isPublicMarketingPath('')).toBe(false);
  });
});
