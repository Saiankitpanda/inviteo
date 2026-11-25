import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { verifyCaller, unauthorizedResponse } from '@/lib/server/auth';
import { checkRateLimit } from '@/lib/server/rateLimit';
import { getThemeById } from '@/lib/themes';

export async function GET(req: NextRequest) {
  const caller = await verifyCaller(req);
  if (!caller) return unauthorizedResponse();
  const jobId = new URL(req.url).searchParams.get('jobId');
  if (!jobId) {
    return NextResponse.json({ success: false, error: 'jobId is required' }, { status: 400 });
  }
  const snap = await adminDb.collection('aiJobs').doc(jobId).get();
  if (!snap.exists) {
    return NextResponse.json({ success: false, error: 'Job not found' }, { status: 404 });
  }
  const data = snap.data() as any;
  if (data.uid !== caller.uid && !caller.isDemo) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  }
  return NextResponse.json({ success: true, job: { id: snap.id, ...data } });
}

export async function POST(req: NextRequest) {
  try {
    const caller = await verifyCaller(req);
    if (!caller) return unauthorizedResponse();

    const limited = checkRateLimit(`ai:poster:${caller.uid}`, 5, 60_000);
    if (limited) return limited;

    const body = await req.json();
    const themeId = typeof body.themeId === 'string' ? body.themeId : 'birthday';
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 300) : '';
    const theme = getThemeById(themeId);

    const ref = adminDb.collection('aiJobs').doc();
    const now = new Date().toISOString();
    const job = {
      id: ref.id,
      uid: caller.uid,
      kind: 'poster',
      prompt,
      themeId: theme.id,
      status: 'completed',
      coverPath: theme.coverPath,
      provider: 'curated-svg-fallback',
      createdAt: now,
      updatedAt: now,
    };

    await ref.set(job);
    return NextResponse.json({ success: true, job }, { status: 202 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
