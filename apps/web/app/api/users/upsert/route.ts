import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const uid = searchParams.get('uid') || '';
    if (!uid) {
      return NextResponse.json({ success: false, error: 'uid is required' }, { status: 400 });
    }
    const snap = await adminDb.collection('users').doc(uid).get();
    return NextResponse.json({ success: true, profile: snap.exists ? snap.data() : null });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// Server-side user profile upsert. Demo logins have no real Firebase Auth
// session, so client-side writes are denied by Firestore rules; profile
// persistence goes through the Admin SDK instead.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const uid = String(body.uid || '').slice(0, 128);
    const raw = (body.profile && typeof body.profile === 'object' ? body.profile : {}) as Record<string, unknown>;

    if (!uid) {
      return NextResponse.json({ success: false, error: 'uid is required' }, { status: 400 });
    }

    const profile: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
    };
    if (typeof raw.displayName === 'string') profile.displayName = raw.displayName.slice(0, 80);
    if (typeof raw.email === 'string') profile.email = raw.email.slice(0, 120);
    if (typeof raw.phoneNumber === 'string') profile.phoneNumber = raw.phoneNumber.slice(0, 30);
    if (typeof raw.photoURL === 'string') profile.photoURL = raw.photoURL.slice(0, 180000);
    if (typeof raw.bio === 'string') profile.bio = raw.bio.slice(0, 200);
    if (typeof raw.avatarEmoji === 'string') profile.avatarEmoji = raw.avatarEmoji.slice(0, 8);
    if (raw.locale === 'en' || raw.locale === 'hi') profile.locale = raw.locale;
    if (raw.theme === 'amethyst' || raw.theme === 'emerald' || raw.theme === 'sapphire' || raw.theme === 'ruby') {
      profile.theme = raw.theme;
    }
    if (raw.appearance === 'system' || raw.appearance === 'light' || raw.appearance === 'dark') {
      profile.appearance = raw.appearance;
    }
    if (typeof raw.defaultDriveAlbumUrl === 'string') {
      profile.defaultDriveAlbumUrl = String(raw.defaultDriveAlbumUrl).trim().slice(0, 500);
    }
    if (typeof raw.defaultDriveFolderId === 'string') {
      profile.defaultDriveFolderId = String(raw.defaultDriveFolderId).trim().slice(0, 128);
    }

    // Ensure identity fields exist on first create
    const existing = await adminDb.collection('users').doc(uid).get();
    if (!existing.exists) {
      profile.id = uid;
      profile.createdAt = new Date().toISOString();
    }

    await adminDb.collection('users').doc(uid).set(profile, { merge: true });
    const after = await adminDb.collection('users').doc(uid).get();

    return NextResponse.json({ success: true, uid, profile: after.data() || profile });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
