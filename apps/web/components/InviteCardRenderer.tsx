'use client';

import React from 'react';
import { Calendar, MapPin, Video, Shirt, Utensils, Car, BedDouble, Sparkles, Lock } from 'lucide-react';
import {
  getThemeById,
  getFontById,
  BackgroundEffectId,
  FontOptionId,
} from '@/lib/themes';
import { STICKERS } from '@/lib/emoji';
import styles from './InviteCardRenderer.module.css';

export interface InvitePreviewData {
  title: string;
  description?: string;
  themeId?: string;
  templateId?: string;
  fontId?: FontOptionId;
  effectId?: BackgroundEffectId;
  accentColor?: string;
  coverPath?: string;
  startAt?: string;
  timeZone?: string;
  locationName?: string;
  address?: string;
  isOnline?: boolean;
  hideUntilRsvp?: boolean;
  dressCode?: string;
  foodSituation?: string;
  parkingInfo?: string;
  accommodationInfo?: string;
  costPerPerson?: number;
  emojiDecorations?: string[];
  stickerId?: string;
  hostName?: string;
  isPasswordProtected?: boolean;
  compact?: boolean;
}

const FLOATING: Partial<Record<BackgroundEffectId, string[]>> = {
  confetti: ['🎊', '✨', '🎉', '✦', '🟡', '🎊', '✨', '🎉'],
  hearts: ['💕', '💗', '💖', '💕', '💗', '💖', '❤️', '💗'],
  balloons: ['🎈', '🎈', '🟡', '🎈', '🎈', '⚪', '🎈', '🎈'],
};

function CoverEffect({
  effect,
  primary,
}: {
  effect: BackgroundEffectId;
  primary: string;
}) {
  if (effect === 'none') return null;
  const glyphs = FLOATING[effect] || [];
  return (
    <div aria-hidden="true" className={`${styles.effectLayer} motion-reduce:hidden`} style={{ zIndex: 2 }}>
      {effect === 'aurora' && (
        <>
          <span className={styles.auroraBlob} style={{ backgroundColor: primary, top: '-8%', left: '-6%' }} />
          <span className={styles.auroraBlob} style={{ backgroundColor: primary, bottom: '-12%', right: '-10%' }} />
        </>
      )}
      {effect === 'orbs' && (
        <>
          <span className={styles.orb} style={{ backgroundColor: primary, width: 140, height: 140, top: -20, right: -10 }} />
          <span className={styles.orb} style={{ backgroundColor: primary, width: 160, height: 160, bottom: 10, left: -30 }} />
        </>
      )}
      {effect === 'starfield' &&
        [12, 28, 44, 61, 73, 19, 36, 82, 55, 8].map((left, i) => (
          <span
            key={i}
            className={styles.starSpeck}
            style={{ left: `${left}%`, top: `${(i * 17) % 80}%`, color: '#ffffff', animationDelay: `${i * 0.22}s` }}
          />
        ))}
      {effect === 'shimmer' && <span className={styles.shimmerSweep} />}
      {effect === 'grain' && (
        <span
          className={styles.grain}
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.85) 0.7px, transparent 0.7px)',
            opacity: 0.55,
          }}
        />
      )}
      {glyphs.map((glyph, i) => (
        <span
          key={`${glyph}-${i}`}
          className={effect === 'balloons' || effect === 'hearts' ? styles.riser : styles.faller}
          style={{
            left: `${8 + ((i * 17) % 80)}%`,
            animationDelay: `${-i * 0.6}s`,
            fontSize: effect === 'balloons' ? 22 : 16,
          }}
        >
          {glyph}
        </span>
      ))}
    </div>
  );
}

export function InviteCardRenderer({
  data,
  children,
}: {
  data: InvitePreviewData;
  children?: React.ReactNode;
}) {
  const requestedTheme = data.themeId !== undefined ? data.themeId : data.templateId;
  const theme = getThemeById(requestedTheme);
  const font = getFontById(data.fontId || theme.defaultFont);
  const effect = data.effectId || theme.defaultEffect;
  const primary = data.accentColor || theme.colors.primary;
  const coverSrc = data.coverPath || theme.coverPath;
  const sticker = STICKERS.find((s) => s.id === data.stickerId);

  const radiusClass =
    theme.buttonStyle === 'pill'
      ? 'rounded-full'
      : theme.buttonStyle === 'sharp'
        ? 'rounded-md'
        : 'rounded-2xl';

  const formattedDate = data.startAt
    ? (() => {
        try {
          return new Date(data.startAt).toLocaleString(undefined, {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          });
        } catch {
          return data.startAt;
        }
      })()
    : 'Date & time TBA';

  return (
    <div className={styles.card3dWrap}>
      <div
        className={`relative overflow-hidden rounded-3xl border transition-colors duration-300 ${styles.card3dInner}`}
        style={{
          backgroundColor: theme.colors.canvas,
          color: theme.colors.text,
          borderColor: theme.colors.border,
          fontFamily: '"Nunito", system-ui, sans-serif',
          ['--invite-primary' as string]: primary,
          ['--invite-on-primary' as string]: theme.colors.onPrimary,
        }}
      >
      {/* Cover Hero */}
      <div className={`relative w-full overflow-hidden ${data.compact ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}>
        {coverSrc ? (
          <img
            src={coverSrc}
            alt={data.title || 'Event cover'}
            className="w-full h-full object-cover"
          />
        ) : (
          <div
            className="w-full h-full"
            style={{
              background: `linear-gradient(160deg, ${primary} 0%, ${theme.colors.canvas} 70%)`,
            }}
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top, ${theme.colors.canvas} 6%, transparent 65%)`,
          }}
        />
        <CoverEffect effect={effect} primary={primary} />

        {/* Decorative Sticker & Emojis */}
        {(sticker || (data.emojiDecorations && data.emojiDecorations.length > 0)) && (
          <div className="absolute top-3 right-3 z-[3] flex items-center gap-1.5 px-2.5 py-1.5 rounded-full backdrop-blur-md border"
            style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border }}
          >
            {sticker && (
              <img src={sticker.src} alt="" className="w-5 h-5" />
            )}
            {data.emojiDecorations?.slice(0, 4).map((em, idx) => (
              <span key={`${em}-${idx}`} className="text-sm leading-none">{em}</span>
            ))}
          </div>
        )}

        {/* Password / Host Pill */}
        <div className="absolute top-3 left-3 z-[3] flex flex-wrap items-center gap-2">
          {theme.id !== 'plain' && (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold backdrop-blur-md border ${radiusClass}`}
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            }}
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: primary }} />
            {theme.name}
          </span>
          )}
          {data.isPasswordProtected && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium backdrop-blur-md border ${radiusClass}`}
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                color: theme.colors.text,
              }}
            >
              <Lock className="w-3 h-3" />
              Protected
            </span>
          )}
        </div>
      </div>

      {/* Main Content Card */}
      <div className="relative z-10 px-4 sm:px-6 pb-6 -mt-6 space-y-4">
        <div
          className="p-4 sm:p-6 rounded-2xl border backdrop-blur-md space-y-4"
          style={{
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          }}
        >
          <div className="space-y-1.5">
            {data.hostName && (
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: primary }}>
                Hosted by {data.hostName}
              </p>
            )}
            <h2
              className={`${data.compact ? 'text-xl' : 'text-2xl'} font-bold leading-tight break-words`}
              style={{ fontFamily: font.displayFont }}
            >
              {data.title || 'Your Event Title'}
            </h2>
          </div>

          {/* Date & Location */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-start gap-2.5">
              <Calendar className="w-4 h-4 mt-0.5 shrink-0" style={{ color: primary }} />
              <div className="min-w-0">
                <p className="font-medium break-words">{formattedDate}</p>
                {data.timeZone && (
                  <p className="text-xs" style={{ color: theme.colors.muted }}>{data.timeZone}</p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              {data.isOnline ? (
                <Video className="w-4 h-4 mt-0.5 shrink-0" style={{ color: primary }} />
              ) : (
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" style={{ color: primary }} />
              )}
              <div className="min-w-0">
                <p className="font-medium break-words">
                  {data.locationName || (data.isOnline ? 'Online Gathering' : 'Venue TBA')}
                </p>
                <p className="text-xs break-words" style={{ color: theme.colors.muted }}>
                  {data.hideUntilRsvp
                    ? 'Exact address revealed after RSVP'
                    : data.address || (data.isOnline ? 'Link shared with guests' : 'Location details')}
                </p>
              </div>
            </div>
          </div>

          {data.description && (
            <p className="text-sm leading-relaxed whitespace-pre-line break-words" style={{ color: theme.colors.muted }}>
              {data.description}
            </p>
          )}

          {/* Event Guide Pills */}
          {(data.dressCode || data.foodSituation || data.parkingInfo || data.accommodationInfo || (data.costPerPerson ?? 0) > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t" style={{ borderColor: theme.colors.border }}>
              {data.dressCode && (
                <div className="flex items-start gap-2 text-xs p-2 rounded-xl" style={{ backgroundColor: theme.colors.badgeBg }}>
                  <Shirt className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: primary }} />
                  <span><strong>Dress:</strong> {data.dressCode}</span>
                </div>
              )}
              {data.foodSituation && (
                <div className="flex items-start gap-2 text-xs p-2 rounded-xl" style={{ backgroundColor: theme.colors.badgeBg }}>
                  <Utensils className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: primary }} />
                  <span><strong>Food:</strong> {data.foodSituation}</span>
                </div>
              )}
              {data.parkingInfo && (
                <div className="flex items-start gap-2 text-xs p-2 rounded-xl" style={{ backgroundColor: theme.colors.badgeBg }}>
                  <Car className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: primary }} />
                  <span><strong>Parking:</strong> {data.parkingInfo}</span>
                </div>
              )}
              {data.accommodationInfo && (
                <div className="flex items-start gap-2 text-xs p-2 rounded-xl" style={{ backgroundColor: theme.colors.badgeBg }}>
                  <BedDouble className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: primary }} />
                  <span><strong>Stay:</strong> {data.accommodationInfo}</span>
                </div>
              )}
              {(data.costPerPerson ?? 0) > 0 && (
                <div className="flex items-center gap-2 text-xs p-2 rounded-xl font-semibold" style={{ backgroundColor: theme.colors.badgeBg }}>
                  <span>Contribution: ₹{data.costPerPerson} / person</span>
                </div>
              )}
            </div>
          )}

          {children}
        </div>
      </div>
      </div>
    </div>
  );
}
