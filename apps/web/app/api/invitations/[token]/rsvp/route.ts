import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';
import { adminDb } from '@/lib/firebase/admin';
import { verifyUnlockCookie } from '@/lib/server/password';
import { checkRateLimit, getClientIp } from '@/lib/server/rateLimit';
import { developerSessionAllowed, verifyCaller, unauthorizedResponse } from '@/lib/server/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const limited = checkRateLimit(`invite:rsvp:${token}:${getClientIp(req)}`, 20, 60_000);
    if (limited) return limited;

    const caller = await verifyCaller(req);
    if (!caller) {
      return unauthorizedResponse('Sign in to RSVP. Guest accounts appear in Firebase Authentication.');
    }
    if (caller.isDemo && !developerSessionAllowed(req.headers.get('host'))) {
      return unauthorizedResponse('Sign in with Google or email to RSVP.');
    }

    const body = await req.json();

    const event = await EventService.getEventByToken(token);
    if (!event) {
      return NextResponse.json({ success: false, error: 'Invitation invalid or expired' }, { status: 404 });
    }

    if (event.passwordHash) {
      const unlockCookie = req.cookies.get(`inviteo_unlock_${token}`)?.value;
      if (!verifyUnlockCookie(unlockCookie, token, event.id)) {
        return NextResponse.json(
          { success: false, code: 'FORBIDDEN', error: 'Event password required before RSVP' },
          { status: 403 }
        );
      }
    }

    const guestRecord = await EventService.submitRSVP(event.id, {
      guestName: body.guestName,
      email: body.email || caller.email || null,
      phoneNumber: body.phoneNumber || null,
      status: body.status || 'going',
      plusOnes: body.plusOnes || 0,
      plusOneNames: body.plusOneNames || [],
      notes: body.notes || '',
      dietaryPreferences: body.dietaryPreferences || '',
      invitationToken: token,
      userId: caller.uid,
      upiId: body.upiId || '',
    });

    // Persist extra Inviteo 2.0 RSVP fields (avatarEmoji, emojiReaction, gifUrl, questionnaireAnswers)
    const extraRsvpFields: Record<string, any> = {};
    if (typeof body.avatarEmoji === 'string' && body.avatarEmoji) {
      extraRsvpFields.avatarEmoji = body.avatarEmoji.slice(0, 8);
    }
    if (typeof body.emojiReaction === 'string' && body.emojiReaction) {
      extraRsvpFields.emojiReaction = body.emojiReaction.slice(0, 12);
    }
    if (typeof body.gifUrl === 'string' && body.gifUrl) {
      extraRsvpFields.gifUrl = body.gifUrl.slice(0, 300);
    }
    if (body.questionnaireAnswers && typeof body.questionnaireAnswers === 'object') {
      extraRsvpFields.questionnaireAnswers = body.questionnaireAnswers;
    }
    if (Object.keys(extraRsvpFields).length > 0 && !guestRecord._localStore) {
      try {
        await adminDb
          .collection('events')
          .doc(event.id)
          .collection('guests')
          .doc(guestRecord.id)
          .update(extraRsvpFields);
        Object.assign(guestRecord, extraRsvpFields);
      } catch (err) {
        console.warn('[RSVP] extra fields skipped:', (err as Error).message);
      }
    }

    // Hidden venue details open for Going and Maybe. A decline stays locked.
    const attending = guestRecord.status === 'going' || guestRecord.status === 'maybe';
    const revealedAddress =
      attending && event.location?.hideUntilRsvp ? event.location?.address || null : null;
    const revealedOnlineUrl =
      attending && event.location?.hideUntilRsvp ? event.location?.onlineUrl || null : null;

    return NextResponse.json({
      success: true,
      guest: guestRecord,
      revealedAddress,
      revealedOnlineUrl,
    }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}

// Guest cancels their RSVP entirely (inline transaction; independent of the
// concurrently-refactored event service).
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const { searchParams } = new URL(req.url);
    const guestDocId = searchParams.get('guestId');
    if (!guestDocId) {
      return NextResponse.json({ success: false, error: 'guestId is required' }, { status: 400 });
    }

    const event = await EventService.getEventByToken(token);
    if (!event) {
      return NextResponse.json({ success: false, error: 'Invitation invalid or expired' }, { status: 404 });
    }

    const eventRef = adminDb.collection('events').doc(event.id);
    await adminDb.runTransaction(async (t) => {
      const guestRef = eventRef.collection('guests').doc(guestDocId);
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
    });

    return NextResponse.json({ success: true, cancelled: guestDocId });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
