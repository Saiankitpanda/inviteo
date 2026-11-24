import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';
import { submitRSVPSchema } from '@inviteo/domain';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const body = await req.json();

    const validated = submitRSVPSchema.parse(body);

    const event = await EventService.getEventByToken(token);
    if (!event) {
      return NextResponse.json({ success: false, error: 'Invitation invalid or expired' }, { status: 404 });
    }

    const guestRecord = await EventService.submitRSVP(event.id, {
      ...validated,
      invitationToken: token,
      userId: body.userId || null,
      avatarEmoji: typeof body.avatarEmoji === 'string' ? body.avatarEmoji.slice(0, 8) : undefined,
    });

    return NextResponse.json({ success: true, guest: guestRecord }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
