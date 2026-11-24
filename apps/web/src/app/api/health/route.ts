import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';

export async function GET() {
  try {
    const ref = adminDb().collection('_health').doc('ping');
    await ref.set({ ok: true, at: new Date().toISOString() }, { merge: true });
    const snap = await ref.get();
    return NextResponse.json({ ok: true, firestore: snap.exists, emulator: process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === 'true' });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}
