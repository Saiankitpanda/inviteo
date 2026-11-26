import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';
import { createEventSchema } from '@inviteo/domain';
import { adminDb } from '@/lib/firebase/admin';
import { normalizeExternalUrl } from '@/lib/url';
import { verifyCaller, unauthorizedResponse } from '@/lib/server/auth';
import { hashEventPassword } from '@/lib/server/password';
import { localListEvents } from '@/lib/server/localEventStore';

export async function GET(req: NextRequest) {
  try {
    const caller = await verifyCaller(req);
    if (!caller) return unauthorizedResponse();

    const { searchParams } = new URL(req.url);
    const requestedUid = caller.isDemo ? (searchParams.get('userId') || caller.uid) : caller.uid;

    const eventMap = new Map<string, any>();

    // Local-store fallback events (when Firestore emulator is offline)
    for (const local of localListEvents(requestedUid)) {
      eventMap.set(local.id, { ...local, myRole: 'owner' });
    }

    // 1. Events owned by the user
    try {
      const ownedSnap = await Promise.race([
        adminDb.collection('events').where('ownerId', '==', requestedUid).get(),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 2500)),
      ]);
      for (const doc of ownedSnap.docs) {
        eventMap.set(doc.id, { ...doc.data(), myRole: 'owner' });
      }
    } catch (err) {
      console.warn('[GET /api/events] owned lookup skipped:', (err as Error).message);
    }

    // 2. Events where the user is a co-host (linked by uid, phone number, or email)
    const callerDigits = (caller.phoneNumber || '').replace(/\D/g, '');
    const callerEmail = (caller.email || '').toLowerCase();
    try {
      const allEventsSnap = await adminDb.collection('events').limit(100).get();
      await Promise.all(
        allEventsSnap.docs.map(async (evDoc) => {
          if (eventMap.has(evDoc.id)) return;
          const membersSnap = await evDoc.ref.collection('members').get();
          for (const mDoc of membersSnap.docs) {
            const m = mDoc.data() as any;
            const mDigits = String(m.phoneNumber || '').replace(/\D/g, '');
            const mEmail = String(m.email || '').toLowerCase();
            const uidMatch = m.userId === requestedUid || mDoc.id === requestedUid;
            const phoneMatch = callerDigits.length >= 7 && mDigits.endsWith(callerDigits.slice(-10));
            const emailMatch = callerEmail && mEmail === callerEmail;
            if (uidMatch || phoneMatch || emailMatch) {
              if (!m.userId && !caller.isDemo) {
                await mDoc.ref.set({ userId: caller.uid }, { merge: true }).catch(() => {});
              }
              eventMap.set(evDoc.id, { ...evDoc.data(), myRole: m.role || 'co-host' });
              break;
            }
          }
        })
      );
    } catch (e) {
      console.warn('Co-host event lookup warning:', e);
    }

    const events = Array.from(eventMap.values());
    return NextResponse.json({ success: true, events });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const caller = await verifyCaller(req);
    if (!caller) return unauthorizedResponse();

    const body = await req.json();
    const rawEvent = body.event || {};
    if (typeof rawEvent.musicUrl === 'string') {
      rawEvent.musicUrl = normalizeExternalUrl(rawEvent.musicUrl);
    }
    if (rawEvent.location && typeof rawEvent.location.onlineUrl === 'string') {
      rawEvent.location.onlineUrl = normalizeExternalUrl(rawEvent.location.onlineUrl);
    }
    const validated = createEventSchema.parse(rawEvent);
    const ownerId = caller.isDemo ? (body.ownerId || caller.uid) : caller.uid;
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
      driveAlbumUrl: normalizeExternalUrl(rawEvent.driveAlbumUrl).slice(0, 500),
      showPlaylist: rawEvent.showPlaylist !== false,
      showPhotos: rawEvent.showPhotos !== false,
      themeConfig: rawEvent.themeConfig && typeof rawEvent.themeConfig === 'object' ? rawEvent.themeConfig : null,
      questionnaires: Array.isArray(rawEvent.questionnaires) ? rawEvent.questionnaires.slice(0, 10) : [],
      registryUrl: normalizeExternalUrl(rawEvent.registryUrl || '').slice(0, 500),
      passwordHash: typeof rawEvent.password === 'string' && rawEvent.password.trim()
        ? hashEventPassword(rawEvent.password.trim())
        : null,
      mapsUrlOverride: normalizeExternalUrl(rawEvent.mapsUrlOverride).slice(0, 500),
      venuePhone:
        typeof rawEvent.venuePhone === 'string' ? rawEvent.venuePhone.slice(0, 30) : '',
      venueWebsite: normalizeExternalUrl(rawEvent.venueWebsite).slice(0, 500),
      musicUrl: normalizeExternalUrl(rawEvent.musicUrl).slice(0, 500),
      costPerPerson:
        typeof rawEvent.costPerPerson === 'number' && rawEvent.costPerPerson > 0
          ? rawEvent.costPerPerson
          : 0,
      currency:
        typeof rawEvent.currency === 'string' && /^[A-Z]{2,4}$/.test(rawEvent.currency)
          ? rawEvent.currency
          : 'INR',
      dressCode: typeof rawEvent.dressCode === 'string' ? rawEvent.dressCode.trim().slice(0, 300) : '',
      foodInfo: typeof rawEvent.foodInfo === 'string' ? rawEvent.foodInfo.trim().slice(0, 300) : '',
      parkingInfo: typeof rawEvent.parkingInfo === 'string' ? rawEvent.parkingInfo.trim().slice(0, 300) : '',
      accommodationInfo: typeof rawEvent.accommodationInfo === 'string' ? rawEvent.accommodationInfo.trim().slice(0, 300) : '',
      guestEditableFields: {
        music: rawEvent.guestEditableFields?.music !== false,
        food: Boolean(rawEvent.guestEditableFields?.food),
        photos: rawEvent.guestEditableFields?.photos !== false,
      },
    };

    const event = await EventService.createEvent(ownerId, { ...validated, ...extras }, publishNow);
    Object.assign(event, extras);

    // Persist extras when Firestore is available; local-store events already include them.
    if (!event._localStore && Object.keys(extras).length) {
      try {
        await Promise.race([
          adminDb.collection('events').doc(event.id).set(extras, { merge: true }),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Firestore timeout')), process.env.VERCEL ? 12000 : 2500)
          ),
        ]);
      } catch (err) {
        console.warn('[POST /api/events] extras merge skipped:', (err as Error).message);
      }
    }

    return NextResponse.json({ success: true, event }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
