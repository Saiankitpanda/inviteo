import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';
import { adminDb } from '@/lib/firebase/admin';
import { updateEventSchema } from '@inviteo/domain';
import { onlyEmojiTokens } from '@/lib/emojiToken';
import { normalizeExternalUrl } from '@/lib/url';
import { requireEventRole } from '@/lib/server/auth';
import { isLocalStoreEnabled, localDeleteEvent, localGetEvent, localUpdateEvent } from '@/lib/server/localEventStore';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;

    const event = await EventService.getEvent(eventId);
    if (!event) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, event, callerRole: authCheck.role });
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
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;

    const body = await req.json();
    const validated = updateEventSchema.parse(body);

    const event = await EventService.updateEvent(eventId, validated);

    // Preserve owner-directed extras the update schema strips
    const extras: Record<string, unknown> = {};
    if (typeof body.costPerPerson === 'number' && body.costPerPerson >= 0) extras.costPerPerson = body.costPerPerson;
    if (typeof body.driveAlbumUrl === 'string') extras.driveAlbumUrl = normalizeExternalUrl(body.driveAlbumUrl).slice(0, 500);
    if (typeof body.musicUrl === 'string') extras.musicUrl = normalizeExternalUrl(body.musicUrl).slice(0, 500);
    if (typeof body.venuePhone === 'string') extras.venuePhone = body.venuePhone.slice(0, 30);
    if (typeof body.venueWebsite === 'string') extras.venueWebsite = normalizeExternalUrl(body.venueWebsite).slice(0, 500);
    if (typeof body.mapsUrlOverride === 'string') extras.mapsUrlOverride = normalizeExternalUrl(body.mapsUrlOverride).slice(0, 500);
    if (typeof body.accentColor === 'string') extras.accentColor = body.accentColor.slice(0, 9);
    if (typeof body.stickerId === 'string') extras.stickerId = body.stickerId.slice(0, 32);
    if (Array.isArray(body.emojiDecorations)) extras.emojiDecorations = onlyEmojiTokens(body.emojiDecorations, 6);
    if (typeof body.showPlaylist === 'boolean') extras.showPlaylist = body.showPlaylist;
    if (typeof body.showPhotos === 'boolean') extras.showPhotos = body.showPhotos;
    if (typeof body.dressCode === 'string') extras.dressCode = body.dressCode.trim().slice(0, 300);
    if (typeof body.foodInfo === 'string') extras.foodInfo = body.foodInfo.trim().slice(0, 300);
    if (typeof body.parkingInfo === 'string') extras.parkingInfo = body.parkingInfo.trim().slice(0, 300);
    if (typeof body.accommodationInfo === 'string') extras.accommodationInfo = body.accommodationInfo.trim().slice(0, 300);
    if (typeof body.description === 'string') extras.description = body.description.trim().slice(0, 2000);
    if (body.guestEditableFields && typeof body.guestEditableFields === 'object') {
      extras.guestEditableFields = {
        music: body.guestEditableFields.music !== false,
        food: Boolean(body.guestEditableFields.food),
        photos: body.guestEditableFields.photos !== false,
      };
    }
    if (Object.keys(extras).length) {
      try {
        if (isLocalStoreEnabled() && localGetEvent(eventId)?._localStore) {
          localUpdateEvent(eventId, extras);
        } else {
          await adminDb.collection('events').doc(eventId).set(extras, { merge: true });
        }
      } catch (err) {
        if (isLocalStoreEnabled()) {
          localUpdateEvent(eventId, extras);
        } else {
          throw err;
        }
      }
      Object.assign(event, extras);
    }

    return NextResponse.json({ success: true, event });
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
    // Permanent deletion is an owner-only action.
    const authCheck = await requireEventRole(req, eventId, 'owner');
    if (authCheck instanceof NextResponse) return authCheck;

    let deleted = false;
    if (isLocalStoreEnabled() && localGetEvent(eventId)?._localStore) {
      deleted = localDeleteEvent(eventId);
    } else {
      const result = await EventService.deleteEvent(eventId);
      deleted = result.deleted;
      // Clear any local preview copy of the same event as well.
      if (isLocalStoreEnabled()) localDeleteEvent(eventId);
    }

    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, eventId });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
