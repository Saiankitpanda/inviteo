import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { adminDb } from '@/lib/firebase/admin';
import { verifyCaller, unauthorizedResponse } from '@/lib/server/auth';
import { checkRateLimit } from '@/lib/server/rateLimit';

function hashParticipant(eventId: string, identifier: string): string {
  const secret = process.env.FIREBASE_PRIVATE_KEY || 'inviteo-crush-salt';
  return crypto
    .createHmac('sha256', secret)
    .update(`${eventId}:${identifier.trim().toLowerCase()}`)
    .digest('hex');
}

/**
 * Adult-only (18+), opt-in mutual Crush & Roses matching.
 * - Unmatched sender identities are NEVER exposed to targets.
 * - Private selections are NEVER exposed to the event host.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const caller = await verifyCaller(req);
    if (!caller) return unauthorizedResponse('Sign in to use mutual matching');

    const limited = checkRateLimit(`crush:${eventId}:${caller.uid}`, 10, 60_000);
    if (limited) return limited;

    const body = await req.json();
    if (body.isAdultConfirmed !== true || body.optIn !== true) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_ARGUMENT',
          error: 'Explicit 18+ confirmation and opt-in consent are required.',
        },
        { status: 400 }
      );
    }

    const myName = typeof body.myName === 'string' ? body.myName.trim() : '';
    const targetName = typeof body.targetName === 'string' ? body.targetName.trim() : '';
    const kind = body.kind === 'rose' ? 'rose' : 'crush';

    if (!myName || !targetName || myName.toLowerCase() === targetName.toLowerCase()) {
      return NextResponse.json(
        { success: false, error: 'Provide both your name and a valid guest name.' },
        { status: 400 }
      );
    }

    const senderHash = hashParticipant(eventId, myName);
    const targetHash = hashParticipant(eventId, targetName);
    const pairDocId = `${senderHash}_${targetHash}`;
    const reverseDocId = `${targetHash}_${senderHash}`;

    const col = adminDb.collection('events').doc(eventId).collection('crushMatches');
    await col.doc(pairDocId).set({
      senderHash,
      targetHash,
      kind,
      createdAt: new Date().toISOString(),
    });

    const reverseSnap = await col.doc(reverseDocId).get();
    const isMutual = reverseSnap.exists;

    return NextResponse.json({
      success: true,
      matched: isMutual,
      matchedWith: isMutual ? targetName : null,
      message: isMutual
        ? `It is a mutual ${kind} match with ${targetName}!`
        : 'Your private selection was saved. It will only be revealed if mutual.',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
