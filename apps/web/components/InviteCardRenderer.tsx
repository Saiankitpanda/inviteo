'use client';

import React from 'react';
import { cardPalette, contrastRatio } from '@/lib/contrast';
import { previewCardColors } from '@/lib/pastel';
import { Calendar, MapPin, Video, Shirt, Utensils, Car, BedDouble, Lock } from 'lucide-react';
import {
  getThemeById,
  getFontById,
  BackgroundEffectId,
  FontOptionId,
} from '@/lib/themes';
import { STICKERS } from '@/lib/emoji';
import { EmojiWallpaper } from '@/components/EmojiWallpaper';
import { suggestColorFromText } from '@/lib/autoColor';
import styles from './InviteCardRenderer.module.css';
import { CoverEffect } from '@/components/cover/CoverEffect';
import { useInviteLocale } from '@/components/invite/useInviteLocale';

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
  onlineUrl?: string;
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
  /** Colour cover only. A photo or theme image stays in front of this. */
  backgroundMode?: 'gradient' | 'solid';
}

export function InviteCardRenderer({
  data,
  children,
}: {
  data: InvitePreviewData;
  children?: React.ReactNode;
}) {
  const { tr, locale } = useInviteLocale();
  const displayLocale = locale === 'hi' ? 'hi-IN' : 'en';
  const requestedTheme = data.themeId !== undefined ? data.themeId : data.templateId;
  const theme = getThemeById(requestedTheme);
  const font = getFontById(data.fontId || theme.defaultFont);
  const effect = data.effectId || theme.defaultEffect;
  const isGenericTheme = !requestedTheme || requestedTheme === 'gathering' || requestedTheme === 'plain';
  const autoColor = suggestColorFromText(data.title, data.description);
  const primary = data.accentColor || (isGenericTheme ? autoColor : theme.colors.primary);

  const rawCoverSrc = data.coverPath || undefined;
  const [coverFailed, setCoverFailed] = React.useState(false);
  React.useEffect(() => {
    setCoverFailed(false);
  }, [rawCoverSrc]);
  const coverSrc = rawCoverSrc && !coverFailed ? rawCoverSrc : undefined;

  const solidCover = data.backgroundMode === 'solid' && !coverSrc;
  const sticker = STICKERS.find((s) => s.id === data.stickerId);

  const parsedStart = data.startAt ? new Date(data.startAt) : null;
  const cardTimeZone = data.timeZone || 'UTC';
  const badgeMonth =
    parsedStart && !isNaN(parsedStart.getTime())
      ? parsedStart.toLocaleString('en', { month: 'short', timeZone: cardTimeZone }).toUpperCase()
      : null;
  const badgeDay =
    parsedStart && !isNaN(parsedStart.getTime())
      ? new Intl.DateTimeFormat('en', { day: 'numeric', timeZone: cardTimeZone }).format(parsedStart)
      : null;

  const palette = cardPalette({ ...theme.colors, primary });
  const ink = '#151515';
  const cardFill = previewCardColors(primary, { badge: theme.colors.badgeBg, text: ink }).fill;
  const surfaceBg = contrastRatio(ink, theme.colors.surface) >= 4.5 ? theme.colors.surface : '#ffffff';
  const pillBg = contrastRatio(ink, palette.pillBg) >= 4.5 ? palette.pillBg : '#f4f1ea';
  const pillStyle = {
    backgroundColor: pillBg,
    color: ink,
    border: `1px solid ${contrastRatio(ink, palette.rule) >= 3 ? palette.rule : '#e4e0d8'}`,
  };

  const radiusClass =
    theme.buttonStyle === 'pill'
      ? 'rounded-full'
      : theme.buttonStyle === 'sharp'
        ? 'rounded-md'
        : 'rounded-2xl';

  const formattedDate = data.startAt
    ? (() => {
        try {
          return new Date(data.startAt).toLocaleString(displayLocale, {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            timeZone: cardTimeZone,
          });
        } catch {
          return data.startAt;
        }
      })()
    : tr('Date & time TBA', 'तारीख़ और समय जल्द बताया जाएगा');

  return (
    <div className={`${styles.card3dWrap} ${data.compact ? styles.compact3d : ''}`}>
      <div
        className={`relative rounded-3xl border overflow-hidden ${styles.card3dInner}`}
        style={{
          backgroundColor: coverSrc || solidCover ? theme.colors.canvas : cardFill,
          borderColor: theme.colors.border,
          color: ink,
          fontFamily: '"Nunito", system-ui, sans-serif',
          ['--invite-primary' as string]: primary,
          ['--invite-on-primary' as string]: theme.colors.onPrimary,
        }}
      >
      {/* Cover Hero */}
      <div className={`relative w-full overflow-hidden ${styles.coverLift} ${styles.coverFrame} ${data.compact ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}>
        {coverSrc ? (
          <img
            src={coverSrc}
            alt={data.title || tr('Event cover', 'कार्यक्रम का कवर')}
            onError={() => setCoverFailed(true)}
            className={`w-full h-full object-cover ${styles.coverFill}`}
          />
        ) : (
          <div
            className="w-full h-full"
            style={{
              background: solidCover ? primary : cardFill,
            }}
          />
        )}
        {!coverSrc && badgeMonth && badgeDay && !data.isPasswordProtected && (
          <div
            className="absolute top-3.5 left-3.5 z-[4] flex flex-col items-center justify-center rounded-2xl bg-white/95 px-3 py-1.5 shadow-md border border-black/10"
            aria-hidden="true"
          >
            <span className="text-[10px] font-extrabold tracking-wider uppercase leading-none" style={{ color: ink }}>
              {badgeMonth}
            </span>
            <span className="text-lg font-black leading-tight text-[#151515]">
              {badgeDay}
            </span>
          </div>
        )}
        {data.emojiDecorations && data.emojiDecorations.length > 0 && (
          <EmojiWallpaper emojis={data.emojiDecorations} variant="cover" />
        )}
        {coverSrc && (
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(to top, ${theme.colors.canvas} 6%, transparent 65%)` }}
          />
        )}
        <CoverEffect effect={effect} primary={primary} />
      </div>

      {/* Apple-Style Scattered Emoji Backdrop behind card content */}
      {data.emojiDecorations && data.emojiDecorations.length > 0 && (
        <EmojiWallpaper emojis={data.emojiDecorations} variant="backdrop" />
      )}

      {/* Decorative Sticker & Emojis — floated 30px above the cover */}
      {(sticker || (data.emojiDecorations && data.emojiDecorations.length > 0)) && (
        <div className={`absolute top-3 right-3 z-[3] flex items-center gap-1.5 px-2.5 py-1.5 rounded-full backdrop-blur-md border ${styles.badgeLift}`}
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

      {/* Password / Host Pill — floated 30px above the cover */}
      {data.isPasswordProtected && (
      <div className={`absolute top-3 left-3 z-[3] flex flex-wrap items-center gap-2 ${styles.badgeLift}`}>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium backdrop-blur-md border ${radiusClass}`}
            style={{
              backgroundColor: surfaceBg,
              borderColor: theme.colors.border,
              color: ink,
            }}
          >
            <Lock className="w-3 h-3" />
            {tr('Protected', 'सुरक्षित')}
          </span>
      </div>
      )}

      {/* Main Content Card — floated 22px above the cover */}
      <div className={`relative z-10 px-4 sm:px-6 pb-6 -mt-6 space-y-4 ${styles.layerLift}`}>
        <div
          className="p-4 sm:p-6 rounded-2xl border-0 space-y-4"
          style={{
            backgroundColor: surfaceBg,
            color: ink,
          }}
        >
          <div className="space-y-1.5">
            {data.hostName && (
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: ink }}>
                {tr('Hosted by', 'मेज़बान:')} {data.hostName}
              </p>
            )}
            <h2
              className={`${data.compact ? 'text-xl' : 'text-2xl'} font-bold leading-tight break-words`}
              style={{ fontFamily: font.displayFont, color: ink }}
            >
              {data.title || tr('Your Event Title', 'आपके कार्यक्रम का शीर्षक')}
            </h2>
          </div>

          {/* Date & Location */}
          <div className={`grid gap-3 text-sm ${data.compact ? 'grid-cols-1' : 'grid-cols-2'}`}>
            <div className="flex items-start gap-2.5">
              <Calendar className="w-4 h-4 mt-0.5 shrink-0" style={{ color: ink }} />
              <div className="min-w-0">
                <p className="font-medium break-words">{formattedDate}</p>
                {data.timeZone && (
                  <p className="text-xs" style={{ color: ink }}>{data.timeZone}</p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              {data.isOnline ? (
                <Video className="w-4 h-4 mt-0.5 shrink-0" style={{ color: ink }} />
              ) : (
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" style={{ color: ink }} />
              )}
              <div className="min-w-0">
                <p className="font-medium break-words">
                  {data.locationName || (data.isOnline ? tr('Online Gathering', 'ऑनलाइन आयोजन') : tr('Venue TBA', 'स्थान जल्द बताया जाएगा'))}
                </p>
                <p className="text-xs break-words" style={{ color: ink }}>
                  {data.hideUntilRsvp
                    ? tr('Exact address revealed after RSVP', 'सही पता RSVP के बाद दिखेगा')
                    : data.address || (data.isOnline ? tr('Link shared with guests', 'लिंक मेहमानों के साथ साझा किया जाएगा') : tr('Location details', 'स्थान की जानकारी'))}
                </p>
                {!data.hideUntilRsvp && data.address && !data.isOnline && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex min-h-[36px] items-center rounded-full bg-[#d7ff00] px-3 text-xs font-bold text-[#151515]"
                  >
                    {tr('Get directions', 'रास्ता देखें')}
                  </a>
                )}
                {!data.hideUntilRsvp && data.isOnline && data.onlineUrl && (
                  <a
                    href={data.onlineUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex min-h-[36px] items-center rounded-full bg-[#d7ff00] px-3 text-xs font-bold text-[#151515]"
                  >
                    {tr('Join the gathering', 'इवेंट में शामिल हों')}
                  </a>
                )}
              </div>
            </div>
          </div>

          {data.description && (
            <p className="text-sm leading-relaxed whitespace-pre-line break-words" style={{ color: ink }}>
              {data.description}
            </p>
          )}

          {/* Event Guide Pills */}
          {(data.dressCode || data.foodSituation || data.parkingInfo || data.accommodationInfo || (data.costPerPerson ?? 0) > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t" style={{ borderColor: palette.rule }}>
              {data.dressCode && (
                <div className="flex items-start gap-2 text-xs p-2 rounded-xl" style={pillStyle}>
                  <Shirt className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span><strong>{tr('Dress:', 'ड्रेस कोड:')}</strong> {data.dressCode}</span>
                </div>
              )}
              {data.foodSituation && (
                <div className="flex items-start gap-2 text-xs p-2 rounded-xl" style={pillStyle}>
                  <Utensils className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span><strong>{tr('Food:', 'खाना:')}</strong> {data.foodSituation}</span>
                </div>
              )}
              {data.parkingInfo && (
                <div className="flex items-start gap-2 text-xs p-2 rounded-xl" style={pillStyle}>
                  <Car className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span><strong>{tr('Parking:', 'पार्किंग:')}</strong> {data.parkingInfo}</span>
                </div>
              )}
              {data.accommodationInfo && (
                <div className="flex items-start gap-2 text-xs p-2 rounded-xl" style={pillStyle}>
                  <BedDouble className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span><strong>{tr('Stay:', 'ठहरने की व्यवस्था:')}</strong> {data.accommodationInfo}</span>
                </div>
              )}
              {(data.costPerPerson ?? 0) > 0 && (
                <div className="flex items-center gap-2 text-xs p-2 rounded-xl font-semibold" style={pillStyle}>
                  <span>{`${tr('Contribution', 'योगदान')}: ₹${data.costPerPerson} / ${tr('person', 'व्यक्ति')}`}</span>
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
