'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { HomeDemoAnimation } from '@/components/HomeDemoAnimation';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { Clock3, Sparkles, ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="relative space-y-16 sm:space-y-24 py-6 sm:py-10">
      {/* Hero Section */}
      <section className="text-center max-w-4xl mx-auto space-y-6 pt-4 sm:pt-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-black/5 dark:bg-white/5 text-xs text-muted font-medium backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span>The next generation of digital event invitations</span>
        </div>

        <h1 className="text-4xl sm:text-7xl font-serif font-bold text-foreground tracking-tight leading-[1.1]">
          Life happens together.
        </h1>

        <p className="text-base sm:text-xl text-muted max-w-2xl mx-auto font-light leading-relaxed">
          Create breathtaking invitations, track RSVPs seamlessly, and collaborate with your guests before, during, and after your celebration.
        </p>

        <div className="inline-flex items-center gap-2 text-sm text-foreground/80 font-medium">
          <Clock3 className="w-4 h-4 text-primary" aria-hidden="true" />
          Most hosts publish their first invite in under 3 minutes.
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link href="/app/events/new" className="w-full sm:w-auto">
            <Button variant="primary" size="lg" className="w-full sm:w-auto min-h-[44px]">
              Create an Invitation
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/sample" className="w-full sm:w-auto">
            <Button variant="secondary" size="lg" className="w-full sm:w-auto min-h-[44px]">
              Open Sample Event
            </Button>
          </Link>
          <Link href="/app/templates" className="w-full sm:w-auto">
            <Button variant="secondary" size="lg" className="w-full sm:w-auto min-h-[44px]">
              Explore Templates
            </Button>
          </Link>
        </div>
      </section>

      {/* Looping Illustrative Demonstration */}
      <HomeDemoAnimation />

      {/* Featured Templates Showcase */}
      <section className="max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-serif font-bold text-foreground">Curated Design Themes</h2>
          <p className="text-sm text-muted">
            Crafted with glassmorphic aesthetics, fluid gradients, and typography tailored for every occasion.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 justify-items-center">
          {[
            { title: 'Birthday Soirée', desc: 'Confetti, music & cake.', date: '2026-12-05T19:00:00Z', color: '#6d28d9', themeId: 'birthday', cover: '/assets/covers/birthday.svg' },
            { title: 'Sangeet & Wedding', desc: 'Ivory, gold & celebrations.', date: '2026-12-14T18:30:00Z', color: '#9a6b2f', themeId: 'wedding', cover: '/assets/covers/wedding.svg' },
            { title: 'Candlelit Dinner', desc: 'Intimate supper club.', date: '2026-12-20T20:00:00Z', color: '#e07a5f', themeId: 'candlelit', cover: '/assets/covers/dinner.svg' },
            { title: 'Neon House Party', desc: 'Late-night DJ & drinks.', date: '2026-12-27T22:00:00Z', color: '#ec4899', themeId: 'midnight-disco', cover: '/assets/covers/house-party.svg' },
          ].map((item) => (
            <EventPreview3D
              key={item.title}
              title={item.title}
              description={item.desc}
              startAt={item.date}
              accentColor={item.color}
              coverImage={item.cover}
              href={`/sample?theme=${item.themeId}`}
              actionLabel="Preview"
            />
          ))}
        </div>
      </section>

      {/* How it Works — reuse the compact 3D invitation design */}
      <section aria-label="How Inviteo works" className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8 justify-items-center">
        {[
          {
            step: 1,
            title: 'Design & Publish',
            description: 'Pick a theme, customize fonts and covers, then generate a shareable invitation link.',
            accentColor: '#6d28d9',
            href: '/app/events/new',
            actionLabel: 'Create an invite',
          },
          {
            step: 2,
            title: 'Frictionless RSVP',
            description: 'Guests respond in seconds using the tactile Directional RSVP dial — no app install required.',
            accentColor: '#9a3412',
            href: '/sample#sample-rsvp',
            actionLabel: 'Try RSVP',
          },
          {
            step: 3,
            title: 'Live Event Space',
            description: 'Share Spotify playlists, run polls, reveal directions after RSVP, and collect memories in Google Drive.',
            accentColor: '#3730a3',
            href: '/app',
            actionLabel: 'Open workspace',
          },
        ].map(({ step, ...feature }) => (
          <EventPreview3D key={step} featureStep={step} {...feature} />
        ))}
      </section>
    </div>
  );
}
