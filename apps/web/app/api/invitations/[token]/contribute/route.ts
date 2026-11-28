import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';
import { adminDb } from '@/lib/firebase/admin';
import { normalizeExternalUrl, getSpotifyEmbedUrl } from '@/lib/url';
import { isValidSpotifyUrl } from '@/lib/spotifyPlaylists';
import { checkRateLimit, getClientIp } from '@/lib/server/rateLimit';
import { isLocalStoreEnabled, localGetInvitation, localUpdateEvent } from '@/lib/server/localEventStore';
import { developerSessionAllowed, verifyCaller, unauthorizedResponse } from '@/lib/server/auth';

/**
 * Guest contributions on a public invite (only fields the host enabled).
 * Guests may suggest Spotify playlists or food notes — never edit host-only fields.
 * Requires Firebase Auth so guest activity is attributable in Console.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const limited = checkRateLimit(`invite:contribute:${getClientIp(req)}`, 20, 60_000);
    if (limited) return limited;

    const caller = await verifyCaller(req);
    if (!caller) {
      return unauthorizedResponse('Sign in to contribute to this invitation.');
    }
    if (caller.isDemo && !developerSessionAllowed(req.headers.get('host'))) {
      return unauthorizedResponse('Sign in with Google or email to contribute.');
    }

    const event = await EventService.getEventByToken(token);
    if (!event) {
      return NextResponse.json({ success: false, error: 'Invitation not found' }, { status: 404 });
    }

    const body = await req.json();
    const type = String(body.type || '').trim();
    const guestName = String(body.guestName || caller.email || 'Guest').trim().slice(0, 80);
    const editable = event.guestEditableFields || { music: true, food: false, photos: true };

    if (type === 'music') {
      if (editable.music === false) {
        return NextResponse.json(
          { success: false, error: 'The host has locked the playlist. Only the host can change it.' },
          { status: 403 }
        );
      }
      const url = normalizeExternalUrl(String(body.url || '')).slice(0, 500);
      if (!isValidSpotifyUrl(url) || !getSpotifyEmbedUrl(url)) {
        return NextResponse.json(
          { success: false, error: 'Please share a valid Spotify playlist or track link.' },
          { status: 400 }
        );
      }

      const patch: Record<string, unknown> = {
        musicUrl: url,
        updatedAt: new Date().toISOString(),
      };

      if (isLocalStoreEnabled() && event._localStore) {
        localUpdateEvent(event.id, patch);
      } else {
        await adminDb.collection('events').doc(event.id).set(patch, { merge: true });
        // Also store as a shared playlist link for host visibility
        const linkRef = adminDb.collection('events').doc(event.id).collection('links').doc();
        await linkRef.set({
          id: linkRef.id,
          eventId: event.id,
          title: `${guestName} suggested a playlist`,
          url,
          category: 'playlist',
          createdAt: new Date().toISOString(),
          createdByName: guestName,
          createdByUid: caller.uid,
        });
      }

      return NextResponse.json({ success: true, musicUrl: url });
    }

    if (type === 'food') {
      if (!editable.food) {
        return NextResponse.json(
          { success: false, error: 'The host has locked food notes.' },
          { status: 403 }
        );
      }
      const note = String(body.note || '').trim().slice(0, 300);
      if (!note) {
        return NextResponse.json({ success: false, error: 'Food note is required' }, { status: 400 });
      }
      const existing = String(event.foodInfo || '');
      const next = existing ? `${existing}\n• ${guestName}: ${note}` : `• ${guestName}: ${note}`;
      const patch = { foodInfo: next.slice(0, 300), updatedAt: new Date().toISOString() };
      if (isLocalStoreEnabled() && (event._localStore || localGetInvitation(token))) {
        localUpdateEvent(event.id, patch);
      } else {
        await adminDb.collection('events').doc(event.id).set(patch, { merge: true });
      }
      return NextResponse.json({ success: true, foodInfo: patch.foodInfo });
    }

    return NextResponse.json(
      { success: false, error: 'Unsupported contribution type. Guests can only suggest music or food notes when allowed.' },
      { status: 400 }
    );
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
