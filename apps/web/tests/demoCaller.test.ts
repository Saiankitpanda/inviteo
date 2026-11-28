import { describe, expect, it } from 'vitest';
import { resolveDemoCaller } from '../lib/server/demoCaller';

describe('resolveDemoCaller', () => {
  it('rejects a missing token', () => {
    expect(resolveDemoCaller('', 'demo-host-1')).toBeNull();
  });

  it('rejects a Firebase-looking token', () => {
    expect(resolveDemoCaller('eyJhbGciOi.real', 'demo-host-1')).toBeNull();
  });

  it('rejects the demo token without a known uid', () => {
    expect(resolveDemoCaller('demo-token', '')).toBeNull();
    expect(resolveDemoCaller('demo-token', 'demo-host-1;drop')).toBeNull();
    expect(resolveDemoCaller('demo-token', 'anyone')).toBeNull();
  });

  it('accepts the two local demo accounts and maps their email on the server', () => {
    expect(resolveDemoCaller('demo-token', 'demo-host-1')).toEqual({
      uid: 'demo-host-1',
      email: 'host@inviteo.local',
      phoneNumber: '+15551234567',
      isDemo: true,
    });
    expect(resolveDemoCaller('demo-token', 'demo-guest-1')?.uid).toBe('demo-guest-1');
  });

  it('accepts a phone demo uid and nothing else', () => {
    expect(resolveDemoCaller('demo-token', 'phone_15551234567')?.uid).toBe('phone_15551234567');
    expect(resolveDemoCaller('demo-token', 'phone_123')).toBeNull();
    expect(resolveDemoCaller('demo-token', 'phone_abc15551234')).toBeNull();
  });
});
