import React from 'react';
import Link from 'next/link';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { getThemeById } from '@/lib/themes';
import { ArrowRight } from 'lucide-react';
import styles from '@/components/landing/LandingSections.module.css';

/**
 * Original invitation examples built from inviteo's real invitation
 * components and shipped themes. Every event below is completely fictional —
 * no real addresses, phone numbers or guest information — and each card is
 * clearly labelled "Sample invitation". Examples are not published to the
 * live event database; they open the public /sample preview.
 */

interface ExampleInvite {
  themeId: string;
  title: string;
  when: string;
  where: string;
  startAt: string;
  emojis: string[];
  sampleHref: string;
  label: string;
  points: string[];
}

const EXAMPLES: ExampleInvite[] = [
  {
    themeId: 'birthday',
    title: 'Rhea\u2019s 25th — Sunset Rooftop',
    when: 'Sat 24 Apr 2027 · 6:30 PM',
    where: 'Skyline Lounge, Worli',
    startAt: '2027-04-24T18:30:00Z',
    emojis: ['🎂', '🌇', '🥂', '🎶'],
    sampleHref: '/sample?theme=birthday',
    label: 'Birthday celebration',
    points: [
      'Venue, date and start time are the first things a guest reads.',
      'The RSVP button is one tap away — no scrolling for the response.',
      'A theme that matches the evening, with room for a dress note.',
    ],
  },
  {
    themeId: 'house-party',
    title: 'Supper at the Ferns',
    when: 'Fri 14 May 2027 · 8:00 PM',
    where: 'The Fern House, Indiranagar',
    startAt: '2027-05-14T20:00:00Z',
    emojis: ['🪴', '🍽️', '🍷', '✨'],
    sampleHref: '/sample?theme=house-party',
    label: 'Dinner / house party',
    points: [
      'A warm, personal cover that suits an evening at home.',
      'The address can stay hidden until a guest responds.',
      'Plus-ones and food notes are collected with the RSVP.',
    ],
  },
  {
    themeId: 'wedding',
    title: 'Aisha & Karan — Sangeet Night',
    when: 'Sat 12 Jun 2027 · 7:00 PM',
    where: 'Garden Pavilion, Jaipur',
    startAt: '2027-06-12T19:00:00Z',
    emojis: ['💐', '🪔', '💃', '🥻'],
    sampleHref: '/sample?theme=wedding',
    label: 'Wedding celebration',
    points: [
      'Elegant theming that suits a multi-event wedding week.',
      'Directions and dress code live right under the details.',
      'Families can share one link instead of forwarded cards.',
    ],
  },
  {
    themeId: 'meetup',
    title: 'Studio Offsite — Design Team',
    when: 'Thu 3 Jun 2027 · 10:00 AM',
    where: 'The Loft, HSR Layout',
    startAt: '2027-06-03T10:00:00Z',
    emojis: ['💼', '📋', '☕', '🗓️'],
    sampleHref: '/sample?theme=meetup',
    label: 'Corporate gathering',
    points: [
      'A clean, professional look that fits a team calendar.',
      'The agenda and arrival notes stay with the invitation.',
      'Headcounts update as colleagues respond.',
    ],
  },
];

export function ProductExamples() {
  return (
    <section className={`${styles.bleed} ${styles.contentBand}`} aria-labelledby="examples-title">
      <div className={styles.bandHead}>
        <h2 id="examples-title">Sample invitations, made with inviteo</h2>
        <p className={styles.bandLede}>
          Fictional demo events showing how real inviteo themes handle four very different
          occasions. Nothing here is a real event.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
        {EXAMPLES.map((example) => {
          const theme = getThemeById(example.themeId);
          return (
            <article key={example.themeId} className="flex flex-col">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted mb-3">
                Sample invitation — {example.label}
              </p>
              <EventPreview3D
                title={example.title}
                description={`${example.when} • ${example.where}`}
                startAt={example.startAt}
                accentColor={theme.colors.primary}
                badgeColor={theme.colors.badgeBg}
                textColor={theme.colors.onPrimary}
                effect={theme.defaultEffect}
                emojis={example.emojis}
                href={example.sampleHref}
                actionLabel="Preview"
                timeZone="UTC"
              />
              <ul className="mt-4 space-y-1.5 text-sm text-muted leading-relaxed list-disc pl-5">
                {example.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <Link
                href="/app/events/new"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4 hover:opacity-80 transition-opacity"
              >
                Create your invitation
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
