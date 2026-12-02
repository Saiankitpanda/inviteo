'use client';

import React, { useMemo, useState } from 'react';
import { INVITE_THEMES, STUDIO_THEME_IDS, InviteThemeConfig } from '@/lib/themes';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { THEME_CATEGORIES_HI } from '@/lib/themesHi';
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
  const { locale, tr } = useAppTheme();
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
      aria-label={tr('Inviteo Theme Studio', 'inviteo थीम स्टूडियो')}
      className={`${styles.studio} ${banded ? styles.banded : styles.plain}`}
    >
      <div className={styles.paper}>
        <div className={styles.head}>
          <p className={styles.kicker}>{tr('13 Curated Themes', '13 चुनिंदा थीम')}</p>
          <HeadingTag className={styles.heading}>{tr('Inviteo Theme Studio', 'inviteo थीम स्टूडियो')}</HeadingTag>
          <p className={styles.sub}>
            {tr(
              'Pick a theme as your start. Change the type, the background and the cover in the builder.',
              'शुरुआत के लिए एक थीम चुनें। फ़ॉन्ट, बैकग्राउंड और कवर बिल्डर में बदल सकते हैं।',
            )}
          </p>
        </div>
        <div className={styles.filters} role="group" aria-label={tr('Theme filters', 'थीम फ़िल्टर')}>
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={category === filter.id}
              onClick={() => setCategory(filter.id)}
              className={`${styles.pill} ${category === filter.id ? styles.pillOn : ''}`}
            >
              {locale === 'hi' ? (filter.id === 'all' ? 'सभी' : THEME_CATEGORIES_HI[filter.id]) : filter.label}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.ink}>
        <div className={styles.orbitWrap}>
          <p className={styles.sticker}>{tr('Pick one', 'एक चुनें')}</p>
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
