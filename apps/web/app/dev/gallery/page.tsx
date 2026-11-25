'use client';

import React, { useState } from 'react';
import { DirectionalRsvp, RsvpChoice } from '@/components/rsvp/DirectionalRsvp';
import { FeedbackState } from '@/components/feedback/FeedbackState';
import { AnimatedFace } from '@/components/feedback/AnimatedFace';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { Card } from '@/components/ui/Card';

export default function ComponentGalleryPage() {
  const [choice, setChoice] = useState<RsvpChoice | null>(null);

  return (
    <div className="max-w-6xl mx-auto py-8 space-y-10">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">Inviteo V3 Component Gallery</h1>
        <p className="text-sm text-muted">
          Visual QA showcase for all five approved Uiverse design system components.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-bold">1. Directional RSVP Controller V3 (GreyD097)</h2>
          <DirectionalRsvp
            value={choice}
            onChange={setChoice}
            onConfirm={async () => {}}
          />
        </Card>

        <Card className="p-6 space-y-4 text-center">
          <h2 className="text-lg font-bold text-left">2. Animated Face (preet_7613)</h2>
          <AnimatedFace label="Restricted invitation preview" />
          <p className="text-xs text-muted">Used for private, password-gated, or expired invitations.</p>
        </Card>

        <FeedbackState
          variant="loading"
          title="3a. WashingMachine — Loading (Shoh2008)"
          description="Active 3-second spin & shake during async requests."
        />

        <FeedbackState
          variant="network-error"
          title="3b. WashingMachine — Paused Error"
          description="Paused state with real retry action."
          onRetry={() => {}}
        />

        <div className="lg:col-span-2 max-w-sm">
          <h2 className="text-lg font-bold mb-3">4. EventPreview3D Card (Smit-Prajapati)</h2>
          <EventPreview3D
            title="Saturday Rooftop Supper"
            description="Interactive 3D card with 1000px perspective, diagonal grid, and 80px date badge."
            startAt="2026-12-12T19:30:00.000Z"
            href="/app/templates"
            actionLabel="Explore Themes"
          />
        </div>
      </div>
    </div>
  );
}
