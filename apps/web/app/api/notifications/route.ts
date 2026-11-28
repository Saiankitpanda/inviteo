import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { unauthorizedResponse, verifyCaller } from '@/lib/server/auth';

// Lightweight host activity feed: recent guest responses, photos, announcements
// and reminders across the host's events. No paid services involved.
export async function GET(req: NextRequest) {
  try {
    const caller = await verifyCaller(req);
    if (!caller) return unauthorizedResponse();
    const userId = caller.uid;

    const eventsSnap = await adminDb
      .collection('events')
      .where('ownerId', '==', userId)
      .get();
    const events = eventsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Record<string, any>),
    })) as Array<Record<string, any>>;

    type FeedItem = { id: string; kind: string; text: string; at: string; eventId: string; eventTitle: string };
    const items: FeedItem[] = [];

    for (const event of events) {
      try {
        const [guestsSnap, photosSnap, announceSnap] = await Promise.all([
          adminDb.collection('events').doc(event.id).collection('guests').get(),
          adminDb.collection('events').doc(event.id).collection('photos').get(),
          adminDb.collection('events').doc(event.id).collection('announcements').get(),
        ]);

        for (const g of guestsSnap.docs) {
          const data = g.data() as any;
          if (!data.updatedAt) continue;
          if (data.status === 'pending') continue;
          const verb = data.status === 'going' ? 'is going' : data.status === 'maybe' ? 'is maybe' : 'declined';
          items.push({
            id: `g_${g.id}`,
            kind: 'rsvp',
            text: `${data.displayName} ${verb} — +${data.plusOnes || 0}`,
            at: data.updatedAt,
            eventId: event.id,
            eventTitle: event.title,
          });
        }
        for (const p of photosSnap.docs) {
          const data = p.data() as any;
          if (!data.createdAt) continue;
          items.push({
            id: `p_${p.id}`,
            kind: 'photo',
            text: `${data.uploaderName || 'Someone'} added a photo to the album`,
            at: data.createdAt,
            eventId: event.id,
            eventTitle: event.title,
          });
        }
        for (const a of announceSnap.docs) {
          const data = a.data() as any;
          if (!data.createdAt) continue;
          items.push({
            id: `a_${a.id}`,
            kind: 'announcement',
            text: `Announcement: ${data.title}`,
            at: data.createdAt,
            eventId: event.id,
            eventTitle: event.title,
          });
        }
      } catch {
        // skip broken subcollections
      }
    }

    items.sort((a, b) => String(b.at).localeCompare(String(a.at)));
    return NextResponse.json({ success: true, notifications: items.slice(0, 10) });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
