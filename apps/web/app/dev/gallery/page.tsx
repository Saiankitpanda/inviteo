'use client';

import React, { useState } from 'react';
import { DirectionalRsvp, RsvpChoice } from '@/components/rsvp/DirectionalRsvp';
import { FeedbackState } from '@/components/feedback/FeedbackState';
import { AnimatedFace } from '@/components/feedback/AnimatedFace';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { Card } from '@/components/ui/Card';

const GALLERY_CARDS = [
  {
    title: 'Saturday Rooftop Supper',
    description: 'Golden hour drinks, wood-fired pizzas & live acoustic sets.',
    startAt: '2026-12-12T19:30:00.000Z',
    hostName: 'Arjun',
    accentColor: '#e11d48',
    href: '/sample',
  },
  {
    title: 'Midnight Vinyl House Party',
    description: 'Spinning house & Bollywood disco classics until late.',
    startAt: '2026-12-19T22:00:00.000Z',
    hostName: 'Riya',
    accentColor: '#6d28d9',
    href: '/sample',
  },
  {
    title: 'Meera & Kabir Sangeet',
    description: 'Folk music, dancing, and dinner under the stars.',
    startAt: '2026-12-26T18:30:00.000Z',
    hostName: 'Meera',
    accentColor: '#9a6b2f',
    href: '/sample',
  },
  {
    title: 'Goa Sunset Bonfire',
    description: 'Barefoot by the waves with grilled skewers & guitars.',
    startAt: '2027-01-02T17:30:00.000Z',
    hostName: 'Kabir',
    accentColor: '#0e7490',
    href: '/sample',
  },
];

export default function ComponentGalleryPage() {
  const [choice, setChoice] = useState<RsvpChoice | null>(null);

  return (
    <div className="max-w-6xl mx-auto py-8 space-y-10">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">Inviteo V4 Component Gallery</h1>
        <p className="text-sm text-muted">
          Development QA showcase for all five approved Uiverse components and states.
        </p>
      </div>

      {/* 1. Directional RSVP Controller V3 */}
      <Card className="p-6 space-y-6">
        <h2 className="text-lg font-bold">1. Directional RSVP Controller V3 (GreyD097) — All States</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2 text-center">
            <p className="text-xs font-semibold text-muted uppercase">Interactive (Initial Null)</p>
            <DirectionalRsvp value={choice} onChange={setChoice} onConfirm={async () => {}} />
          </div>
          <div className="space-y-2 text-center">
            <p className="text-xs font-semibold text-muted uppercase">Up: Going</p>
            <DirectionalRsvp value="going" onChange={() => {}} onConfirm={async () => {}} />
          </div>
          <div className="space-y-2 text-center">
            <p className="text-xs font-semibold text-muted uppercase">Left: Not Going</p>
            <DirectionalRsvp value="declined" onChange={() => {}} onConfirm={async () => {}} />
          </div>
          <div className="space-y-2 text-center">
            <p className="text-xs font-semibold text-muted uppercase">Right: Maybe + Error</p>
            <DirectionalRsvp
              value="maybe"
              error="Network timeout"
              onChange={() => {}}
              onConfirm={async () => {}}
            />
          </div>
        </div>
      </Card>

      {/* 2. Compact 3D Invitation Cards (Smit-Prajapati) */}
      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-bold">2. Compact 3D Invitation Cards (Smit-Prajapati — 180–220px Desktop / 144–168px Mobile)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 justify-items-center">
          {GALLERY_CARDS.map((c) => (
            <EventPreview3D
              key={c.title}
              title={c.title}
              description={c.description}
              startAt={c.startAt}
              hostName={c.hostName}
              accentColor={c.accentColor}
              href={c.href}
              actionLabel="Open"
            />
          ))}
        </div>
      </Card>

      {/* 3. WashingMachine Variants + 4. AnimatedFace */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <FeedbackState
          variant="loading"
          title="Loading"
          description="Active 3s spin & shake."
        />
        <FeedbackState
          variant="empty"
          title="Empty State"
          description="Paused with Create CTA."
          actionHref="/app/events/new"
          actionLabel="Create Event"
        />
        <FeedbackState
          variant="network-error"
          title="Network Error"
          description="Paused with Retry action."
          onRetry={() => {}}
        />
        <Card className="p-6 space-y-3 text-center">
          <h3 className="text-base font-bold">Animated Face</h3>
          <AnimatedFace label="Restricted invitation preview" />
          <p className="text-xs text-muted">Private / restricted / expired invite state.</p>
        </Card>
      </div>
    </div>
  );
}
