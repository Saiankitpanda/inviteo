import { NextResponse } from 'next/server';
import { inviteProjectionSchema } from '@inviteo/domain';
import { adminDb } from '@/lib/firebase/admin';

// M1/M2 boundary: server-side projection endpoint. Returns safe public shape only.
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const snap = await adminDb().collection('inviteTokens').doc(token).get().catch(() => null);
  if (!snap || !snap.exists) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }
  const data = snap.data();
  const parsed = inviteProjectionSchema.safeParse(data?.projection);
  if (!parsed.success) return NextResponse.json({ error: 'INVALID_PROJECTION' }, { status: 500 });
  return NextResponse.json(parsed.data, { headers: { 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' } });
}
