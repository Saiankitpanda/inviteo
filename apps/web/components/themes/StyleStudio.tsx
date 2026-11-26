'use client';

import React, { useState } from 'react';
import {
  BACKGROUND_EFFECTS,
  FONT_OPTIONS,
  BackgroundEffectId,
  FontOptionId,
} from '@/lib/themes';

const EFFECT_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'trending', label: '🔥 Trending' },
  { id: 'seasonal', label: '🎁 Seasonal' },
  { id: 'classic', label: 'Classic' },
  { id: 'fun', label: 'Fun' },
] as const;

export function FontPicker({
  value,
  onChange,
  previewTitle,
}: {
  value: FontOptionId;
  onChange: (id: FontOptionId) => void;
  previewTitle?: string;
}) {
  return (
    <div className="space-y-3">
      <p
        className="text-2xl sm:text-3xl font-bold text-foreground leading-tight break-words"
        style={{ fontFamily: FONT_OPTIONS.find((f) => f.id === value)?.displayFont }}
        aria-live="polite"
      >
        {previewTitle?.trim() || 'Pasta night at my place!'}
      </p>
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin">
        {FONT_OPTIONS.filter((f) =>
          ['classic', 'serif-luxe', 'fancy', 'mono-studio', 'editorial', 'elegant', 'playful'].includes(f.id)
        ).map((font) => {
          const selected = font.id === value;
          return (
            <button
              key={font.id}
              type="button"
              onClick={() => onChange(font.id)}
              aria-pressed={selected}
              className={`shrink-0 min-h-[44px] px-3.5 rounded-full border text-sm transition-all ${
                selected
                  ? 'bg-foreground text-background border-foreground shadow-sm'
                  : 'bg-black/5 dark:bg-white/5 border-border text-foreground hover:border-primary/50'
              }`}
              style={{
                fontFamily: font.displayFont,
                textTransform: font.id === 'elegant' ? 'uppercase' : undefined,
                letterSpacing: font.id === 'elegant' ? '0.06em' : undefined,
              }}
            >
              {font.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function EffectPicker({
  value,
  onChange,
}: {
  value: BackgroundEffectId;
  onChange: (id: BackgroundEffectId) => void;
}) {
  const [filter, setFilter] = useState<(typeof EFFECT_FILTERS)[number]['id']>('all');
  const visible =
    filter === 'all'
      ? BACKGROUND_EFFECTS
      : BACKGROUND_EFFECTS.filter((ef) => ef.category === filter);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground">Effect</h3>
        <span className="text-[11px] text-muted">Full-screen motion · kept on save/publish</span>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {EFFECT_FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={`shrink-0 min-h-[36px] px-3 rounded-full text-xs font-semibold border transition-colors ${
              filter === item.id
                ? 'bg-foreground text-background border-foreground'
                : 'border-border text-muted hover:text-foreground'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
        {visible.map((ef) => {
          const selected = ef.id === value;
          return (
            <button
              key={ef.id}
              type="button"
              onClick={() => onChange(ef.id)}
              aria-pressed={selected}
              title={`${ef.label} — ${ef.description}`}
              className={`aspect-square rounded-full border-2 flex flex-col items-center justify-center gap-0.5 transition-all ${
                selected
                  ? 'border-foreground scale-105 shadow-md'
                  : 'border-border bg-black/5 dark:bg-white/5 hover:border-primary/40'
              }`}
            >
              <span className="text-xl leading-none" aria-hidden="true">
                {ef.emoji}
              </span>
              <span className="text-[9px] font-semibold text-muted px-1 truncate max-w-full">
                {ef.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
