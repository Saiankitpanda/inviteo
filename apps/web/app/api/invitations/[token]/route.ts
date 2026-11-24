import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';
import { adminDb } from '@/lib/firebase/admin';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const event = await EventService.getEventByToken(token);

    if (!event) {
      return NextResponse.json({ success: false, error: 'Invitation not found or expired' }, { status: 404 });
    }

    // Host profile (display name + support email + bio/avatar)
    let hostName = 'Your host';
    let hostEmail: string | null = null;
    let hostAvatarEmoji = '🎉';
    let hostBio = '';
    let hostPhone: string | null = null;
    let eventsHosted = 0;
    try {
      const ownerSnap = await adminDb.collection('users').doc(event.ownerId).get();
      if (ownerSnap.exists) {
        const profile = ownerSnap.data() as {
          displayName?: string;
          email?: string;
          phoneNumber?: string;
          bio?: string;
          avatarEmoji?: string;
        };
        hostName = profile.displayName || hostName;
        hostEmail = profile.email || null;
        hostPhone = profile.phoneNumber || null;
        hostBio = profile.bio || '';
        hostAvatarEmoji = profile.avatarEmoji || hostAvatarEmoji;
      }
      const hostedSnap = await adminDb
        .collection('events')
        .where('ownerId', '==', event.ownerId)
        .get();
      eventsHosted = hostedSnap.size;
    } catch (e) {
      console.warn('Could not load host profile:', e);
    }

    // Latest delivered in-app reminder (guest notification banner)
    let latestReminder: { subject: string; message: string } | null = null;
    try {
      const remindersSnap = await adminDb
        .collection('reminderJobs')
        .where('eventId', '==', event.id)
        .get();
      const inApp = remindersSnap.docs
        .map((d) => d.data())
        .filter((r: any) => r.channel === 'in_app' && r.status === 'delivered')
        .sort((a: any, b: any) =>
          String(b.deliveredAt || b.createdAt || '').localeCompare(String(a.deliveredAt || a.createdAt || ''))
        );
      if (inApp.length > 0) {
        latestReminder = { subject: inApp[0].subject, message: inApp[0].message };
      }
    } catch (e) {
      console.warn('Could not load reminders:', e);
    }

    // Google Maps link derived from the venue address (or host-provided override)
    const address = event.location?.address || event.location?.name || '';
    const mapsUrl =
      (event as any).mapsUrlOverride ||
      (address
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
        : null);

    // Safe public projection (strip internal notes, member UIDs, private contact books)
    const publicProjection = {
      id: event.id,
      title: event.title,
      description: event.description,
      category: event.category,
      coverPath: event.coverPath,
      startAt: event.startAt,
      endAt: event.endAt,
      timeZone: event.timeZone,
      hostName,
      hostEmail,
      hostPhone,
      hostBio,
      hostAvatarEmoji,
      eventsHosted,
      mapsUrl,
      venuePhone: (event as any).venuePhone || '',
      venueWebsite: (event as any).venueWebsite || '',
      location: {
        name: event.location.name,
        address: event.location.hideUntilRsvp ? undefined : event.location.address,
        isOnline: event.location.isOnline,
        onlineUrl: event.location.hideUntilRsvp ? undefined : event.location.onlineUrl,
        hideUntilRsvp: event.location.hideUntilRsvp,
      },
      rsvpSettings: event.rsvpSettings,
      invitationToken: event.invitationToken,
      stats: {
        goingCount: event.stats.goingCount,
        maybeCount: event.stats.maybeCount,
        totalHeadcount: event.stats.totalHeadcount,
      },
      // Personalization & sections (owner-directed)
      emojiDecorations: (event as any).emojiDecorations || [],
      stickerId: (event as any).stickerId || '',
      accentColor: (event as any).accentColor || '',
      driveAlbumUrl: (event as any).driveAlbumUrl || '',
      showPlaylist: (event as any).showPlaylist !== false,
      showPhotos: (event as any).showPhotos !== false,
      latestReminder,
    };

    return NextResponse.json({ success: true, invitation: publicProjection });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
