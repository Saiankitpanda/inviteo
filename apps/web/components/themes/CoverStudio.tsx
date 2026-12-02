'use client';

import React, { useMemo, useState } from 'react';
import { Crop, Pencil, Sparkles, Type } from 'lucide-react';
import {
  BACKGROUND_EFFECTS,
  FONT_OPTIONS,
  BackgroundEffectId,
  FontOptionId,
  getFontById,
} from '@/lib/themes';
import { EffectPicker } from '@/components/themes/StyleStudio';
import { useAppTheme } from '@/lib/context/ThemeContext';
import styles from './CoverStudio.module.css';

/** Curated font rail order matching the inspiration UI. */
const FONT_RAIL: FontOptionId[] = [
  'classic',
  'fancy',
  'playful',
  'elegant',
  'editorial',
  'modern',
  'spray',
  'doodle',
  'serif-luxe',
  'mono-studio',
  'clean-sans',
];

const EFFECT_GLYPHS: Record<BackgroundEffectId, string[]> = {
  none: [],
  aurora: ['✨', '💫', '✨', '🌟', '✨', '💫', '✦', '✧', '✨', '🌟', '💫', '✦'],
  orbs: ['🫧', '⚪', '🫧', '⚪', '🫧', '⚪', '🫧', '⚪', '🫧', '⚪'],
  starfield: ['✦', '✧', '✦', '✧', '✦', '✧', '✦', '✧', '✦', '✧', '✦', '✧'],
  shimmer: ['✧', '✦', '✧', '✧', '✧', '✦', '✧', '✧', '✧', '✦'],
  grain: ['·', '•', '·', '•', '·', '•', '·', '•', '·', '•'],
  confetti: ['🎊', '🎉', '✨', '🎊', '🎉', '✨', '🎊', '🎉', '✨', '🎊', '🎉', '✨', '🎊', '🎉'],
  hearts: ['💕', '💗', '💖', '💕', '💗', '💖', '💞', '💓', '💕', '💗', '💖', '💞'],
  balloons: ['🎈', '🏀', '🎈', '🎾', '🎈', '⚽', '🎈', '🏀', '🎈', '🎾', '🎈', '⚽', '🏀', '🎈'],
  gingham: [],
  stripes: [],
};

type StudioTab = 'cover' | 'effect' | 'font';

export function CoverStudio({
  title,
  onTitleChange,
  fontId,
  onFontChange,
  effectId,
  onEffectChange,
  coverSrc,
  onEditCover,
}: {
  title: string;
  onTitleChange: (value: string) => void;
  fontId: FontOptionId;
  onFontChange: (id: FontOptionId) => void;
  effectId: BackgroundEffectId;
  onEffectChange: (id: BackgroundEffectId) => void;
  coverSrc: string;
  onEditCover: () => void;
}) {
  const { tr } = useAppTheme();
  const [tab, setTab] = useState<StudioTab>('font');
  const font = getFontById(fontId);
  const particles = useMemo(() => {
    const glyphs = EFFECT_GLYPHS[effectId] || [];
    return glyphs.map((glyph, i) => ({ glyph, i }));
  }, [effectId]);

  const railFonts = FONT_RAIL.map((id) => FONT_OPTIONS.find((f) => f.id === id)!).filter(Boolean);

  return (
    <section className={styles.stage} aria-label={tr('Cover studio', 'कवर स्टूडियो')} data-effect={effectId}>
      {effectId !== 'none' && (
        <div className={`${styles.fxLayer} ${styles.fxFull}`} aria-hidden="true">
          {particles.map(({ glyph, i }) =>
            effectId === 'confetti' && i % 2 === 0 ? (
              <span
                key={i}
                className={`${styles.fxParticle} ${styles.fxDot}`}
                style={{ ['--i' as string]: String(i) }}
              />
            ) : (
              <span key={i} className={styles.fxParticle} style={{ ['--i' as string]: String(i) }}>
                {glyph}
              </span>
            )
          )}
        </div>
      )}

      <div className={styles.glass}>
        <input
          className={styles.titleInput}
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder={tr('Untitled Event', 'बिना नाम का इवेंट')}
          aria-label={tr('Event title', 'इवेंट का शीर्षक')}
          style={{ fontFamily: font.displayFont }}
        />
        {(tab === 'font' || tab === 'cover') && (
          <div className={styles.fontRail} role="listbox" aria-label={tr('Invite fonts', 'निमंत्रण के फ़ॉन्ट')}>
            {railFonts.map((item) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={fontId === item.id}
                data-active={fontId === item.id}
                className={styles.fontChip}
                style={{ fontFamily: item.displayFont }}
                onClick={() => {
                  onFontChange(item.id);
                  setTab('font');
                }}
              >
                {item.sample}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={styles.coverWrap}>
        {coverSrc ? (
          <img src={coverSrc} alt="" className={styles.coverImage} />
        ) : (
          <div className={styles.coverFallback}>
            <div>
              <strong style={{ fontFamily: font.displayFont }}>{title || tr('dinna party', 'डिनर पार्टी')}</strong>
              <span>{tr('Required cover image — tap Edit to add yours', 'कवर इमेज ज़रूरी है — अपनी इमेज जोड़ने के लिए एडिट पर टैप करें')}</span>
            </div>
          </div>
        )}

        <button type="button" className={styles.editBtn} onClick={onEditCover}>
          <Pencil size={14} aria-hidden="true" />
          {tr('Edit', 'एडिट')}
        </button>
      </div>

      <div className={styles.toolbar} role="tablist" aria-label={tr('Studio tools', 'स्टूडियो टूल्स')}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'cover'}
          data-active={tab === 'cover'}
          className={styles.toolBtn}
          onClick={() => {
            setTab('cover');
            onEditCover();
          }}
        >
          <Crop size={15} aria-hidden="true" />
          {tr('Cover', 'कवर')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'effect'}
          data-active={tab === 'effect'}
          className={styles.toolBtn}
          onClick={() => setTab('effect')}
        >
          <Sparkles size={15} aria-hidden="true" />
          {tr('Effect', 'इफ़ेक्ट')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'font'}
          data-active={tab === 'font'}
          className={styles.toolBtn}
          onClick={() => setTab('font')}
        >
          <Type size={15} aria-hidden="true" />
          {tr('Font', 'फ़ॉन्ट')}
        </button>
      </div>

      {tab === 'effect' && (
        <div className={styles.effectPanel}>
          <EffectPicker value={effectId} onChange={onEffectChange} />
          <p style={{ margin: '8px 0 0', fontSize: 11, color: '#6b7280' }}>
            {tr(
              'Effects float across the whole studio screen. Choose one, then Save draft or Publish to keep it.',
              'इफ़ेक्ट पूरी स्टूडियो स्क्रीन पर तैरते हैं। एक चुनें, फिर रखने के लिए ड्राफ़्ट सेव करें या पब्लिश करें।',
            )}
          </p>
        </div>
      )}
    </section>
  );
}
