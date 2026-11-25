import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';
import { adminDb } from '@/lib/firebase/admin';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const guests = await EventService.getGuests(eventId);
    return NextResponse.json({ success: true, guests });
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
    const body = await req.json();
    const displayName = String(body.displayName || '').trim();
    if (!displayName) {
      return NextResponse.json({ success: false, error: 'Guest name is required' }, { status: 400 });
    }

    const email = String(body.email || '').trim();
    const phoneNumber = String(body.phoneNumber || body.phone || '').trim();
    const notes = String(body.notes || '').trim();

    const guestsRef = adminDb.collection('events').doc(eventId).collection('guests');
    const docId = email
      ? `guest_${email.toLowerCase().replace(/[^a-z0-9]/g, '_')}`
      : `guest_${displayName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
    const guestRef = guestsRef.doc(docId);
    const existing = await guestRef.get();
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

    await guestRef.set(guest);
    return NextResponse.json({ success: true, guest }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}

// Host toggles the payment status for a guest (cost-per-person events).
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const body = await req.json();
    const guestId = String(body.guestId || '');
    if (!guestId) {
      return NextResponse.json({ success: false, error: 'guestId is required' }, { status: 400 });
    }

    const ref = adminDb.collection('events').doc(eventId).collection('guests').doc(guestId);
    const snap = await ref.get();
    if (!snap.exists) {
      return NextResponse.json({ success: false, error: 'Guest not found' }, { status: 404 });
    }

    const update: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    if (typeof body.paid === 'boolean') update.paid = body.paid;
    if (typeof body.upiId === 'string') update.upiId = body.upiId.slice(0, 80);

    await ref.update(update);
    const after = await ref.get();
    return NextResponse.json({ success: true, guest: after.data() });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
