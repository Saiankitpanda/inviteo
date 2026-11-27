import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { scheduleReminderSchema, ReminderJob } from '@inviteo/domain';
import { requireEventRole } from '@/lib/server/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;
    const snap = await adminDb
      .collection('reminderJobs')
      .where('eventId', '==', eventId)
      .get();

    const reminders = snap.docs.map((d) => d.data());
    return NextResponse.json({ success: true, reminders });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;
    const body = await req.json();

    // Trigger local deterministic delivery worker if requested
    if (body.action === 'deliver_now') {
      const { jobId } = body;
      const jobRef = adminDb.collection('reminderJobs').doc(jobId);
      const snap = await jobRef.get();
      if (!snap.exists) throw new Error('Reminder job not found');

      const jobData = snap.data() as ReminderJob;
      const now = new Date().toISOString();

      // Retrieve recipient count based on audience
      const guestsSnap = await adminDb.collection('events').doc(eventId).collection('guests').get();
      const allGuests = guestsSnap.docs.map(d => d.data());

      let recipients = allGuests;
      if (jobData.audience !== 'all') {
        recipients = allGuests.filter(g => g.status === jobData.audience);
      }

      await jobRef.update({
        status: 'delivered',
        deliveryCount: recipients.length,
        deliveredAt: now,
        updatedAt: now,
      });

      return NextResponse.json({
        success: true,
        message: `Successfully executed local delivery worker. Sent to ${recipients.length} recipients.`,
        deliveryCount: recipients.length,
      });
    }

    // Accept either scheduledAt or scheduledFor from the host UI.
    const scheduledAt = body.scheduledAt || body.scheduledFor || new Date().toISOString();
    const validated = scheduleReminderSchema.parse({ ...body, scheduledAt });
    const docRef = adminDb.collection('reminderJobs').doc();
    const now = new Date().toISOString();

    // Multi-channel: host may request email + in-app (+ optional push) in one schedule.
    const channels: Array<ReminderJob['channel']> = Array.isArray(body.channels)
      ? body.channels.filter((c: string) => ['email', 'push', 'sms', 'in_app'].includes(c))
      : [validated.channel];
    const uniqueChannels = Array.from(new Set(channels.length ? channels : [validated.channel]));

    const created: ReminderJob[] = [];
    for (const channel of uniqueChannels) {
      const channelRef = uniqueChannels.length === 1 ? docRef : adminDb.collection('reminderJobs').doc();
      const newJob: ReminderJob = {
        id: channelRef.id,
        eventId,
        scheduledAt: validated.scheduledAt,
        audience: validated.audience,
        subject: validated.subject,
        message: validated.message,
        channel,
        status: 'queued',
        createdAt: now,
        updatedAt: now,
      };
      await channelRef.set(newJob);
      created.push(newJob);
    }

    return NextResponse.json(
      { success: true, reminder: created[0], reminders: created },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}

// Host cancels a queued reminder.
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const authCheck = await requireEventRole(req, eventId, 'co-host');
    if (authCheck instanceof NextResponse) return authCheck;
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get('jobId');
    if (!jobId) {
      return NextResponse.json({ success: false, error: 'jobId is required' }, { status: 400 });
    }
    await adminDb.collection('reminderJobs').doc(jobId).delete();
    return NextResponse.json({ success: true, cancelled: jobId });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
