import { NextRequest, NextResponse } from 'next/server';
import { EventService } from '@/lib/services/eventService';
import { createEventSchema } from '@inviteo/domain';
import { adminDb } from '@/lib/firebase/admin';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    let query: FirebaseFirestore.Query = adminDb.collection('events');

    if (userId) {
      query = query.where('ownerId', '==', userId);
    }

    const snapshot = await query.get();
    const events = snapshot.docs.map((doc) => doc.data());

    return NextResponse.json({ success: true, events });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = createEventSchema.parse(body.event);
    const ownerId = body.ownerId || 'demo-host-1';
    const publishNow = Boolean(body.publish);

    const event = await EventService.createEvent(ownerId, validated, publishNow);

    return NextResponse.json({ success: true, event }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
