import React from 'react';
import type { InviteThemeConfig } from '@/lib/themes';
import styles from './ThemePreviewCard.module.css';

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

function chipInk(hex: string, fallback: string): string {
  const raw = hex.replace('#', '');
  if (raw.length !== 6) return fallback;
  const r = Number.parseInt(raw.slice(0, 2), 16);
  const g = Number.parseInt(raw.slice(2, 4), 16);
  const b = Number.parseInt(raw.slice(4, 6), 16);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.72 ? fallback : hex;
}

export function ThemePreviewCard({ theme }: { theme: InviteThemeConfig }) {
  const sample = SAMPLE[theme.id] ?? { month: 'Dec', day: '6', line: theme.category };
  const ink = theme.colors.onPrimary;

  return (
    <div
      className={styles.shell}
      style={
        {
          '--card-solid': theme.colors.primary,
          '--card-ink': ink,
          '--chip-ink': chipInk(theme.colors.primary, ink),
        } as React.CSSProperties
      }
    >
      <div className={styles.card}>
        <div className={styles.top} aria-hidden="true" />
        <p className={styles.chip}>
          <span>{sample.month}</span>
          <b>{sample.day}</b>
        </p>
        <div className={styles.body}>
          <p className={styles.kicker}>{theme.category}</p>
          <p className={styles.title}>{theme.name}</p>
          <p className={styles.line}>{sample.line}</p>
        </div>
      </div>
    </div>
  );
}
