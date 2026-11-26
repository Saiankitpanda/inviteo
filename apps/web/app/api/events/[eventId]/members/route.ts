import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { requireEventRole } from '@/lib/server/auth';

// Co-host membership for an event. The owner (role 'owner') is created by
// EventService. Co-hosts can edit event details, guests and reminders;
// real identity-based enforcement arrives with production auth (owner will
// add credentials later). Emulator-local for this milestone.

function memberDocId(email?: string, phoneNumber?: string): string {
  if (phoneNumber) {
    const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
    if (cleanPhone) return `cohost_phone_${cleanPhone}`;
  }
  if (email) {
    const clean = email.toLowerCase().replace(/[^a-z0-9]/g, '_');
    if (clean) return `cohost_${clean}`;
  }
  return adminDb.collection('events').doc().id;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;
    const snap = await adminDb
      .collection('events')
      .doc(eventId)
      .collection('members')
      .orderBy('addedAt', 'asc')
      .get();
    const members = snap.docs.map((d) => d.data());
    return NextResponse.json({ success: true, members });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'owner');
    if (authCheck instanceof NextResponse) return authCheck;
    const body = await req.json();

    if (body.action === 'enable_invite_link') {
      const token = `cohost_${eventId}_${Math.random().toString(36).slice(2, 10)}`;
      await adminDb.collection('events').doc(eventId).set(
        {
          cohostInvite: {
            enabled: true,
            token,
            updatedAt: new Date().toISOString(),
          },
        },
        { merge: true }
      );
      const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || '';
      const inviteUrl = origin
        ? `${origin}/app/events/${eventId}?cohostToken=${token}`
        : `/app/events/${eventId}?cohostToken=${token}`;
      return NextResponse.json({ success: true, token, inviteUrl });
    }

    const displayName = String(body.displayName || '').trim();
    const phoneNumber = String(body.phoneNumber || '').trim();
    const email = String(body.email || '').trim();

    if (!displayName) {
      return NextResponse.json({ success: false, error: 'Co-host name is required' }, { status: 400 });
    }

    const id = memberDocId(email, phoneNumber);
    const now = new Date().toISOString();
    const member = {
      id,
      eventId,
      userId: null,
      displayName,
      phoneNumber: phoneNumber || null,
      email: email || null,
      role: 'co-host',
      permissions: {
        canEditDetails: true,
        canManageGuests: true,
        canPostAnnouncements: true,
        canScheduleReminders: true,
        canModerateContent: false,
      },
      addedAt: now,
    };

    await adminDb.collection('events').doc(eventId).collection('members').doc(id).set(member);
    return NextResponse.json({ success: true, member }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'owner');
    if (authCheck instanceof NextResponse) return authCheck;
    const { searchParams } = new URL(req.url);
    const memberId = searchParams.get('memberId');
    if (!memberId) {
      return NextResponse.json({ success: false, error: 'memberId is required' }, { status: 400 });
    }

    const ref = adminDb.collection('events').doc(eventId).collection('members').doc(memberId);
    const snap = await ref.get();
    if (!snap.exists) {
      return NextResponse.json({ success: false, error: 'Member not found' }, { status: 404 });
    }
    if (snap.data()?.role === 'owner') {
      return NextResponse.json({ success: false, error: 'The event owner cannot be removed' }, { status: 403 });
    }

    await ref.delete();
    return NextResponse.json({ success: true, removed: memberId });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
