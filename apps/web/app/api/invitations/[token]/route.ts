import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';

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
    };

    return NextResponse.json({ success: true, invitation: publicProjection });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
