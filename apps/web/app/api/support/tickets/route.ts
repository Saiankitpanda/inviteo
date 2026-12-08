import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { verifyCaller } from '@/lib/server/auth';
import { checkRateLimit, getClientIp } from '@/lib/server/rateLimit';

export async function GET(req: NextRequest) {
  const caller = await verifyCaller(req);
  if (!caller) {
    return NextResponse.json({ success: false, code: 'UNAUTHENTICATED', error: 'Authentication required' }, { status: 401 });
  }
  const snap = await adminDb
    .collection('supportTickets')
    .where('uid', '==', caller.uid)
    .limit(25)
    .get();
  const tickets = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return NextResponse.json({ success: true, tickets });
}

export async function POST(req: NextRequest) {
  try {
    const limited = checkRateLimit(`support:${getClientIp(req)}`, 10, 60_000);
    if (limited) return limited;

    const caller = await verifyCaller(req);
    const body = await req.json();

    const category = [
      'support',
      'abuse',
      'privacy',
      'bug',
      'partnership',
      'technical',
      'other',
    ].includes(body.category)
      ? body.category
      : 'support';
    const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 160) : '';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 4000) : '';
    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 200) : caller?.email || '';
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
    const targetUrl = typeof body.targetUrl === 'string' ? body.targetUrl.trim().slice(0, 500) : '';

    // Contact-page submissions carry stricter server-side validation so the
    // public form can never bypass its own rules.
    if (body.source === 'contact') {
      if (typeof body.hp === 'string' && body.hp.trim() !== '') {
        // Honeypot filled by a bot: pretend success, store nothing.
        return NextResponse.json(
          { success: true, ticket: { id: 'received' } },
          { status: 201 }
        );
      }
      if (!name) {
        return NextResponse.json(
          { success: false, code: 'INVALID_ARGUMENT', error: 'Full name is required.' },
          { status: 400 }
        );
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
          { success: false, code: 'INVALID_ARGUMENT', error: 'A valid email address is required.' },
          { status: 400 }
        );
      }
      if (message.length < 20) {
        return NextResponse.json(
          { success: false, code: 'INVALID_ARGUMENT', error: 'Message must be at least 20 characters.' },
          { status: 400 }
        );
      }
    }

    if (!subject || !message) {
      return NextResponse.json(
        { success: false, code: 'INVALID_ARGUMENT', error: 'Subject and message are required.' },
        { status: 400 }
      );
    }

    const ref = adminDb.collection('supportTickets').doc();
    const now = new Date().toISOString();
    const ticket = {
      id: ref.id,
      uid: caller?.uid || null,
      name,
      email,
      category,
      subject,
      message,
      targetUrl,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    };

    await ref.set(ticket);
    return NextResponse.json({ success: true, ticket }, { status: 201 });
  } catch (err: any) {
    console.error('Support ticket error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
