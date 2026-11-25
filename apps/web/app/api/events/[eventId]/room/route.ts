import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { verifyCaller, unauthorizedResponse, requireEventRole } from '@/lib/server/auth';
import { checkRateLimit, getClientIp } from '@/lib/server/rateLimit';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const snap = await adminDb
      .collection('events')
      .doc(eventId)
      .collection('messages')
      .limit(100)
      .get();

    const messages = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as any) }))
      .filter((m) => m.moderationStatus !== 'removed')
      .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));

    return NextResponse.json({ success: true, messages });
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
    const caller = await verifyCaller(req);
    if (!caller) return unauthorizedResponse('Sign in to participate in the event room');

    const limited = checkRateLimit(`room:post:${caller.uid}:${getClientIp(req)}`, 20, 60_000);
    if (limited) return limited;

    const body = await req.json();
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 500) : '';
    const senderName = typeof body.senderName === 'string' && body.senderName.trim()
      ? body.senderName.trim().slice(0, 60)
      : caller.email?.split('@')[0] || 'Guest';

    if (!text) {
      return NextResponse.json({ success: false, error: 'Message text is required' }, { status: 400 });
    }

    const ref = adminDb.collection('events').doc(eventId).collection('messages').doc();
    const msg = {
      id: ref.id,
      eventId,
      senderUid: caller.uid,
      senderName,
      text,
      reactions: {} as Record<string, number>,
      moderationStatus: 'visible',
      createdAt: new Date().toISOString(),
    };

    await ref.set(msg);
    return NextResponse.json({ success: true, message: msg }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const caller = await verifyCaller(req);
    if (!caller) return unauthorizedResponse();

    const body = await req.json();
    const messageId = typeof body.messageId === 'string' ? body.messageId : '';
    const emoji = typeof body.emoji === 'string' ? body.emoji.slice(0, 8) : '';
    if (!messageId || !emoji) {
      return NextResponse.json({ success: false, error: 'messageId and emoji are required' }, { status: 400 });
    }

    const ref = adminDb.collection('events').doc(eventId).collection('messages').doc(messageId);
    const snap = await ref.get();
    if (!snap.exists) {
      return NextResponse.json({ success: false, error: 'Message not found' }, { status: 404 });
    }

    const data = snap.data() as any;
    const reactions = { ...(data.reactions || {}) };
    reactions[emoji] = (reactions[emoji] || 0) + 1;
    await ref.update({ reactions });

    return NextResponse.json({ success: true, reactions });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const guard = await requireEventRole(req, eventId, 'co-host');
    if (guard instanceof NextResponse) return guard;

    const messageId = new URL(req.url).searchParams.get('messageId');
    if (!messageId) {
      return NextResponse.json({ success: false, error: 'messageId is required' }, { status: 400 });
    }

    await adminDb
      .collection('events')
      .doc(eventId)
      .collection('messages')
      .doc(messageId)
      .update({ moderationStatus: 'removed', moderatedBy: guard.caller.uid });

    return NextResponse.json({ success: true, removed: messageId });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
