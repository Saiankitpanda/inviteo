'use client';

import React, { useState } from 'react';
import {
  BACKGROUND_EFFECTS,
  FONT_OPTIONS,
  BackgroundEffectId,
  FontOptionId,
} from '@/lib/themes';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { effectText, fontLabel } from '@/lib/themesHi';

const EFFECT_FILTERS = [
  { id: 'all', label: 'All', labelHi: 'सभी' },
  { id: 'trending', label: '🔥 Trending', labelHi: '🔥 ट्रेंडिंग' },
  { id: 'seasonal', label: '🎁 Seasonal', labelHi: '🎁 मौसमी' },
  { id: 'classic', label: 'Classic', labelHi: 'क्लासिक' },
  { id: 'fun', label: 'Fun', labelHi: 'मज़ेदार' },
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
  const { locale, tr } = useAppTheme();
  return (
    <div className="space-y-3">
      <p
        className="text-2xl sm:text-3xl font-bold text-foreground leading-tight break-words"
        style={{ fontFamily: FONT_OPTIONS.find((f) => f.id === value)?.displayFont }}
        aria-live="polite"
      >
        {previewTitle?.trim() || tr('Pasta night at my place!', 'मेरे घर पर पास्ता नाइट!')}
      </p>
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin">
        {FONT_OPTIONS.map((font) => {
          const selected = font.id === value;
          return (
            <button
              key={font.id}
              type="button"
              onClick={() => onChange(font.id)}
              aria-pressed={selected}
              aria-label={fontLabel(font, locale)}
              className={`shrink-0 min-h-[44px] px-3.5 rounded-full border text-lg transition-all ${
                selected
                  ? 'bg-foreground text-background border-foreground shadow-sm'
                  : 'bg-black/5 dark:bg-white/5 border-border text-foreground hover:border-primary/50'
              }`}
              style={{ fontFamily: font.displayFont }}
            >
              {font.sample}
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
  const { locale, tr } = useAppTheme();
  const [filter, setFilter] = useState<(typeof EFFECT_FILTERS)[number]['id']>('all');
  const visible =
    filter === 'all'
      ? BACKGROUND_EFFECTS
      : BACKGROUND_EFFECTS.filter((ef) => ef.category === filter);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground">{tr('Effect', 'इफ़ेक्ट')}</h3>
        <span className="text-[11px] text-muted">
          {tr(
            'Full-screen motion · kept on save/publish',
            'पूरी स्क्रीन पर एनिमेशन · सेव या पब्लिश करने पर बना रहेगा',
          )}
        </span>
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
            {locale === 'hi' ? item.labelHi : item.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
        {visible.map((ef) => {
          const selected = ef.id === value;
          const text = effectText(ef, locale);
          return (
            <button
              key={ef.id}
              type="button"
              onClick={() => onChange(ef.id)}
              aria-pressed={selected}
              title={`${text.label} — ${text.description}`}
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
                {text.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
