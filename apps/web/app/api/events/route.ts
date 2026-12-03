import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';
import { createEventSchema } from '@inviteo/domain';
import { adminDb } from '@/lib/firebase/admin';
import { normalizeExternalUrl } from '@/lib/url';
import { onlyEmojiTokens } from '@/lib/emojiToken';
import { developerSessionAllowed, verifyCaller, unauthorizedResponse } from '@/lib/server/auth';
import { hashEventPassword } from '@/lib/server/password';
import { isLocalStoreEnabled, localEventsForGuest, localListEvents } from '@/lib/server/localEventStore';
import { isAcceptedRsvp } from '@/lib/rsvpAcceptance';

const FIRESTORE_TIMEOUT_MS = process.env.VERCEL ? 12000 : 4000;

async function withTimeout<T>(promise: Promise<T>, ms = FIRESTORE_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Firestore timeout')), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function GET(req: NextRequest) {
  try {
    const caller = await verifyCaller(req);
    if (!caller) return unauthorizedResponse();

    const requestedUid = caller.uid;

    const eventMap = new Map<string, any>();
    let ownedOk = false;
    let partial = false;

    if (isLocalStoreEnabled()) {
      for (const local of localListEvents(requestedUid)) {
        eventMap.set(local.id, { ...local, myRole: 'owner' });
      }
      for (const attending of localEventsForGuest(requestedUid, caller.email)) {
        if (!eventMap.has(attending.id)) eventMap.set(attending.id, attending);
      }
    }

    // 1. Events owned by the user
    try {
      const ownedSnap = await withTimeout(
        adminDb.collection('events').where('ownerId', '==', requestedUid).get()
      );
      for (const doc of ownedSnap.docs) {
        eventMap.set(doc.id, { ...doc.data(), myRole: 'owner' });
      }
      ownedOk = true;
    } catch (err) {
      partial = true;
      console.warn('[GET /api/events] owned lookup skipped:', (err as Error).message);
    }

    // 2. Co-host membership (bounded — never block forever)
    const callerDigits = (caller.phoneNumber || '').replace(/\D/g, '');
    const callerEmail = (caller.email || '').toLowerCase();
    try {
      const membersSnap = await withTimeout(
        adminDb
          .collectionGroup('members')
          .where('userId', '==', requestedUid)
          .limit(50)
          .get()
      );
      await Promise.all(
        membersSnap.docs.map(async (mDoc) => {
          const eventRef = mDoc.ref.parent.parent;
          if (!eventRef || eventMap.has(eventRef.id)) return;
          try {
            const evSnap = await withTimeout(eventRef.get(), Math.min(FIRESTORE_TIMEOUT_MS, 4000));
            if (!evSnap.exists) return;
            const m = mDoc.data() as any;
            eventMap.set(evSnap.id, {
              ...evSnap.data(),
              myRole: m.role === 'owner' ? 'owner' : 'co-host',
            });
          } catch {
            // skip one bad member doc
          }
        })
      );
    } catch (e) {
      // Fallback: scan recent events (capped) if collection group unavailable
      try {
        const allEventsSnap = await withTimeout(
          adminDb.collection('events').orderBy('updatedAt', 'desc').limit(40).get()
        );
        await Promise.all(
          allEventsSnap.docs.map(async (evDoc) => {
            if (eventMap.has(evDoc.id)) return;
            try {
              const membersSnap = await withTimeout(evDoc.ref.collection('members').limit(20).get(), 3000);
              for (const mDoc of membersSnap.docs) {
                const m = mDoc.data() as any;
                const mDigits = String(m.phoneNumber || '').replace(/\D/g, '');
                const mEmail = String(m.email || '').toLowerCase();
                const uidMatch = m.userId === requestedUid || mDoc.id === requestedUid;
                const phoneMatch = callerDigits.length >= 7 && mDigits.endsWith(callerDigits.slice(-10));
                const emailMatch = callerEmail && mEmail === callerEmail;
                if (uidMatch || phoneMatch || emailMatch) {
                  eventMap.set(evDoc.id, { ...evDoc.data(), myRole: m.role || 'co-host' });
                  break;
                }
              }
            } catch {
              // skip
            }
          })
        );
      } catch (err) {
        partial = true;
        console.warn('Co-host event lookup warning:', err);
      }
    }

    try {
      const attendingSnap = await withTimeout(
        adminDb.collection('users').doc(requestedUid).collection('attending').limit(40).get()
      );
      await Promise.all(
        attendingSnap.docs.map(async (attendDoc) => {
          const row = attendDoc.data() as { status?: string; invitationToken?: string };
          if (!isAcceptedRsvp(row.status) || eventMap.has(attendDoc.id)) return;
          try {
            const evSnap = await withTimeout(
              adminDb.collection('events').doc(attendDoc.id).get(),
              Math.min(FIRESTORE_TIMEOUT_MS, 4000)
            );
            if (!evSnap.exists) return;
            const data = evSnap.data() as { invitationToken?: string };
            eventMap.set(evSnap.id, {
              ...data,
              invitationToken: data.invitationToken || row.invitationToken,
              myRole: 'guest',
              myRsvp: row.status,
            });
          } catch {
            // skip one accepted event
          }
        })
      );
    } catch (err) {
      partial = true;
      console.warn('[GET /api/events] attending lookup skipped:', (err as Error).message);
    }

    try {
      const guestSnap = await withTimeout(
        adminDb.collectionGroup('guests').where('userId', '==', requestedUid).limit(40).get()
      );
      await Promise.all(
        guestSnap.docs.map(async (guestDoc) => {
          const guest = guestDoc.data() as any;
          if (guest.status !== 'going' && guest.status !== 'maybe') return;
          const eventRef = guestDoc.ref.parent.parent;
          if (!eventRef || eventMap.has(eventRef.id)) return;
          try {
            const evSnap = await withTimeout(eventRef.get(), Math.min(FIRESTORE_TIMEOUT_MS, 4000));
            if (!evSnap.exists) return;
            eventMap.set(evSnap.id, { ...evSnap.data(), myRole: 'guest', myRsvp: guest.status });
          } catch {
            // skip one guest event
          }
        })
      );
    } catch (err) {
      partial = true;
      console.warn('[GET /api/events] guest RSVP lookup skipped:', (err as Error).message);
    }

    const events = Array.from(eventMap.values()).sort((a, b) =>
      String(b.startAt || b.updatedAt || '').localeCompare(String(a.startAt || a.updatedAt || ''))
    );

    // If ownership query failed and we have nothing, surface partial so clients keep cache
    if (!ownedOk && events.length === 0) {
      return NextResponse.json({
        success: true,
        events: [],
        partial: true,
        warning: 'Events are still syncing. Try again in a moment.',
      });
    }

    return NextResponse.json({ success: true, events, partial });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const caller = await verifyCaller(req);
    if (!caller) {
      return unauthorizedResponse('Sign in required to create or publish an invitation.');
    }
    // Production: only real Firebase Auth users may create events (visible in Firebase Console)
    if (caller.isDemo && !developerSessionAllowed(req.headers.get('host'))) {
      return unauthorizedResponse('Sign in with Google or email to publish. Demo mode is disabled on production.');
    }

    const body = await req.json();
    const rawEvent = body.event || {};
    if (typeof rawEvent.musicUrl === 'string') {
      rawEvent.musicUrl = normalizeExternalUrl(rawEvent.musicUrl);
    }
    if (rawEvent.location && typeof rawEvent.location.onlineUrl === 'string') {
      rawEvent.location.onlineUrl = normalizeExternalUrl(rawEvent.location.onlineUrl);
    }
    const validated = createEventSchema.parse(rawEvent);
    const ownerId = caller.uid;
    const publishNow = Boolean(body.publish);

    const extras = {
      emojiDecorations: onlyEmojiTokens(rawEvent.emojiDecorations, 6),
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

    if (!event._localStore && Object.keys(extras).length) {
      try {
        await withTimeout(adminDb.collection('events').doc(event.id).set(extras, { merge: true }));
      } catch (err) {
        console.warn('[POST /api/events] extras merge skipped:', (err as Error).message);
      }
    }

    return NextResponse.json({ success: true, event }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
