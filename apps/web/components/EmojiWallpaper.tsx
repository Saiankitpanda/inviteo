'use client';

import React from 'react';
import { onlyEmojiTokens } from '@/lib/emojiToken';

interface EmojiWallpaperProps {
  emojis: string[];
  variant?: 'cover' | 'backdrop' | 'card3d';
}

const SLOTS: Array<{ top: string; left: string; size: number; rotate: number; opacity: number }> = [
  { top: '8%', left: '10%', size: 30, rotate: -16, opacity: 0.92 },
  { top: '6%', left: '38%', size: 42, rotate: 12, opacity: 0.95 },
  { top: '12%', left: '68%', size: 26, rotate: -10, opacity: 0.86 },
  { top: '18%', left: '86%', size: 36, rotate: 18, opacity: 0.9 },
  { top: '32%', left: '18%', size: 38, rotate: 14, opacity: 0.92 },
  { top: '28%', left: '52%', size: 24, rotate: -20, opacity: 0.82 },
  { top: '38%', left: '78%', size: 44, rotate: -12, opacity: 0.95 },
  { top: '52%', left: '6%', size: 28, rotate: 22, opacity: 0.85 },
  { top: '56%', left: '34%', size: 44, rotate: -14, opacity: 0.94 },
  { top: '50%', left: '62%', size: 30, rotate: 16, opacity: 0.88 },
  { top: '64%', left: '88%', size: 26, rotate: -18, opacity: 0.84 },
  { top: '74%', left: '14%', size: 40, rotate: -10, opacity: 0.94 },
  { top: '78%', left: '46%', size: 28, rotate: 15, opacity: 0.88 },
  { top: '72%', left: '72%', size: 38, rotate: -22, opacity: 0.92 },
  { top: '88%', left: '28%', size: 24, rotate: 20, opacity: 0.82 },
  { top: '88%', left: '58%', size: 34, rotate: -12, opacity: 0.9 },
];

export function EmojiWallpaper({ emojis: rawEmojis, variant = 'cover' }: EmojiWallpaperProps) {
  const emojis = onlyEmojiTokens(rawEmojis, 12);
  if (emojis.length === 0) return null;

  const scaleFactor = variant === 'card3d' ? 0.72 : 1;
  const baseOpacity = variant === 'backdrop' ? 0.24 : variant === 'card3d' ? 0.42 : 0.92;
  const zIndexClass = variant === 'cover' ? 'z-[2]' : 'z-[1]';
  const visibleSlots = variant === 'card3d' ? SLOTS.slice(0, 10) : SLOTS;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 overflow-hidden ${zIndexClass}`}
    >
      {visibleSlots.map((slot, idx) => {
        const emoji = emojis[idx % emojis.length];
        return (
          <span
            key={`${idx}-${emoji}`}
            className="absolute leading-none"
            style={{
              top: slot.top,
              left: slot.left,
              fontSize: `${Math.round(slot.size * scaleFactor)}px`,
              opacity: Number((slot.opacity * baseOpacity).toFixed(2)),
              transform: `translate(-50%, -50%) rotate(${slot.rotate}deg)`,
              filter: 'drop-shadow(0 6px 12px rgba(15, 23, 42, 0.18))',
            }}
          >
            {emoji}
          </span>
        );
      })}
    </div>
  );
}
