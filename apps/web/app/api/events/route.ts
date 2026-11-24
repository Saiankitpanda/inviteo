import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';
import { createEventSchema } from '@inviteo/domain';
import { adminDb } from '@/lib/firebase/admin';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    let query: FirebaseFirestore.Query = adminDb.collection('events');

    if (userId) {
      query = query.where('ownerId', '==', userId);
    }

    const snapshot = await query.get();
    const events = snapshot.docs.map((doc) => doc.data());

    return NextResponse.json({ success: true, events });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawEvent = body.event || {};
    const validated = createEventSchema.parse(rawEvent);
    const ownerId = body.ownerId || 'demo-host-1';
    const publishNow = Boolean(body.publish);

    // Owner-directed invite personalization (kept outside the domain schema
    // while the domain package is being refactored by the concurrent session).
    const extras = {
      emojiDecorations: Array.isArray(rawEvent.emojiDecorations)
        ? rawEvent.emojiDecorations.filter((e: unknown) => typeof e === 'string' && e.length <= 8).slice(0, 6)
        : [],
      stickerId: typeof rawEvent.stickerId === 'string' ? rawEvent.stickerId.slice(0, 32) : '',
      accentColor:
        typeof rawEvent.accentColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(rawEvent.accentColor)
          ? rawEvent.accentColor
          : '',
      driveAlbumUrl:
        typeof rawEvent.driveAlbumUrl === 'string' && /^https?:\/\//.test(rawEvent.driveAlbumUrl)
          ? rawEvent.driveAlbumUrl.slice(0, 500)
          : '',
      showPlaylist: rawEvent.showPlaylist !== false,
      showPhotos: rawEvent.showPhotos !== false,
      mapsUrlOverride:
        typeof rawEvent.mapsUrlOverride === 'string' && /^https?:\/\//.test(rawEvent.mapsUrlOverride)
          ? rawEvent.mapsUrlOverride.slice(0, 500)
          : '',
      venuePhone:
        typeof rawEvent.venuePhone === 'string' ? rawEvent.venuePhone.slice(0, 30) : '',
      venueWebsite:
        typeof rawEvent.venueWebsite === 'string' && /^https?:\/\//.test(rawEvent.venueWebsite)
          ? rawEvent.venueWebsite.slice(0, 500)
          : '',
    };

    const event = await EventService.createEvent(ownerId, { ...validated, ...extras }, publishNow);

    return NextResponse.json({ success: true, event }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
