'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EventCategory } from '@inviteo/domain';
import { MapPin, Eye, Save, Share2, Music, Video, ExternalLink, Shuffle, Crown, Users, Tag, Link2, Gift, Shirt, Utensils } from 'lucide-react';
import { EMOJI_SET, MAX_EMOJI_DECORATIONS, STICKERS } from '@/lib/emoji';
import { normalizeExternalUrl, isValidDriveUrl, buildGoogleMapsSearchUrl } from '@/lib/url';
import { createSharedPhotoAlbumFolder } from '@/lib/googleDriveAlbum';
import { createGoogleMeetLink, isValidMeetUrl } from '@/lib/googleMeet';
import {
  getSpotifyRecommendations,
  isValidSpotifyUrl,
  pickSpotifyPlaylistForTheme,
} from '@/lib/spotifyPlaylists';
import { authFetch } from '@/lib/authFetch';
import { upsertEventInCache } from '@/lib/hooks/useMyEvents';
import {
  INVITE_THEMES,
  pickRandomThemeSelection,
  FontOptionId,
  BackgroundEffectId,
  getThemeById,
} from '@/lib/themes';
import { InviteCardRenderer } from '@/components/InviteCardRenderer';
import { ImageCropperModal } from '@/components/ImageCropperModal';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { ThemeStudioSection } from '@/components/themes/ThemeStudioSection';
import { CoverStudio } from '@/components/themes/CoverStudio';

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
  const { user, profile } = useAuth();
  const { dict } = useAppTheme();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [hostNickname, setHostNickname] = useState('');
  const [category, setCategory] = useState<EventCategory>('birthday');
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATES[0]);
  const [startAt, setStartAt] = useState('');
  const [showOptional, setShowOptional] = useState({
    link: false,
    playlist: false,
    registry: false,
    dress: false,
    food: false,
    more: false,
  });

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
  const [fontId, setFontId] = useState<FontOptionId>('classic');
  const [effectId, setEffectId] = useState<BackgroundEffectId>('balloons');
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
  const [activeSuggestionField, setActiveSuggestionField] = useState<'location' | 'address' | null>(null);
  const [showDriveHelp, setShowDriveHelp] = useState(false);
  const [generatingDrive, setGeneratingDrive] = useState(false);
  const [driveGenerated, setDriveGenerated] = useState(false);
  const [generatingMeet, setGeneratingMeet] = useState(false);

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
        if (parsed.hostNickname) setHostNickname(parsed.hostNickname);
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
        hostNickname,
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

  // Prefill Drive album: profile default (from Google signup) → env fallback
  useEffect(() => {
    const fromProfile = (profile as any)?.defaultDriveAlbumUrl as string | undefined;
    const envDrive = process.env.NEXT_PUBLIC_GOOGLE_DRIVE_FOLDER_URL;
    if (fromProfile) setDriveAlbumUrl(fromProfile);
    else if (envDrive) setDriveAlbumUrl(envDrive);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [(profile as any)?.defaultDriveAlbumUrl]);

  const handleOpenDriveToCreateFolder = () => {
    window.open('https://drive.google.com/drive/my-drive', '_blank', 'noopener,noreferrer');
    setShowDriveHelp(true);
  };

  const handleGenerateDriveAlbum = async (opts?: { quiet?: boolean }): Promise<string | null> => {
    setGeneratingDrive(true);
    try {
      const { url } = await createSharedPhotoAlbumFolder(title || selectedTemplate.title, user);
      setDriveAlbumUrl(url);
      return url;
    } catch (err: any) {
      const msg =
        err?.code === 'auth/popup-closed-by-user'
          ? 'Google sign-in was cancelled.'
          : err?.message || 'Could not create Drive folder.';
      if (!opts?.quiet) {
        alert(`${msg}\n\nTip: Enable Drive API if prompted, allow Drive in the Google popup, or paste a folder link manually.`);
      } else {
        console.warn('[inviteo] Drive auto-generate skipped:', msg);
      }
      return null;
    } finally {
      setGeneratingDrive(false);
    }
  };

  const ensureDriveAlbumForPublish = async (): Promise<string> => {
    if (isValidDriveUrl(driveAlbumUrl)) return driveAlbumUrl.trim();
    const fromProfile = String((profile as any)?.defaultDriveAlbumUrl || '').trim();
    if (isValidDriveUrl(fromProfile)) {
      setDriveAlbumUrl(fromProfile);
      return fromProfile;
    }
    // Quiet on publish so a missing Drive API never blocks Meet/Spotify publish
    const generated = await handleGenerateDriveAlbum({ quiet: true });
    return generated || '';
  };

  const handleGenerateMeetLink = async (): Promise<string | null> => {
    setGeneratingMeet(true);
    try {
      const { meetUrl } = await createGoogleMeetLink(
        {
          title: title || selectedTemplate.title,
          startAt: startAt || null,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        },
        user
      );
      setOnlineUrl(meetUrl);
      setIsOnline(true);
      return meetUrl;
    } catch (err: any) {
      const msg =
        err?.code === 'auth/popup-closed-by-user'
          ? 'Google sign-in was cancelled.'
          : err?.message || 'Could not create Google Meet link.';
      alert(`${msg}\n\nTip: Allow Calendar access in the Google popup, or paste a Meet/Zoom link manually.`);
      return null;
    } finally {
      setGeneratingMeet(false);
    }
  };

  const ensureMeetLinkForPublish = async (): Promise<string> => {
    if (onlineUrl.trim()) return onlineUrl.trim();
    const generated = await handleGenerateMeetLink();
    return generated || '';
  };

  const handleAutoGenerateSpotify = () => {
    const activeTheme = getThemeById(themeId);
    const picked = pickSpotifyPlaylistForTheme({
      category,
      themeId,
      themeCategory: activeTheme.category,
    });
    setMusicUrl(picked.url);
    setShowOptional((s) => ({ ...s, playlist: true }));
    return picked.url;
  };

  const ensureSpotifyForPublish = (): string => {
    if (isValidSpotifyUrl(musicUrl)) return musicUrl.trim();
    return handleAutoGenerateSpotify();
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

  // Live debounced address/venue autofill suggestions (one field at a time)
  useEffect(() => {
    if (isOnline || !activeSuggestionField) {
      setAddressSuggestions([]);
      return;
    }
    const query = (
      activeSuggestionField === 'address' ? address : locationName
    ).trim();
    if (query.length < 3) {
      setAddressSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/places/autocomplete?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.suggestions)) {
          const seen = new Set<string>();
          const unique = data.suggestions.filter((item: { address?: string; name?: string }) => {
            const key = `${item.name || ''}|${item.address || ''}`.toLowerCase();
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
          setAddressSuggestions(unique);
        }
      } catch {
        // ignore
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [address, locationName, isOnline, activeSuggestionField]);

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

  const handleSubmit = async (publishNow = false, openPublicInvite = false) => {
    if (!title.trim()) {
      setError('Please provide an event title');
      return;
    }

    const emulator = process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true';
    const isDemoUser = Boolean(user?.uid?.startsWith('demo-') || user?.providerId === 'demo');
    if (!user?.uid || (!emulator && isDemoUser)) {
      setError('Please sign in to save or publish. Your account is required so events appear in Firebase.');
      router.push(`/login?next=${encodeURIComponent('/app/events/new')}`);
      return;
    }

    setError(null);
    setLoading(true);
    saveLocalDraft();

    try {
      // Auto-attach a Drive upload folder on publish so guests always get a link
      let resolvedDrive = driveAlbumUrl;
      if (publishNow && !isValidDriveUrl(resolvedDrive)) {
        resolvedDrive = await ensureDriveAlbumForPublish();
      }

      // Auto-create Google Meet when publishing an online event without a link
      let resolvedOnline = onlineUrl;
      if (publishNow && isOnline && !resolvedOnline.trim()) {
        resolvedOnline = await ensureMeetLinkForPublish();
      }

      // Auto-pick a theme-matched Spotify playlist when publishing without music
      let resolvedMusic = musicUrl;
      if (publishNow && !isValidSpotifyUrl(resolvedMusic)) {
        resolvedMusic = ensureSpotifyForPublish();
      }

      const isoDate = startAt ? new Date(startAt).toISOString() : new Date(Date.now() + 86400000 * 7).toISOString();

      const performerList = performers
        ? performers.split(',').map((p) => p.trim()).filter(Boolean)
        : [];

      const activeTheme = getThemeById(themeId);
      const payload = {
        event: {
          title,
          description,
          hostNickname: hostNickname.trim() || undefined,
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
            onlineUrl: isOnline ? resolvedOnline || onlineUrl : '',
            hideUntilRsvp,
          },
          musicUrl: resolvedMusic || musicUrl,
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
          driveAlbumUrl: resolvedDrive || driveAlbumUrl,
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
        ownerId: user.uid,
        publish: publishNow,
      };

      const controller = new AbortController();
      const abortTimer = window.setTimeout(() => controller.abort(), 12000);
      const res = await authFetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      }).finally(() => window.clearTimeout(abortTimer));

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
      if (user?.uid && data.event) {
        upsertEventInCache(user.uid, data.event);
      }

      const token = data.event?.invitationToken;
      if (openPublicInvite && token) {
        router.push(`/i/${token}`);
      } else {
        router.push(`/app/events/${data.event.id}${publishNow ? '?published=1' : ''}`);
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setError('Save timed out — Firestore emulator may be offline. Retrying with local save…');
      } else {
        setError(err.message || 'Something went wrong');
      }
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
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            isLoading={loading}
            onClick={() => {
              saveLocalDraft();
              if (title.trim()) {
                handleSubmit(false);
              } else {
                setError('Add an event title first, then save your draft.');
              }
            }}
          >
            <Save className="w-4 h-4" />
            {dict.event.saveDraft}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            isLoading={loading}
            onClick={() => handleSubmit(true, true)}
          >
            <Eye className="w-4 h-4" />
            Preview invite
          </Button>
          <Button
            variant="primary"
            size="sm"
            isLoading={loading}
            onClick={() => handleSubmit(true, false)}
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

      {/* Cover-first studio — matches design inspiration */}
      <div className="mb-8">
        <CoverStudio
          title={title}
          onTitleChange={setTitle}
          fontId={fontId}
          onFontChange={setFontId}
          effectId={effectId}
          onEffectChange={setEffectId}
          coverSrc={customCoverUrl || getThemeById(themeId).coverPath}
          onEditCover={() => setCropperOpen(true)}
        />
      </div>

      {/* Split-screen Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Editor (7 columns) */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
                1. Theme palette
              </h2>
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

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-56 overflow-y-auto pr-1">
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
          </Card>

          {/* Details — clubbed essentials + optional chips */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
                2. Event Details
              </h2>
              <span className="text-[11px] text-muted">Takes ~30 seconds</span>
            </div>
            <Input
              label={dict.event.titleLabel}
              placeholder={dict.event.titlePlaceholder}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2.5 min-h-[48px] px-3 rounded-2xl border border-border bg-surface/40">
                <Crown className="w-4 h-4 text-muted shrink-0" />
                <input
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted outline-none min-h-[44px]"
                  placeholder="Hosted by (optional nickname)"
                  value={hostNickname}
                  onChange={(e) => setHostNickname(e.target.value)}
                />
              </label>
              <label className="relative flex items-center gap-2.5 min-h-[48px] px-3 rounded-2xl border border-border bg-surface/40">
                <MapPin className="w-4 h-4 text-muted shrink-0" />
                <input
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted outline-none min-h-[44px]"
                  placeholder={isOnline ? 'Online event label' : 'Location'}
                  value={locationName}
                  onFocus={() => {
                    if (!isOnline) setActiveSuggestionField('location');
                  }}
                  onChange={(e) => {
                    setLocationName(e.target.value);
                    if (!isOnline) setActiveSuggestionField('location');
                  }}
                />
              </label>
              <label className="flex items-center gap-2.5 min-h-[48px] px-3 rounded-2xl border border-border bg-surface/40">
                <Users className="w-4 h-4 text-muted shrink-0" />
                <input
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted outline-none min-h-[44px]"
                  type="number"
                  min={1}
                  placeholder="Unlimited spots"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value === '' ? '' : Number(e.target.value))}
                />
              </label>
              <label className="flex items-center gap-2.5 min-h-[48px] px-3 rounded-2xl border border-border bg-surface/40">
                <Tag className="w-4 h-4 text-muted shrink-0" />
                <input
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted outline-none min-h-[44px]"
                  type="number"
                  min={0}
                  placeholder="Cost per person (optional)"
                  value={costPerPerson}
                  onChange={(e) => setCostPerPerson(e.target.value === '' ? '' : Number(e.target.value))}
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { key: 'link' as const, label: 'Link', icon: Link2 },
                  { key: 'playlist' as const, label: 'Playlist', icon: Music },
                  { key: 'registry' as const, label: 'Registry', icon: Gift },
                  { key: 'dress' as const, label: 'Dress code', icon: Shirt },
                  { key: 'food' as const, label: 'Food situation', icon: Utensils },
                ] as const
              ).map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setShowOptional((s) => ({ ...s, [key]: !s[key] }))}
                  className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full border text-xs font-semibold transition-colors ${
                    showOptional[key]
                      ? 'bg-primary/15 border-primary/40 text-primary'
                      : 'border-border text-muted hover:text-foreground'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {showOptional[key] ? label : `+ ${label}`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowOptional((s) => ({ ...s, more: !s.more }))}
                className="text-xs font-semibold text-primary px-2 min-h-[40px]"
              >
                {showOptional.more ? 'Show less' : 'Show more'}
              </button>
            </div>

            {showOptional.link && (
              <div className="space-y-2">
                <Input
                  label="Virtual / external link"
                  placeholder="https://meet.google.com/..."
                  value={onlineUrl}
                  onChange={(e) => {
                    setOnlineUrl(e.target.value);
                    if (e.target.value.trim()) setIsOnline(true);
                  }}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleGenerateMeetLink}
                  isLoading={generatingMeet}
                  className="text-xs"
                >
                  <Video className="w-3.5 h-3.5" />
                  Generate Google Meet
                </Button>
              </div>
            )}
            {showOptional.playlist && (
              <div className="space-y-2">
                <Input
                  label="Spotify playlist"
                  placeholder="https://open.spotify.com/playlist/..."
                  value={musicUrl}
                  onChange={(e) => setMusicUrl(e.target.value)}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleAutoGenerateSpotify}
                    className="text-xs"
                  >
                    <Music className="w-3.5 h-3.5" />
                    Auto-generate from theme
                  </Button>
                  <p className="text-[11px] text-muted">
                    Matched to {getThemeById(themeId).name} · {category}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {getSpotifyRecommendations({
                    category,
                    themeId,
                    themeCategory: getThemeById(themeId).category,
                  }).map((rec) => (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => setMusicUrl(rec.url)}
                      className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-colors ${
                        musicUrl === rec.url
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border bg-surface text-foreground hover:border-primary/50'
                      }`}
                      title={rec.blurb}
                    >
                      <Music className="w-3 h-3 inline mr-1" />
                      {rec.name}
                    </button>
                  ))}
                </div>
                {musicUrl && !isValidSpotifyUrl(musicUrl) && (
                  <p className="text-[11px] text-amber-600">Use an open.spotify.com playlist link for best results.</p>
                )}
              </div>
            )}
            {showOptional.registry && (
              <Input
                label="Registry / gift link"
                placeholder="https://..."
                value={registryUrl}
                onChange={(e) => setRegistryUrl(e.target.value)}
              />
            )}
            {showOptional.dress && (
              <Input
                label="Dress code"
                placeholder="e.g. Smart Casual / Traditional Festive"
                value={dressCode}
                onChange={(e) => setDressCode(e.target.value)}
              />
            )}
            {showOptional.food && (
              <Input
                label="Food situation"
                placeholder="e.g. Full Buffet, Open Bar"
                value={foodInfo}
                onChange={(e) => setFoodInfo(e.target.value)}
              />
            )}

            <div className="flex flex-col gap-1.5 text-left">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider">
                {dict.event.descriptionLabel}
              </label>
              <textarea
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 dark:bg-surface/20 text-foreground placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                placeholder="Add a description of your event"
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
              <div className="space-y-2">
                <Input
                  label="Virtual Meeting Link (Google Meet, Zoom, etc.)"
                  placeholder="https://meet.google.com/xyz-abcd-efg"
                  value={onlineUrl}
                  onChange={(e) => setOnlineUrl(e.target.value)}
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleGenerateMeetLink}
                    isLoading={generatingMeet}
                    className="text-xs"
                  >
                    <Video className="w-3.5 h-3.5" />
                    Generate Google Meet
                  </Button>
                  {isValidMeetUrl(onlineUrl) && (
                    <a
                      href={normalizeExternalUrl(onlineUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-success/40 bg-success/10 text-success text-xs font-semibold hover:bg-success/20 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Meet
                    </a>
                  )}
                </div>
                <p className="text-[11px] text-muted">
                  One click creates a Meet link in your Google Calendar. Publishing an online event without a link does this automatically.
                </p>
              </div>
            ) : (
              <>
                <div className="relative z-40">
                  <Input
                    label={dict.event.locationLabel}
                    placeholder={dict.event.locationPlaceholder}
                    autoComplete="organization"
                    value={locationName}
                    onFocus={() => setActiveSuggestionField('location')}
                    onBlur={() => {
                      // Delay so suggestion click registers first
                      window.setTimeout(() => {
                        setActiveSuggestionField((current) => (current === 'location' ? null : current));
                      }, 160);
                    }}
                    onChange={(e) => {
                      setLocationName(e.target.value);
                      setActiveSuggestionField('location');
                    }}
                  />
                  {activeSuggestionField === 'location' &&
                    locationName.trim().length >= 3 &&
                    addressSuggestions.length > 0 && (
                    <ul
                      role="listbox"
                      aria-label="Venue suggestions"
                      className="absolute z-50 left-0 right-0 mt-1 max-h-64 overflow-y-auto rounded-2xl border border-border bg-surface shadow-2xl divide-y divide-border/60"
                    >
                      {addressSuggestions.map((item, idx) => (
                        <li key={`venue-${item.name}-${item.address}-${idx}`}>
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              setLocationName(item.name);
                              setAddress(item.address);
                              setMapsUrlOverride(item.mapsUrl);
                              if (item.phone) setVenuePhone(item.phone);
                              if (item.website) setVenueWebsite(item.website);
                              setAutofillMsg('✓ Venue & Google Maps directions autofilled!');
                              setActiveSuggestionField(null);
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
                <div className="relative z-30">
                  <Input
                    label="Detailed Physical Address (Type for live autofill)"
                    placeholder="e.g. 100 Sunset Blvd, Indiranagar, Bengaluru"
                    autoComplete="street-address"
                    value={address}
                    onFocus={() => setActiveSuggestionField('address')}
                    onBlur={() => {
                      window.setTimeout(() => {
                        setActiveSuggestionField((current) => (current === 'address' ? null : current));
                      }, 160);
                    }}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      setActiveSuggestionField('address');
                    }}
                  />
                  {activeSuggestionField === 'address' && addressSuggestions.length > 0 && (
                    <ul
                      role="listbox"
                      aria-label="Address suggestions"
                      className="absolute z-50 left-0 right-0 mt-1 max-h-64 overflow-y-auto rounded-2xl border border-border bg-surface shadow-2xl divide-y divide-border/60"
                    >
                      {addressSuggestions.map((item, idx) => (
                        <li key={`addr-${item.name}-${item.address}-${idx}`}>
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              if (!locationName.trim()) setLocationName(item.name);
                              setAddress(item.address);
                              setMapsUrlOverride(item.mapsUrl);
                              if (item.phone) setVenuePhone(item.phone);
                              if (item.website) setVenueWebsite(item.website);
                              setAutofillMsg('✓ Address & Google Maps directions autofilled!');
                              setActiveSuggestionField(null);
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

          {showOptional.more && (
            <Card className="space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
                More details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Performers / Key Activities"
                  placeholder="e.g. DJ Spark, Live Acoustic"
                  value={performers}
                  onChange={(e) => setPerformers(e.target.value)}
                />
                <Input
                  label="Host UPI / Payment ID"
                  placeholder="username@okhdfcbank"
                  value={paymentHandle}
                  onChange={(e) => setPaymentHandle(e.target.value)}
                />
                <Input
                  label="Parking Info"
                  placeholder="e.g. Valet at Main Gate"
                  value={parkingInfo}
                  onChange={(e) => setParkingInfo(e.target.value)}
                />
                <Input
                  label="Accommodation"
                  placeholder="e.g. Nearby hotels"
                  value={accommodationInfo}
                  onChange={(e) => setAccommodationInfo(e.target.value)}
                />
              </div>
            </Card>
          )}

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
                  variant="primary"
                  size="sm"
                  type="button"
                  onClick={() => {
                    void handleGenerateDriveAlbum();
                  }}
                  isLoading={generatingDrive}
                  className="shrink-0 text-xs"
                >
                  {dict.event.driveAutoBtn}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={handleOpenDriveToCreateFolder}
                  className="shrink-0 text-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {dict.event.driveOpenManual}
                </Button>
                {isValidDriveUrl(driveAlbumUrl) && (
                  <a
                    href={normalizeExternalUrl(driveAlbumUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-success/40 bg-success/10 text-success text-xs font-semibold hover:bg-success/20 transition-colors shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open album
                  </a>
                )}
              </div>
              {isValidDriveUrl(driveAlbumUrl) && (
                <p className="text-xs text-success mt-1.5 font-medium">
                  Guests can open this link and upload photos to your Drive folder.
                </p>
              )}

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

            {/* Cover feeds the live 3D preview — upload/crop above */}
            <div className="mb-4 flex justify-center">
              <EventPreview3D
                title={title || 'Your Event Title'}
                description={
                  [hostNickname && `Hosted by ${hostNickname}`, description || 'Event summary preview']
                    .filter(Boolean)
                    .join(' · ')
                }
                startAt={startAt}
                href="/sample"
                actionLabel="3D Cover Preview"
                accentColor={accentColor || getThemeById(themeId).colors.primary}
                textColor={getThemeById(themeId).colors.onPrimary}
              />
            </div>
            <p className="text-[11px] text-muted text-center mb-3">
              Cover, font &amp; effect update this preview live — then publish &amp; share
            </p>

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
                hostName: hostNickname || undefined,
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

      {/* Inviteo Theme Studio — 20 Curated 3D Themes inside Create */}
      <div className="pt-8 border-t border-border/60">
        <ThemeStudioSection
          selectedThemeId={themeId}
          onSelectTheme={(tmpl) => {
            setThemeId(tmpl.id);
            setFontId(tmpl.defaultFont);
            setEffectId(tmpl.defaultEffect);
            setAccentColor(tmpl.colors.primary);
          }}
        />
      </div>

      <ImageCropperModal
        isOpen={cropperOpen}
        onClose={() => setCropperOpen(false)}
        onSave={(dataUrl) => setCustomCoverUrl(dataUrl)}
      />
    </div>
  );
}
