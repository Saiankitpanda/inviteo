import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const guests = await EventService.getGuests(eventId);
    return NextResponse.json({ success: true, guests });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
