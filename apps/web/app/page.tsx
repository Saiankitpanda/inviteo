'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { HomeDemoAnimation } from '@/components/HomeDemoAnimation';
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

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {[
            { title: 'Birthday Soirée', cover: '/assets/covers/birthday.svg' },
            { title: 'Wedding & Reception', cover: '/assets/covers/wedding.svg' },
            { title: 'Intimate Dinner', cover: '/assets/covers/dinner.svg' },
            { title: 'House Party', cover: '/assets/covers/house-party.svg' },
          ].map((item) => (
            <div
              key={item.title}
              className="group rounded-2xl overflow-hidden border border-border bg-surface/40 hover:shadow-2xl transition-all duration-300"
            >
              <div className="aspect-[4/5] overflow-hidden relative">
                <img
                  src={item.cover}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-black/20" />
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-sm font-semibold text-foreground font-serif">{item.title}</h3>
                </div>
              </div>
            </div>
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
