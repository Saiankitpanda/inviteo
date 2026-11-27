'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EventCategory } from '@inviteo/domain';
import { Sparkles, Calendar, MapPin, Eye, Save, Share2, Music, Video, ExternalLink, Shuffle, Crop } from 'lucide-react';
import { EMOJI_SET, MAX_EMOJI_DECORATIONS, STICKERS } from '@/lib/emoji';
import { normalizeExternalUrl, isValidDriveUrl, buildGoogleMapsSearchUrl } from '@/lib/url';
import { authFetch } from '@/lib/authFetch';
import {
  INVITE_THEMES,
  FONT_OPTIONS,
  BACKGROUND_EFFECTS,
  pickRandomThemeSelection,
  FontOptionId,
  BackgroundEffectId,
  getThemeById,
} from '@/lib/themes';
import { InviteCardRenderer } from '@/components/InviteCardRenderer';
import { ImageCropperModal } from '@/components/ImageCropperModal';
import { EventPreview3D } from '@/components/events/EventPreview3D';

const TEMPLATES: Array<{ id: string; category: EventCategory; title: string; cover: string }> = [
  { id: 'birthday', category: 'birthday', title: 'Birthday Celebration', cover: '/assets/covers/birthday.svg' },
  { id: 'wedding', category: 'wedding', title: 'Wedding & Reception', cover: '/assets/covers/wedding.svg' },
  { id: 'dinner', category: 'dinner', title: 'Intimate Dinner Soirée', cover: '/assets/covers/dinner.svg' },
  { id: 'house-party', category: 'house-party', title: 'House Party & Chill', cover: '/assets/covers/house-party.svg' },
  { id: 'meetup', category: 'meetup', title: 'Community Meetup', cover: '/assets/covers/meetup.svg' },
  { id: 'festival', category: 'festival', title: 'Cultural Festival & Gala', cover: '/assets/covers/festival.svg' },
  { id: 'graduation', category: 'graduation', title: 'Graduation Milestone', cover: '/assets/covers/graduation.svg' },
  { id: 'trip', category: 'trip', title: 'Group Getaway & Trip', cover: '/assets/covers/trip.svg' },
];

export default function NewEventPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { dict } = useAppTheme();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<EventCategory>('birthday');
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATES[0]);
  const [startAt, setStartAt] = useState('');

  // Location & Online/Offline
  const [isOnline, setIsOnline] = useState(false);
  const [onlineUrl, setOnlineUrl] = useState('');
  const [locationName, setLocationName] = useState('');
  const [address, setAddress] = useState('');
  const [hideUntilRsvp, setHideUntilRsvp] = useState(false);

  // Music, Performers & Cost
  const [musicUrl, setMusicUrl] = useState('');
  const [performers, setPerformers] = useState('');
  const [costPerPerson, setCostPerPerson] = useState<number | ''>('');
  const [paymentHandle, setPaymentHandle] = useState('');

  // Guest Guide (Dress Code, Food, Parking, Accommodation)
  const [dressCode, setDressCode] = useState('');
  const [foodInfo, setFoodInfo] = useState('');
  const [parkingInfo, setParkingInfo] = useState('');
  const [accommodationInfo, setAccommodationInfo] = useState('');

  // Decorations & personalization
  const [themeId, setThemeId] = useState<string>('birthday');
  const [fontId, setFontId] = useState<FontOptionId>('playful');
  const [effectId, setEffectId] = useState<BackgroundEffectId>('aurora');
  const [customCoverUrl, setCustomCoverUrl] = useState<string>('');
  const [cropperOpen, setCropperOpen] = useState(false);
  const [emojiDecorations, setEmojiDecorations] = useState<string[]>([]);
  const [stickerId, setStickerId] = useState<string>('');
  const [accentColor, setAccentColor] = useState<string>('');
  const [driveAlbumUrl, setDriveAlbumUrl] = useState<string>('');
  const [showPlaylist, setShowPlaylist] = useState<boolean>(true);
  const [showPhotos, setShowPhotos] = useState<boolean>(true);
  const [mapsUrlOverride, setMapsUrlOverride] = useState<string>('');
  const [venuePhone, setVenuePhone] = useState<string>('');
  const [venueWebsite, setVenueWebsite] = useState<string>('');
  const [autofilling, setAutofilling] = useState(false);
  const [autofillMsg, setAutofillMsg] = useState('');
  const [addressSuggestions, setAddressSuggestions] = useState<
    Array<{ name: string; address: string; mapsUrl: string; phone?: string; website?: string }>
  >([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showDriveHelp, setShowDriveHelp] = useState(false);
  const [driveGenerated, setDriveGenerated] = useState(false);

  // RSVP settings & Inviteo 2.0 Privacy / Questionnaire
  const [allowPlusOnes, setAllowPlusOnes] = useState(true);
  const [maxPlusOnes, setMaxPlusOnes] = useState(1);
  const [capacity, setCapacity] = useState<number | ''>('');
  const [visibility, setVisibility] = useState<'unlisted' | 'private' | 'public'>('unlisted');
  const [eventPassword, setEventPassword] = useState('');
  const [requireApproval, setRequireApproval] = useState(false);
  const [registryUrl, setRegistryUrl] = useState('');
  const [questionnaires, setQuestionnaires] = useState<Array<{ id: string; prompt: string; required: boolean }>>([]);
  const [newQuestionPrompt, setNewQuestionPrompt] = useState('');
  const [guestEditableFields, setGuestEditableFields] = useState({
    music: true,
    food: false,
    photos: true,
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tpl = params.get('template');
    if (!tpl) return;
    const matched = getThemeById(tpl);
    setThemeId(matched.id);
    setFontId(matched.defaultFont);
    setEffectId(matched.defaultEffect);
    setAccentColor(matched.colors.primary);
    const builderTpl = TEMPLATES.find((t) => t.id === matched.id);
    if (builderTpl) {
      setSelectedTemplate(builderTpl);
      setCategory(builderTpl.category);
    }
  }, []);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const draft = localStorage.getItem('inviteo_event_draft');
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        if (parsed.title) setTitle(parsed.title);
        if (parsed.description) setDescription(parsed.description);
        if (parsed.category) setCategory(parsed.category);
        if (parsed.startAt) setStartAt(parsed.startAt);
        if (parsed.locationName) setLocationName(parsed.locationName);
        if (parsed.address) setAddress(parsed.address);
        if (parsed.isOnline !== undefined) setIsOnline(parsed.isOnline);
        if (parsed.onlineUrl) setOnlineUrl(parsed.onlineUrl);
        if (parsed.musicUrl) setMusicUrl(parsed.musicUrl);
        if (parsed.performers) setPerformers(parsed.performers);
        if (parsed.costPerPerson) setCostPerPerson(parsed.costPerPerson);
        if (parsed.dressCode) setDressCode(parsed.dressCode);
        if (parsed.foodInfo) setFoodInfo(parsed.foodInfo);
        if (parsed.parkingInfo) setParkingInfo(parsed.parkingInfo);
        if (parsed.accommodationInfo) setAccommodationInfo(parsed.accommodationInfo);
      } catch (e) {
        console.warn('Failed to parse draft', e);
      }
    }
  }, []);

  const saveLocalDraft = () => {
    localStorage.setItem(
      'inviteo_event_draft',
      JSON.stringify({
        title,
        description,
        category,
        startAt,
        locationName,
        address,
        isOnline,
        onlineUrl,
        musicUrl,
        performers,
        costPerPerson,
        dressCode,
        foodInfo,
        parkingInfo,
        accommodationInfo,
      })
    );
  };

  // Pre-fill the Google Drive album link from the owner's env config, if set
  useEffect(() => {
    const envDrive = process.env.NEXT_PUBLIC_GOOGLE_DRIVE_FOLDER_URL;
    if (envDrive) setDriveAlbumUrl(envDrive);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenDriveToCreateFolder = () => {
    window.open('https://drive.google.com/drive/my-drive', '_blank', 'noopener,noreferrer');
    setShowDriveHelp(true);
  };

  const sticker = STICKERS.find((s) => s.id === stickerId);

  const toggleEmoji = (emoji: string) => {
    setEmojiDecorations((current) =>
      current.includes(emoji)
        ? current.filter((e) => e !== emoji)
        : current.length >= MAX_EMOJI_DECORATIONS
          ? current
          : [...current, emoji]
    );
  };

  // Live debounced address/venue autofill suggestions
  useEffect(() => {
    const query = (address.trim().length >= 3 ? address : locationName).trim();
    if (isOnline || query.length < 3 || !showSuggestions) {
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/places/autocomplete?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.suggestions)) {
          setAddressSuggestions(data.suggestions);
        }
      } catch {
        // ignore
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [address, locationName, isOnline, showSuggestions]);

  // Fetches venue details from Google Places (New) when a key is configured;
  // without a key it attaches a Google Maps search link automatically.
  const autoFillFromGoogle = async () => {
    const query = (locationName || address || '').trim();
    if (!query) {
      alert(dict.event.autofillNeedName);
      return;
    }
    setAutofilling(true);
    setAutofillMsg('');
    const mapsSearchUrl = buildGoogleMapsSearchUrl(query);
    try {
      const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      if (key) {
        const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': key,
            'X-Goog-FieldMask':
              'places.displayName,places.formattedAddress,places.internationalPhoneNumber,places.websiteUri,places.googleMapsUri',
          },
          body: JSON.stringify({ textQuery: query, pageSize: 1 }),
        });
        const data = await res.json();
        const place = data?.places?.[0];
        if (!place) throw new Error('No place found');
        if (place.displayName?.text) setLocationName(place.displayName.text);
        if (place.formattedAddress) setAddress(place.formattedAddress);
        if (place.internationalPhoneNumber) setVenuePhone(place.internationalPhoneNumber);
        if (place.websiteUri) setVenueWebsite(place.websiteUri);
        setMapsUrlOverride(place.googleMapsUri || mapsSearchUrl);
        setAutofillMsg(dict.event.autofillDone);
        return;
      }

      // Free OpenStreetMap Nominatim lookup fallback + Google Maps search URL
      setMapsUrlOverride(mapsSearchUrl);
      const osmRes = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`,
        { headers: { Accept: 'application/json' } }
      );
      if (osmRes.ok) {
        const results = await osmRes.json();
        if (Array.isArray(results) && results[0]?.display_name) {
          setAddress(results[0].display_name);
          setAutofillMsg('✓ Address auto-filled & Google Maps link attached!');
          return;
        }
      }
      setAutofillMsg('✓ Google Maps directions link attached for this venue.');
    } catch {
      setMapsUrlOverride(mapsSearchUrl);
      setAutofillMsg('✓ Google Maps directions link attached for this venue.');
    } finally {
      setAutofilling(false);
    }
  };

  const handleSubmit = async (publishNow = false) => {
    if (!title.trim()) {
      setError('Please provide an event title');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const isoDate = startAt ? new Date(startAt).toISOString() : new Date(Date.now() + 86400000 * 7).toISOString();

      const performerList = performers
        ? performers.split(',').map((p) => p.trim()).filter(Boolean)
        : [];

      const activeTheme = getThemeById(themeId);
      const payload = {
        event: {
          title,
          description,
          category,
          templateId: themeId,
          coverPath: customCoverUrl || activeTheme.coverPath || selectedTemplate.cover,
          themeConfig: {
            themeId,
            fontId,
            effectId,
            accentColor: accentColor || activeTheme.colors.primary,
          },
          startAt: isoDate,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          location: {
            name: isOnline ? (locationName || 'Online Virtual Space') : (locationName || 'Grand Hall / Venue'),
            address: isOnline ? '' : address,
            isOnline,
            onlineUrl: isOnline ? onlineUrl : '',
            hideUntilRsvp,
          },
          musicUrl,
          performers: performerList,
          costPerPerson: costPerPerson ? Number(costPerPerson) : 0,
          paymentHandle,
          visibility,
          rsvpSettings: {
            allowPlusOnes,
            maxPlusOnesPerGuest: maxPlusOnes,
            capacity: capacity ? Number(capacity) : null,
            requireApproval,
          },
          password: eventPassword.trim() || undefined,
          registryUrl: registryUrl.trim() || undefined,
          questionnaires,
          emojiDecorations,
          stickerId,
          accentColor,
          driveAlbumUrl,
          showPlaylist,
          showPhotos,
          mapsUrlOverride,
          venuePhone,
          venueWebsite,
          dressCode,
          foodInfo,
          parkingInfo,
          accommodationInfo,
          guestEditableFields,
        },
        ownerId: user?.uid || 'demo-host-1',
        publish: publishNow,
      };

      const res = await authFetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const rawText = await res.text();
      let data: any = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        throw new Error(
          res.status === 401
            ? 'Please sign in first to save or publish your invitation.'
            : 'Server returned an unexpected response while saving your event. Please try again.'
        );
      }

      if (!res.ok || !data?.success) {
        throw new Error(data?.error || (res.status === 401 ? 'Please sign in first to publish.' : 'Failed to create event'));
      }

      localStorage.removeItem('inviteo_event_draft');

      router.push(`/app/events/${data.event.id}${publishNow ? '?published=1' : ''}`);
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-4">
      <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight text-foreground">
            {dict.event.createTitle}
          </h1>
          <p className="text-sm text-muted mt-1">
            Design your invitation, set guest capacity, and prepare to bring people together.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            isLoading={loading}
            onClick={() => {
              saveLocalDraft();
              if (title.trim()) {
                handleSubmit(false);
              } else {
                alert('Draft saved locally! Add an event title to save it to your account.');
              }
            }}
          >
            <Save className="w-4 h-4" />
            {dict.event.saveDraft}
          </Button>
          <Button
            variant="primary"
            size="sm"
            isLoading={loading}
            onClick={() => handleSubmit(true)}
          >
            <Share2 className="w-4 h-4" />
            {dict.event.publish}
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-declined/10 text-declined border border-declined/20 text-sm">
          {error}
        </div>
      )}

      {/* Split-screen Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Editor (7 columns) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Theme Studio — cover drives the live 3D preview */}
          <Card className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
                  1. Theme, Cover &amp; Style
                </h2>
                <p className="text-xs text-muted mt-1">
                  Upload a cover for the 3D preview, pick a font, then choose a moving effect that guests will notice.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setCropperOpen(true)}
                  className="min-h-[38px]"
                >
                  <Crop className="w-3.5 h-3.5 mr-1.5" />
                  Upload Cover
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const pick = pickRandomThemeSelection();
                    setThemeId(pick.themeId);
                    setFontId(pick.fontId);
                    setEffectId(pick.effectId);
                    setAccentColor(pick.accentColor);
                    const t = getThemeById(pick.themeId);
                    setSelectedTemplate({
                      id: t.id,
                      category: t.category,
                      title: t.name,
                      cover: t.coverPath,
                    });
                  }}
                  className="min-h-[38px]"
                >
                  <Shuffle className="w-3.5 h-3.5 mr-1.5" />
                  Randomize
                </Button>
              </div>
            </div>

            {customCoverUrl && (
              <div className="flex items-center gap-3 rounded-2xl border border-border bg-black/5 dark:bg-white/5 p-2.5">
                <img src={customCoverUrl} alt="Custom cover" className="w-16 h-16 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-foreground">Custom cover attached</p>
                  <p className="text-[11px] text-muted">This image drives the live 3D preview on the right.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomCoverUrl('')}
                  className="text-xs text-declined hover:underline shrink-0"
                >
                  Remove
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-64 overflow-y-auto pr-1">
              {INVITE_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setThemeId(t.id);
                    setFontId(t.defaultFont);
                    setEffectId(t.defaultEffect);
                    setAccentColor(t.colors.primary);
                    setSelectedTemplate({
                      id: t.id,
                      category: t.category,
                      title: t.name,
                      cover: t.coverPath,
                    });
                  }}
                  className={`group relative rounded-xl overflow-hidden border-2 text-left transition-all p-2.5 min-h-[76px] flex flex-col justify-between ${
                    themeId === t.id
                      ? 'border-primary ring-2 ring-primary/30'
                      : 'border-border hover:border-primary/50'
                  }`}
                  style={{
                    backgroundColor: t.colors.canvas,
                    color: t.colors.text,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="w-3.5 h-3.5 rounded-full border"
                      style={{ backgroundColor: t.colors.primary, borderColor: t.colors.border }}
                    />
                    <span className="text-[10px] uppercase tracking-wider opacity-70">{t.category}</span>
                  </div>
                  <span className="text-xs font-bold leading-tight mt-2">{t.name}</span>
                </button>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-border/60">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider">
                Typography — pick a font guests will see
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {FONT_OPTIONS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFontId(f.id)}
                    className={`rounded-2xl border px-3 py-3 text-left transition-all min-h-[64px] ${
                      fontId === f.id
                        ? 'border-primary ring-2 ring-primary/25 bg-primary/5'
                        : 'border-border hover:border-primary/40 bg-surface/40'
                    }`}
                  >
                    <span className="block text-base font-semibold text-foreground" style={{ fontFamily: f.displayFont }}>
                      {f.sample}
                    </span>
                    <span className="block text-[11px] text-muted mt-1">{f.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-border/60">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider">
                Moving effects — choose one, preview it live, then save
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {BACKGROUND_EFFECTS.map((ef) => (
                  <button
                    key={ef.id}
                    type="button"
                    onClick={() => setEffectId(ef.id)}
                    className={`relative overflow-hidden rounded-2xl border px-3 py-3 text-left min-h-[78px] transition-all ${
                      effectId === ef.id
                        ? 'border-primary ring-2 ring-primary/25'
                        : 'border-border hover:border-primary/40'
                    }`}
                    style={{ backgroundColor: getThemeById(themeId).colors.canvas }}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-50 motion-reduce:hidden"
                      style={
                        ef.id === 'aurora' || ef.id === 'orbs' || ef.id === 'shimmer'
                          ? {
                              background: `radial-gradient(circle at 20% 20%, ${accentColor || getThemeById(themeId).colors.primary}66, transparent 55%), radial-gradient(circle at 80% 80%, ${accentColor || getThemeById(themeId).colors.primary}33, transparent 50%)`,
                              animation: 'pulse 2.8s ease-in-out infinite',
                            }
                          : ef.id === 'starfield'
                            ? {
                                backgroundImage: `radial-gradient(${getThemeById(themeId).colors.text} 1px, transparent 1px)`,
                                backgroundSize: '14px 14px',
                              }
                            : ef.id === 'grain'
                              ? {
                                  backgroundImage: `radial-gradient(${getThemeById(themeId).colors.muted} 0.7px, transparent 0.7px)`,
                                  backgroundSize: '8px 8px',
                                }
                              : undefined
                      }
                    />
                    <span className="relative text-xs font-bold text-foreground">{ef.label}</span>
                    <span className="relative block text-[11px] text-muted mt-1">{ef.description}</span>
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Details */}
          <Card className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
              2. Event Details & Format
            </h2>
            <Input
              label={dict.event.titleLabel}
              placeholder={dict.event.titlePlaceholder}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <div className="flex flex-col gap-1.5 text-left">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider">
                {dict.event.descriptionLabel}
              </label>
              <textarea
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 dark:bg-surface/20 text-foreground placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                placeholder={dict.event.descriptionPlaceholder}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={dict.event.startAtLabel}
                type="datetime-local"
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
              />

              {/* Event Type Toggle: Online vs In-Person */}
              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-xs font-semibold text-muted uppercase tracking-wider">
                  Event Format
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsOnline(false)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${!isOnline
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'border-border bg-surface/50 text-muted hover:text-foreground'
                      }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    In-Person
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOnline(true)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${isOnline
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'border-border bg-surface/50 text-muted hover:text-foreground'
                      }`}
                  >
                    <Video className="w-3.5 h-3.5" />
                    Online Event
                  </button>
                </div>
              </div>
            </div>

            {/* Venue or Online Link */}
            {isOnline ? (
              <Input
                label="Virtual Meeting Link (Google Meet, Zoom, etc.)"
                placeholder="https://meet.google.com/xyz-abcd-efg"
                value={onlineUrl}
                onChange={(e) => setOnlineUrl(e.target.value)}
              />
            ) : (
              <>
                <div className="relative">
                  <Input
                    label={dict.event.locationLabel}
                    placeholder={dict.event.locationPlaceholder}
                    autoComplete="organization"
                    value={locationName}
                    onFocus={() => setShowSuggestions(true)}
                    onChange={(e) => {
                      setLocationName(e.target.value);
                      setShowSuggestions(true);
                    }}
                  />
                  {showSuggestions && locationName.trim().length >= 3 && addressSuggestions.length > 0 && (
                    <ul
                      role="listbox"
                      aria-label="Venue suggestions"
                      className="absolute z-30 left-0 right-0 mt-1 rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden divide-y divide-border/60"
                    >
                      {addressSuggestions.map((item, idx) => (
                        <li key={`venue-${item.address}-${idx}`}>
                          <button
                            type="button"
                            onClick={() => {
                              setLocationName(item.name);
                              setAddress(item.address);
                              setMapsUrlOverride(item.mapsUrl);
                              if (item.phone) setVenuePhone(item.phone);
                              if (item.website) setVenueWebsite(item.website);
                              setAutofillMsg('✓ Venue & Google Maps directions autofilled!');
                              setShowSuggestions(false);
                              setAddressSuggestions([]);
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-primary/10 transition-colors flex items-start gap-2.5"
                          >
                            <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-foreground truncate">{item.name}</p>
                              <p className="text-[11px] text-muted truncate">{item.address}</p>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="relative">
                  <Input
                    label="Detailed Physical Address (Type for live autofill)"
                    placeholder="e.g. 100 Sunset Blvd, Indiranagar, Bengaluru"
                    autoComplete="street-address"
                    value={address}
                    onFocus={() => setShowSuggestions(true)}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      setShowSuggestions(true);
                    }}
                  />
                  {showSuggestions && addressSuggestions.length > 0 && (
                    <ul
                      role="listbox"
                      aria-label="Address suggestions"
                      className="absolute z-30 left-0 right-0 mt-1 rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden divide-y divide-border/60"
                    >
                      {addressSuggestions.map((item, idx) => (
                        <li key={`${item.address}-${idx}`}>
                          <button
                            type="button"
                            onClick={() => {
                              if (!locationName.trim()) setLocationName(item.name);
                              setAddress(item.address);
                              setMapsUrlOverride(item.mapsUrl);
                              if (item.phone) setVenuePhone(item.phone);
                              if (item.website) setVenueWebsite(item.website);
                              setAutofillMsg('✓ Address & Google Maps directions autofilled!');
                              setShowSuggestions(false);
                              setAddressSuggestions([]);
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-primary/10 transition-colors flex items-start gap-2.5"
                          >
                            <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-foreground truncate">{item.name}</p>
                              <p className="text-[11px] text-muted truncate">{item.address}</p>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button variant="secondary" size="sm" type="button" onClick={autoFillFromGoogle} isLoading={autofilling}>
                    <MapPin className="w-3.5 h-3.5 text-primary" />
                    {dict.event.autofill}
                  </Button>
                  {(mapsUrlOverride || locationName.trim() || address.trim()) && (
                    <a
                      href={mapsUrlOverride || buildGoogleMapsSearchUrl(address || locationName)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Preview on Google Maps
                    </a>
                  )}
                </div>
                {autofillMsg && <p className="text-xs text-success font-medium">{autofillMsg}</p>}
                <label className="flex items-center gap-2 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={hideUntilRsvp}
                    onChange={(e) => setHideUntilRsvp(e.target.checked)}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-xs text-muted font-medium">
                    {dict.event.hideLocationUntilRsvp}
                  </span>
                </label>
              </>
            )}
          </Card>

          {/* Guest logistics + optional extras, grouped */}
          <Card className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
              3. Guest Guide &amp; Extras
            </h2>
            <p className="text-xs text-muted -mt-2">
              Fill the essentials guests need. Music, cost, and stay details stay optional.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Dress Code"
                placeholder="e.g. Smart Casual / Traditional Festive"
                value={dressCode}
                onChange={(e) => setDressCode(e.target.value)}
              />
              <Input
                label="Food & Drinks"
                placeholder="e.g. Full Buffet (Veg & Non-Veg), Open Bar"
                value={foodInfo}
                onChange={(e) => setFoodInfo(e.target.value)}
              />
              <Input
                label="Parking"
                placeholder="e.g. Valet available at Main Gate"
                value={parkingInfo}
                onChange={(e) => setParkingInfo(e.target.value)}
              />
              <Input
                label="Accommodation"
                placeholder="e.g. Room block at Taj / Nearby hotels"
                value={accommodationInfo}
                onChange={(e) => setAccommodationInfo(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/60">
              <div>
                <Input
                  label="Music / Spotify Playlist"
                  placeholder="https://open.spotify.com/playlist/..."
                  value={musicUrl}
                  onChange={(e) => setMusicUrl(e.target.value)}
                />
                {musicUrl.trim() && (
                  <a
                    href={normalizeExternalUrl(musicUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <Music className="w-3 h-3" />
                    Test playlist ↗
                  </a>
                )}
              </div>
              <Input
                label="Performers / Activities"
                placeholder="e.g. DJ Spark, Live Acoustic"
                value={performers}
                onChange={(e) => setPerformers(e.target.value)}
              />
              <Input
                label="Cost Per Person (optional)"
                type="number"
                min={0}
                placeholder="₹ 0 (Free if empty)"
                value={costPerPerson}
                onChange={(e) => setCostPerPerson(e.target.value === '' ? '' : Number(e.target.value))}
              />
              <Input
                label="Host UPI / Payment ID"
                placeholder="username@okhdfcbank"
                value={paymentHandle}
                onChange={(e) => setPaymentHandle(e.target.value)}
              />
            </div>
          </Card>

          {/* Decorations, Style & Invitation Sections */}
          <Card className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
              Decorations & Stickers
            </h2>
            <div>
              <p className="text-xs text-muted mb-2">
                {dict.event.decoEmojis} ({emojiDecorations.length}/{MAX_EMOJI_DECORATIONS})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {EMOJI_SET.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => toggleEmoji(emoji)}
                    className={`text-xl w-9 h-9 rounded-lg flex items-center justify-center transition-all ${emojiDecorations.includes(emoji)
                      ? 'bg-primary/20 ring-2 ring-primary/40 scale-110'
                      : 'bg-black/5 dark:bg-white/5 hover:bg-black/10'
                      }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-muted mb-2">{dict.event.decoSticker}</p>
              <div className="flex flex-wrap gap-2">
                {STICKERS.map((stk) => (
                  <button
                    key={stk.id}
                    type="button"
                    onClick={() => setStickerId(stickerId === stk.id ? '' : stk.id)}
                    className={`rounded-xl border-2 p-1.5 transition-all ${stickerId === stk.id ? 'border-primary ring-2 ring-primary/30' : 'border-border hover:border-primary/50'
                      }`}
                    title={stk.label}
                  >
                    <img src={stk.src} alt={stk.label} className="w-10 h-10" />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-muted mb-2">{dict.event.colorTitle}</p>
              <div className="flex flex-wrap items-center gap-2">
                {['#6d28d9', '#059669', '#2563eb', '#e11d48'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAccentColor(c)}
                    className={`w-9 h-9 rounded-full border-2 ${accentColor === c ? 'ring-2 ring-offset-2 ring-primary/50' : 'border-border'}`}
                    style={{ backgroundColor: c }}
                    aria-label={c}
                  />
                ))}
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="color"
                    value={accentColor || '#6d28d9'}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-9 h-9 rounded-lg cursor-pointer border border-border bg-transparent"
                  />
                  {dict.event.colorCustom}
                </label>
                {accentColor && (
                  <button type="button" onClick={() => setAccentColor('')} className="text-xs text-muted underline">
                    {dict.event.colorReset}
                  </button>
                )}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-muted uppercase tracking-wider">
                  {dict.event.driveLabel}
                </label>
                <button
                  type="button"
                  onClick={() => setShowDriveHelp(!showDriveHelp)}
                  className="text-[11px] text-primary hover:underline font-medium inline-flex items-center gap-1"
                >
                  ℹ️ {showDriveHelp ? 'Hide instructions' : dict.event.driveHelpToggle}
                </button>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1">
                  <Input
                    placeholder={dict.event.drivePh}
                    value={driveAlbumUrl}
                    onChange={(e) => setDriveAlbumUrl(e.target.value)}
                  />
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={handleOpenDriveToCreateFolder}
                  className="shrink-0 text-xs border-primary/40 text-primary hover:bg-primary/10"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {dict.event.driveAutoBtn}
                </Button>
                {isValidDriveUrl(driveAlbumUrl) && (
                  <a
                    href={normalizeExternalUrl(driveAlbumUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-success/40 bg-success/10 text-success text-xs font-semibold hover:bg-success/20 transition-colors shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open Drive
                  </a>
                )}
              </div>

              {driveAlbumUrl && !isValidDriveUrl(driveAlbumUrl) && (
                <p className="text-xs text-amber-500 mt-1 font-medium">
                  ⚠️ Note: Please make sure your link is a valid Google Drive URL (https://drive.google.com/...)
                </p>
              )}

              {/* Show steps ONLY if the host clicks the help question */}
              {showDriveHelp && (
                <div className="mt-3 p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-border text-xs text-foreground space-y-2 animate-in fade-in duration-200">
                  <p className="font-bold text-primary flex items-center gap-1.5">
                    📁 {dict.event.driveHelpToggle}
                  </p>
                  <ol className="list-decimal list-inside space-y-1 text-muted leading-relaxed">
                    <li>{dict.event.driveHelpStep1}</li>
                    <li>{dict.event.driveHelpStep2}</li>
                    <li>{dict.event.driveHelpStep3}</li>
                    <li>{dict.event.driveHelpStep4}</li>
                  </ol>
                  <div className="pt-2 flex items-center justify-between border-t border-border/50">
                    <a
                      href="https://drive.google.com/drive/my-drive"
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline font-semibold inline-flex items-center gap-1"
                    >
                      Open Google Drive ↗
                    </a>
                    <button
                      type="button"
                      onClick={() => setShowDriveHelp(false)}
                      className="text-muted hover:text-foreground text-[11px]"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPlaylist}
                  onChange={(e) => setShowPlaylist(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm text-foreground font-medium">{dict.event.showPlaylist}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPhotos}
                  onChange={(e) => setShowPhotos(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm text-foreground font-medium">{dict.event.showPhotos}</span>
              </label>
            </div>
          </Card>

          {/* RSVP & Capacity Rules */}
          <Card className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
              4. RSVP & Guest Limits
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowPlusOnes}
                  onChange={(e) => setAllowPlusOnes(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm text-foreground font-medium">
                  {dict.event.allowPlusOnes}
                </span>
              </label>

              {allowPlusOnes && (
                <Input
                  label={dict.event.maxPlusOnes}
                  type="number"
                  min={1}
                  max={10}
                  value={maxPlusOnes}
                  onChange={(e) => setMaxPlusOnes(Number(e.target.value))}
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={dict.event.capacity}
                type="number"
                placeholder="Unlimited if empty"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value === '' ? '' : Number(e.target.value))}
              />

              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-xs font-semibold text-muted uppercase tracking-wider">
                  {dict.event.visibilityLabel}
                </label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 dark:bg-surface/20 text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-sm"
                >
                  <option value="unlisted">{dict.event.unlisted}</option>
                  <option value="private">{dict.event.private}</option>
                  <option value="public">{dict.event.public}</option>
                </select>
              </div>
            </div>

            {/* Password Protection & Guest Approval */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/50">
              <Input
                label="Event Password (Optional)"
                type="password"
                placeholder="Leave blank for open link"
                value={eventPassword}
                onChange={(e) => setEventPassword(e.target.value)}
              />
              <Input
                label="Registry / Gift Link (Optional)"
                placeholder="https://..."
                value={registryUrl}
                onChange={(e) => setRegistryUrl(e.target.value)}
              />
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={requireApproval}
                onChange={(e) => setRequireApproval(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary"
              />
              <span className="text-sm text-foreground font-medium">
                Require host approval before confirming guests
              </span>
            </label>

            {/* Guest Editing Permissions */}
            <div className="pt-3 border-t border-border/50 space-y-2">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider block">
                Sections Guests Can Edit / Contribute To
              </label>
              <div className="flex flex-wrap gap-3 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={guestEditableFields.music}
                    onChange={(e) => setGuestEditableFields((f) => ({ ...f, music: e.target.checked }))}
                    className="w-4 h-4 rounded text-primary"
                  />
                  Playlist &amp; Music
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={guestEditableFields.food}
                    onChange={(e) => setGuestEditableFields((f) => ({ ...f, food: e.target.checked }))}
                    className="w-4 h-4 rounded text-primary"
                  />
                  Food &amp; Dietary Notes
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={guestEditableFields.photos}
                    onChange={(e) => setGuestEditableFields((f) => ({ ...f, photos: e.target.checked }))}
                    className="w-4 h-4 rounded text-primary"
                  />
                  Shared Photo Album
                </label>
              </div>
            </div>

            {/* Custom RSVP Questionnaire */}
            <div className="pt-3 border-t border-border/50 space-y-2.5">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider block">
                Custom Guest Questionnaire ({questionnaires.length}/10)
              </label>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g., Any song requests or allergies?"
                  value={newQuestionPrompt}
                  onChange={(e) => setNewQuestionPrompt(e.target.value)}
                />
                <Button
                  type="button"
                  variant="secondary"
                  className="shrink-0 min-h-[44px]"
                  onClick={() => {
                    if (!newQuestionPrompt.trim() || questionnaires.length >= 10) return;
                    setQuestionnaires([
                      ...questionnaires,
                      { id: `q-${Date.now()}`, prompt: newQuestionPrompt.trim(), required: false },
                    ]);
                    setNewQuestionPrompt('');
                  }}
                >
                  Add Question
                </Button>
              </div>
              {questionnaires.length > 0 && (
                <ul className="space-y-1.5">
                  {questionnaires.map((q) => (
                    <li
                      key={q.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-xs"
                    >
                      <span className="text-foreground font-medium">{q.prompt}</span>
                      <button
                        type="button"
                        onClick={() => setQuestionnaires(questionnaires.filter((item) => item.id !== q.id))}
                        className="text-red-500 hover:underline shrink-0"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </div>

        {/* Live Preview (5 columns) */}
        <div className="lg:col-span-5">
          <div className="sticky top-24">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-muted uppercase tracking-wider flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-primary" />
                {dict.event.livePreview}
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                Live Guest Card
              </span>
            </div>

            {/* Compact 3D Mini Preview — cover image feeds this surface */}
            <div className="mb-4 flex justify-center">
              <EventPreview3D
                title={title || 'Your Event Title'}
                description={description || 'Event summary preview'}
                startAt={startAt}
                href="/sample"
                actionLabel="3D Card Preview"
                accentColor={accentColor || getThemeById(themeId).colors.primary}
                textColor={getThemeById(themeId).colors.onPrimary}
                coverImage={customCoverUrl || getThemeById(themeId).coverPath}
              />
            </div>

            {/* Shared Theme Engine Invitation Card */}
            <InviteCardRenderer
              data={{
                title: title || 'Your Event Title',
                description: description || 'Event description will appear here to welcome your guests.',
                themeId,
                templateId: selectedTemplate.id,
                fontId,
                effectId,
                accentColor: accentColor || undefined,
                coverPath: customCoverUrl || getThemeById(themeId).coverPath,
                startAt,
                locationName: isOnline ? (locationName || 'Online Virtual Space') : (locationName || 'Venue location'),
                address: isOnline ? '' : address,
                isOnline,
                hideUntilRsvp,
                dressCode,
                foodSituation: foodInfo,
                parkingInfo,
                accommodationInfo,
                costPerPerson: costPerPerson ? Number(costPerPerson) : 0,
                emojiDecorations,
                stickerId,
                compact: true,
              }}
            >
              <div className="pt-3 border-t border-current/10 flex items-center justify-between">
                <span className="text-xs opacity-75">Live Theme Engine Preview</span>
                <Button variant="primary" size="sm" disabled>
                  RSVP
                </Button>
              </div>
            </InviteCardRenderer>
          </div>
        </div>
      </div>

      <ImageCropperModal
        isOpen={cropperOpen}
        onClose={() => setCropperOpen(false)}
        onSave={(dataUrl) => setCustomCoverUrl(dataUrl)}
      />
    </div>
  );
}
