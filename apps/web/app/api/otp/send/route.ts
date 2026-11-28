import { NextRequest, NextResponse } from 'next/server';
import { normalizeMobile } from '@/lib/phone';

// MSG91 OTP API (server-side only — the auth key never reaches the browser).
const MSG91_BASE = 'https://control.msg91.com/api/v5/otp';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const mobile = normalizeMobile(body.phone);
    if (!mobile) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid 10-digit Indian mobile number' },
        { status: 400 }
      );
    }

    const key = process.env.MSG91_AUTH_KEY;
    const emulator =
      process.env.FIREBASE_USE_EMULATOR === 'true' ||
      process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true';
    if (!key && emulator) {
      return NextResponse.json({
        success: true,
        devCode: '123456',
        message: 'Emulator code 123456. No SMS is sent on this machine.',
      });
    }
    if (!key) {
      return NextResponse.json(
        { success: false, error: 'Phone codes are not configured on this server yet.' },
        { status: 503 }
      );
    }

    const templateId = process.env.MSG91_TEMPLATE_ID?.trim();
    if (!templateId) {
      return NextResponse.json(
        { success: false, error: 'Phone codes need MSG91_TEMPLATE_ID on the server.' },
        { status: 503 }
      );
    }

    const url = `${MSG91_BASE}?template_id=${encodeURIComponent(templateId)}&mobile=${mobile}&authkey=${encodeURIComponent(key)}&otp_length=6`;
    const res = await fetch(url, { method: 'POST' });
    const data = await res.json().catch(() => ({}));

    if (data.type === 'success') {
      return NextResponse.json({ success: true, requestId: data.request_id || null, message: 'OTP sent' });
    }
    return NextResponse.json(
      { success: false, error: data.message || 'Could not send OTP. Check DLT/template settings in MSG91.' },
      { status: 400 }
    );
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
