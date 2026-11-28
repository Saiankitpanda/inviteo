import { afterEach, describe, expect, it } from 'vitest';
import { isDeveloperEnvironment, isProductionHost } from '../lib/developerAccess';

const original = { ...process.env };

afterEach(() => {
  process.env.VERCEL_ENV = original.VERCEL_ENV;
  process.env.VERCEL = original.VERCEL;
  process.env.NEXT_PUBLIC_DEVELOPER_ACCESS = original.NEXT_PUBLIC_DEVELOPER_ACCESS;
});

describe('developer environment', () => {
  it('treats inviteo.me as production', () => {
    process.env.VERCEL_ENV = 'preview';
    process.env.NEXT_PUBLIC_DEVELOPER_ACCESS = 'true';
    expect(isProductionHost('www.inviteo.me')).toBe(true);
    expect(isDeveloperEnvironment('inviteo.me')).toBe(false);
    expect(isDeveloperEnvironment('www.inviteo.me:443')).toBe(false);
  });

  it('stays closed on a production deployment', () => {
    process.env.VERCEL_ENV = 'production';
    process.env.VERCEL = '1';
    process.env.NEXT_PUBLIC_DEVELOPER_ACCESS = 'true';
    expect(isDeveloperEnvironment('inviteo-gules.vercel.app')).toBe(false);
  });

  it('opens on a preview deployment', () => {
    process.env.VERCEL_ENV = 'preview';
    process.env.VERCEL = '1';
    process.env.NEXT_PUBLIC_DEVELOPER_ACCESS = 'false';
    expect(isDeveloperEnvironment('inviteo-git-cursor-create-card.vercel.app')).toBe(true);
  });

  it('opens for a local run', () => {
    delete process.env.VERCEL_ENV;
    delete process.env.VERCEL;
    delete process.env.NEXT_PUBLIC_DEVELOPER_ACCESS;
    expect(isDeveloperEnvironment('localhost:3000')).toBe(true);
  });
});
