'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { useEventsStore } from '@/store/events';
import { computeRsvpCounts, templates } from '@inviteo/domain';
import { formatDateTime } from '@/lib/utils';

export default function DashboardPage() {
  const t = useTranslations('dashboard');
  const locale = useLocale();
  const drafts = useEventsStore((s) => s.drafts);
  const guests = useEventsStore((s) => s.guests);
  const upcoming = drafts.filter((d) => d.status === 'published' && new Date(d.endAt).getTime() >= Date.now());
  const past = drafts.filter((d) => d.status === 'published' && new Date(d.endAt).getTime() < Date.now());
  const draftList = drafts.filter((d) => d.status === 'draft');

  const Section = ({ title, items }: { title: string; items: typeof drafts }) => (
    <section className="mt-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      {items.length === 0 ? (
        <div className="glass card-pad mt-3 muted">{t('empty')}</div>
      ) : (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((evt) => {
            const counts = computeRsvpCounts(guests[evt.id] ?? []);
            const tpl = templates.find((x) => x.id === evt.templateId);
            return (
              <Link key={evt.id} href={`/app/events/${evt.id}`} className="glass overflow-hidden">
                <Image src={tpl?.coverPath ?? evt.coverPath} alt="" width={600} height={750} className="aspect-[4/5] w-full object-cover" />
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{evt.title || 'Untitled draft'}</p>
                    <span className="rounded-full px-2 py-0.5 text-xs" style={{ background: 'color-mix(in oklab,var(--primary) 14%,transparent)', color: 'var(--primary)' }}>{evt.status}</span>
                  </div>
                  <p className="muted mt-1 text-sm">{formatDateTime(evt.startAt, locale, evt.timeZone)}</p>
                  <p className="muted mt-2 text-sm">{t('responses')}: {t('going')} {counts.going} · {t('maybe')} {counts.maybe} · {t('declined')} {counts.declined}</p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>
          <p className="muted mt-1">M1 local workspace. Data stays in this browser.</p>
        </div>
        <Link href="/app/events/new" className="btn btn-primary">{t('create')}</Link>
      </div>
      <Section title={t('drafts')} items={draftList} />
      <Section title={t('upcoming')} items={upcoming} />
      <Section title={t('past')} items={past} />
    </main>
  );
}
