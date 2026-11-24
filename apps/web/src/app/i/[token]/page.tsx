'use client';
import { use, useMemo, useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { useEventsStore } from '@/store/events';
import { formatDateTime } from '@/lib/utils';

export default function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const t = useTranslations('invite');
  const locale = useLocale();
  const event = useEventsStore((s) => s.getEventByToken(token));
  const submitRsvp = useEventsStore((s) => s.submitRsvp);
  const myResponse = useEventsStore((s) => {
    // find by token+name not known; use raw response map by scanning
    const entries = Object.entries(s.myResponses).filter(([k]) => k.startsWith(`${token}:`));
    return entries[0]?.[1];
  });
  const [status, setStatus] = useState<'going' | 'maybe' | 'declined'>(myResponse?.status === 'going' || myResponse?.status === 'maybe' || myResponse?.status === 'declined' ? myResponse.status : 'going');
  const [name, setName] = useState(myResponse?.name ?? '');
  const [plusOnes, setPlusOnes] = useState(myResponse?.plusOnes ?? 0);
  const [confirmed, setConfirmed] = useState(false);

  const calendarHref = useMemo(() => {
    if (!event) return '#';
    const dt = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${event.title}\nDTSTART:${dt(event.startAt)}\nDTEND:${dt(event.endAt)}\nLOCATION:${event.venueName} ${event.venueAddress}\nDESCRIPTION:${event.description}\nEND:VEVENT\nEND:VCALENDAR`;
    return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
  }, [event]);

  if (!event) {
    return <main className="section-pad"><div className="container-page glass card-pad max-w-2xl">Invitation not found. This M1 mock link only works in the browser that created it.</div></main>;
  }

  function submit() {
    if (!name.trim()) return;
    submitRsvp(token, name.trim(), status, event.allowPlusOnes ? plusOnes : 0);
    setConfirmed(true);
  }

  return (
    <main className="min-h-screen pb-24 md:pb-10">
      <div className="relative">
        <Image src={event.coverPath} alt="" width={1600} height={900} className="h-[45vh] w-full object-cover md:h-[55vh]" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--canvas)] via-transparent to-black/10" />
      </div>
      <div className="container-page -mt-16 relative z-10 grid gap-6 lg:grid-cols-[1fr_360px]">
        <article className="glass card-pad">
          <p className="text-sm font-medium" style={{ color: 'var(--primary)' }}>{t('hostedBy')} {event.ownerUid}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{event.title}</h1>
          <p className="muted mt-3 text-lg">{formatDateTime(event.startAt, locale, event.timeZone)}</p>
          <p className="muted">{event.venueName}{event.venueAddress ? ` · ${event.venueAddress}` : ''}</p>
          {event.description && <p className="mt-6 leading-relaxed">{event.description}</p>}
          <div className="mt-6 flex flex-wrap gap-2">
            <a className="btn btn-secondary" href={calendarHref} download={`${event.title || 'event'}.ics`}>{t('addCalendar')}</a>
            {event.venueAddress && <a className="btn btn-secondary" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venueAddress)}`} target="_blank" rel="noreferrer">{t('directions')}</a>}
          </div>
          <p className="muted mt-6 text-sm">{t('mockNote')}</p>
        </article>

        <aside className="glass card-pad self-start lg:sticky lg:top-24">
          <h2 className="text-xl font-semibold">{t('rsvpTitle')}</h2>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {(['going', 'maybe', 'declined'] as const).map((s) => (
              <button key={s} className="btn btn-secondary text-sm" onClick={() => setStatus(s)} style={status === s ? { background: 'var(--primary)', color: 'var(--on-primary)', borderColor: 'transparent' } : undefined}>
                {t(s)}
              </button>
            ))}
          </div>
          <div className="mt-4 space-y-3">
            <div><label className="label" htmlFor="guest-name">{t('name')}</label><input id="guest-name" className="field" value={name} onChange={(e) => setName(e.target.value)} /></div>
            {event.allowPlusOnes && <div><label className="label" htmlFor="plus">{t('plusOnes')}</label><input id="plus" className="field" type="number" min={0} max={event.maxPlusOnes} value={plusOnes} onChange={(e) => setPlusOnes(Number(e.target.value))} /></div>}
            <button className="btn btn-primary w-full" onClick={submit} disabled={!name.trim()}>{myResponse ? t('update') : t('submit')}</button>
            {confirmed && <p role="status" className="text-sm" style={{ color: 'var(--success)' }}>{t('confirmed')}</p>}
          </div>
        </aside>
      </div>
    </main>
  );
}
