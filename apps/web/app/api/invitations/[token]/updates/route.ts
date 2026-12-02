import { NextRequest, NextResponse } from 'next/server';
import { votePollSchema } from '@inviteo/domain';
import { adminDb } from '@/lib/firebase/admin';
import { EventService } from '@/lib/services/eventService';
import { verifyUnlockCookie } from '@/lib/server/password';
import { checkRateLimit, getClientIp } from '@/lib/server/rateLimit';
import { unauthorizedResponse, verifyCaller } from '@/lib/server/auth';

const MAX_ITEMS = 20;

type PublicAnnouncement = {
  id: string;
  title: string;
  content: string;
  isPinned: boolean;
  authorName: string;
  createdAt: string;
};

type PublicPoll = {
  id: string;
  question: string;
  options: { id: string; text: string; voteCount: number }[];
  allowMultiple: boolean;
  closed: boolean;
  createdAt: string;
};

function projectPoll(id: string, data: any): PublicPoll {
  return {
    id,
    question: String(data.question || ''),
    options: Array.isArray(data.options)
      ? data.options.map((o: any) => ({
          id: String(o.id),
          text: String(o.text || ''),
          voteCount: Number(o.voteCount || 0),
        }))
      : [],
    allowMultiple: Boolean(data.allowMultiple),
    closed: Boolean(data.closed),
    createdAt: String(data.createdAt || ''),
  };
}

async function resolveEvent(req: NextRequest, token: string) {
  const event = await EventService.getEventByToken(token);
  if (!event) {
    return { error: NextResponse.json({ success: false, error: 'Invitation not found or expired' }, { status: 404 }) };
  }
  if (event.passwordHash) {
    const unlockCookie = req.cookies.get(`inviteo_unlock_${token}`)?.value;
    if (!verifyUnlockCookie(unlockCookie, token, event.id)) {
      return { error: NextResponse.json({ success: false, error: 'Invitation is locked' }, { status: 403 }) };
    }
  }
  return { event };
}

/** Host announcements and polls for the guest view of an invitation. */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const limited = checkRateLimit(`invite:updates:${getClientIp(req)}`, 60, 60_000);
    if (limited) return limited;

    const resolved = await resolveEvent(req, token);
    if ('error' in resolved) return resolved.error;
    const eventRef = adminDb.collection('events').doc(resolved.event.id);

    const [announcementSnap, pollSnap] = await Promise.all([
      eventRef.collection('announcements').orderBy('createdAt', 'desc').limit(MAX_ITEMS).get(),
      eventRef.collection('polls').orderBy('createdAt', 'desc').limit(MAX_ITEMS).get(),
    ]);

    const announcements: PublicAnnouncement[] = announcementSnap.docs
      .map((d) => {
        const a = d.data() as any;
        return {
          id: d.id,
          title: String(a.title || ''),
          content: String(a.content || ''),
          isPinned: Boolean(a.isPinned),
          authorName: String(a.authorName || 'Host'),
          createdAt: String(a.createdAt || ''),
        };
      })
      .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || b.createdAt.localeCompare(a.createdAt));

    const polls = pollSnap.docs.map((d) => projectPoll(d.id, d.data()));

    const myVotes: Record<string, string[]> = {};
    const caller = await verifyCaller(req);
    if (caller) {
      await Promise.all(
        pollSnap.docs.map(async (d) => {
          const vote = await d.ref.collection('votes').doc(caller.uid).get();
          if (vote.exists) myVotes[d.id] = ((vote.data() as any).optionIds as string[]) || [];
        })
      );
    }

    return NextResponse.json({ success: true, announcements, polls, myVotes });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

/** A signed-in guest votes in a poll. One vote per account. */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const caller = await verifyCaller(req);
    if (!caller) return unauthorizedResponse('Sign in to vote');

    const limited = checkRateLimit(`invite:vote:${caller.uid}:${getClientIp(req)}`, 30, 60_000);
    if (limited) return limited;

    const resolved = await resolveEvent(req, token);
    if ('error' in resolved) return resolved.error;

    const body = await req.json();
    const pollId = typeof body.pollId === 'string' ? body.pollId : '';
    if (!pollId) {
      return NextResponse.json({ success: false, error: 'pollId is required' }, { status: 400 });
    }
    const { optionIds } = votePollSchema.parse(body);

    const eventId = resolved.event.id;
    const pollRef = adminDb.collection('events').doc(eventId).collection('polls').doc(pollId);
    const voteRef = pollRef.collection('votes').doc(caller.uid);

    await adminDb.runTransaction(async (t) => {
      const pollSnap = await t.get(pollRef);
      if (!pollSnap.exists) throw new Error('Poll not found');
      const poll = pollSnap.data() as any;
      if (poll.closed) throw new Error('This poll is closed');

      const voteSnap = await t.get(voteRef);
      if (voteSnap.exists) throw new Error('You have already voted in this poll');

      const validIds = new Set<string>((poll.options || []).map((o: any) => o.id));
      const chosen = Array.from(new Set(optionIds));
      if (chosen.some((id) => !validIds.has(id))) throw new Error('Unknown poll option');
      if (!poll.allowMultiple && chosen.length > 1) throw new Error('Choose one option');

      const options = poll.options.map((o: any) =>
        chosen.includes(o.id) ? { ...o, voteCount: (o.voteCount || 0) + 1 } : o
      );
      const now = new Date().toISOString();
      t.update(pollRef, { options, updatedAt: now });
      t.set(voteRef, { pollId, eventId, voterId: caller.uid, optionIds: chosen, createdAt: now });
    });

    const updated = await pollRef.get();
    return NextResponse.json({
      success: true,
      poll: projectPoll(pollId, updated.data()),
      myVote: optionIds,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
