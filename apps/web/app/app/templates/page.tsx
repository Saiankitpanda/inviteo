'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { INVITE_THEMES, InviteThemeConfig } from '@/lib/themes';
import { DirectionalRsvp, RsvpChoice } from '@/components/rsvp/DirectionalRsvp';
import { ArrowRight, Sparkles } from 'lucide-react';

const CATEGORIES: Array<'all' | InviteThemeConfig['category']> = [
  'all',
  'celebration',
  'editorial',
  'cultural',
  'nightlife',
  'outdoor',
  'minimal',
];

export default function TemplatesPage() {
  const [category, setCategory] = useState<'all' | InviteThemeConfig['category']>('all');
  const [demoChoice, setDemoChoice] = useState<RsvpChoice | null>(null);
  const [demoThemeId, setDemoThemeId] = useState<string>('birthday');
  const [demoConfirmed, setDemoConfirmed] = useState<string | null>(null);

  const demoTheme = INVITE_THEMES.find((t) => t.id === demoThemeId) || INVITE_THEMES[0];

  const filtered =
    category === 'all'
      ? INVITE_THEMES
      : INVITE_THEMES.filter((t) => t.category === category);

  return (
    <div className="max-w-7xl mx-auto py-6 sm:py-8 space-y-6 sm:space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          20 Curated Themes
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-foreground">
          Inviteo Theme Studio
        </h1>
        <p className="text-sm text-muted">
          Pick any theme as your starting point — customize fonts, background effects, and covers in the builder.
        </p>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`shrink-0 px-4 py-2 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold capitalize border transition-colors ${
              category === cat
                ? 'bg-primary text-white border-primary'
                : 'bg-surface border-border text-muted hover:text-foreground'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {filtered.map((tmpl) => (
          <Card
            key={tmpl.id}
            className="p-0 overflow-hidden flex flex-col justify-between group"
            style={{
              borderColor: tmpl.colors.border,
            }}
          >
            <div>
              <div className="aspect-[4/3] w-full overflow-hidden relative" style={{ backgroundColor: tmpl.colors.canvas }}>
                <img
                  src={tmpl.coverPath}
                  alt={tmpl.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span
                  className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize"
                  style={{
                    backgroundColor: tmpl.colors.surface,
                    color: tmpl.colors.text,
                  }}
                >
                  {tmpl.category}
                </span>
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-foreground">{tmpl.name}</h3>
                  <span
                    className="w-4 h-4 rounded-full border shrink-0"
                    style={{ backgroundColor: tmpl.colors.primary, borderColor: tmpl.colors.border }}
                    title={tmpl.colors.primary}
                  />
                </div>
                <p className="text-xs text-muted">
                  Effect: {tmpl.defaultEffect} • Buttons: {tmpl.buttonStyle}
                </p>
              </div>
            </div>
            <div className="p-4 pt-0">
              <Link href={`/app/events/new?template=${tmpl.id}`}>
                <Button variant="primary" size="sm" className="w-full min-h-[44px]">
                  Use Theme
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>

      {/* Interactive Theme-Adaptive RSVP Controller V3 Showcase */}
      <Card
        className="p-6 sm:p-8 space-y-4"
        style={{
          backgroundColor: demoTheme.colors.canvas,
          color: demoTheme.colors.text,
          borderColor: demoTheme.colors.border,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-serif font-bold">Directional RSVP Controller V3 (Theme-Adaptive Preview)</h2>
            <p className="text-xs opacity-80">
              Try hovering, clicking, or using keyboard arrows (Up: Going, Left: Not Going, Right: Maybe, Down: Confirm).
            </p>
          </div>
          <select
            value={demoThemeId}
            onChange={(e) => setDemoThemeId(e.target.value)}
            aria-label="Preview RSVP controller with theme"
            className="min-h-[44px] px-3 rounded-xl border text-xs font-semibold"
            style={{
              backgroundColor: demoTheme.colors.surface,
              color: demoTheme.colors.text,
              borderColor: demoTheme.colors.border,
            }}
          >
            {INVITE_THEMES.map((t) => (
              <option key={t.id} value={t.id}>
                Theme: {t.name}
              </option>
            ))}
          </select>
        </div>

        <DirectionalRsvp
          value={demoChoice}
          onChange={(c) => {
            setDemoChoice(c);
            setDemoConfirmed(null);
          }}
          onConfirm={(c) => setDemoConfirmed(`Preview confirmed: ${c.toUpperCase()}`)}
          accentColor={demoTheme.colors.primary}
        />

        {demoConfirmed && (
          <p className="text-center text-xs font-bold" style={{ color: demoTheme.colors.primary }}>
            {demoConfirmed}
          </p>
        )}
      </Card>
    </div>
  );
}
