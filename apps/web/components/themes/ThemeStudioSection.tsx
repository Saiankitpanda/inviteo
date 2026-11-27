'use client';

import React, { useMemo, useState } from 'react';
import { INVITE_THEMES, STUDIO_THEME_IDS, InviteThemeConfig } from '@/lib/themes';
import { ThemeOrbit } from './ThemeOrbit';
import styles from './ThemeStudioSection.module.css';

const FILTERS: Array<{ id: 'all' | InviteThemeConfig['category']; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'celebration', label: 'Celebration' },
  { id: 'meal', label: 'Meal' },
  { id: 'cultural', label: 'Cultural' },
  { id: 'nightlife', label: 'Nightlife' },
  { id: 'outdoor', label: 'Outdoor' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'night-in', label: 'Night-in' },
];

const STUDIO_THEMES = STUDIO_THEME_IDS.map(
  (id) => INVITE_THEMES.find((theme) => theme.id === id)!,
);

interface ThemeStudioSectionProps {
  headingAs?: 'h1' | 'h2';
  selectedThemeId?: string;
  onSelectTheme?: (theme: InviteThemeConfig) => void;
  /** Full-bleed paper and ink bands. Used on the Theme Studio page. */
  banded?: boolean;
}

export function ThemeStudioSection({
  headingAs = 'h2',
  selectedThemeId,
  onSelectTheme,
  banded = false,
}: ThemeStudioSectionProps) {
  const [category, setCategory] = useState<'all' | InviteThemeConfig['category']>('all');
  const HeadingTag = headingAs;

  const filtered = useMemo(
    () =>
      category === 'all'
        ? STUDIO_THEMES
        : STUDIO_THEMES.filter((theme) => theme.category === category),
    [category],
  );

  const select = (theme: InviteThemeConfig) => {
    onSelectTheme?.(theme);
  };

  return (
    <section
      aria-label="Inviteo Theme Studio"
      className={`${styles.studio} ${banded ? styles.banded : styles.plain}`}
    >
      <div className={styles.paper}>
        <div className={styles.head}>
          <p className={styles.kicker}>10 Curated Themes</p>
          <HeadingTag className={styles.heading}>Inviteo Theme Studio</HeadingTag>
          <p className={styles.sub}>
            Pick a theme as your start. Change the type, the background and the cover in the
            builder.
          </p>
        </div>
        <div className={styles.filters} role="group" aria-label="Theme filters">
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={category === filter.id}
              onClick={() => setCategory(filter.id)}
              className={`${styles.pill} ${category === filter.id ? styles.pillOn : ''}`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.ink}>
        <div className={styles.orbitWrap}>
          <p className={styles.sticker}>Pick one</p>
          <ThemeOrbit
            themes={filtered}
            selectedThemeId={selectedThemeId}
            onPreview={select}
            onUse={select}
            previewHref={
              onSelectTheme ? undefined : (theme) => `/sample?theme=${theme.id}`
            }
            themeUseHref={
              onSelectTheme ? undefined : (theme) => `/app/events/new?template=${theme.id}`
            }
          />
        </div>
      </div>
    </section>
  );
}
