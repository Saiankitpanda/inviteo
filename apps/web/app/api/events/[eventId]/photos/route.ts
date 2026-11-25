import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { adminDb, adminStorage } from '@/lib/firebase/admin';

export type PhotoDoc = {
  id: string;
  eventId: string;
  storagePath: string;
  contentType: string;
  uploaderId: string;
  uploaderName: string;
  isPrivate?: boolean;
  createdAt: string;
};

const MAX_PHOTO_BYTES = 8 * 1024 * 1024; // 8 MB, aligned with album storage rules

const ALLOWED_CONTENT_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

function extFor(contentType: string): string {
  switch (contentType) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    case 'image/gif':
      return 'gif';
    case 'image/avif':
      return 'avif';
    default:
      return 'img';
  }
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const { searchParams } = new URL(_req.url);
    const includeHidden = searchParams.get('includeHidden') === 'true';

    let query: FirebaseFirestore.Query = adminDb
      .collection('events')
      .doc(eventId)
      .collection('photos')
      .orderBy('createdAt', 'desc');

    const snap = await query.get();
    let photos = snap.docs.map((d) => d.data() as PhotoDoc);
    if (!includeHidden) {
      photos = photos.filter((p) => !p.isPrivate);
    }
    return NextResponse.json({ success: true, photos });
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
    const form = await req.formData();
    const file = form.get('file');
    const uploaderId = String(form.get('uploaderId') || 'demo-host-1');
    const uploaderName = String(form.get('uploaderName') || 'Host');
    const isPrivate = form.get('isPrivate') === 'true';

    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, error: 'file is required' }, { status: 400 });
    }
    if (!ALLOWED_CONTENT_TYPES.has(file.type)) {
      return NextResponse.json(
        { success: false, error: 'Only JPEG, PNG, WebP, GIF or AVIF images are allowed' },
        { status: 400 }
      );
    }
    if (file.size > MAX_PHOTO_BYTES) {
      return NextResponse.json({ success: false, error: 'Photo must be 8 MB or smaller' }, { status: 400 });
    }

    const photoId = randomBytes(16).toString('hex');
    const storagePath = `events/${eventId}/photos/${photoId}.${extFor(file.type)}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    await adminStorage
      .bucket()
      .file(storagePath)
      .save(bytes, { contentType: file.type, metadata: { contentType: file.type } });

    const photo: PhotoDoc = {
      id: photoId,
      eventId,
      storagePath,
      contentType: file.type,
      uploaderId,
      uploaderName,
      isPrivate,
      createdAt: new Date().toISOString(),
    };
    await adminDb.collection('events').doc(eventId).collection('photos').doc(photoId).set(photo);

    return NextResponse.json({ success: true, photo }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const body = await req.json();
    const { photoId, isPrivate } = body;
    if (!photoId || typeof isPrivate !== 'boolean') {
      return NextResponse.json({ success: false, error: 'photoId and boolean isPrivate are required' }, { status: 400 });
    }

    const ref = adminDb.collection('events').doc(eventId).collection('photos').doc(photoId);
    await ref.update({ isPrivate });
    const updated = (await ref.get()).data() as PhotoDoc;
    return NextResponse.json({ success: true, photo: updated });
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
    const { searchParams } = new URL(req.url);
    const photoId = searchParams.get('photoId');
    if (!photoId) {
      return NextResponse.json({ success: false, error: 'photoId is required' }, { status: 400 });
    }

    const ref = adminDb.collection('events').doc(eventId).collection('photos').doc(photoId);
    const snap = await ref.get();
    if (!snap.exists) {
      return NextResponse.json({ success: false, error: 'Photo not found' }, { status: 404 });
    }

    const doc = snap.data() as PhotoDoc;
    try {
      await adminStorage.bucket().file(doc.storagePath).delete();
    } catch {
      // Storage object may already be gone; the Firestore doc removal below is what matters.
    }
    await ref.delete();

    return NextResponse.json({ success: true, removed: photoId });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
