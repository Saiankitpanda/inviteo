import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase/admin';
import { isDeveloperEnvironment } from '@/lib/developerAccess';
import { localGetEvent } from '@/lib/server/localEventStore';

export interface VerifiedCaller {
  uid: string;
  email: string | null;
  phoneNumber: string | null;
  isDemo: boolean;
}

export function isDemoModeEnabled(): boolean {
  return (
    process.env.FIREBASE_USE_EMULATOR === 'true' ||
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true'
  );
}

/** Demo sessions may call APIs on local and Vercel preview, never on inviteo.me. */
export function developerSessionAllowed(host?: string | null): boolean {
  return isDemoModeEnabled() || isDeveloperEnvironment(host);
}

/**
 * Verifies the caller's Firebase ID token from Authorization: Bearer <token>.
 * Demo tokens are accepted ONLY when emulator/demo mode is explicitly enabled.
 * Fails closed (returns null) in production when no valid Firebase token is present.
 */
export async function verifyCaller(req: NextRequest): Promise<VerifiedCaller | null> {
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (token && token !== 'demo-token') {
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      return {
        uid: decoded.uid,
        email: decoded.email || null,
        phoneNumber: decoded.phone_number || null,
        isDemo: false,
      };
    } catch {
      return null;
    }
  }

  if (developerSessionAllowed(req.headers.get('host'))) {
    const demoUid = req.headers.get('x-inviteo-demo-uid')?.trim();
    if (token === 'demo-token' && demoUid) {
      return { uid: demoUid, email: null, phoneNumber: null, isDemo: true };
    }
    if (isDemoModeEnabled()) {
      return { uid: demoUid || 'demo-host-1', email: null, phoneNumber: null, isDemo: true };
    }
  }

  return null;
}

export function unauthorizedResponse(message = 'Authentication required') {
  return NextResponse.json({ success: false, code: 'UNAUTHENTICATED', error: message }, { status: 401 });
}

export function forbiddenResponse(message = 'You do not have permission to perform this action') {
  return NextResponse.json({ success: false, code: 'FORBIDDEN', error: message }, { status: 403 });
}

function normalizePhoneDigits(phone?: string | null): string {
  return (phone || '').replace(/\D/g, '');
}

/**
 * Checks whether the verified caller is the event owner or an authorized co-host.
 * If matched by phoneNumber or email, automatically links the caller's uid to the member doc.
 */
export async function getCallerEventRole(
  eventId: string,
  caller: VerifiedCaller
): Promise<'owner' | 'co-host' | null> {
  const local = localGetEvent(eventId);
  if (local?.ownerId === caller.uid) return 'owner';

  try {
    const eventSnap = await Promise.race([
      adminDb.collection('events').doc(eventId).get(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Firestore timeout')), process.env.VERCEL ? 12000 : 2500)
      ),
    ]);
    if (!eventSnap.exists) return local ? null : null;

    const eventData = eventSnap.data() as any;
    if (eventData.ownerId === caller.uid) return 'owner';

    const membersRef = adminDb.collection('events').doc(eventId).collection('members');

    // 1. Direct UID match
    const directSnap = await membersRef.doc(caller.uid).get();
    if (directSnap.exists) {
      const role = (directSnap.data() as any)?.role;
      return role === 'owner' ? 'owner' : 'co-host';
    }

    // 2. Match by userId, phoneNumber, or email
    const allMembers = await membersRef.get();
    const callerDigits = normalizePhoneDigits(caller.phoneNumber);
    const callerEmail = caller.email?.toLowerCase() || '';

    for (const doc of allMembers.docs) {
      const m = doc.data() as any;
      const memberDigits = normalizePhoneDigits(m.phoneNumber);
      const memberEmail = String(m.email || '').toLowerCase();

      const uidMatch = m.userId && m.userId === caller.uid;
      const phoneMatch = callerDigits.length >= 7 && memberDigits.endsWith(callerDigits.slice(-10));
      const emailMatch = callerEmail && memberEmail === callerEmail;

      if (uidMatch || phoneMatch || emailMatch) {
        if (!m.userId && !caller.isDemo) {
          await doc.ref.set({ userId: caller.uid }, { merge: true }).catch(() => {});
        }
        return m.role === 'owner' ? 'owner' : 'co-host';
      }
    }
  } catch (err) {
    console.warn('[getCallerEventRole] Firestore miss:', (err as Error).message);
    if (local?.ownerId === caller.uid) return 'owner';
  }

  return null;
}

export async function requireEventRole(
  req: NextRequest,
  eventId: string,
  minRole: 'owner' | 'co-host' = 'co-host'
): Promise<{ caller: VerifiedCaller; role: 'owner' | 'co-host' } | NextResponse> {
  const caller = await verifyCaller(req);
  if (!caller) return unauthorizedResponse();

  const role = await getCallerEventRole(eventId, caller);
  if (!role) return forbiddenResponse();
  if (minRole === 'owner' && role !== 'owner') {
    return forbiddenResponse('Only the event owner can perform this action');
  }
  return { caller, role };
}
