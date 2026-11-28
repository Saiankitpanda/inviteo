import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { verifyCaller, unauthorizedResponse, forbiddenResponse } from '@/lib/server/auth';

export async function GET(req: NextRequest) {
  try {
    const caller = await verifyCaller(req);
    if (!caller) return unauthorizedResponse();

    // Only allow configured admin emails or local emulator demo host
    const adminEmails = (process.env.INVITEO_ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    // Demo mode never grants admin. Only addresses listed in INVITEO_ADMIN_EMAILS.
    const isAllowed = Boolean(
      caller.email && adminEmails.includes(caller.email.toLowerCase())
    );

    if (!isAllowed) {
      return forbiddenResponse('Admin access requires an authorized administrator account.');
    }

    const [eventsSnap, usersSnap, ticketsSnap] = await Promise.all([
      adminDb.collection('events').limit(100).get(),
      adminDb.collection('users').limit(100).get(),
      adminDb.collection('supportTickets').limit(50).get(),
    ]);

    const tickets = ticketsSnap.docs
      .map((d) => ({ id: d.id, ...(d.data() as any) }))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    return NextResponse.json({
      success: true,
      metrics: {
        eventsCount: eventsSnap.size,
        usersCount: usersSnap.size,
        openTicketsCount: tickets.filter((t) => t.status === 'open').length,
        totalTicketsCount: tickets.length,
      },
      tickets,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
