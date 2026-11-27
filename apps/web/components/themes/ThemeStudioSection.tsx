'use client';

import React, { useMemo, useState } from 'react';
import { INVITE_THEMES, STUDIO_THEME_IDS, InviteThemeConfig } from '@/lib/themes';
import { ThemeOrbit } from './ThemeOrbit';
import styles from './ThemeStudioSection.module.css';

const CATEGORIES: Array<'all' | InviteThemeConfig['category']> = [
  'all',
  'celebration',
  'editorial',
  'cultural',
  'nightlife',
  'outdoor',
  'minimal',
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
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
              className={`${styles.pill} ${category === cat ? styles.pillOn : ''}`}
            >
              {cat}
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
