import { NextResponse } from 'next/server';
import { rsvpSubmissionSchema } from '@inviteo/domain';
import { adminDb } from '@/lib/firebase/admin';

// M3 boundary placeholder: validates shape, enforces Origin, writes only in emulator/dev through server.
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const origin = req.headers.get('origin');
  const allowed = process.env.NEXT_PUBLIC_APP_ORIGIN;
  if (allowed && origin && origin !== allowed) {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const { token } = await params;
  const parsed = rsvpSubmissionSchema.safeParse({ ...body, token });
  if (!parsed.success) return NextResponse.json({ error: 'INVALID_ARGUMENT', issues: parsed.error.issues }, { status: 400 });
  if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS !== 'true') {
    return NextResponse.json({ error: 'NOT_IMPLEMENTED' }, { status: 501 });
  }
  const ref = adminDb().collection('rsvpSubmissions').doc(parsed.data.idempotencyKey);
  await ref.set({ ...parsed.data, receivedAt: new Date().toISOString() }, { merge: true });
  return NextResponse.json({ ok: true, status: parsed.data.status });
}
