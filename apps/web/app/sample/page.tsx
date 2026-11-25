'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  INVITE_THEMES,
  FONT_OPTIONS,
  BACKGROUND_EFFECTS,
  getThemeById,
  FontOptionId,
  BackgroundEffectId,
} from '@/lib/themes';
import { InviteCardRenderer } from '@/components/InviteCardRenderer';
import { DirectionalRsvp, RsvpChoice } from '@/components/rsvp/DirectionalRsvp';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Sparkles, ArrowLeft, Calendar, CheckCircle2, Type } from 'lucide-react';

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
}

const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'rooftop',
    label: '🌅 Rooftop Supper',
    themeId: 'rooftop-sunset',
    fontId: 'editorial',
    effectId: 'aurora',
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
  },
  {
    id: 'disco',
    label: '🪩 Midnight House Party',
    themeId: 'midnight-disco',
    fontId: 'modern',
    effectId: 'starfield',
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
  },
  {
    id: 'wedding',
    label: '💍 Sangeet & Wedding',
    themeId: 'wedding',
    fontId: 'serif-luxe',
    effectId: 'shimmer',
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
  },
];

export default function SampleInvitationPage() {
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

  const activePreset = SAMPLE_PRESETS.find((p) => p.id === presetId) || SAMPLE_PRESETS[0];
  const activeTheme = getThemeById(themeId);

  const selectPreset = (p: SamplePreset) => {
    setPresetId(p.id);
    setThemeId(p.themeId);
    setFontId(p.fontId);
    setEffectId(p.effectId);
    setCoverPath(p.coverPath);
    setHostName(p.hostName);
    setTitle(p.title);
    setDescription(p.description);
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
            Back Home
          </Button>
        </Link>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/15 text-primary text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          Interactive Sample Invites — Edit Host Text &amp; Font Live
        </span>
      </div>

      {/* Preset Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {SAMPLE_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => selectPreset(p)}
            className={`shrink-0 px-4 py-2 min-h-[44px] rounded-full text-xs font-semibold border transition-colors ${
              presetId === p.id
                ? 'bg-primary text-white border-primary'
                : 'bg-surface border-border text-muted hover:text-foreground'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: What the Host Writes + Font & Background Controls */}
        <Card className="lg:col-span-5 p-5 space-y-4">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <Type className="w-4 h-4 text-primary" />
            What the Host Writes &amp; Styles
          </h2>
          <p className="text-xs text-muted">
            Change the host message, font, or theme below and see the live invitation update instantly.
          </p>

          <Input
            label="Host Name"
            value={hostName}
            onChange={(e) => setHostName(e.target.value)}
          />
          <Input
            label="Event Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted uppercase tracking-wider">
              Host Note / Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 text-foreground text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider">Theme</label>
              <select
                value={themeId}
                onChange={(e) => setThemeId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface text-foreground text-xs font-medium"
              >
                {INVITE_THEMES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider">Font</label>
              <select
                value={fontId}
                onChange={(e) => setFontId(e.target.value as FontOptionId)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface text-foreground text-xs font-medium"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted uppercase tracking-wider">Background Effect</label>
            <select
              value={effectId}
              onChange={(e) => setEffectId(e.target.value as BackgroundEffectId)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface text-foreground text-xs font-medium"
            >
              {BACKGROUND_EFFECTS.map((ef) => (
                <option key={ef.id} value={ef.id}>
                  {ef.label} — {ef.description}
                </option>
              ))}
            </select>
          </div>

          <Link href="/app/events/new" className="block pt-2">
            <Button variant="primary" className="w-full">
              <Calendar className="w-4 h-4" />
              Create Real Event With This Style
            </Button>
          </Link>
        </Card>

        {/* Right: Live Invitation Card + Directional RSVP Controller V3 */}
        <div className="lg:col-span-7 space-y-6">
          <InviteCardRenderer
            data={{
              title,
              description,
              themeId: activeTheme.id,
              fontId,
              effectId,
              accentColor: activeTheme.colors.primary,
              coverPath,
              startAt: '2026-12-12T19:30:00.000Z',
              timeZone: 'Asia/Kolkata',
              locationName: activePreset.locationName,
              address: activePreset.address,
              dressCode: activePreset.dressCode,
              foodSituation: activePreset.foodSituation,
              parkingInfo: activePreset.parkingInfo,
              accommodationInfo: activePreset.accommodationInfo,
              emojiDecorations: activePreset.emojis,
              hostName,
            }}
          />

          <Card id="sample-rsvp" className="p-6 space-y-4 text-center">
            <h2 className="text-xl font-serif font-bold text-foreground">
              Directional RSVP Controller V3
            </h2>
            <p className="text-xs text-muted">
              Choose Up (Going), Left (Not Going), or Right (Maybe), then Down to confirm.
            </p>

            <div className="max-w-xs mx-auto text-left">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider block mb-1">
                Guest Name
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
              onConfirm={async (c) => {
                setConfirmedChoice(c);
              }}
              isEditing={Boolean(confirmedChoice)}
              accentColor={activeTheme.colors.primary}
            />

            {confirmedChoice && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" />
                Sample Preview: {guestName || 'Guest'} confirmed {confirmedChoice.toUpperCase()}!
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
