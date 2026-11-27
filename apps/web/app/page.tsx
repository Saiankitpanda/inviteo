'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import {
  InvitationPreviewDialog,
  type InvitationPreviewData,
} from '@/components/events/InvitationPreviewDialog';
import { ProductDemoVideo } from '@/components/ProductDemoVideo';
import { ProductReassurance } from '@/components/ProductReassurance';
import type { InviteCarouselItem } from '@/components/events/InviteRingCarousel3D';
import { LazyWhenVisible } from '@/components/LazyWhenVisible';
import { ArrowRight } from 'lucide-react';

const InviteRingCarousel3D = dynamic(
  () =>
    import('@/components/events/InviteRingCarousel3D').then(
      (m) => m.InviteRingCarousel3D
    ),
  { ssr: false }
);

const InviteFlexRow3D = dynamic(
  () =>
    import('@/components/events/InviteFlexRow3D').then((m) => m.InviteFlexRow3D),
  { ssr: false }
);

const INVITE_CARDS: InviteCarouselItem[] = [
  {
    title: 'Birthday Soirée',
    description: 'Confetti, music & cake.',
    startAt: '2026-12-05T19:00:00Z',
    accentColor: '#6240b4',
    href: '/sample?theme=birthday',
    actionLabel: 'Preview',
    subtitle: 'Celebration',
    hostName: 'Meera',
  },
  {
    title: 'Sangeet & Wedding',
    description: 'Ivory, gold & celebrations.',
    startAt: '2026-12-14T18:30:00Z',
    accentColor: '#9a6b2f',
    href: '/sample?theme=wedding',
    actionLabel: 'Preview',
    subtitle: 'Cultural',
  },
  {
    title: 'Candlelit Dinner',
    description: 'Intimate supper club.',
    startAt: '2026-12-20T20:00:00Z',
    accentColor: '#63725b',
    href: '/sample?theme=candlelit',
    actionLabel: 'Preview',
    subtitle: 'Editorial',
  },
  {
    title: 'Neon House Party',
    description: 'Late-night DJ & drinks.',
    startAt: '2026-12-27T22:00:00Z',
    accentColor: '#69466d',
    href: '/sample?theme=midnight-disco',
    actionLabel: 'Preview',
    subtitle: 'Nightlife',
  },
  {
    title: 'Studio Meetup',
    description: 'Community gathering.',
    startAt: '2026-12-10T18:00:00Z',
    accentColor: '#2563eb',
    href: '/sample?theme=meetup',
    actionLabel: 'Preview',
    subtitle: 'Minimal',
  },
  {
    title: 'Festival Gala',
    description: 'Lights, music & color.',
    startAt: '2026-12-18T19:00:00Z',
    accentColor: '#ca8a04',
    href: '/sample?theme=festival',
    actionLabel: 'Preview',
    subtitle: 'Cultural',
  },
  {
    title: 'Graduation',
    description: 'Celebrate the milestone.',
    startAt: '2026-12-22T17:00:00Z',
    accentColor: '#059669',
    href: '/sample?theme=graduation',
    actionLabel: 'Preview',
    subtitle: 'Milestone',
  },
  {
    title: 'Group Getaway',
    description: 'Pack light, bring stories.',
    startAt: '2027-01-05T09:00:00Z',
    accentColor: '#0ea5e9',
    href: '/sample?theme=trip',
    actionLabel: 'Preview',
    subtitle: 'Travel',
  },
];

const STEP_TONES = [
  'bg-[color-mix(in_oklab,var(--primary)_18%,var(--surface-2))]',
  'bg-[color-mix(in_oklab,#267853_16%,var(--surface-2))]',
  'bg-[color-mix(in_oklab,#9a6b2f_16%,var(--surface-2))]',
];

export default function HomePage() {
  const router = useRouter();
  const [preview, setPreview] = useState<InvitationPreviewData | null>(null);

  const openCard = (item: InviteCarouselItem) => {
    setPreview(item);
  };

  return (
    <div className="relative py-6 sm:py-10 space-y-16 sm:space-y-24">
      {/* Hero — product-first, colored wash */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,color-mix(in_oklab,var(--primary)_28%,transparent),transparent_55%),radial-gradient(ellipse_at_bottom_right,color-mix(in_oklab,#9a6b2f_18%,transparent),transparent_50%),var(--canvas)]"
          aria-hidden="true"
        />
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-6 sm:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(260px,380px)] gap-10 lg:gap-16 items-center">
            <div className="space-y-5 text-left order-2 lg:order-1">
              <h1 className="text-[clamp(2.25rem,4.8vw,3.75rem)] font-serif font-bold text-foreground tracking-tight leading-[1.1]">
                Good moments deserve good invitations.
              </h1>
              <p className="text-base sm:text-lg text-muted leading-relaxed max-w-lg">
                Create beautiful invitations, bring your favourite people together, and make every
                celebration feel special.
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link href="/app/events/new" className="sm:w-auto">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto">
                    Create an invitation
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/sample" className="sm:w-auto">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                    Explore a sample
                  </Button>
                </Link>
              </div>
              <ProductReassurance />
            </div>

            <div className="order-1 lg:order-2 flex justify-center lg:justify-end">
              <div className="rounded-[28px] p-2 sm:p-3 bg-[color-mix(in_oklab,var(--primary)_22%,var(--surface-2))] w-full max-w-[380px]">
                <ProductDemoVideo caption="" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3D circular invite ring */}
      <section
        id="preview-3d"
        className="max-w-[1120px] mx-auto px-4 sm:px-6 scroll-mt-24 space-y-5"
        aria-labelledby="preview-3d-heading"
      >
        <div className="text-left space-y-2 max-w-2xl">
          <h2
            id="preview-3d-heading"
            className="text-[clamp(1.5rem,3vw,2.25rem)] font-serif font-bold text-foreground"
          >
            Spin through dimensional invites
          </h2>
          <p className="text-sm sm:text-base text-muted">
            Drag the ring of real 3D invitations — tap one to enlarge the same card guests receive.
          </p>
        </div>
        <div className="rounded-3xl bg-[color-mix(in_oklab,var(--primary)_12%,var(--surface-2))] overflow-hidden">
          <LazyWhenVisible
            className="relative w-full h-[460px] sm:h-[560px]"
            minHeight={460}
          >
            <InviteRingCarousel3D
              items={INVITE_CARDS}
              onSelect={(_index, item) => openCard(item)}
            />
          </LazyWhenVisible>
        </div>
      </section>

      {/* 3D flex template row */}
      <section
        id="templates"
        className="max-w-[1120px] mx-auto px-4 sm:px-6 space-y-5 scroll-mt-24"
        aria-labelledby="templates-heading"
      >
        <div className="text-left space-y-2 max-w-2xl">
          <h2
            id="templates-heading"
            className="text-[clamp(1.5rem,3vw,2.25rem)] font-serif font-bold text-foreground"
          >
            Templates for every occasion
          </h2>
          <p className="text-sm sm:text-base text-muted">
            Swipe the dimensional row — each card is the live 3D invite preview.
          </p>
        </div>
        <div className="rounded-3xl bg-[color-mix(in_oklab,var(--primary)_10%,var(--surface-2))] overflow-hidden">
          <LazyWhenVisible
            className="relative w-full h-[460px] sm:h-[560px]"
            minHeight={460}
          >
            <InviteFlexRow3D
              items={INVITE_CARDS}
              onSelect={(_index, item) => openCard(item)}
            />
          </LazyWhenVisible>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        aria-label="How Inviteo works"
        className="max-w-[1120px] mx-auto px-4 sm:px-6 scroll-mt-24 space-y-6"
      >
        <div className="text-left space-y-2 max-w-2xl">
          <h2 className="text-[clamp(1.5rem,3vw,2.25rem)] font-serif font-bold text-foreground">
            Design, invite, celebrate
          </h2>
          <p className="text-sm sm:text-base text-muted">
            Three simple steps from blank page to confirmed guest list.
          </p>
        </div>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 list-none p-0 m-0">
          {[
            {
              n: '1',
              title: 'Design & publish',
              body: 'Pick a cover and details, then publish when it feels right.',
              href: '/app/events/new',
              cta: 'Create for free',
            },
            {
              n: '2',
              title: 'Guests respond',
              body: 'Friends RSVP from the link — no app install required.',
              href: '/sample#sample-rsvp',
              cta: 'Try RSVP',
            },
            {
              n: '3',
              title: 'Manage RSVPs',
              body: 'See who’s coming, send reminders, and keep everyone aligned.',
              href: '/app',
              cta: 'Open workspace',
            },
          ].map((step, i) => (
            <li
              key={step.n}
              className={`rounded-2xl ${STEP_TONES[i]} p-5 space-y-3 text-left`}
            >
              <p className="text-xs font-bold text-primary">{step.n}</p>
              <h3 className="text-lg font-serif font-bold text-foreground">{step.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{step.body}</p>
              <Link href={step.href}>
                <Button variant="secondary" size="sm">
                  {step.cta}
                </Button>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Quick create exercise */}
      <section
        id="try-form"
        className="max-w-[1120px] mx-auto px-4 sm:px-6 scroll-mt-24"
        aria-labelledby="try-form-heading"
      >
        <div className="rounded-3xl bg-[color-mix(in_oklab,var(--primary)_20%,var(--surface-2))] p-6 sm:p-8 space-y-5 text-left max-w-xl">
          <h2
            id="try-form-heading"
            className="text-[clamp(1.5rem,3vw,2rem)] font-serif font-bold text-foreground"
          >
            Try it in 30 seconds
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Practice the create form with a short draft — nothing is published until you say so.
          </p>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const title = String(data.get('title') || '').trim() || 'My celebration';
              router.push(`/app/events/new?prefill=${encodeURIComponent(title)}`);
            }}
          >
            <label className="block text-sm font-medium text-foreground" htmlFor="practice-title">
              Event name
            </label>
            <input
              id="practice-title"
              name="title"
              required
              placeholder="e.g. Rooftop birthday"
              className="w-full min-h-[48px] px-4 rounded-xl border-0 bg-[var(--surface)] text-foreground placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <label className="block text-sm font-medium text-foreground" htmlFor="practice-when">
              When (optional)
            </label>
            <input
              id="practice-when"
              name="when"
              type="datetime-local"
              className="w-full min-h-[48px] px-4 rounded-xl border-0 bg-[var(--surface)] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
              Continue to create
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-[1120px] mx-auto px-4 sm:px-6 pb-10">
        <div className="rounded-3xl bg-[color-mix(in_oklab,var(--primary)_26%,#25212a)] text-white p-6 sm:p-8 space-y-4 text-left">
          <h2 className="text-[clamp(1.5rem,3vw,2.25rem)] font-serif font-bold">
            Ready when you are
          </h2>
          <p className="text-white/80 text-sm sm:text-base max-w-lg">
            Preview before you publish. Guests can respond without creating an account.
          </p>
          <Link href="/app/events/new">
            <Button variant="secondary" size="lg">
              Create an invitation
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      <InvitationPreviewDialog
        open={Boolean(preview)}
        invitation={preview}
        onClose={() => setPreview(null)}
      />
    </div>
  );
}
