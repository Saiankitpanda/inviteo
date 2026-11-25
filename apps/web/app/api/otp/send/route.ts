import { NextRequest, NextResponse } from 'next/server';

// MSG91 OTP API (server-side only — the auth key never reaches the browser).
const MSG91_BASE = 'https://control.msg91.com/api/v5/otp';

export function normalizeMobile(input: string): string | null {
  let mobile = String(input || '').replace(/[^\d]/g, '');
  if (!mobile.startsWith('91')) mobile = '91' + mobile.replace(/^0+/, '');
  if (!/^91[6-9]\d{9}$/.test(mobile)) return null;
  return mobile;
}

export async function POST(req: NextRequest) {
  try {
    const key = process.env.MSG91_AUTH_KEY;
    if (!key) {
      return NextResponse.json(
        { success: false, error: 'MSG91 is not configured on the server' },
        { status: 503 }
      );
    }

    const body = await req.json();
    const mobile = normalizeMobile(body.phone);
    if (!mobile) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid 10-digit Indian mobile number' },
        { status: 400 }
      );
    }

    const url = `${MSG91_BASE}?template_id=&mobile=${mobile}&authkey=${encodeURIComponent(key)}&otp_length=6`;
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
