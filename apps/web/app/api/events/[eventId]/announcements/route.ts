import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { createAnnouncementSchema } from '@inviteo/domain';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const snap = await adminDb
      .collection('events')
      .doc(eventId)
      .collection('announcements')
      .orderBy('createdAt', 'desc')
      .get();

    const announcements = snap.docs.map((d) => d.data());
    return NextResponse.json({ success: true, announcements });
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
    const body = await req.json();
    const validated = createAnnouncementSchema.parse(body);

    const docRef = adminDb.collection('events').doc(eventId).collection('announcements').doc();
    const now = new Date().toISOString();

    const announcement = {
      id: docRef.id,
      eventId,
      authorId: body.authorId || 'demo-host-1',
      authorName: body.authorName || 'Host',
      title: validated.title,
      content: validated.content,
      isPinned: validated.isPinned,
      createdAt: now,
      updatedAt: now,
    };

    await docRef.set(announcement);
    return NextResponse.json({ success: true, announcement }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
