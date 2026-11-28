import { afterEach, describe, expect, it } from 'vitest';
import { isAdminEmail } from '../lib/server/adminAllowlist';

describe('isAdminEmail', () => {
  const previous = process.env.INVITEO_ADMIN_EMAILS;

  afterEach(() => {
    if (previous === undefined) delete process.env.INVITEO_ADMIN_EMAILS;
    else process.env.INVITEO_ADMIN_EMAILS = previous;
  });

  it('allows the owner address regardless of letter case', () => {
    expect(isAdminEmail('saiankitpanda21@gmail.com')).toBe(true);
    expect(isAdminEmail('Saiankitpanda21@Gmail.com')).toBe(true);
  });

  it('rejects demo accounts and empty callers', () => {
    expect(isAdminEmail('host@inviteo.local')).toBe(false);
    expect(isAdminEmail('guest@inviteo.local')).toBe(false);
    expect(isAdminEmail(null)).toBe(false);
    expect(isAdminEmail('')).toBe(false);
  });

  it('also allows addresses added in INVITEO_ADMIN_EMAILS', () => {
    process.env.INVITEO_ADMIN_EMAILS = 'ops@inviteo.app, extra@example.com';
    expect(isAdminEmail('ops@inviteo.app')).toBe(true);
    expect(isAdminEmail('extra@example.com')).toBe(true);
    expect(isAdminEmail('someone@example.com')).toBe(false);
  });
});
