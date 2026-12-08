import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';
import { verifyCaller, unauthorizedResponse } from '@/lib/server/auth';
import { checkRateLimit, getClientIp } from '@/lib/server/rateLimit';

const MAX_NAMES = 100;

/**
 * Display names of guests who RSVP'd Going or Maybe, for the room's team picker.
 * Names only: no contact details, notes or RSVP data leave the server. Requires sign-in.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const caller = await verifyCaller(req);
    if (!caller) return unauthorizedResponse('Sign in to see who is coming');

    const limited = checkRateLimit(`room:guests:${caller.uid}:${getClientIp(req)}`, 30, 60_000);
    if (limited) return limited;

    const guests = await EventService.getGuests(eventId);
    const seen = new Set<string>();
    const names: string[] = [];
    for (const g of guests) {
      if (g?.status !== 'going' && g?.status !== 'maybe') continue;
      const name = typeof g.displayName === 'string' ? g.displayName.trim().slice(0, 60) : '';
      const key = name.toLowerCase();
      if (!name || seen.has(key)) continue;
      seen.add(key);
      names.push(name);
      if (names.length >= MAX_NAMES) break;
    }

    return NextResponse.json({ success: true, names });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
