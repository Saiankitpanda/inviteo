import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { createPollSchema, votePollSchema } from '@inviteo/domain';
import { requireEventRole, verifyCaller, unauthorizedResponse } from '@/lib/server/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;
    const snap = await adminDb
      .collection('events')
      .doc(eventId)
      .collection('polls')
      .orderBy('createdAt', 'desc')
      .get();

    const polls = snap.docs.map((d) => d.data());
    return NextResponse.json({ success: true, polls });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const body = await req.json();

    // Check if this is a vote or a poll creation
    if (body.action === 'vote') {
      const caller = await verifyCaller(req);
      if (!caller) return unauthorizedResponse('Sign in to vote');
      const { pollId } = body;
      const voterId = caller.uid;
      const validatedVote = votePollSchema.parse(body);

      const pollRef = adminDb
        .collection('events')
        .doc(eventId)
        .collection('polls')
        .doc(pollId);

      const voteRef = pollRef.collection('votes').doc(voterId);

      await adminDb.runTransaction(async (t) => {
        const pollSnap = await t.get(pollRef);
        if (!pollSnap.exists) throw new Error('Poll not found');

        const voteSnap = await t.get(voteRef);
        if (voteSnap.exists) {
          throw new Error('You have already voted in this poll');
        }

        const pollData = pollSnap.data() as any;
        const updatedOptions = pollData.options.map((opt: any) => {
          if (validatedVote.optionIds.includes(opt.id)) {
            return { ...opt, voteCount: (opt.voteCount || 0) + 1 };
          }
          return opt;
        });

        t.update(pollRef, {
          options: updatedOptions,
          updatedAt: new Date().toISOString(),
        });

        t.set(voteRef, {
          pollId,
          eventId,
          voterId,
          optionIds: validatedVote.optionIds,
          createdAt: new Date().toISOString(),
        });
      });

      const updatedSnap = await pollRef.get();
      return NextResponse.json({
        success: true,
        poll: { id: pollId, ...updatedSnap.data() },
      });
    }

    // Otherwise create poll
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;
    const validated = createPollSchema.parse(body);
    const pollRef = adminDb.collection('events').doc(eventId).collection('polls').doc();
    const now = new Date().toISOString();

    const newPoll = {
      id: pollRef.id,
      eventId,
      creatorId: authCheck.caller.uid,
      question: validated.question,
      options: validated.options.map((text, idx) => ({
        id: `opt_${idx + 1}`,
        text,
        voteCount: 0,
      })),
      allowMultiple: validated.allowMultiple,
      closed: false,
      createdAt: now,
      updatedAt: now,
    };

    await pollRef.set(newPoll);
    return NextResponse.json({ success: true, poll: newPoll }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}

// Host removes a poll (and its votes subcollection).
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;
    const { searchParams } = new URL(req.url);
    const pollId = searchParams.get('pollId');
    if (!pollId) {
      return NextResponse.json({ success: false, error: 'pollId is required' }, { status: 400 });
    }
    const pollRef = adminDb.collection('events').doc(eventId).collection('polls').doc(pollId);
    const votesSnap = await pollRef.collection('votes').get();
    const batch = adminDb.batch();
    votesSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(pollRef);
    await batch.commit();
    return NextResponse.json({ success: true, removed: pollId });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
