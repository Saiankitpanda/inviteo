'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { INVITE_THEMES, InviteThemeConfig } from '@/lib/themes';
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
    </div>
  );
}
