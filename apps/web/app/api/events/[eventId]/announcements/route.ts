import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { createAnnouncementSchema } from '@inviteo/domain';
import { requireEventRole } from '@/lib/server/auth';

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
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;
    const body = await req.json();
    const validated = createAnnouncementSchema.parse(body);

    const docRef = adminDb.collection('events').doc(eventId).collection('announcements').doc();
    const now = new Date().toISOString();

    const announcement = {
      id: docRef.id,
      eventId,
      authorId: authCheck.caller.uid,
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

// Host (or moderator) removes an announcement.
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;
    const { searchParams } = new URL(req.url);
    const announcementId = searchParams.get('announcementId');
    if (!announcementId) {
      return NextResponse.json({ success: false, error: 'announcementId is required' }, { status: 400 });
    }
    await adminDb
      .collection('events')
      .doc(eventId)
      .collection('announcements')
      .doc(announcementId)
      .delete();
    return NextResponse.json({ success: true, removed: announcementId });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
