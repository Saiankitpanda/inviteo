import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';
import { adminDb } from '@/lib/firebase/admin';
import { verifyUnlockCookie } from '@/lib/server/password';
import { checkRateLimit, getClientIp } from '@/lib/server/rateLimit';
import { getCallerEventRole, verifyCaller } from '@/lib/server/auth';
import { isLocalStoreEnabled, localGuestForUser } from '@/lib/server/localEventStore';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const limited = checkRateLimit(`invite:get:${getClientIp(req)}`, 60, 60_000);
    if (limited) return limited;

    const event = await EventService.getEventByToken(token);

    if (!event) {
      return NextResponse.json({ success: false, error: 'Invitation not found or expired' }, { status: 404 });
    }

    if (event.passwordHash) {
      const unlockCookie = req.cookies.get(`inviteo_unlock_${token}`)?.value;
      const isUnlocked = verifyUnlockCookie(unlockCookie, token, event.id);
      if (!isUnlocked) {
        return NextResponse.json({
          success: true,
          locked: true,
          invitation: {
            id: event.id,
            title: event.title,
            coverPath: event.coverPath,
            themeConfig: event.themeConfig || null,
            templateId: event.templateId,
            isPasswordProtected: true,
            invitationToken: event.invitationToken,
          },
        });
      }
    }

    // Host profile (display name, support email, bio, avatar, hosted count)
    let hostName = event.hostNickname || 'Your host';
    let hostEmail: string | null = null;
    let hostPhone: string | null = null;
    let hostBio = '';
    let hostAvatarEmoji = '🎉';
    let eventsHosted = 0;
    let latestReminder: { subject: string; message: string } | null = null;

    if (!event._localStore) {
      try {
        const ownerSnap = await Promise.race([
          adminDb.collection('users').doc(event.ownerId).get(),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 2000)),
        ]);
        if (ownerSnap.exists) {
          const profile = ownerSnap.data() as any;
          hostName = profile.displayName || hostName;
          hostEmail = profile.email || null;
          hostPhone = profile.phoneNumber || null;
          hostBio = profile.bio || '';
          hostAvatarEmoji = profile.avatarEmoji || hostAvatarEmoji;
        }
        const hostedSnap = await Promise.race([
          adminDb.collection('events').where('ownerId', '==', event.ownerId).get(),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 2000)),
        ]);
        eventsHosted = hostedSnap.size;
      } catch (e) {
        console.warn('Could not load host profile:', e);
      }

      // Latest delivered in-app reminder (guest notification banner)
      try {
        const remindersSnap = await Promise.race([
          adminDb.collection('reminderJobs').where('eventId', '==', event.id).get(),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 2000)),
        ]);
        const inApp = remindersSnap.docs
          .map((d) => d.data() as any)
          .filter((r) => r.channel === 'in_app' && r.status === 'delivered')
          .sort((a, b) =>
            String(b.deliveredAt || b.createdAt || '').localeCompare(String(a.deliveredAt || a.createdAt || ''))
          );
        if (inApp.length > 0) {
          latestReminder = { subject: inApp[0].subject, message: inApp[0].message };
        }
      } catch (e) {
        console.warn('Could not load reminders:', e);
      }
    }

    // Google Maps link (host override or derived from the venue)
    const caller = await verifyCaller(req);
    let viewerRsvp: { id: string; displayName: string; status: string; plusOnes: number } | null = null;
    if (caller) {
      let guest: any = null;
      if (event._localStore && isLocalStoreEnabled()) {
        guest = localGuestForUser(event.id, caller.uid, caller.email);
      } else {
        try {
          const guestSnap = await adminDb.collection('events').doc(event.id).collection('guests').doc(caller.uid).get();
          if (guestSnap.exists) guest = guestSnap.data();
        } catch {
          guest = null;
        }
      }
      if (guest && (guest.status === 'going' || guest.status === 'maybe')) {
        viewerRsvp = {
          id: guest.id,
          displayName: guest.displayName,
          status: guest.status,
          plusOnes: Number(guest.plusOnes || 0),
        };
      }
    }
    const revealPlace = !event.location?.hideUntilRsvp || Boolean(viewerRsvp);

    const address = event.location?.address || event.location?.name || '';
    const mapsUrl = revealPlace
      ? event.mapsUrlOverride ||
        (address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : null)
      : null;

    const normalize = (u?: string) => {
      if (!u) return '';
      const t = u.trim();
      return !t ? '' : /^https?:\/\//i.test(t) ? t : `https://${t}`;
    };

    // Safe public projection (strip internal notes, member UIDs, private contact books)
    const publicProjection = {
      id: event.id,
      title: event.title,
      status: event.status || 'published',
      description: event.description,
      category: event.category,
      coverPath: event.coverPath,
      startAt: event.startAt,
      endAt: event.endAt,
      timeZone: event.timeZone,
      hostName,
      // Guests see host display name only — phone/email stay host-private unless support link used later
      hostEmail: null,
      hostPhone: null,
      hostBio,
      hostAvatarEmoji,
      eventsHosted,
      mapsUrl,
      venuePhone: event.venuePhone || '',
      venueWebsite: event.venueWebsite || '',
      location: {
        name: event.location.name,
        address: revealPlace ? event.location.address : undefined,
        isOnline: Boolean(event.location.isOnline),
        onlineUrl: revealPlace ? event.location.onlineUrl : undefined,
        hideUntilRsvp: Boolean(event.location.hideUntilRsvp),
      },
      musicUrl: normalize(event.musicUrl),
      costPerPerson: Number(event.costPerPerson || 0),
      paymentHandle: event.paymentHandle || '',
      performers: event.performers || [],
      photos: event.photos || [],
      rsvpSettings: event.rsvpSettings,
      invitationToken: event.invitationToken,
      stats: {
        goingCount: event.stats?.goingCount || 0,
        maybeCount: event.stats?.maybeCount || 0,
        totalHeadcount: event.stats?.totalHeadcount || 0,
      },
      // Personalization & sections
      emojiDecorations: event.emojiDecorations || [],
      stickerId: event.stickerId || '',
      accentColor: event.accentColor || '',
      driveAlbumUrl: normalize(event.driveAlbumUrl),
      dressCode: event.dressCode || '',
      foodInfo: event.foodInfo || '',
      parkingInfo: event.parkingInfo || '',
      accommodationInfo: event.accommodationInfo || '',
      showPlaylist: event.showPlaylist !== false,
      showPhotos: event.showPhotos !== false,
      guestEditableFields: event.guestEditableFields || { music: true, food: false, photos: true },
      themeConfig: event.themeConfig || null,
      templateId: event.templateId,
      questionnaires: event.questionnaires || [],
      registryUrl: normalize(event.registryUrl),
      isPasswordProtected: Boolean(event.passwordHash),
      latestReminder,
      viewerRsvp,
    };

    // Hosts/co-hosts who are signed in get a Manage affordance (never expose ownerId)
    let canManage = false;
    try {
      const caller = await verifyCaller(req);
      if (caller) {
        const role = await getCallerEventRole(event.id, caller);
        canManage = role === 'owner' || role === 'co-host';
      }
    } catch {
      canManage = false;
    }

    return NextResponse.json({ success: true, invitation: publicProjection, canManage });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
