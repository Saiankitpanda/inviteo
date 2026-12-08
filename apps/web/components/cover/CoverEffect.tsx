'use client';

import React from 'react';
import type { BackgroundEffectId } from '@/lib/themes';
import styles from '@/components/InviteCardRenderer.module.css';

const CONFETTI_COLORS = ['#ffffff', '#F6E3A4', '#C9D6F8', '#E4D4F7', '#C5EDD8', '#F6CFAE', '#B7E0F5', '#ffffff'];
const HEART_COLORS = ['#ffffff', '#ff5a7a', '#ffd0dc', '#ffffff', '#ff8fa3'];
const BALLOON_COLORS = ['#ff5a7a', '#F6E3A4', '#7ec8f2', '#ffffff', '#c4b5fd', '#ffb4a2'];

function pieceStyle(index: number, count: number) {
  const drift = (index % 2 === 0 ? 1 : -1) * (16 + (index % 7) * 9);
  return {
    left: `${(index * 53 + (index % 4) * 11) % 94}%`,
    animationDelay: `${-((index * 0.47) % 6)}s`,
    animationDuration: `${3.6 + (index % count) * 0.42}s`,
    ['--drift' as string]: `${drift}px`,
    ['--spin' as string]: `${120 + (index % 8) * 50}deg`,
  };
}

const SPARKLES = [
  { left: '6%', top: '8%', size: 52 },
  { left: '74%', top: '2%', size: 96 },
  { left: '16%', top: '30%', size: 64 },
  { left: '46%', top: '40%', size: 74 },
  { left: '68%', top: '58%', size: 112 },
  { left: '10%', top: '68%', size: 42 },
  { left: '86%', top: '24%', size: 38 },
  { left: '54%', top: '14%', size: 30 },
];

function Sparkle({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="none" stroke="white" strokeOpacity="0.4" strokeWidth="2.2" />
      <path d="M38 50q12 -3 12 -12q3 12 12 12q-12 3 -12 12q-3 -12 -12 -12" fill="white" opacity="0.78" />
    </svg>
  );
}

/** The same cover treatment the create-invite preview draws. */
export function CoverEffect({
  effect,
  primary,
}: {
  effect: BackgroundEffectId | '';
  primary: string;
}) {
  if (effect === 'gingham') return <div aria-hidden="true" className={styles.gingham} />;
  if (effect === 'stripes') return <div aria-hidden="true" className={styles.stripes} />;
  if (effect === 'starfield') {
    return (
      <div aria-hidden="true" className={styles.effectLayer}>
        {SPARKLES.map((spark) => (
          <span key={`${spark.left}-${spark.top}`} className={styles.sparkle} style={{ left: spark.left, top: spark.top }}>
            <Sparkle size={spark.size} />
          </span>
        ))}
      </div>
    );
  }
  if (!effect || effect === 'none' || effect === 'aurora' || effect === 'grain' || effect === 'shimmer') {
    return null;
  }
  return (
    <div aria-hidden="true" className={`${styles.effectLayer} motion-reduce:hidden`}>
      {effect === 'orbs' && (
        <>
          <span className={styles.orb} style={{ backgroundColor: primary, width: 180, height: 180, top: -30, right: -20 }} />
          <span className={styles.orb} style={{ backgroundColor: '#ffffff', width: 140, height: 140, bottom: 20, left: -24, opacity: 0.35 }} />
          <span className={styles.orb} style={{ backgroundColor: primary, width: 120, height: 120, top: '38%', left: '34%' }} />
        </>
      )}
      {effect === 'confetti' &&
        Array.from({ length: 26 }, (_, i) => (
          <span
            key={i}
            className={styles.confetti}
            style={{
              ...pieceStyle(i, 6),
              width: 6 + (i % 4) * 3,
              height: i % 3 === 0 ? 6 + (i % 4) * 3 : 10 + (i % 3) * 4,
              backgroundColor: i % 9 === 0 ? primary : CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              borderRadius: i % 6 === 0 ? 999 : 1,
            }}
          />
        ))}
      {effect === 'hearts' &&
        Array.from({ length: 12 }, (_, i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className={styles.floater}
            style={{ ...pieceStyle(i + 3, 5), width: 16 + (i % 3) * 6, height: 16 + (i % 3) * 6 }}
          >
            <path
              fill={i % 4 === 0 ? primary : HEART_COLORS[i % HEART_COLORS.length]}
              d="M12 21s-6.7-4.35-9.33-8.2C.55 10.1 1.15 6.4 4.2 5.05 6.35 4.1 8.5 4.75 12 8.1c3.5-3.35 5.65-4 7.8-3.05 3.05 1.35 3.65 5.05 1.53 7.75C18.7 16.65 12 21 12 21z"
            />
          </svg>
        ))}
      {effect === 'balloons' &&
        Array.from({ length: 9 }, (_, i) => (
          <span key={i} className={styles.balloon} style={pieceStyle(i + 2, 5)}>
            <span
              className={styles.balloonBody}
              style={{ backgroundColor: i % 5 === 0 ? primary : BALLOON_COLORS[i % BALLOON_COLORS.length], width: 18 + (i % 3) * 6, height: 24 + (i % 3) * 7 }}
            />
            <span className={styles.balloonString} />
          </span>
        ))}
    </div>
  );
}
