'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  getThemeById,
  FontOptionId,
  BackgroundEffectId,
} from '@/lib/themes';
import { InviteCardRenderer } from '@/components/InviteCardRenderer';
import { buildGoogleCalendarUrl } from '@/lib/url';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { DirectionalRsvp, RsvpChoice } from '@/components/rsvp/DirectionalRsvp';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { useEscapeKey } from '@/lib/hooks/useEscapeKey';
import { splitEmojiTokens } from '@/lib/emojiToken';
import { Sparkles, ArrowLeft, Calendar, CheckCircle2, Maximize2, X } from 'lucide-react';

interface SamplePreset {
  id: string;
  label: string;
  themeId: string;
  fontId: FontOptionId;
  effectId: BackgroundEffectId;
  coverPath: string;
  hostName: string;
  title: string;
  description: string;
  locationName: string;
  address: string;
  dressCode: string;
  foodSituation: string;
  parkingInfo: string;
  accommodationInfo: string;
  emojis: string[];
  startAt: string;
}

const SAMPLE_TIME_ZONE = 'Asia/Kolkata';

const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'rooftop',
    label: '🌅 Rooftop Supper',
    themeId: 'rooftop-sunset',
    fontId: 'editorial',
    effectId: 'gingham',
    coverPath: '/assets/covers/festival.svg',
    hostName: 'Arjun',
    title: 'Saturday Rooftop Supper & Acoustic Night',
    description:
      'Golden hour drinks, wood-fired pizzas, and live acoustic sets on the terrace. Bring your favorite song for the shared playlist!',
    locationName: 'Skyline Terrace, Indiranagar',
    address: '100ft Road, Indiranagar, Bengaluru',
    dressCode: 'Warm Festive / Smart Casual',
    foodSituation: 'Wood-fired pizza, mezze & mocktails',
    parkingInfo: 'Valet parking at main gate',
    accommodationInfo: 'Nearby stays on 12th Main',
    emojis: ['🥂', '🎶', '✨', '🍕'],
    startAt: '2026-12-19T18:30:00+05:30',
  },
  {
    id: 'disco',
    label: '🪩 Midnight House Party',
    themeId: 'midnight-disco',
    fontId: 'modern',
    effectId: 'stripes',
    coverPath: '/assets/covers/house-party.svg',
    hostName: 'Riya & Dev',
    title: 'Midnight Neon Vinyl & House Party',
    description:
      'Spinning house & Bollywood disco classics until late. Bring good energy — snacks and mocktail bar are on us!',
    locationName: 'Studio 4B Loft, Bandra West',
    address: 'Pali Hill, Bandra West, Mumbai',
    dressCode: 'Neon Pop / Monochrome',
    foodSituation: 'Late-night sliders, tacos & drinks',
    parkingInfo: 'Street parking on 16th Road',
    accommodationInfo: 'Guest rooms available on request',
    emojis: ['🪩', '🎧', '🔥', '🍸'],
    startAt: '2026-12-26T22:00:00+05:30',
  },
  {
    id: 'wedding',
    label: '💍 Sangeet & Wedding',
    themeId: 'wedding',
    fontId: 'serif-luxe',
    effectId: 'confetti',
    coverPath: '/assets/covers/wedding.svg',
    hostName: 'Meera & Kabir',
    title: 'Meera & Kabir — Sangeet Evening',
    description:
      'Join our families for an evening of music, folk dances, and traditional dinner under the stars as we celebrate together.',
    locationName: 'Royal Courtyard, Udaipur',
    address: 'Fateh Sagar Lake Road, Udaipur',
    dressCode: 'Indian Festive / Ivory & Gold',
    foodSituation: 'Multi-course Rajasthani & continental feast',
    parkingInfo: 'Complimentary valet at East Pavilion',
    accommodationInfo: 'Group block at Lakeview Heritage Hotel',
    emojis: ['💐', '🪔', '💃', '🥂'],
    startAt: '2027-01-09T19:00:00+05:30',
  },
  {
    id: 'beach',
    label: '🔥 Goa Beach Bonfire',
    themeId: 'beach-bonfire',
    fontId: 'playful',
    effectId: 'orbs',
    coverPath: '/assets/covers/trip.svg',
    hostName: 'Kabir',
    title: 'Sunset Bonfire & Acoustic Jam',
    description:
      'Barefoot by the waves with grilled skewers, acoustic guitars, and stargazing. Let us know if you need a ride from Panjim.',
    locationName: 'Ashwem Beach Shack, North Goa',
    address: 'Ashwem Beach Road, Pernem, Goa',
    dressCode: 'Breezy Beachwear',
    foodSituation: 'Coastal BBQ & fresh coconut bar',
    parkingInfo: 'Beachfront lot next to shack',
    accommodationInfo: 'Cottages reserved 2 mins walk away',
    emojis: ['🌊', '🔥', '🎸', '🥥'],
    startAt: '2027-01-16T17:30:00+05:30',
  },
];

export default function SampleInvitationPage() {
  const { tr } = useAppTheme();
  const [presetId, setPresetId] = useState(SAMPLE_PRESETS[0].id);
  const [themeId, setThemeId] = useState(SAMPLE_PRESETS[0].themeId);
  const [fontId, setFontId] = useState<FontOptionId>(SAMPLE_PRESETS[0].fontId);
  const [effectId, setEffectId] = useState<BackgroundEffectId>(SAMPLE_PRESETS[0].effectId);
  const [coverPath, setCoverPath] = useState(SAMPLE_PRESETS[0].coverPath);
  const [hostName, setHostName] = useState(SAMPLE_PRESETS[0].hostName);
  const [title, setTitle] = useState(SAMPLE_PRESETS[0].title);
  const [description, setDescription] = useState(SAMPLE_PRESETS[0].description);

  const [rsvpChoice, setRsvpChoice] = useState<RsvpChoice | null>(null);
  const [confirmedChoice, setConfirmedChoice] = useState<RsvpChoice | null>(null);
  const [guestName, setGuestName] = useState('Riya');
  const [showFullInline, setShowFullInline] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedEmojis, setSelectedEmojis] = useState<string[]>(SAMPLE_PRESETS[0].emojis);
  const [customEmojiInput, setCustomEmojiInput] = useState('');
  const [emojiError, setEmojiError] = useState(false);
  const closeDetailsModal = useCallback(() => setDetailsModalOpen(false), []);
  useEscapeKey(detailsModalOpen, closeDetailsModal);

  const activePreset = SAMPLE_PRESETS.find((p) => p.id === presetId) || SAMPLE_PRESETS[0];
  const sampleStart = activePreset.startAt;
  const sampleCalendarUrl = buildGoogleCalendarUrl({
    title,
    startAt: sampleStart,
    details: description,
    location: `${activePreset.locationName}, ${activePreset.address}`,
  });
  const activeTheme = getThemeById(themeId);

  const toggleSampleEmoji = (emoji: string) => {
    setSelectedEmojis((prev) =>
      prev.includes(emoji) ? prev.filter((e) => e !== emoji) : [...prev.slice(-5), emoji]
    );
  };

  const handleSampleRsvpConfirm = async (choice: RsvpChoice) => {
    setConfirmedChoice(choice);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedTheme = params.get('theme');
    if (!requestedTheme) return;
    const presetMatch = SAMPLE_PRESETS.find((p) => p.themeId === requestedTheme || p.id === requestedTheme);
    if (presetMatch) {
      setPresetId(presetMatch.id);
      setThemeId(presetMatch.themeId);
      setFontId(presetMatch.fontId);
      setEffectId(presetMatch.effectId);
      setCoverPath(presetMatch.coverPath);
      setHostName(presetMatch.hostName);
      setTitle(presetMatch.title);
      setDescription(presetMatch.description);
      setSelectedEmojis(presetMatch.emojis);
      return;
    }
    setPresetId('');
    const matched = getThemeById(requestedTheme);
    setThemeId(matched.id);
    setFontId(matched.defaultFont);
    setEffectId(matched.defaultEffect);
    setCoverPath(matched.coverPath);
  }, []);

  const selectPreset = (p: SamplePreset) => {
    setPresetId(p.id);
    setThemeId(p.themeId);
    setFontId(p.fontId);
    setEffectId(p.effectId);
    setCoverPath(p.coverPath);
    setHostName(p.hostName);
    setTitle(p.title);
    setDescription(p.description);
    setSelectedEmojis(p.emojis);
    document.getElementById('live-invite-preview')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <div
      className="max-w-5xl mx-auto py-6 space-y-6"
      style={{
        ['--invite-primary' as string]: activeTheme.colors.primary,
        ['--invite-on-primary' as string]: activeTheme.colors.onPrimary,
      }}
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="w-3.5 h-3.5" />
            {tr('Back Home', 'होम पर वापस जाएं')}
          </Button>
        </Link>

        <div className="flex items-center gap-2">
          <Link href={`/app/events/new?template=${activeTheme.id}`}>
            <Button variant="primary" size="sm">
              <Calendar className="w-3.5 h-3.5" />
              {tr('Create Real Event With This Style', 'इसी स्टाइल में असली कार्यक्रम बनाएं')}
            </Button>
          </Link>
        </div>
      </div>

      {/* 3D Sample Invites Grid — tap any 3D card to preview & RSVP */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-foreground">
            {tr('Sample 3D Invitations', 'सैंपल 3D निमंत्रण')}
          </h1>
          <span className="text-xs text-muted">{tr('Tap any 3D invite to preview & RSVP', 'देखने और RSVP करने के लिए किसी भी 3D निमंत्रण पर टैप करें')}</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 justify-items-center">
          {SAMPLE_PRESETS.map((p) => {
            const presetTheme = getThemeById(p.themeId);
            const isSelected = presetId === p.id;
            return (
              <EventPreview3D
                key={p.id}
                title={p.title}
                description={`${p.locationName}`}
                startAt={p.startAt}
                timeZone={SAMPLE_TIME_ZONE}
                accentColor={presetTheme.colors.primary}
                badgeColor={presetTheme.colors.badgeBg}
                textColor={presetTheme.colors.onPrimary}
                effect={p.effectId}
                hostName={p.hostName}
                href={`#sample-rsvp`}
                onSelect={() => selectPreset(p)}
                selected={isSelected}
                emojis={p.emojis}
                actionLabel={isSelected ? tr('Selected ✓', 'चुना गया ✓') : tr('Preview & RSVP', 'देखें और RSVP करें')}
              />
            );
          })}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={sampleCalendarUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#D7FF00] px-4 text-sm font-bold text-[#151515]"
            >
              {tr('Add to Google Calendar', 'Google कैलेंडर में जोड़ें')}
            </a>
            <button
              type="button"
              className="inline-flex min-h-[44px] items-center rounded-full border border-border px-4 text-sm font-semibold"
              onClick={() => {
                const stamp = (d: Date) => d.toISOString().replace(/-|:|\.\d+/g, '');
                const start = new Date(sampleStart);
                const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
                const ics = [
                  'BEGIN:VCALENDAR',
                  'VERSION:2.0',
                  'PRODID:-//inviteo//Events//EN',
                  'BEGIN:VEVENT',
                  `SUMMARY:${title}`,
                  `DESCRIPTION:${description}`,
                  `LOCATION:${activePreset.locationName}, ${activePreset.address}`,
                  `DTSTART:${stamp(start)}`,
                  `DTEND:${stamp(end)}`,
                  'END:VEVENT',
                  'END:VCALENDAR',
                ].join('\r\n');
                const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = 'inviteo-sample.ics';
                link.click();
                URL.revokeObjectURL(link.href);
              }}
            >
              {tr('Download .ics', '.ics डाउनलोड करें')}
            </button>
          </div>

      {/* Live 3D Info Preview + Toggle + Directional RSVP Controller V3 */}
      <div id="live-invite-preview" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <h2 className="text-base font-bold text-foreground">{tr('Live 3D Info Preview', 'लाइव 3D जानकारी पूर्वावलोकन')}</h2>
              <p className="text-xs text-muted">{tr('Hover to tilt · Click preview to open all event details', 'झुकाने के लिए होवर करें · पूरी जानकारी देखने के लिए पूर्वावलोकन पर क्लिक करें')}</p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-full border border-border bg-surface">
              <button
                type="button"
                onClick={() => setShowFullInline(false)}
                aria-pressed={!showFullInline}
                className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-semibold transition-colors ${
                  !showFullInline ? 'bg-primary text-white' : 'text-muted hover:text-foreground'
                }`}
              >
                {tr('Compact + RSVP', 'छोटा + RSVP')}
              </button>
              <button
                type="button"
                onClick={() => setShowFullInline(true)}
                aria-pressed={showFullInline}
                className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-semibold transition-colors ${
                  showFullInline ? 'bg-primary text-white' : 'text-muted hover:text-foreground'
                }`}
              >
                {tr('All Details', 'पूरी जानकारी')}
              </button>
              <button
                type="button"
                onClick={() => setDetailsModalOpen(true)}
                aria-label={tr('Open full event details modal', 'कार्यक्रम की पूरी जानकारी वाली विंडो खोलें')}
                className="px-2.5 py-1.5 min-h-[44px] min-w-[44px] rounded-full text-xs font-semibold text-muted hover:text-foreground inline-flex items-center justify-center gap-1"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Apple-Style Emoji Background Picker */}
          <div className="flex flex-wrap items-center gap-2 p-3 rounded-2xl border border-border bg-surface/60">
            <span className="text-[11px] font-semibold text-muted uppercase tracking-wider mr-1">
              {tr('Emoji Wallpaper:', 'इमोजी वॉलपेपर:')}
            </span>
            {['🎧', '🎀', '🐚', '🧋', '🫧', '🫐', '🧊', '🤍', '🥂', '✨', '🎉', '🪔'].map((em) => {
              const active = selectedEmojis.includes(em);
              return (
                <button
                  key={em}
                  type="button"
                  onClick={() => toggleSampleEmoji(em)}
                  aria-pressed={active}
                  className={`w-10 h-10 rounded-full text-lg flex items-center justify-center border transition-transform ${
                    active
                      ? 'border-primary bg-primary/15 scale-110'
                      : 'border-border/60 bg-canvas hover:scale-105'
                  }`}
                >
                  {em}
                </button>
              );
            })}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const val = customEmojiInput.trim();
                if (!val) return;
                const tokens = splitEmojiTokens(val);
                if (!tokens) {
                  setEmojiError(true);
                  return;
                }
                setEmojiError(false);
                setSelectedEmojis((prev) => {
                  const next = [...prev];
                  for (const token of tokens) if (!next.includes(token)) next.push(token);
                  return next.slice(-6);
                });
                setCustomEmojiInput('');
              }}
              className="inline-flex items-center gap-1 ml-auto"
            >
              <input
                type="text"
                value={customEmojiInput}
                onChange={(e) => {
                  setCustomEmojiInput(e.target.value);
                  setEmojiError(false);
                }}
                aria-invalid={emojiError}
                placeholder={tr('Add emoji...', 'इमोजी जोड़ें...')}
                aria-label={tr('Add custom emoji', 'अपनी इमोजी जोड़ें')}
                className="w-28 min-h-11 px-3 rounded-full border border-border bg-canvas text-sm text-foreground"
              />
              <button
                type="submit"
                className="min-h-11 px-4 rounded-full bg-primary text-white text-sm font-semibold"
              >
                {tr('Add', 'जोड़ें')}
              </button>
            </form>
            {emojiError && (
              <p role="alert" className="basis-full text-right text-[11px] text-red-500">
                {tr('Only emoji can be added here, not text.', 'यहां सिर्फ़ इमोजी जोड़े जा सकते हैं, टेक्स्ट नहीं।')}
              </p>
            )}
          </div>

          <div className={showFullInline ? 'space-y-6' : 'grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch'}>
            <div
              role="button"
              tabIndex={0}
              onClick={() => setDetailsModalOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setDetailsModalOpen(true);
                }
              }}
              aria-label={tr(`Open full details for ${title}`, `${title} की पूरी जानकारी खोलें`)}
              className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-3xl flex items-center"
            >
              <div className="w-full">
                <InviteCardRenderer
                  data={{
                    title,
                    description,
                    themeId: activeTheme.id,
                    fontId,
                    effectId,
                    accentColor: activeTheme.colors.primary,
                    coverPath,
                    startAt: activePreset.startAt,
                    timeZone: SAMPLE_TIME_ZONE,
                    locationName: activePreset.locationName,
                    address: activePreset.address,
                    dressCode: activePreset.dressCode,
                    foodSituation: activePreset.foodSituation,
                    parkingInfo: activePreset.parkingInfo,
                    accommodationInfo: activePreset.accommodationInfo,
                    emojiDecorations: selectedEmojis,
                    hostName,
                    compact: !showFullInline,
                  }}
                >
                  <div className="pt-2 border-t border-current/10 flex items-center justify-between text-xs opacity-80">
                    <span>{tr('Click card for all details', 'पूरी जानकारी के लिए कार्ड पर क्लिक करें')}</span>
                    <span className="font-semibold underline">{tr('View all →', 'सब देखें →')}</span>
                  </div>
                </InviteCardRenderer>
              </div>
            </div>

            <Card id="sample-rsvp" className="p-6 space-y-4 text-center h-full flex flex-col justify-center">
              <h2 className="text-lg font-serif font-bold text-foreground">
                {tr('Directional RSVP Controller V3', 'दिशा-आधारित RSVP कंट्रोलर V3')}
              </h2>
              <p className="text-xs text-muted">
                {tr(
                  'Choose Up (Going), Left (Not Going), or Right (Maybe), then Down to confirm.',
                  'ऊपर (आ रहे हैं), बाएं (नहीं आ पाएंगे) या दाएं (शायद) चुनें, फिर पुष्टि के लिए नीचे दबाएं।'
                )}
              </p>

              <div className="max-w-xs mx-auto text-left">
                <label className="text-xs font-semibold text-muted uppercase tracking-wider block mb-1">
                  {tr('Guest Name', 'मेहमान का नाम')}
                </label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface text-foreground text-sm"
                />
              </div>

              <DirectionalRsvp
                value={rsvpChoice}
                onChange={(c) => setRsvpChoice(c)}
                onConfirm={handleSampleRsvpConfirm}
                isEditing={Boolean(confirmedChoice)}
                accentColor={activeTheme.colors.primary}
              />

              {confirmedChoice && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  {tr(
                    `Sample Preview: ${guestName || 'Guest'} confirmed ${confirmedChoice.toUpperCase()}!`,
                    `सैंपल पूर्वावलोकन: ${guestName || 'मेहमान'} ने "${
                      confirmedChoice === 'going' ? 'आ रहे हैं' : confirmedChoice === 'maybe' ? 'शायद' : 'नहीं आ पाएंगे'
                    }" चुना!`
                  )}
                </div>
              )}
            </Card>
          </div>
        </div>

      {/* Full Event Details Modal when clicking the 3D preview card */}
      {detailsModalOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 pb-4 pt-20"
          role="dialog"
          aria-modal="true"
          aria-label={tr(`Event details for ${title}`, `${title} की जानकारी`)}
          onClick={() => setDetailsModalOpen(false)}
        >
          <div
            className="relative flex max-h-full w-full max-w-2xl flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 justify-end">
              <button
                type="button"
                onClick={() => setDetailsModalOpen(false)}
                aria-label={tr('Close event details', 'जानकारी बंद करें')}
                className="min-w-[44px] min-h-[44px] rounded-full bg-surface text-foreground border border-border flex items-center justify-center shadow-lg hover:bg-black/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="min-h-0 overflow-y-auto overscroll-contain rounded-3xl">
            <InviteCardRenderer
              data={{
                title,
                description,
                themeId: activeTheme.id,
                fontId,
                effectId,
                accentColor: activeTheme.colors.primary,
                coverPath,
                startAt: activePreset.startAt,
                timeZone: SAMPLE_TIME_ZONE,
                locationName: activePreset.locationName,
                address: activePreset.address,
                dressCode: activePreset.dressCode,
                foodSituation: activePreset.foodSituation,
                parkingInfo: activePreset.parkingInfo,
                accommodationInfo: activePreset.accommodationInfo,
                emojiDecorations: selectedEmojis,
                hostName,
              }}
            />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
