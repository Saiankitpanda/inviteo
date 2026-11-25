import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { verifyCaller, unauthorizedResponse } from '@/lib/server/auth';

export async function POST(req: NextRequest) {
  try {
    const caller = await verifyCaller(req);
    if (!caller) return unauthorizedResponse();

    const body = await req.json().catch(() => ({}));
    const reason = typeof body.reason === 'string' ? body.reason.trim().slice(0, 1000) : '';
    const now = new Date().toISOString();

    const ref = adminDb.collection('supportTickets').doc();
    await ref.set({
      id: ref.id,
      uid: caller.uid,
      email: caller.email || '',
      category: 'account_deletion',
      subject: `Account Deletion Request (${caller.uid})`,
      message: reason || 'User requested permanent account and PII deletion.',
      status: 'open',
      createdAt: now,
      updatedAt: now,
    });

    await adminDb.collection('users').doc(caller.uid).set(
      { deletionRequestedAt: now, updatedAt: now },
      { merge: true }
    );

    return NextResponse.json({
      success: true,
      requestId: ref.id,
      message: 'Your account deletion request has been recorded.',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
