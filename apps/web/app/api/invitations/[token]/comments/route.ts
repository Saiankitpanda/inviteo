import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { adminDb } from '@/lib/firebase/admin';
import { EventService } from '@/lib/services/eventService';

export type EventComment = {
  id: string;
  authorName: string;
  avatarEmoji?: string;
  message: string;
  createdAt: string;
};

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const event = await EventService.getEventByToken(token);
    if (!event) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }

    const snap = await adminDb
      .collection('events')
      .doc(event.id)
      .collection('comments')
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get();

    const comments = snap.docs.map((d) => d.data() as EventComment);
    return NextResponse.json({ success: true, comments });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const event = await EventService.getEventByToken(token);
    if (!event) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }

    const body = await req.json();
    const authorName = String(body.authorName || '').trim();
    const message = String(body.message || '').trim();
    const avatarEmoji = String(body.avatarEmoji || '💬').slice(0, 8);

    if (!authorName) {
      return NextResponse.json({ success: false, error: 'authorName is required' }, { status: 400 });
    }
    if (!message) {
      return NextResponse.json({ success: false, error: 'message is required' }, { status: 400 });
    }
    if (message.length > 500) {
      return NextResponse.json({ success: false, error: 'message must be 500 characters or less' }, { status: 400 });
    }

    const commentId = randomBytes(12).toString('hex');
    const comment: EventComment = {
      id: commentId,
      authorName,
      avatarEmoji,
      message,
      createdAt: new Date().toISOString(),
    };

    await adminDb
      .collection('events')
      .doc(event.id)
      .collection('comments')
      .doc(commentId)
      .set(comment);

    return NextResponse.json({ success: true, comment }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
