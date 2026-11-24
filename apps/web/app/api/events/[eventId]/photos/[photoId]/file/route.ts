import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminStorage } from '@/lib/firebase/admin';
import type { PhotoDoc } from '../../route';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ eventId: string; photoId: string }> }
) {
  try {
    const { eventId, photoId } = await params;
    const snap = await adminDb
      .collection('events')
      .doc(eventId)
      .collection('photos')
      .doc(photoId)
      .get();
    if (!snap.exists) {
      return NextResponse.json({ success: false, error: 'Photo not found' }, { status: 404 });
    }

    const doc = snap.data() as PhotoDoc;
    const [buf] = await adminStorage.bucket().file(doc.storagePath).download();

    return new NextResponse(new Uint8Array(buf), {
      headers: {
        'Content-Type': doc.contentType || 'application/octet-stream',
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
