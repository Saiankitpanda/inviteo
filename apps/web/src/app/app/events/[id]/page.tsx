'use client';
import { use, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { computeRsvpCounts } from '@inviteo/domain';
import { useEventsStore } from '@/store/events';
import { formatDateTime } from '@/lib/utils';

const tabs = ['overview', 'guests', 'updates', 'reminders'] as const;

export default function EventWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations('event');
  const td = useTranslations('dashboard');
  const locale = useLocale();
  const event = useEventsStore((s) => s.drafts.find((d) => d.id === id));
  const guests = useEventsStore((s) => s.guests[id] ?? []);
  const [tab, setTab] = useState<(typeof tabs)[number]>('overview');
  const [copied, setCopied] = useState(false);
  if (!event) return <main className="glass card-pad">Event not found.</main>;
  const counts = computeRsvpCounts(guests);
  const invitePath = event.publishedToken ? `/i/${event.publishedToken}` : null;

  async function copyLink() {
    if (!invitePath) return;
    await navigator.clipboard.writeText(window.location.origin + invitePath);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <main>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="muted text-sm uppercase tracking-wide">{event.status}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{event.title}</h1>
          <p className="muted mt-2">{formatDateTime(event.startAt, locale, event.timeZone)}</p>
        </div>
        <div className="flex gap-2">
          {invitePath && <button className="btn btn-secondary" onClick={copyLink}>{copied ? t('copied') : t('copyLink')}</button>}
          {invitePath && <Link href={invitePath} className="btn btn-primary">{t('share')}</Link>}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tabId) => (
          <button key={tabId} className="btn btn-secondary text-sm" onClick={() => setTab(tabId)} style={tab === tabId ? { background: 'var(--primary)', color: 'var(--on-primary)', borderColor: 'transparent' } : undefined}>
            {t(tabId)}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="glass card-pad">
          {tab === 'overview' && (
            <div className="space-y-4">
              <p>{event.description || 'No description yet.'}</p>
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  [td('going'), counts.going],
                  [td('maybe'), counts.maybe],
                  [td('declined'), counts.declined],
                  [td('pending'), counts.pending],
                ].map(([label, value]) => (
                  <div key={String(label)} className="rounded-2xl border p-4" style={{ borderColor: 'var(--border)' }}>
                    <div className="text-2xl font-semibold">{value}</div>
                    <div className="muted text-sm">{label}</div>
                  </div>
                ))}
              </div>
              <p className="muted text-sm">{t('unimplemented')}</p>
            </div>
          )}
          {tab === 'guests' && (
            <div>
              <div className="mb-4 flex flex-wrap gap-3 text-sm">
                <span className="rounded-full border px-3 py-1" style={{ borderColor: 'var(--border)' }}>Headcount: {counts.headcount}</span>
                <span className="rounded-full border px-3 py-1" style={{ borderColor: 'var(--border)' }}>Total responses: {counts.total}</span>
              </div>
              {guests.length === 0 ? <p className="muted">{t('noGuests')}</p> : (
                <div className="space-y-2">
                  {guests.map((g) => (
                    <div key={g.id} className="flex items-center justify-between rounded-xl border px-4 py-3" style={{ borderColor: 'var(--border)' }}>
                      <div><p className="font-medium">{g.displayName}</p><p className="muted text-sm">+{g.plusOnes}</p></div>
                      <span className="text-sm font-medium" style={{ color: g.status === 'going' ? 'var(--success)' : g.status === 'maybe' ? 'var(--maybe)' : 'var(--declined)' }}>{g.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {(tab === 'updates' || tab === 'reminders') && (
            <div className="rounded-2xl border p-4 text-sm" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>{t('unimplemented')}</div>
          )}
        </div>
        <aside className="glass overflow-hidden self-start">
          <Image src={event.coverPath} alt="" width={800} height={1000} className="aspect-[4/5] w-full object-cover" />
          <div className="p-4 text-sm">
            <p className="font-semibold">{event.venueName || 'Venue TBD'}</p>
            <p className="muted">{event.venueAddress || 'Address TBD'}</p>
            {invitePath && <p className="muted mt-3 break-all">Mock invite: {invitePath}</p>}
          </div>
        </aside>
      </div>
    </main>
  );
}
