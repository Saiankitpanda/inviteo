import { NextRequest, NextResponse } from 'next/server';
import { normalizeMobile } from '@/lib/phone';

// MSG91 OTP verification (server-side only).
const MSG91_BASE = 'https://control.msg91.com/api/v5/otp';

export async function POST(req: NextRequest) {
  try {
    const key = process.env.MSG91_AUTH_KEY;
    const emulator =
      process.env.FIREBASE_USE_EMULATOR === 'true' ||
      process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true';
    if (!key && emulator) {
      const body = await req.json();
      const otp = String(body.otp || '').trim();
      if (otp !== '123456') {
        return NextResponse.json({ success: false, error: 'Incorrect or expired OTP' }, { status: 400 });
      }
      return NextResponse.json({ success: true, message: 'OTP verified' });
    }
    if (!key) {
      return NextResponse.json(
        { success: false, error: 'Phone codes are not configured on this server yet.' },
        { status: 503 }
      );
    }

    const body = await req.json();
    const mobile = normalizeMobile(body.phone);
    const otp = String(body.otp || '').trim();
    if (!mobile) {
      return NextResponse.json({ success: false, error: 'Invalid mobile number' }, { status: 400 });
    }
    if (!otp || otp.length < 4) {
      return NextResponse.json({ success: false, error: 'Enter the verification code' }, { status: 400 });
    }

    const url = `${MSG91_BASE}/verify?otp=${encodeURIComponent(otp)}&mobile=${mobile}&authkey=${encodeURIComponent(key)}`;
    const res = await fetch(url);
    const data = await res.json().catch(() => ({}));

    if (data.type === 'success') {
      return NextResponse.json({ success: true, mobile, message: 'OTP verified' });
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
