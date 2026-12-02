'use client';

import React from 'react';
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

const CONFETTI_COLORS = ['#ffffff', '#F6E3A4', '#C9D6F8', '#E4D4F7', '#C5EDD8', '#F6CFAE', '#B7E0F5', '#ffffff'];
const HEART_COLORS = ['#ffffff', '#ff5a7a', '#ffd0dc', '#ffffff', '#ff8fa3'];
const BALLOON_COLORS = ['#ff5a7a', '#F6E3A4', '#7ec8f2', '#ffffff', '#c4b5fd', '#ffb4a2'];

function pieceStyle(index: number, count: number) {
  const drift = ((index % 2 === 0 ? 1 : -1) * (16 + (index % 7) * 9));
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

function CoverEffect({
  effect,
  primary,
}: {
  effect: BackgroundEffectId;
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
  if (effect === 'none' || effect === 'aurora' || effect === 'grain' || effect === 'shimmer') {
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

  const rawCoverSrc = data.coverPath || theme.coverPath;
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
          backgroundColor: theme.colors.canvas,
          borderColor: theme.colors.border,
          color: theme.colors.text,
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
              background: solidCover
                ? primary
                : `linear-gradient(155deg, ${primary} 0%, color-mix(in srgb, ${primary} 45%, ${theme.colors.canvas}) 52%, ${theme.colors.canvas} 100%)`,
            }}
          />
        )}
        {!coverSrc && badgeMonth && badgeDay && !data.isPasswordProtected && (
          <div
            className="absolute top-3.5 left-3.5 z-[4] flex flex-col items-center justify-center rounded-2xl bg-white/95 px-3 py-1.5 shadow-md border border-black/10"
            aria-hidden="true"
          >
            <span className="text-[10px] font-extrabold tracking-wider uppercase leading-none" style={{ color: primary }}>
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
        <div
          className="absolute inset-0"
          style={{
            background: solidCover
              ? `linear-gradient(to top, ${theme.colors.canvas} 0%, transparent 18%)`
              : `linear-gradient(to top, ${theme.colors.canvas} 6%, transparent 65%)`,
          }}
        />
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
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              color: theme.colors.text,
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
            backgroundColor: theme.colors.surface,
          }}
        >
          <div className="space-y-1.5">
            {data.hostName && (
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: theme.colors.text }}>
                {tr('Hosted by', 'मेज़बान:')} {data.hostName}
              </p>
            )}
            <h2
              className={`${data.compact ? 'text-xl' : 'text-2xl'} font-bold leading-tight break-words`}
              style={{ fontFamily: font.displayFont }}
            >
              {data.title || tr('Your Event Title', 'आपके कार्यक्रम का शीर्षक')}
            </h2>
          </div>

          {/* Date & Location */}
          <div className={`grid gap-3 text-sm ${data.compact ? 'grid-cols-1' : 'grid-cols-2'}`}>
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
                  {data.locationName || (data.isOnline ? tr('Online Gathering', 'ऑनलाइन आयोजन') : tr('Venue TBA', 'स्थान जल्द बताया जाएगा'))}
                </p>
                <p className="text-xs break-words" style={{ color: theme.colors.muted }}>
                  {data.hideUntilRsvp
                    ? tr('Exact address revealed after RSVP', 'सही पता RSVP के बाद दिखेगा')
                    : data.address || (data.isOnline ? tr('Link shared with guests', 'लिंक मेहमानों के साथ साझा किया जाएगा') : tr('Location details', 'स्थान की जानकारी'))}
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
                  <span><strong>{tr('Dress:', 'ड्रेस कोड:')}</strong> {data.dressCode}</span>
                </div>
              )}
              {data.foodSituation && (
                <div className="flex items-start gap-2 text-xs p-2 rounded-xl" style={{ backgroundColor: theme.colors.badgeBg }}>
                  <Utensils className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: primary }} />
                  <span><strong>{tr('Food:', 'खाना:')}</strong> {data.foodSituation}</span>
                </div>
              )}
              {data.parkingInfo && (
                <div className="flex items-start gap-2 text-xs p-2 rounded-xl" style={{ backgroundColor: theme.colors.badgeBg }}>
                  <Car className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: primary }} />
                  <span><strong>{tr('Parking:', 'पार्किंग:')}</strong> {data.parkingInfo}</span>
                </div>
              )}
              {data.accommodationInfo && (
                <div className="flex items-start gap-2 text-xs p-2 rounded-xl" style={{ backgroundColor: theme.colors.badgeBg }}>
                  <BedDouble className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: primary }} />
                  <span><strong>{tr('Stay:', 'ठहरने की व्यवस्था:')}</strong> {data.accommodationInfo}</span>
                </div>
              )}
              {(data.costPerPerson ?? 0) > 0 && (
                <div className="flex items-center gap-2 text-xs p-2 rounded-xl font-semibold" style={{ backgroundColor: theme.colors.badgeBg }}>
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
