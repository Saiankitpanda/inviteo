'use client';

import React from 'react';
import type { InviteThemeConfig } from '@/lib/themes';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { themeName } from '@/lib/themesHi';
import { previewCardColors } from '@/lib/pastel';
import styles from '@/components/events/EventPreview3D.module.css';

const SAMPLE: Record<string, { month: string; day: string; line: string }> = {
  dinner: { month: 'Dec', day: '6', line: 'Table for eight' },
  birthday: { month: 'Dec', day: '12', line: 'Stay the night' },
  'house-party': { month: 'Dec', day: '27', line: 'The playlist is on' },
  festival: { month: 'Dec', day: '14', line: 'Dancing after dark' },
  wedding: { month: 'Jan', day: '4', line: 'Half past six' },
  'garden-brunch': { month: 'Dec', day: '8', line: 'Come hungry' },
  'beach-bonfire': { month: 'Dec', day: '20', line: 'After sunset' },
  meetup: { month: 'Dec', day: '6', line: 'The usual spot' },
  graduation: { month: 'Dec', day: '18', line: 'Bring a game' },
  'studio-loft': { month: 'Dec', day: '11', line: 'Doors at six' },
  'birthday-party': { month: 'Dec', day: '9', line: 'Cake at four' },
  'welcome-home': { month: 'Dec', day: '21', line: 'The door is open' },
  'christmas-party': { month: 'Dec', day: '25', line: 'Lights on' },
};

const MONTHS_HI: Record<string, string> = { Dec: 'दिस॰', Jan: 'जन॰' };

const LINES_HI: Record<string, string> = {
  dinner: 'आठ लोगों की टेबल',
  birthday: 'रात यहीं रुकना',
  'house-party': 'प्लेलिस्ट चालू है',
  festival: 'शाम ढलते ही नाच-गाना',
  wedding: 'साढ़े छह बजे',
  'garden-brunch': 'भूखे आना',
  'beach-bonfire': 'सूरज ढलने के बाद',
  meetup: 'वही पुरानी जगह',
  graduation: 'कोई गेम लेते आना',
  'studio-loft': 'छह बजे से एंट्री',
  'birthday-party': 'चार बजे केक',
  'welcome-home': 'दरवाज़ा खुला है',
  'christmas-party': 'लाइटें जला दो',
};

export function ThemePreviewCard({ theme }: { theme: InviteThemeConfig }) {
  const { locale, tr } = useAppTheme();
  const base = SAMPLE[theme.id] ?? { month: 'Dec', day: '6', line: theme.category };
  const sample =
    locale === 'hi'
      ? {
          ...base,
          month: MONTHS_HI[base.month] ?? base.month,
          line: LINES_HI[theme.id] ?? base.line,
        }
      : base;
  const { fill, fg } = previewCardColors(theme.colors.primary, {
    badge: theme.colors.badgeBg,
    text: theme.colors.onPrimary,
  });
  const barEffect = theme.defaultEffect && theme.defaultEffect !== 'none' ? theme.defaultEffect : 'stripes';

  return (
    <div
      className={`${styles.previewShell} ${styles.fillShell}`}
      style={{ '--event-card-bg': fill, '--event-card-fg': fg } as React.CSSProperties}
    >
      <div className={styles.previewCard}>
        <div className={styles.surface} aria-hidden="true">
          <div className={styles.topBar} data-effect={barEffect} />
        </div>
        <div className={styles.previewDate} aria-hidden="true">
          <span className={styles.month}>{sample.month}</span>
          <span className={styles.day}>{sample.day}</span>
        </div>
        <div className={styles.previewContent}>
          <span className={styles.previewTitle}>{themeName(theme, locale)}</span>
          <p className={styles.previewDescription}>{sample.line}</p>
          <p className={styles.previewMeta}>{tr('Invite preview', 'निमंत्रण पूर्वावलोकन')}</p>
        </div>
      </div>
    </div>
  );
}
