import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';
import { adminDb } from '@/lib/firebase/admin';
import { requireEventRole } from '@/lib/server/auth';
import {
  isLocalStoreEnabled,
  localAddGuest,
  localGetEvent,
  localListGuests,
  localRemoveGuest,
  localUpdateGuest,
} from '@/lib/server/localEventStore';

async function withTimeout<T>(promise: Promise<T>, ms = process.env.VERCEL ? 12000 : 2500): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Firestore timeout')), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;

    try {
      const guests = await withTimeout(EventService.getGuests(eventId));
      if (guests.length > 0 || !(isLocalStoreEnabled() && localGetEvent(eventId))) {
        return NextResponse.json({ success: true, guests });
      }
    } catch (err) {
      console.warn('[GET guests] Firestore miss:', (err as Error).message);
      if (!isLocalStoreEnabled()) throw err;
    }

    return NextResponse.json({
      success: true,
      guests: isLocalStoreEnabled() ? localListGuests(eventId) : [],
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// Host invite-out: adds a contact as a pending guest and tracks responses.
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;
    const body = await req.json();
    const displayName = String(body.displayName || '').trim();
    if (!displayName) {
      return NextResponse.json({ success: false, error: 'Guest name is required' }, { status: 400 });
    }

    const email = String(body.email || '').trim();
    const phoneNumber = String(body.phoneNumber || body.phone || '').trim();
    const notes = String(body.notes || '').trim();

    if (isLocalStoreEnabled() && localGetEvent(eventId)?._localStore) {
      const guest = localAddGuest(eventId, { displayName, email, phoneNumber, notes });
      return NextResponse.json({ success: true, guest }, { status: 201 });
    }

    try {
      const guestsRef = adminDb.collection('events').doc(eventId).collection('guests');
      const docId = email
        ? `guest_${email.toLowerCase().replace(/[^a-z0-9]/g, '_')}`
        : `guest_${displayName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      const guestRef = guestsRef.doc(docId);
      const existing = await withTimeout(guestRef.get());
      if (existing.exists) {
        return NextResponse.json({ success: true, guest: existing.data() }, { status: 200 });
      }

      const now = new Date().toISOString();
      const guest = {
        id: docId,
        eventId,
        userId: null,
        displayName,
        email: email || null,
        phoneNumber: phoneNumber || null,
        status: 'pending',
        plusOnes: 0,
        plusOneNames: [],
        notes: notes || '',
        invitationToken: '',
        dietaryPreferences: '',
        avatarEmoji: '💌',
        upiId: '',
        paid: false,
        createdAt: now,
        updatedAt: now,
        respondedAt: null,
      };

      await withTimeout(guestRef.set(guest));
      return NextResponse.json({ success: true, guest }, { status: 201 });
    } catch (err) {
      console.warn('[POST guests] Firestore miss:', (err as Error).message);
      if (isLocalStoreEnabled()) {
        const guest = localAddGuest(eventId, { displayName, email, phoneNumber, notes });
        if (!guest) {
          return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
        }
        return NextResponse.json({ success: true, guest }, { status: 201 });
      }
      throw err;
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}

// Host removes a guest (transactional stats rebalance).
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;
    const { searchParams } = new URL(req.url);
    const guestId = searchParams.get('guestId');
    if (!guestId) {
      return NextResponse.json({ success: false, error: 'guestId is required' }, { status: 400 });
    }

    if (isLocalStoreEnabled() && localGetEvent(eventId)?._localStore) {
      localRemoveGuest(eventId, guestId);
      return NextResponse.json({ success: true, removed: guestId });
    }

    try {
      const eventRef = adminDb.collection('events').doc(eventId);
      await withTimeout(
        adminDb.runTransaction(async (t) => {
          const guestRef = eventRef.collection('guests').doc(guestId);
          const guestSnap = await t.get(guestRef);
          if (!guestSnap.exists) return;

          const guest = guestSnap.data() as any;
          const eventSnap = await t.get(eventRef);
          if (!eventSnap.exists) return;

          const stats = { ...((eventSnap.data() as any).stats || {}) };
          if (guest.status === 'going') stats.goingCount = Math.max(0, (stats.goingCount || 0) - 1);
          if (guest.status === 'maybe') stats.maybeCount = Math.max(0, (stats.maybeCount || 0) - 1);
          if (guest.status === 'declined') stats.declinedCount = Math.max(0, (stats.declinedCount || 0) - 1);
          const headcount = guest.status === 'going' ? 1 + (guest.plusOnes || 0) : 0;
          stats.totalHeadcount = Math.max(0, (stats.totalHeadcount || 0) - headcount);

          t.delete(guestRef);
          t.update(eventRef, { stats, updatedAt: new Date().toISOString() });
        })
      );
    } catch (err) {
      console.warn('[DELETE guests] Firestore miss:', (err as Error).message);
      if (isLocalStoreEnabled()) {
        localRemoveGuest(eventId, guestId);
      } else {
        throw err;
      }
    }

    return NextResponse.json({ success: true, removed: guestId });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// Host toggles payment / edits guest details.
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;
    const body = await req.json();
    const guestId = String(body.guestId || '');
    if (!guestId) {
      return NextResponse.json({ success: false, error: 'guestId is required' }, { status: 400 });
    }

    const update: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    if (typeof body.paid === 'boolean') update.paid = body.paid;
    if (typeof body.upiId === 'string') update.upiId = body.upiId.slice(0, 80);
    if (typeof body.displayName === 'string' && body.displayName.trim()) {
      update.displayName = body.displayName.trim().slice(0, 120);
    }
    if (typeof body.email === 'string') update.email = body.email.trim().slice(0, 160) || null;
    if (typeof body.phoneNumber === 'string') {
      update.phoneNumber = body.phoneNumber.trim().slice(0, 40) || null;
    }
    if (typeof body.notes === 'string') update.notes = body.notes.trim().slice(0, 500);
    if (typeof body.dietaryPreferences === 'string') {
      update.dietaryPreferences = body.dietaryPreferences.trim().slice(0, 200);
    }

    if (isLocalStoreEnabled() && localGetEvent(eventId)?._localStore) {
      const guest = localUpdateGuest(eventId, guestId, update);
      if (!guest) {
        return NextResponse.json({ success: false, error: 'Guest not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, guest });
    }

    try {
      const ref = adminDb.collection('events').doc(eventId).collection('guests').doc(guestId);
      const snap = await withTimeout(ref.get());
      if (!snap.exists) {
        if (isLocalStoreEnabled()) {
          const local = localUpdateGuest(eventId, guestId, update);
          if (local) return NextResponse.json({ success: true, guest: local });
        }
        return NextResponse.json({ success: false, error: 'Guest not found' }, { status: 404 });
      }

      await withTimeout(ref.update(update));
      const after = await withTimeout(ref.get());
      return NextResponse.json({ success: true, guest: after.data() });
    } catch (err) {
      console.warn('[PATCH guests] Firestore miss:', (err as Error).message);
      if (isLocalStoreEnabled()) {
        const guest = localUpdateGuest(eventId, guestId, update);
        if (!guest) {
          return NextResponse.json({ success: false, error: 'Guest not found' }, { status: 404 });
        }
        return NextResponse.json({ success: true, guest });
      }
      throw err;
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
