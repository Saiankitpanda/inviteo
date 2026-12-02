import React from 'react';
import type { InviteThemeConfig } from '@/lib/themes';
import { inkOnPastel, toPastel } from '@/lib/pastel';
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

export function ThemePreviewCard({ theme }: { theme: InviteThemeConfig }) {
  const sample = SAMPLE[theme.id] ?? { month: 'Dec', day: '6', line: theme.category };
  const fill = toPastel(theme.colors.primary);
  const ink = inkOnPastel(fill);

  return (
    <div className={styles.shell}>
      <article className={styles.card} style={{ color: ink }}>
        <div className={styles.surface} style={{ backgroundColor: fill }} aria-hidden="true">
          <div className={styles.top} />
        </div>
        <p className={styles.chip}>
          <span>{sample.month}</span>
          <b>{sample.day}</b>
        </p>
        <div className={styles.body}>
          <p className={styles.kicker}>{theme.category}</p>
          <p className={styles.title}>{theme.name}</p>
          <p className={styles.line}>{sample.line}</p>
        </div>
      </article>
    </div>
  );
}
