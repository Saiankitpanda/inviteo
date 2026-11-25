import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';
import { requireEventRole } from '@/lib/server/auth';

// Soft delete / restore: archive hides the event from the dashboard,
// unarchive brings it back. Data is never hard-deleted here.
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'owner');
    if (authCheck instanceof NextResponse) return authCheck;
    const body = await req.json().catch(() => ({}));
    const action = body.action === 'unarchive' ? 'unarchive' : 'archive';

    let event;
    if (action === 'unarchive') {
      event = await EventService.updateEvent(eventId, {
        status: 'published',
        archivedAt: null,
      });
    } else {
      event = await EventService.archiveEvent(eventId);
    }

    return NextResponse.json({ success: true, event });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
