'use client';

import React, { useState } from 'react';
import { INVITE_THEMES, InviteThemeConfig } from '@/lib/themes';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { Sparkles } from 'lucide-react';

const CATEGORIES: Array<'all' | InviteThemeConfig['category']> = [
  'all',
  'celebration',
  'editorial',
  'cultural',
  'nightlife',
  'outdoor',
  'minimal',
];

interface ThemeStudioSectionProps {
  headingAs?: 'h1' | 'h2';
  selectedThemeId?: string;
  onSelectTheme?: (theme: InviteThemeConfig) => void;
}

export function ThemeStudioSection({
  headingAs = 'h2',
  selectedThemeId,
  onSelectTheme,
}: ThemeStudioSectionProps) {
  const [category, setCategory] = useState<'all' | InviteThemeConfig['category']>('all');

  const filtered =
    category === 'all'
      ? INVITE_THEMES
      : INVITE_THEMES.filter((t) => t.category === category);

  const HeadingTag = headingAs;

  return (
    <section aria-label="Inviteo Theme Studio" className="max-w-6xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          20 Curated Themes
        </div>
        <HeadingTag className="text-3xl font-serif font-bold text-foreground">
          Inviteo Theme Studio
        </HeadingTag>
        <p className="text-sm text-muted">
          Pick any 3D theme as your starting point — customize fonts, background effects, and covers in the builder.
        </p>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2">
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

      {/* 3D Theme Cards Grid — exact same alignment as Curated Design Themes */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 justify-items-center">
        {filtered.map((tmpl, idx) => {
          const isSelected = selectedThemeId === tmpl.id;
          return (
            <EventPreview3D
              key={tmpl.id}
              title={tmpl.name}
              description={`${tmpl.category} • ${tmpl.defaultEffect}`}
              badgeTop="THEME"
              badgeBottom={String(idx + 1).padStart(2, '0')}
              accentColor={tmpl.colors.primary}
              textColor={tmpl.colors.onPrimary}
              href={`/app/events/new?template=${tmpl.id}`}
              onSelect={onSelectTheme ? () => onSelectTheme(tmpl) : undefined}
              selected={isSelected}
              actionLabel={isSelected ? 'Selected ✓' : 'Use Theme'}
            />
          );
        })}
      </div>
    </section>
  );
}
