import { NextRequest, NextResponse } from 'next/server';
import { normalizeMobile } from '@/lib/phone';
import { adminAuth } from '@/lib/firebase/admin';

// MSG91 OTP verification (server-side only).
const MSG91_BASE = 'https://control.msg91.com/api/v5/otp';

function emulatorOtp(): boolean {
  return (
    process.env.FIREBASE_USE_EMULATOR === 'true' ||
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true'
  );
}

async function phoneCustomToken(mobile: string): Promise<string> {
  const uid = `phone_${mobile}`.slice(0, 128);
  return adminAuth.createCustomToken(uid);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const mobile = normalizeMobile(body.phone);
    const otp = String(body.otp || '').trim();
    if (!mobile) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid 10-digit Indian mobile number' },
        { status: 400 }
      );
    }
    if (!otp || otp.length < 4) {
      return NextResponse.json({ success: false, error: 'Enter the verification code' }, { status: 400 });
    }

    const key = process.env.MSG91_AUTH_KEY;
    if (!key && emulatorOtp()) {
      if (otp !== '123456') {
        return NextResponse.json({ success: false, error: 'Incorrect or expired OTP' }, { status: 400 });
      }
      if (body.checkOnly) {
        return NextResponse.json({ success: true, mobile, message: 'OTP verified' });
      }
      const customToken = await phoneCustomToken(mobile);
      return NextResponse.json({ success: true, mobile, customToken, message: 'OTP verified' });
    }
    if (!key) {
      return NextResponse.json(
        { success: false, error: 'Phone codes are not configured on this server yet.' },
        { status: 503 }
      );
    }

    const url = `${MSG91_BASE}/verify?otp=${encodeURIComponent(otp)}&mobile=${mobile}&authkey=${encodeURIComponent(key)}`;
    const res = await fetch(url);
    const data = await res.json().catch(() => ({}));

    if (data.type === 'success') {
      if (body.checkOnly) {
        return NextResponse.json({ success: true, mobile, message: 'OTP verified' });
      }
      const customToken = await phoneCustomToken(mobile);
      return NextResponse.json({ success: true, mobile, customToken, message: 'OTP verified' });
    }
    const msg = String(data.message || '');
    const friendly = /not match|not_verified|incorrect/i.test(msg)
      ? 'Incorrect or expired OTP'
      : msg || 'OTP verification failed';
    return NextResponse.json({ success: false, error: friendly }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
