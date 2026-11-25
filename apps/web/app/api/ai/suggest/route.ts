import { NextRequest, NextResponse } from 'next/server';
import { verifyCaller, unauthorizedResponse } from '@/lib/server/auth';
import { checkRateLimit, getClientIp } from '@/lib/server/rateLimit';
import { generateEventSuggestions } from '@/lib/ai/service';

export async function POST(req: NextRequest) {
  try {
    const caller = await verifyCaller(req);
    if (!caller) return unauthorizedResponse();

    const limited = checkRateLimit(`ai:suggest:${caller.uid}:${getClientIp(req)}`, 15, 60_000);
    if (limited) return limited;

    const body = await req.json();
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    if (prompt.length < 3 || prompt.length > 600) {
      return NextResponse.json(
        { success: false, code: 'INVALID_ARGUMENT', error: 'Prompt must be between 3 and 600 characters.' },
        { status: 400 }
      );
    }

    const suggestion = await generateEventSuggestions(prompt);
    return NextResponse.json({
      success: true,
      suggestion,
      requiresHostConfirmation: true,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
