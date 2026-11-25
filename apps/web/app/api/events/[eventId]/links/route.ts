import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { createSharedLinkSchema } from '@inviteo/domain';
import { normalizeExternalUrl } from '@/lib/url';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const snap = await adminDb
      .collection('events')
      .doc(eventId)
      .collection('links')
      .orderBy('createdAt', 'desc')
      .get();

    const links = snap.docs.map((d) => d.data());
    return NextResponse.json({ success: true, links });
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
    // The domain schema's category enum predates 'activity'; normalize it to 'other'.
    const normalizedBody = {
      ...body,
      url: normalizeExternalUrl(body.url),
      category: body.category === 'activity' ? 'other' : body.category,
    };
    const validated = createSharedLinkSchema.parse(normalizedBody);

    const docRef = adminDb.collection('events').doc(eventId).collection('links').doc();
    const now = new Date().toISOString();

    const newLink = {
      id: docRef.id,
      eventId,
      creatorId: body.creatorId || 'demo-host-1',
      title: validated.title,
      url: validated.url,
      category: validated.category,
      createdAt: now,
    };

    await docRef.set(newLink);
    return NextResponse.json({ success: true, link: newLink }, { status: 201 });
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
    const { searchParams } = new URL(req.url);
    const linkId = searchParams.get('linkId');
    if (!linkId) {
      return NextResponse.json({ success: false, error: 'linkId is required' }, { status: 400 });
    }
    await adminDb
      .collection('events')
      .doc(eventId)
      .collection('links')
      .doc(linkId)
      .delete();
    return NextResponse.json({ success: true, removed: linkId });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
