import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { verifyEventPassword, signUnlockCookie } from '@/lib/server/password';
import { checkRateLimit, getClientIp } from '@/lib/server/rateLimit';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const ip = getClientIp(req);
    const limited = checkRateLimit(`unlock:${token}:${ip}`, 10, 60_000);
    if (limited) return limited;

    const body = await req.json();
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password) {
      return NextResponse.json(
        { success: false, code: 'INVALID_ARGUMENT', error: 'Password is required' },
        { status: 400 }
      );
    }

    const tokenDoc = await adminDb.collection('invitations').doc(token).get();
    if (!tokenDoc.exists) {
      return NextResponse.json({ success: false, code: 'NOT_FOUND', error: 'Invitation not found' }, { status: 404 });
    }

    const { eventId } = tokenDoc.data() as { eventId: string };
    const eventDoc = await adminDb.collection('events').doc(eventId).get();
    if (!eventDoc.exists) {
      return NextResponse.json({ success: false, code: 'NOT_FOUND', error: 'Event not found' }, { status: 404 });
    }

    const eventData = eventDoc.data() as any;
    if (!eventData.passwordHash) {
      return NextResponse.json({ success: true, unlocked: true });
    }

    const ok = verifyEventPassword(password, eventData.passwordHash);
    if (!ok) {
      return NextResponse.json(
        { success: false, code: 'FORBIDDEN', error: 'Incorrect event password' },
        { status: 403 }
      );
    }

    const cookieValue = signUnlockCookie(token, eventId);
    const res = NextResponse.json({ success: true, unlocked: true });
    res.cookies.set(`inviteo_unlock_${token}`, cookieValue, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err: any) {
    console.error('Unlock event error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
