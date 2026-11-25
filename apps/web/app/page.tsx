'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { HomeDemoAnimation } from '@/components/HomeDemoAnimation';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { Sparkles, Calendar, Users, ArrowRight } from 'lucide-react';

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
              Explore 20+ Themes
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
            { title: 'Birthday Soirée', desc: 'Confetti, music & cake.', date: '2026-12-05T19:00:00Z', color: '#6d28d9' },
            { title: 'Sangeet & Wedding', desc: 'Ivory, gold & celebrations.', date: '2026-12-14T18:30:00Z', color: '#9a6b2f' },
            { title: 'Candlelit Dinner', desc: 'Intimate supper club.', date: '2026-12-20T20:00:00Z', color: '#e07a5f' },
            { title: 'Neon House Party', desc: 'Late-night DJ & drinks.', date: '2026-12-27T22:00:00Z', color: '#ec4899' },
          ].map((item) => (
            <EventPreview3D
              key={item.title}
              title={item.title}
              description={item.desc}
              startAt={item.date}
              accentColor={item.color}
              href="/sample"
              actionLabel="Preview"
            />
          ))}
        </div>
      </section>

      {/* How it Works / Core Pillars */}
      <section className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="text-center p-8 space-y-4">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold font-serif text-foreground">1. Design & Publish</h3>
          <p className="text-xs text-muted leading-relaxed">
            Choose a theme, add event details, set capacity rules, and generate an opaque, shareable invitation link.
          </p>
        </Card>

        <Card className="text-center p-8 space-y-4">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold font-serif text-foreground">2. Frictionless RSVP</h3>
          <p className="text-xs text-muted leading-relaxed">
            Guests respond instantly from any device without installing apps or enduring complex sign-up hurdles.
          </p>
        </Card>

        <Card className="text-center p-8 space-y-4">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold font-serif text-foreground">3. Live Event Space</h3>
          <p className="text-xs text-muted leading-relaxed">
            Post host announcements, run interactive polls, share location directions, and keep excitement alive.
          </p>
        </Card>
      </section>
    </div>
  );
}
