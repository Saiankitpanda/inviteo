'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { HomeDemoAnimation } from '@/components/HomeDemoAnimation';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="relative py-6 sm:py-10">
      {/* Hero: copy on the left, phone on the right, on the page background */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center pt-6 sm:pt-10 pb-16 sm:pb-24">
        <div className="max-w-xl space-y-6 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-ink bg-primary text-xs text-ink font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>The next generation of digital event invitations</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-bold text-foreground tracking-tight leading-[1.05]">
            Life happens together.
          </h1>

          <p className="text-base sm:text-xl text-muted max-w-lg font-light leading-relaxed">
            Create breathtaking invitations, track RSVPs seamlessly, and collaborate with your
            guests before, during, and after your celebration.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-start gap-4 pt-2">
            <Link href="/app/events/new" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full sm:w-auto min-h-[44px]">
                Create an Invitation
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/sample" className="w-full sm:w-auto">
              <Button
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto min-h-[44px]"
                style={{
                  ['--btn-fill' as string]: 'var(--white)',
                  ['--btn-text' as string]: 'var(--ink)',
                }}
              >
                Open Sample Event
              </Button>
            </Link>
          </div>
          <p className="text-xs sm:text-sm text-muted pt-1">
            Takes about 30 seconds · Preview, then share anywhere
          </p>
        </div>

        <HomeDemoAnimation embedded />
      </section>

      {/* Featured Templates Showcase */}
      <section className="band-ink pt-6 sm:pt-10 pb-10 sm:pb-14">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-serif font-bold text-foreground">Curated Design Themes</h2>
            <p className="text-sm text-muted">
              Crafted with glassmorphic aesthetics, fluid gradients, and typography tailored for
              every occasion.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 justify-items-center">
            {[
              {
                title: 'Birthday Soirée',
                desc: 'Confetti, music & cake.',
                date: '2026-12-05T19:00:00Z',
                color: '#FF3D9A',
                text: '#151515',
                themeId: 'birthday',
              },
              {
                title: 'Sangeet & Wedding',
                desc: 'Ivory, gold & celebrations.',
                date: '2026-12-14T18:30:00Z',
                color: '#9a6b2f',
                text: undefined,
                themeId: 'wedding',
              },
              {
                title: 'Candlelit Dinner',
                desc: 'Intimate supper club.',
                date: '2026-12-20T20:00:00Z',
                color: '#e07a5f',
                text: '#151515',
                themeId: 'candlelit',
              },
              {
                title: 'Neon House Party',
                desc: 'Late-night DJ & drinks.',
                date: '2026-12-27T22:00:00Z',
                color: '#ec4899',
                text: '#151515',
                themeId: 'midnight-disco',
              },
            ].map((item) => (
              <EventPreview3D
                key={item.title}
                title={item.title}
                description={item.desc}
                startAt={item.date}
                accentColor={item.color}
                textColor={item.text}
                href={`/sample?theme=${item.themeId}`}
                actionLabel="Preview"
              />
            ))}
          </div>
        </div>
      </section>

      {/* How it Works — reuse the compact 3D invitation design */}
      <section aria-label="How Inviteo works" className="band-paper pt-6 sm:pt-10">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8 justify-items-center">
          {[
            {
              step: 1,
              title: 'Create in ~30 seconds',
              description:
                'Pick a cover, font and moving effect, fill the essentials, then preview your invite.',
              accentColor: '#D7FF00',
              textColor: '#151515',
              href: '/app/events/new',
              actionLabel: 'Create for free',
            },
            {
              step: 2,
              title: 'Guests RSVP & comment',
              description:
                'Friends respond from the link, leave activity notes, and stay aligned without installing an app.',
              accentColor: '#9a3412',
              href: '/sample#sample-rsvp',
              actionLabel: 'Try RSVP',
            },
            {
              step: 3,
              title: 'Remind & share',
              description:
                'Send email or web reminders, add Google Calendar, then share across WhatsApp, mail and more.',
              accentColor: '#151515',
              href: '/app',
              actionLabel: 'Open workspace',
            },
          ].map(({ step, ...feature }) => (
            <EventPreview3D key={step} featureStep={step} {...feature} />
          ))}
        </div>
      </section>
    </div>
  );
}
