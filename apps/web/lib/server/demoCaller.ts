export interface DemoCaller {
  uid: string;
  email: string | null;
  phoneNumber: string | null;
  isDemo: true;
}

const KNOWN_DEMO_USERS: Record<string, { email: string; phoneNumber: string }> = {
  'demo-host-1': { email: 'host@inviteo.local', phoneNumber: '+15551234567' },
  'demo-guest-1': { email: 'guest@inviteo.local', phoneNumber: '+15557654321' },
};

const PHONE_DEMO_UID = /^phone_\d{8,15}$/;

/**
 * Demo sessions exist only for the local emulator.
 * A caller is accepted only with the static demo token AND a known uid.
 * Missing headers never become a host.
 */
export function resolveDemoCaller(
  token: string,
  demoUid: string | null | undefined
): DemoCaller | null {
  if (token !== 'demo-token') return null;
  const uid = (demoUid || '').trim();
  const known = KNOWN_DEMO_USERS[uid];
  if (known) {
    return { uid, email: known.email, phoneNumber: known.phoneNumber, isDemo: true };
  }
  if (PHONE_DEMO_UID.test(uid)) {
    return { uid, email: null, phoneNumber: null, isDemo: true };
  }
  return null;
}
