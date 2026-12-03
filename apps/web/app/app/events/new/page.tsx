'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  Check,
  Crop,
  ExternalLink,
  Eye,
  MapPin,
  Music,
  Save,
  Share2,
  Shuffle,
  Sparkles,
  Trash2,
  Video,
} from 'lucide-react';
import { EMOJI_SET, MAX_EMOJI_DECORATIONS, STICKERS } from '@/lib/emoji';
import { normalizeExternalUrl, isValidDriveUrl, buildGoogleMapsSearchUrl } from '@/lib/url';
import { authFetch } from '@/lib/authFetch';
import { clientTimeZone } from '@/lib/dates';
import { useEscapeKey } from '@/lib/hooks/useEscapeKey';
import { splitEmojiTokens } from '@/lib/emojiToken';
import {
  createGoogleMeetLink,
  createGoogleMeetLinkWithToken,
  isValidMeetUrl,
} from '@/lib/googleMeet';
import {
  createSharedPhotoAlbumFolder,
  createSharedPhotoAlbumFolderWithToken,
} from '@/lib/googleDriveAlbum';
import {
  cacheGoogleAccessToken,
  getGoogleAccessToken,
  hasCachedGoogleAccessToken,
} from '@/lib/googleOAuth';
import {
  getSpotifyRecommendations,
  getTopOfTheWeekSpotify,
  isValidSpotifyUrl,
} from '@/lib/spotifyPlaylists';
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
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { CollaboratorInvite, type CollaboratorDraft } from '@/components/events/CollaboratorInvite';
import { DateTimeField } from '@/components/DateTimeField';
import { isPastDay } from '@/lib/dateTimeValue';
import { suggestColorFromText } from '@/lib/autoColor';
import { ImageCropperModal } from '@/components/ImageCropperModal';
import {
  CreateFormValues,
  FormatChoice,
  VisibilityChoice,
  YesNo,
  addedSectionCount,
  coverComplete,
  coverErrors,
  draftSavedLabel,
  emptyCreateValues,
  essentialsComplete,
  essentialsErrors,
  getEventDraft,
  listEventDrafts,
  removeEventDraft,
  sectionStatus,
  upsertEventDraft,
} from '@/lib/createEventDraft';

const SECTIONS: Array<{ id: string; name: string; hint: string; required?: boolean }> = [
  { id: 'essentials', name: 'Essentials', hint: 'Title, time, format and place. Required.', required: true },
  { id: 'cover', name: 'Cover & style', hint: 'Theme, colour, font and effect. Required.', required: true },
  { id: 'guide', name: 'Guest guide', hint: 'Dress, food, parking and stay. Optional.' },
  { id: 'music', name: 'Music & activities', hint: 'A playlist and who is performing. Optional.' },
  { id: 'cost', name: 'Cost & payment', hint: 'Cost per person and a payment ID. Optional.' },
  { id: 'decor', name: 'Decorations & photos', hint: 'Emojis, a sticker, colour and photos. Optional.' },
  { id: 'rsvp', name: 'RSVP & guest limits', hint: 'Plus ones, capacity, visibility and approval. Optional.' },
  { id: 'questions', name: 'Custom questions', hint: 'Up to 10 questions for guests. Optional.' },
  { id: 'review', name: 'Review & publish', hint: 'Check the invite, then publish.' },
];

const SECTION_HI: Record<string, { name: string; hint: string }> = {
  essentials: { name: 'ज़रूरी जानकारी', hint: 'शीर्षक, समय, फ़ॉर्मेट और जगह। ज़रूरी।' },
  cover: { name: 'कवर और स्टाइल', hint: 'थीम, रंग, फ़ॉन्ट और इफ़ेक्ट। ज़रूरी।' },
  guide: { name: 'मेहमानों की गाइड', hint: 'ड्रेस, खाना, पार्किंग और ठहरना। वैकल्पिक।' },
  music: { name: 'संगीत और गतिविधियां', hint: 'एक प्लेलिस्ट और कौन परफ़ॉर्म कर रहा है। वैकल्पिक।' },
  cost: { name: 'खर्च और भुगतान', hint: 'प्रति व्यक्ति खर्च और पेमेंट ID। वैकल्पिक।' },
  decor: { name: 'सजावट और फोटो', hint: 'इमोजी, स्टिकर, रंग और फोटो। वैकल्पिक।' },
  rsvp: { name: 'RSVP और मेहमानों की सीमा', hint: 'प्लस वन, क्षमता, दृश्यता और अनुमति। वैकल्पिक।' },
  questions: { name: 'अपने सवाल', hint: 'मेहमानों के लिए 10 तक सवाल। वैकल्पिक।' },
  review: { name: 'समीक्षा और प्रकाशन', hint: 'निमंत्रण जांचें, फिर प्रकाशित करें।' },
};

const THEME_NAME_HI: Record<string, string> = {
  birthday: 'स्लीपओवर',
  wedding: 'आइवरी एंड इंक वेडिंग',
  dinner: 'रूफ़टॉप सपर',
  'house-party': 'नियॉन हाउस पार्टी',
  meetup: 'फ्राइडे प्लान्स',
  festival: 'संगीत नाइट',
  graduation: 'बोर्ड गेम नाइट',
  trip: 'कोस्टल एस्केप',
  'midnight-disco': 'मिडनाइट डिस्को',
  'chai-evening': 'चाय और बातें',
  'rooftop-sunset': 'रूफ़टॉप सनसेट',
  'minimal-ink': 'मिनिमल इंक',
  'neon-arcade': 'साइबर आर्केड',
  'garden-brunch': 'गार्डन ब्रंच',
  'diwali-glow': 'दिवाली दीया ग्लो',
  'monsoon-jazz': 'मानसून जैज़',
  'retro-polaroid': 'रेट्रो पोलरॉइड',
  'velvet-gala': 'वेल्वेट गाला',
  'beach-bonfire': 'बीच बोनफ़ायर',
  'studio-loft': 'स्टूडियो लॉन्च',
  'birthday-party': 'बर्थडे पार्टी',
  'welcome-home': 'वेलकम होम पार्टी',
  'christmas-party': 'क्रिसमस पार्टी',
  plain: 'आपका निमंत्रण',
};

const THEME_CATEGORY_HI: Record<string, string> = {
  celebration: 'जश्न',
  minimal: 'मिनिमल',
  meal: 'खान-पान',
  nightlife: 'नाइटलाइफ़',
  cultural: 'सांस्कृतिक',
  outdoor: 'आउटडोर',
  'night-in': 'घर पर',
};

const FONT_LABEL_HI: Record<string, string> = {
  classic: 'हैंडराइटन',
  fancy: 'स्क्रिप्ट',
  playful: 'बबली',
  elegant: 'मार्कर',
  editorial: 'पोस्टर',
  modern: 'ब्लॉक',
  spray: 'स्प्रे',
  doodle: 'डूडल',
  'serif-luxe': 'स्टोरी',
  'mono-studio': 'मोनो',
  'clean-sans': 'राउंड',
};

const EFFECT_HI: Record<string, { label: string; description: string }> = {
  none: { label: 'कोई नहीं', description: 'साफ़ सतह' },
  starfield: { label: 'तारे', description: 'चमकते गोले' },
  orbs: { label: 'ग्लो', description: 'हल्की रोशनी' },
  gingham: { label: 'गिंघम', description: 'सफ़ेद चेक' },
  stripes: { label: 'धारियां', description: 'सफ़ेद पट्टियां' },
  confetti: { label: 'कॉन्फ़ेटी', description: 'गिरते कागज़' },
  hearts: { label: 'दिल', description: 'तैरते दिल' },
  balloons: { label: 'गुब्बारे', description: 'तैरते गुब्बारे' },
};

const STICKER_HI: Record<string, string> = {
  balloon: 'गुब्बारा',
  partyhat: 'पार्टी हैट',
  heart: 'दिल',
  cake: 'केक',
  sparkle: 'चमक',
  note: 'म्यूज़िक नोट',
};

const ERROR_HI: Record<string, string> = {
  'Add an event title.': 'इवेंट का शीर्षक जोड़ें।',
  'Add a date and start time.': 'तारीख़ और शुरू होने का समय जोड़ें।',
  'Choose in-person or online.': 'आमने-सामने या ऑनलाइन चुनें।',
  'Add a location or venue.': 'जगह या वेन्यू जोड़ें।',
  'Add the street address for an in-person event.': 'आमने-सामने वाले इवेंट के लिए पूरा पता जोड़ें।',
  'Choose a theme.': 'थीम चुनें।',
  'Choose an accent colour.': 'एक्सेंट रंग चुनें।',
  'Choose Custom or Predefined.': 'कस्टम या तैयार में से चुनें।',
  'Choose a cover and style.': 'कवर और स्टाइल चुनें।',
  'Add an event title before publishing.': 'प्रकाशित करने से पहले इवेंट का शीर्षक जोड़ें।',
  'Choose a date and start time.': 'तारीख़ और शुरू होने का समय चुनें।',
  'Choose In-person or Online.': 'आमने-सामने या ऑनलाइन चुनें।',
  'Add the venue or street address.': 'वेन्यू या पूरा पता जोड़ें।',
  'Add or generate a Google Meet link.': 'Google Meet लिंक जोड़ें या बनाएं।',
  'Choose a day that has not already passed.': 'ऐसा दिन चुनें जो बीत न चुका हो।',
  'Enter a valid Spotify playlist URL or pick one from Top on the Week.': 'सही Spotify प्लेलिस्ट लिंक डालें या इस हफ़्ते के टॉप में से चुनें।',
  'Enter a valid Google Drive link or auto-create one.': 'सही Google Drive लिंक डालें या अपने आप बनवाएं।',
  'Add an event title before saving to your account.': 'अपने अकाउंट में सेव करने से पहले इवेंट का शीर्षक जोड़ें।',
};

const ERROR_PREFIX_HI: Record<string, string> = {
  'Missing step': 'स्टेप बाकी है',
  'Invalid link': 'गलत लिंक',
};

const ERROR_SECTION_HI: Record<string, string> = {
  Essentials: 'ज़रूरी जानकारी',
  'Cover & style': 'कवर और स्टाइल',
  Music: 'संगीत',
  'Decorations & photos': 'सजावट और फोटो',
};

function localizeError(message: string | null | undefined, hindi: boolean): string | null | undefined {
  if (!message || !hindi) return message;
  if (ERROR_HI[message]) return ERROR_HI[message];
  const match = /^(Missing step|Invalid link) \((.+?)\): ([\s\S]*)$/.exec(message);
  if (match) {
    const [, prefix, section, body] = match;
    return `${ERROR_PREFIX_HI[prefix]} (${ERROR_SECTION_HI[section] ?? section}): ${ERROR_HI[body] ?? body}`;
  }
  return message;
}

function localizeErrorList(messages: string[], hindi: boolean): string {
  return messages.map((message) => localizeError(message, hindi)).join(' ');
}

function draftSavedLabelHi(updatedAt: string, now: number): string {
  const then = new Date(updatedAt).getTime();
  if (Number.isNaN(then)) return 'ड्राफ्ट सहेजा गया';
  const minutes = Math.max(0, Math.round((now - then) / 60000));
  if (minutes < 1) return 'ड्राफ्ट सहेजा गया, अभी';
  if (minutes === 1) return 'ड्राफ्ट सहेजा गया, 1 मिनट पहले';
  return `ड्राफ्ट सहेजा गया, ${minutes} मिनट पहले`;
}

const SHORT_THEME_IDS = ['birthday', 'dinner', 'house-party', 'birthday-party'];

const PASTEL_ACCENTS = [
  '#E4D4F7',
  '#C9D6F8',
  '#B7E0F5',
  '#C5EDD8',
  '#F6E3A4',
  '#F6CFAE',
  '#D5E4C8',
  '#DDD4F5',
  '#C8E4F2',
  '#F3E6C4',
  '#151515',
  '#F5F2EA',
];

function hexColour(value: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(value) ? value : PASTEL_ACCENTS[0];
}

/** Blank 3D card colour on Create, before a title or a theme sets the mood. */
const DEFAULT_PREVIEW_ACCENT = '#2446C8';

function inkForAccent(hex: string): string {
  const raw = hex.replace('#', '');
  if (raw.length !== 6) return '#ffffff';
  const r = Number.parseInt(raw.slice(0, 2), 16);
  const g = Number.parseInt(raw.slice(2, 4), 16);
  const b = Number.parseInt(raw.slice(4, 6), 16);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.62 ? '#151515' : '#ffffff';
}

function FitBox({
  watch,
  children,
  layoutWidth = 360,
}: {
  watch: string;
  children: React.ReactNode;
  layoutWidth?: number;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const naturalRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 1, height: 0 });

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const natural = naturalRef.current;
    if (!frame || !natural) return;
    const measure = () => {
      const availableH = frame.clientHeight;
      const availableW = frame.clientWidth;
      const height = natural.offsetHeight;
      if (!availableH || !availableW || !height) return;
      // Lay the card out at a readable width, then scale the whole card.
      // Scaling only the height left the words wrapping one letter per line.
      const scale = Math.min(1, availableW / layoutWidth, (availableH / height) * 0.98);
      const nextHeight = Math.ceil(height * scale);
      setFit((current) =>
        Math.abs(current.scale - scale) < 0.01 && Math.abs(current.height - nextHeight) < 2
          ? current
          : { scale, height: nextHeight },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(natural);
    return () => observer.disconnect();
  }, [watch, layoutWidth]);

  const scaledWidth = Math.max(1, Math.round(layoutWidth * fit.scale));

  return (
    <div ref={frameRef} className="min-h-0 flex-1 overflow-hidden">
      <div className="mx-auto" style={{ height: fit.height || undefined, width: scaledWidth }}>
        <div style={{ width: layoutWidth, transform: `scale(${fit.scale})`, transformOrigin: 'top left' }}>
          <div ref={naturalRef}>{children}</div>
        </div>
      </div>
    </div>
  );
}

const fieldClass =
  'w-full px-4 py-2.5 rounded-xl border border-[#3a3a3a] bg-[#221f1c] text-[#f5f2ea] placeholder:text-[#777777] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D7FF00]';

export default function NewEventPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { dict, tr, locale } = useAppTheme();
  const hindi = locale === 'hi';
  const themeName = (id: string, fallback: string) => (hindi ? THEME_NAME_HI[id] ?? fallback : fallback);
  const errText = (message: string | undefined) => localizeError(message, hindi) as string | undefined;
  const draftIdRef = useRef(`draft-${Date.now()}`);
  const deletedRef = useRef(false);

  const [mode, setMode] = useState<'quick' | 'full' | null>(null);
  const [openSection, setOpenSection] = useState('essentials');
  const [showErrors, setShowErrors] = useState(false);
  const [showAllThemes, setShowAllThemes] = useState(false);
  const [styleMode, setStyleMode] = useState<'custom' | 'predefined' | null>(null);
  const [askingQuestion, setAskingQuestion] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [formatChoice, setFormatChoice] = useState<FormatChoice>('');
  const [startAt, setStartAt] = useState('');
  const [onlineUrl, setOnlineUrl] = useState('');
  const [locationName, setLocationName] = useState('');
  const [address, setAddress] = useState('');
  const [hideUntilRsvp, setHideUntilRsvp] = useState(false);
  const [musicUrl, setMusicUrl] = useState('');
  const [performers, setPerformers] = useState('');
  const [costPerPerson, setCostPerPerson] = useState<number | ''>('');
  const [paymentHandle, setPaymentHandle] = useState('');
  const [dressCode, setDressCode] = useState('');
  const [foodInfo, setFoodInfo] = useState('');
  const [parkingInfo, setParkingInfo] = useState('');
  const [accommodationInfo, setAccommodationInfo] = useState('');
  const [themeId, setThemeId] = useState('');
  const [fontId, setFontId] = useState<FontOptionId | ''>('');
  const [effectId, setEffectId] = useState<BackgroundEffectId | ''>('');
  const [customCoverUrl, setCustomCoverUrl] = useState('');
  const [cropperOpen, setCropperOpen] = useState(false);
  const [emojiDecorations, setEmojiDecorations] = useState<string[]>([]);
  const [emojiHint, setEmojiHint] = useState(false);
  const [stickerId, setStickerId] = useState('');
  const [accentColor, setAccentColor] = useState('');
  const [coverMode, setCoverMode] = useState<'gradient' | 'solid'>('gradient');
  const [driveAlbumUrl, setDriveAlbumUrl] = useState('');
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [showPhotos, setShowPhotos] = useState(false);
  const [mapsUrlOverride, setMapsUrlOverride] = useState('');
  const [venuePhone, setVenuePhone] = useState('');
  const [venueWebsite, setVenueWebsite] = useState('');
  const [autofilling, setAutofilling] = useState(false);
  const [autofillMsg, setAutofillMsg] = useState('');
  const [addressSuggestions, setAddressSuggestions] = useState<
    Array<{ name: string; address: string; mapsUrl: string; phone?: string; website?: string }>
  >([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showDriveHelp, setShowDriveHelp] = useState(false);
  const [driveBusy, setDriveBusy] = useState(false);
  const [driveNote, setDriveNote] = useState('');
  const [meetBusy, setMeetBusy] = useState(false);
  const [meetNote, setMeetNote] = useState('');
  const [googleConnected, setGoogleConnected] = useState(false);
  const [missedField, setMissedField] = useState<string | null>(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const closePreviewModal = useCallback(() => setPreviewModalOpen(false), []);
  useEscapeKey(previewModalOpen, closePreviewModal);
  const [phonePreview, setPhonePreview] = useState<'card' | 'invite'>('card');
  const [plusOnesChoice, setPlusOnesChoice] = useState<YesNo>('');
  const [maxPlusOnes, setMaxPlusOnes] = useState<number | ''>('');
  const [capacity, setCapacity] = useState<number | ''>('');
  const [visibilityChoice, setVisibilityChoice] = useState<VisibilityChoice>('');
  const [eventPassword, setEventPassword] = useState('');
  const [requireChoice, setRequireChoice] = useState<YesNo>('');
  const [registryUrl, setRegistryUrl] = useState('');
  const [questionnaires, setQuestionnaires] = useState<Array<{ id: string; prompt: string; required: boolean }>>([]);
  const [newQuestionPrompt, setNewQuestionPrompt] = useState('');
  const [guestEditableFields, setGuestEditableFields] = useState({
    music: false,
    food: false,
    photos: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [collaborators, setCollaborators] = useState<CollaboratorDraft[]>([]);

  const isOnline = formatChoice === 'online';

  const values: CreateFormValues = useMemo(
    () => ({
      title,
      description,
      formatChoice,
      startAt,
      locationName,
      address,
      onlineUrl,
      hideUntilRsvp,
      themeId,
      fontId,
      effectId,
      accentColor,
      coverMode,
      driveAlbumUrl,
      showPlaylist,
      showPhotos,
      musicUrl,
      performers,
      costPerPerson,
      paymentHandle,
      dressCode,
      foodInfo,
      parkingInfo,
      accommodationInfo,
      plusOnesChoice,
      maxPlusOnes,
      capacity,
      visibilityChoice,
      eventPassword,
      registryUrl,
      approvalChoice: requireChoice,
      guestMusic: guestEditableFields.music,
      guestFood: guestEditableFields.food,
      guestPhotos: guestEditableFields.photos,
      questionnaires,
      emojiDecorations,
      stickerId,
      mapsUrlOverride,
      venuePhone,
      venueWebsite,
      mode,
      styleMode,
      openSection,
    }),
    [
      title, description, formatChoice, startAt, locationName, address, onlineUrl, hideUntilRsvp,
      themeId, fontId, effectId, accentColor, coverMode, driveAlbumUrl, showPlaylist, showPhotos, musicUrl,
      performers, costPerPerson, paymentHandle, dressCode, foodInfo, parkingInfo, accommodationInfo,
      plusOnesChoice, maxPlusOnes, capacity, visibilityChoice, eventPassword, requireChoice, registryUrl,
      guestEditableFields, questionnaires, emojiDecorations, stickerId, mapsUrlOverride, venuePhone,
      venueWebsite, mode, styleMode, openSection,
    ],
  );

  const errors = essentialsErrors(values);
  const ready = essentialsComplete(values);

  useEffect(() => {
    if (!previewModalOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPreviewModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [previewModalOpen]);

  useEffect(() => {
    if (!coverComplete(values)) return;
    setError((current) =>
      current && (current.startsWith('Choose ') || current.includes('(Cover & style)')) ? null : current,
    );
  }, [values]);
  const added = addedSectionCount(values);
  const valuesRef = useRef(values);
  valuesRef.current = values;

  const applyValues = (next: CreateFormValues) => {
    setTitle(next.title || '');
    setDescription(next.description || '');
    setFormatChoice(next.formatChoice || '');
    setStartAt(next.startAt || '');
    setLocationName(next.locationName || '');
    setAddress(next.address || '');
    setOnlineUrl(next.onlineUrl || '');
    setHideUntilRsvp(Boolean(next.hideUntilRsvp));
    setThemeId(next.themeId || '');
    setFontId((next.fontId || '') as FontOptionId | '');
    setEffectId((next.effectId || '') as BackgroundEffectId | '');
    setAccentColor(next.accentColor || '');
    setCoverMode(next.coverMode === 'solid' ? 'solid' : 'gradient');
    setDriveAlbumUrl(next.driveAlbumUrl || '');
    setShowPlaylist(Boolean(next.showPlaylist));
    setShowPhotos(Boolean(next.showPhotos));
    setMusicUrl(next.musicUrl || '');
    setPerformers(next.performers || '');
    setCostPerPerson(next.costPerPerson ?? '');
    setPaymentHandle(next.paymentHandle || '');
    setDressCode(next.dressCode || '');
    setFoodInfo(next.foodInfo || '');
    setParkingInfo(next.parkingInfo || '');
    setAccommodationInfo(next.accommodationInfo || '');
    setPlusOnesChoice(next.plusOnesChoice || '');
    setMaxPlusOnes(next.maxPlusOnes ?? '');
    setCapacity(next.capacity ?? '');
    setVisibilityChoice(next.visibilityChoice || '');
    setEventPassword(next.eventPassword || '');
    setRegistryUrl(next.registryUrl || '');
    setRequireChoice(next.approvalChoice || '');
    setGuestEditableFields({
      music: Boolean(next.guestMusic),
      food: Boolean(next.guestFood),
      photos: Boolean(next.guestPhotos),
    });
    setQuestionnaires(Array.isArray(next.questionnaires) ? next.questionnaires : []);
    setEmojiDecorations(Array.isArray(next.emojiDecorations) ? next.emojiDecorations : []);
    setStickerId(next.stickerId || '');
    setMapsUrlOverride(next.mapsUrlOverride || '');
    setVenuePhone(next.venuePhone || '');
    setVenueWebsite(next.venueWebsite || '');
    setMode(next.mode || 'full');
    setStyleMode(next.styleMode || (next.themeId ? 'predefined' : null));
    setOpenSection(next.openSection || 'essentials');
  };

  const persistDraft = () => {
    if (deletedRef.current) return;
    const current = valuesRef.current;
    const dirty =
      current.title ||
      current.startAt ||
      current.locationName ||
      current.themeId ||
      current.description ||
      current.formatChoice;
    if (!dirty) return;
    const saved = upsertEventDraft({
      id: draftIdRef.current,
      title: current.title,
      updatedAt: new Date().toISOString(),
      values: current,
    });
    setSavedAt(saved.updatedAt);
  };
  const persistRef = useRef(persistDraft);
  persistRef.current = persistDraft;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const draftId = params.get('draft');
    if (draftId) {
      const draft = getEventDraft(draftId);
        if (draft) {
        draftIdRef.current = draft.id;
        applyValues({ ...emptyCreateValues(), ...draft.values });
        return;
      }
    }
    listEventDrafts();
    const tpl = params.get('template');
    if (!tpl) return;
    const matched = INVITE_THEMES.find((theme) => theme.id === tpl);
    if (!matched) return;
    setStyleMode('predefined');
    setThemeId(matched.id);
    setFontId(matched.defaultFont);
    setEffectId(matched.defaultEffect);
    setMode('quick');
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => persistRef.current(), 30000);
    const tick = window.setInterval(() => setNowTick(Date.now()), 20000);
    return () => {
      window.clearInterval(timer);
      window.clearInterval(tick);
    };
  }, []);

  useEffect(() => {
    const query = (address.trim().length >= 3 ? address : locationName).trim();
    if (isOnline || query.length < 3 || !showSuggestions) return;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/places/autocomplete?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.suggestions)) setAddressSuggestions(data.suggestions);
      } catch {
        // ignore
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [address, locationName, isOnline, showSuggestions]);

  useEffect(() => {
    setGoogleConnected(hasCachedGoogleAccessToken());
  }, [user]);

  const handleAutoCreateDriveFolder = async () => {
    setDriveBusy(true);
    setDriveNote(
      googleConnected
        ? tr('Creating shared Google Drive folder automatically...', 'शेयर्ड Google Drive फ़ोल्डर अपने आप बनाया जा रहा है...')
        : tr('Connecting Google once to create your shared Drive folder...', 'आपका शेयर्ड Drive फ़ोल्डर बनाने के लिए एक बार Google कनेक्ट किया जा रहा है...')
    );
    try {
      const created = await createSharedPhotoAlbumFolder(
        title.trim() || 'inviteo Event',
        user
      );
      setDriveAlbumUrl(created.url);
      setShowPhotos(true);
      setGoogleConnected(true);
      setDriveNote(tr('Shared Google Drive folder created & linked automatically.', 'शेयर्ड Google Drive फ़ोल्डर बन गया और अपने आप जुड़ गया।'));
    } catch (err) {
      setDriveNote(
        err instanceof Error
          ? err.message
          : tr('Could not auto-create Drive folder. You can still paste a Drive link below.', 'Drive फ़ोल्डर अपने आप नहीं बन सका। आप नीचे Drive लिंक पेस्ट कर सकते हैं।')
      );
      setShowDriveHelp(true);
    } finally {
      setDriveBusy(false);
    }
  };

  const toggleEmoji = (emoji: string) => {
    setEmojiDecorations((current) =>
      current.includes(emoji)
        ? current.filter((item) => item !== emoji)
        : current.length >= MAX_EMOJI_DECORATIONS
          ? current
          : [...current, emoji],
    );
  };

  const autoFillFromGoogle = async () => {
    const query = (locationName || address || '').trim();
    if (!query) {
      setError(dict.event.autofillNeedName);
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
      setMapsUrlOverride(mapsSearchUrl);
      const osmRes = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`,
        { headers: { Accept: 'application/json' } },
      );
      if (osmRes.ok) {
        const results = await osmRes.json();
        if (Array.isArray(results) && results[0]?.display_name) {
          setAddress(results[0].display_name);
          setAutofillMsg(tr('Address filled and a Google Maps link attached.', 'पता भर गया और Google Maps लिंक जुड़ गया।'));
          return;
        }
      }
      setAutofillMsg(tr('A Google Maps link is attached for this venue.', 'इस जगह के लिए Google Maps लिंक जुड़ गया है।'));
    } catch {
      setMapsUrlOverride(mapsSearchUrl);
      setAutofillMsg(tr('A Google Maps link is attached for this venue.', 'इस जगह के लिए Google Maps लिंक जुड़ गया है।'));
    } finally {
      setAutofilling(false);
    }
  };

  const applyTheme = (id: string) => {
    const theme = INVITE_THEMES.find((item) => item.id === id);
    if (!theme) return;
    setStyleMode('predefined');
    setThemeId(theme.id);
    setAccentColor('');
    setFontId(theme.defaultFont);
    setEffectId(theme.defaultEffect);
  };

  const pointToMissedField = (fieldKey: string, sectionId: string, message: string) => {
    setShowErrors(true);
    setError(message);
    setMissedField(fieldKey);
    if (mode === 'full') setOpenSection(sectionId);
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        const container = document.querySelector<HTMLElement>(`[data-field-key="${fieldKey}"]`);
        if (container) {
          container.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const focusable = container.querySelector<HTMLElement>('input, textarea, button, select');
          focusable?.focus();
        }
      }, 80);
    }
  };

  const handleSubmit = async (publishNow = false) => {
    if (publishNow) {
      if (!title.trim()) {
        pointToMissedField('title', 'essentials', 'Missing step (Essentials): Add an event title before publishing.');
        return;
      }
      if (!startAt) {
        pointToMissedField('startAt', 'essentials', 'Missing step (Essentials): Choose a date and start time.');
        return;
      }
      if (!formatChoice) {
        pointToMissedField('format', 'essentials', 'Missing step (Essentials): Choose In-person or Online.');
        return;
      }
      if (formatChoice === 'in-person' && !address.trim() && !locationName.trim()) {
        pointToMissedField('address', 'essentials', 'Missing step (Essentials): Add the venue or street address.');
        return;
      }
      if (formatChoice === 'online' && !onlineUrl.trim()) {
        pointToMissedField('onlineUrl', 'essentials', 'Missing step (Essentials): Add or generate a Google Meet link.');
        return;
      }
      if (startAt) {
        const when = new Date(startAt);
        if (!Number.isNaN(when.getTime()) && isPastDay(when.getFullYear(), when.getMonth() + 1, when.getDate())) {
          pointToMissedField('startAt', 'essentials', 'Missing step (Essentials): Choose a day that has not already passed.');
          return;
        }
      }
      if (mode === 'full' && !coverComplete(values)) {
        const coverMessage = Object.values(coverErrors(values))[0] || 'Choose a cover and style.';
        pointToMissedField(
          'coverStyle',
          'cover',
          `Missing step (Cover & style): ${coverMessage}`,
        );
        return;
      }
      if (musicUrl.trim() && !isValidSpotifyUrl(musicUrl)) {
        pointToMissedField('musicUrl', 'music', 'Invalid link (Music): Enter a valid Spotify playlist URL or pick one from Top on the Week.');
        return;
      }
      if (driveAlbumUrl.trim() && !isValidDriveUrl(driveAlbumUrl)) {
        pointToMissedField('driveAlbumUrl', 'decor', 'Invalid link (Decorations & photos): Enter a valid Google Drive link or auto-create one.');
        return;
      }
    }
    if (!title.trim()) {
      pointToMissedField('title', 'essentials', 'Add an event title before saving to your account.');
      return;
    }
    setMissedField(null);
    setError(null);
    setLoading(true);
    try {
      let meet = onlineUrl.trim();
      let album = driveAlbumUrl.trim();
      let photos = showPhotos;
      let googleWarning = '';
      const needMeet = isOnline && !isValidMeetUrl(meet);
      const needDrive = photos && !isValidDriveUrl(album);
      if (needMeet || needDrive) {
        try {
          const token = await getGoogleAccessToken(user);
          cacheGoogleAccessToken(token, user?.email);
          if (needMeet) {
            const created = await createGoogleMeetLinkWithToken(token, {
              title,
              startAt,
              timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
            });
            meet = created.meetUrl;
            setOnlineUrl(meet);
          }
          if (needDrive) {
            const created = await createSharedPhotoAlbumFolderWithToken(
              token,
              `${title.trim() || 'Event'} — Photos`,
            );
            album = created.url;
            setDriveAlbumUrl(album);
          }
          setGoogleConnected(true);
        } catch (err) {
          googleWarning = err instanceof Error ? err.message : tr('Google Drive or Meet could not be created.', 'Google Drive या Meet नहीं बन सके।');
        }
      }
      const usingPreset = styleMode === 'predefined' && Boolean(themeId);
      const usingCustom = styleMode === 'custom';
      const chosen = usingPreset ? getThemeById(themeId) : null;
      const payload = {
        event: {
          title,
          description,
          category: usingPreset && chosen ? chosen.name : 'Gathering',
          templateId: usingPreset ? themeId : usingCustom ? 'plain' : 'gathering',
          coverPath: usingCustom ? customCoverUrl : chosen?.coverPath || '',
          themeConfig: {
            themeId: usingPreset ? themeId : usingCustom ? 'plain' : 'gathering',
            fontId: usingPreset ? chosen?.defaultFont || '' : fontId || 'editorial',
            effectId: usingPreset ? chosen?.defaultEffect || 'none' : effectId || 'none',
            accentColor: usingCustom ? hexColour(accentColor) : '',
            coverStyle: usingCustom ? coverMode : 'gradient',
          },
          startAt: new Date(startAt).toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          location: {
            name: locationName.trim(),
            address: isOnline ? '' : address,
            isOnline,
            onlineUrl: meet,
            hideUntilRsvp,
          },
          musicUrl,
          performers: performers.split(',').map((part) => part.trim()).filter(Boolean),
          costPerPerson: costPerPerson === '' ? 0 : Number(costPerPerson),
          paymentHandle,
          ...(visibilityChoice ? { visibility: visibilityChoice } : {}),
          rsvpSettings: {
            allowPlusOnes: plusOnesChoice === 'yes',
            maxPlusOnesPerGuest: plusOnesChoice === 'yes' && maxPlusOnes !== '' ? Number(maxPlusOnes) : 0,
            capacity: capacity === '' ? null : Number(capacity),
            requireApproval: requireChoice === 'yes',
          },
          password: eventPassword.trim() || undefined,
          registryUrl: registryUrl.trim() || undefined,
          questionnaires,
          emojiDecorations,
          stickerId,
          accentColor,
          driveAlbumUrl: album,
          showPlaylist,
          showPhotos: photos,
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
      let data: { success?: boolean; error?: string; event?: { id: string } } | null = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        throw new Error(
          res.status === 401
            ? tr('Please sign in first to save or publish your invitation.', 'निमंत्रण सेव या प्रकाशित करने के लिए पहले साइन इन करें।')
            : tr('Server returned an unexpected response while saving your event. Please try again.', 'इवेंट सेव करते समय सर्वर से अनपेक्षित जवाब मिला। कृपया फिर से कोशिश करें।'),
        );
      }
      if (!res.ok || !data?.success || !data.event) {
        throw new Error(data?.error || (res.status === 401 ? tr('Please sign in first to publish.', 'प्रकाशित करने के लिए पहले साइन इन करें।') : tr('Failed to create event', 'इवेंट नहीं बन सका')));
      }
      removeEventDraft(draftIdRef.current);
      if (collaborators.length > 0 && data.event.id) {
        await Promise.all(
          collaborators.map((person) =>
            authFetch(`/api/events/${data.event!.id}/members`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                displayName: person.name,
                phoneNumber: person.phone || '',
                email: person.email || '',
              }),
            }).catch(() => null),
          ),
        );
      }
      if (googleWarning) {
        try {
          sessionStorage.setItem('inviteo-google-note', googleWarning);
        } catch {
          // ignore
        }
      }
      router.push(`/app/events/${data.event.id}${publishNow ? '?published=1' : ''}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : tr('Something went wrong', 'कुछ गड़बड़ हो गई'));
    } finally {
      setLoading(false);
    }
  };

  const saveDraft = () => {
    persistRef.current();
    setSavedAt(new Date().toISOString());
  };

  const deleteDraft = () => {
    if (!window.confirm(dict.event.deleteDraftConfirm)) return;
    deletedRef.current = true;
    removeEventDraft(draftIdRef.current);
    router.push('/app');
  };

  const openAndSave = (id: string) => {
    setOpenSection(id);
    persistRef.current();
  };

  const goNext = () => {
    const index = SECTIONS.findIndex((section) => section.id === openSection);
    if (openSection === 'essentials' && !ready) {
      setShowErrors(true);
      return;
    }
    if (openSection === 'cover' && !coverComplete(values)) {
      setShowErrors(true);
      return;
    }
    const next = SECTIONS[Math.min(SECTIONS.length - 1, index + 1)];
    openAndSave(next.id);
  };

  const goBack = () => {
    const index = SECTIONS.findIndex((section) => section.id === openSection);
    const prev = SECTIONS[Math.max(0, index - 1)];
    openAndSave(prev.id);
  };

  const themes = showAllThemes
    ? INVITE_THEMES
    : SHORT_THEME_IDS.map((id) => INVITE_THEMES.find((theme) => theme.id === id)).filter(Boolean);

  const choiceButton = (on: boolean) =>
    `min-h-[44px] rounded-full border px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7FF00] ${
      on ? 'bg-[#D7FF00] text-[#151515] border-[#D7FF00]' : 'bg-transparent text-[#f5f2ea] border-[#777777]'
    }`;

  const suggestionList = (
    items: typeof addressSuggestions,
    onPick: (item: (typeof addressSuggestions)[number]) => void,
  ) =>
    showSuggestions && items.length > 0 ? (
      <ul role="listbox" className="absolute z-30 left-0 right-0 mt-1 rounded-2xl border border-[#3a3a3a] bg-[#221f1c] overflow-hidden">
        {items.map((item, idx) => (
          <li key={`${item.address}-${idx}`}>
            <button
              type="button"
              onClick={() => onPick(item)}
              className="w-full text-left px-4 py-3 hover:bg-white/5 flex items-start gap-2"
            >
              <MapPin className="w-4 h-4 text-[#FF3D9A] mt-0.5 shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs font-bold truncate">{item.name}</span>
                <span className="block text-[11px] text-[#777777] truncate">{item.address}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    ) : null;

  const missedRing = (key: string) =>
    missedField === key ? 'rounded-2xl ring-2 ring-[#FF3D9A] p-2 -m-2 bg-[#FF3D9A]/5 transition' : '';

  const essentialsFields = (
    <div className="space-y-4">
      <div data-field-key="title" className={missedRing('title')}>
        <Input
          label={dict.event.titleLabel}
          placeholder={dict.event.titlePlaceholder}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (missedField === 'title') setMissedField(null);
          }}
          error={showErrors ? errText(errors.title) : undefined}
          aria-invalid={showErrors && Boolean(errors.title)}
        />
      </div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-[#777777]">
        {dict.event.descriptionLabel}
        <textarea
          rows={3}
          className="mt-1.5 w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 text-foreground placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
          placeholder={dict.event.descriptionPlaceholder}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>
      <div data-field-key="startAt" className={missedRing('startAt')}>
        <DateTimeField
          label={dict.event.startAtLabel}
          disablePast
          value={startAt}
          onChange={(next) => {
            setStartAt(next);
            if (missedField === 'startAt') setMissedField(null);
          }}
          error={showErrors ? errText(errors.startAt) : undefined}
        />
      </div>
      <fieldset data-field-key="format" className={missedRing('format')}>
        <legend className="text-xs font-semibold uppercase tracking-wider text-[#777777]">{tr('Event format', 'इवेंट का फ़ॉर्मेट')}</legend>
        <div className="grid grid-cols-2 gap-2 mt-1.5">
          <button type="button" aria-pressed={formatChoice === 'in-person'} className={choiceButton(formatChoice === 'in-person')} onClick={() => { setFormatChoice('in-person'); if (missedField === 'format') setMissedField(null); }}>
            <MapPin className="w-3.5 h-3.5 inline mr-1" /> {tr('In-person', 'आमने-सामने')}
          </button>
          <button type="button" aria-pressed={formatChoice === 'online'} className={choiceButton(formatChoice === 'online')} onClick={() => { setFormatChoice('online'); if (missedField === 'format') setMissedField(null); }}>
            <Video className="w-3.5 h-3.5 inline mr-1" /> {tr('Online', 'ऑनलाइन')}
          </button>
        </div>
        {showErrors && errors.format && <p className="text-xs text-[#FF3D9A] mt-1">{errText(errors.format)}</p>}
      </fieldset>
      {formatChoice && (
        <div data-field-key="address" className={`relative ${missedRing('address')}`}>
          <Input
            label={formatChoice === 'online' ? dict.event.locationLabel : tr('Location & Address (Type for live suggestions)', 'जगह और पता (लाइव सुझावों के लिए टाइप करें)')}
            placeholder={formatChoice === 'online' ? tr('e.g. Zoom / Google Meet Room', 'उदा. Zoom / Google Meet रूम') : tr('e.g. Sun-n-Sand Hotel or 100 Sunset Blvd, Indiranagar', 'उदा. Sun-n-Sand होटल या 100 Sunset Blvd, इंदिरानगर')}
            value={locationName}
            onFocus={() => setShowSuggestions(true)}
            onChange={(e) => {
              const val = e.target.value;
              setLocationName(val);
              if (formatChoice === 'in-person') {
                setAddress(val);
              }
              if (missedField === 'address') setMissedField(null);
              setShowSuggestions(true);
            }}
            error={showErrors ? errText(errors.location || errors.address) : undefined}
          />
          {formatChoice === 'in-person' && suggestionList(locationName.trim().length >= 3 ? addressSuggestions : [], (item) => {
            setLocationName(item.name);
            setAddress(item.address);
            setMapsUrlOverride(item.mapsUrl);
            if (item.phone) setVenuePhone(item.phone);
            if (item.website) setVenueWebsite(item.website);
            setAutofillMsg(`✓ ${item.address}`);
            setShowSuggestions(false);
            setAddressSuggestions([]);
          })}
        </div>
      )}
      {formatChoice === 'in-person' && (
        <div className="space-y-3">
          {address && address !== locationName && (
            <p className="text-xs text-[#a8a49c]">
              {tr('Selected address:', 'चुना गया पता:')} <span className="text-[#f5f2ea] font-medium">{address}</span>
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" size="sm" type="button" onClick={autoFillFromGoogle} isLoading={autofilling}>
              <MapPin className="w-3.5 h-3.5" /> {dict.event.autofill}
            </Button>
            {(mapsUrlOverride || locationName.trim() || address.trim()) && (
              <a
                href={mapsUrlOverride || buildGoogleMapsSearchUrl(address || locationName)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF3D9A]"
              >
                <ExternalLink className="w-3.5 h-3.5" /> {tr('Preview on Google Maps', 'Google Maps पर देखें')}
              </a>
            )}
          </div>
          {autofillMsg && <p className="text-xs text-[#FF3D9A]">{autofillMsg}</p>}
          <label className="flex items-center gap-2 text-xs text-[#f5f2ea]">
            <input type="checkbox" checked={hideUntilRsvp} onChange={(e) => setHideUntilRsvp(e.target.checked)} className="accent-[#D7FF00]" />
            {dict.event.hideLocationUntilRsvp}
          </label>
        </div>
      )}
      {formatChoice === 'online' && (
        <div data-field-key="onlineUrl" className={`space-y-2 ${missedRing('onlineUrl')}`}>
          <Input
            label={tr('Meeting link', 'मीटिंग लिंक')}
            placeholder="https://meet.google.com/xyz-abcd-efg"
            value={onlineUrl}
            onChange={(e) => {
              setOnlineUrl(e.target.value);
              if (missedField === 'onlineUrl') setMissedField(null);
            }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              isLoading={meetBusy}
              onClick={async () => {
                setMeetNote(
                  googleConnected
                    ? tr('Generating Google Meet link automatically...', 'Google Meet लिंक अपने आप बनाया जा रहा है...')
                    : tr('Connecting Google once to create your Meet link...', 'आपका Meet लिंक बनाने के लिए एक बार Google कनेक्ट किया जा रहा है...')
                );
                setMeetBusy(true);
                try {
                  const created = await createGoogleMeetLink(
                    {
                      title: title.trim() || 'inviteo gathering',
                      startAt: startAt || undefined,
                      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                    },
                    user
                  );
                  setOnlineUrl(created.meetUrl);
                  setGoogleConnected(true);
                  if (missedField === 'onlineUrl') setMissedField(null);
                  setMeetNote(tr('Google Meet link added automatically.', 'Google Meet लिंक अपने आप जुड़ गया।'));
                } catch (err) {
                  setMeetNote(err instanceof Error ? err.message : tr('Could not create a Google Meet link.', 'Google Meet लिंक नहीं बन सका।'));
                } finally {
                  setMeetBusy(false);
                }
              }}
            >
              <Video className="w-3.5 h-3.5" /> {tr('Auto-create Google Meet', 'Google Meet अपने आप बनाएं')}
            </Button>
            {googleConnected && (
              <span className="text-[11px] font-semibold text-[#D7FF00]">
                {tr('✓ Google connected — Meet & Drive automated', '✓ Google कनेक्ट है — Meet और Drive अपने आप')}
              </span>
            )}
          </div>
          {meetNote && (
            <p role="status" className="text-xs text-[#FF3D9A]">
              {meetNote}
            </p>
          )}
        </div>
      )}
    </div>
  );

  const pickedPreset = styleMode === 'predefined' && themeId ? getThemeById(themeId) : null;
  const previewThemeId = pickedPreset ? pickedPreset.id : styleMode === 'custom' ? 'plain' : 'birthday';
  const previewFont = (pickedPreset ? pickedPreset.defaultFont : fontId || 'editorial') as FontOptionId;
  const previewEffect = (
    pickedPreset ? pickedPreset.defaultEffect : styleMode === 'custom' ? effectId || 'none' : 'none'
  ) as BackgroundEffectId;

  const themePicker = (
    <div className="space-y-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#777777]">{tr('Theme', 'थीम')}</p>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label={tr('Theme', 'थीम')}>
        <button
          type="button"
          aria-pressed={styleMode === 'custom'}
          onClick={() => {
            setStyleMode('custom');
            setThemeId('');
            if (!accentColor || accentColor.toLowerCase() === '#d7ff00' || accentColor.toLowerCase() === '#ff3d9a') {
              setAccentColor(PASTEL_ACCENTS[0]);
            }
          }}
          className={choiceButton(styleMode === 'custom')}
        >
          {tr('Custom', 'कस्टम')}
        </button>
        <button
          type="button"
          aria-pressed={styleMode === 'predefined'}
          onClick={() => setStyleMode('predefined')}
          className={choiceButton(styleMode === 'predefined')}
        >
          {tr('Predefined', 'तैयार')}
        </button>
      </div>
      {styleMode === 'predefined' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button type="button" className="text-xs font-semibold text-[#FF3D9A] underline-offset-2 hover:underline" onClick={() => setShowAllThemes((open) => !open)}>
              {showAllThemes ? tr('Show fewer', 'कम दिखाएं') : tr('See all', 'सभी देखें')}
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {themes.map((theme) => theme && (
              <button
                key={theme.id}
                type="button"
                aria-pressed={themeId === theme.id}
                onClick={() => applyTheme(theme.id)}
                className={`rounded-xl border p-2.5 min-h-[76px] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D7FF00] ${themeId === theme.id ? 'border-[#D7FF00]' : 'border-[#3a3a3a]'}`}
                style={{ backgroundColor: theme.colors.canvas, color: theme.colors.text }}
              >
                <span className="block text-[10px] uppercase tracking-wider opacity-70">{hindi ? THEME_CATEGORY_HI[theme.category] ?? theme.category : theme.category}</span>
                <span className="block text-xs font-bold mt-2">{themeName(theme.id, theme.name)}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-[#777777]">{tr('The theme sets the heading font, accent and background. Change the event name in Essentials.', 'थीम शीर्षक का फ़ॉन्ट, एक्सेंट और बैकग्राउंड तय करती है। इवेंट का नाम "ज़रूरी जानकारी" में बदलें।')}</p>
        </div>
      )}
      {styleMode === 'custom' && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#777777] mb-2">{tr('Accent colour', 'एक्सेंट रंग')}</p>
            <div className="flex flex-wrap items-center gap-2">
              {PASTEL_ACCENTS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={color}
                  aria-pressed={accentColor.toLowerCase() === color.toLowerCase()}
                  onClick={() => setAccentColor(color)}
                  className={`w-9 h-9 rounded-full border-2 ${accentColor.toLowerCase() === color.toLowerCase() ? 'border-[#D7FF00]' : 'border-[#3a3a3a]'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
              <input
                type="color"
                aria-label={dict.event.colorCustom}
                value={hexColour(accentColor)}
                onChange={(e) => setAccentColor(e.target.value)}
                className="w-9 h-9 rounded-lg bg-transparent"
              />
              <input
                type="text"
                aria-label={tr('Hex colour', 'हेक्स रंग')}
                inputMode="text"
                spellCheck={false}
                maxLength={7}
                placeholder="#E4D4F7"
                value={accentColor}
                onChange={(e) => {
                  const next = e.target.value.trim();
                  if (/^#?[0-9a-fA-F]{0,6}$/.test(next)) {
                    setAccentColor(next.startsWith('#') || next === '' ? next : `#${next}`);
                  }
                }}
                className="w-28 px-3 py-2 rounded-xl border border-[#3a3a3a] bg-[#221f1c] text-sm text-[#f5f2ea] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D7FF00]"
              />
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#777777] mb-2">{tr('Background', 'बैकग्राउंड')}</p>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label={tr('Background', 'बैकग्राउंड')}>
              <button type="button" aria-pressed={coverMode === 'gradient'} onClick={() => setCoverMode('gradient')} className={choiceButton(coverMode === 'gradient')}>
                {tr('Gradient', 'ग्रेडिएंट')}
              </button>
              <button type="button" aria-pressed={coverMode === 'solid'} onClick={() => setCoverMode('solid')} className={choiceButton(coverMode === 'solid')}>
                {tr('Solid', 'सादा रंग')}
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setCropperOpen(true)}>
              <Crop className="w-3.5 h-3.5" /> {tr('Photo background', 'फोटो बैकग्राउंड')}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                const pick = pickRandomThemeSelection();
                setFontId(pick.fontId);
                setEffectId(pick.effectId);
                setAccentColor(PASTEL_ACCENTS[Math.floor(Math.random() * PASTEL_ACCENTS.length)]);
              }}
            >
              <Shuffle className="w-3.5 h-3.5" /> {tr('Randomize', 'रैंडम चुनें')}
            </Button>
          </div>
          {customCoverUrl && (
            <div className="flex items-center gap-3">
              <img src={customCoverUrl} alt={tr('Custom cover', 'अपनी कवर इमेज')} className="w-14 h-14 rounded-xl object-cover" />
              <button type="button" className="text-xs text-[#FF3D9A]" onClick={() => setCustomCoverUrl('')}>{tr('Remove photo', 'फोटो हटाएं')}</button>
            </div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#777777] mb-2">{tr('Heading font', 'शीर्षक का फ़ॉन्ट')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FONT_OPTIONS.map((font) => (
                <button
                  key={font.id}
                  type="button"
                  aria-pressed={(fontId || 'editorial') === font.id}
                  onClick={() => setFontId(font.id)}
                  className={`rounded-2xl border px-3 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D7FF00] ${(fontId || 'editorial') === font.id ? 'border-[#D7FF00]' : 'border-[#3a3a3a]'}`}
                >
                  <span className="block text-2xl leading-none text-[#f5f2ea]" style={{ fontFamily: font.displayFont }}>{font.sample}</span>
                  <span className="block text-[11px] text-[#777777] mt-1">{hindi ? FONT_LABEL_HI[font.id] ?? font.label : font.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#777777] mb-2">{tr('Background effect', 'बैकग्राउंड इफ़ेक्ट')}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {BACKGROUND_EFFECTS.map((effect) => (
                <button
                  key={effect.id}
                  type="button"
                  aria-pressed={(effectId || 'none') === effect.id}
                  onClick={() => setEffectId(effect.id)}
                  className={`rounded-2xl border px-3 py-3 text-left min-h-[72px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D7FF00] ${(effectId || 'none') === effect.id ? 'border-[#D7FF00]' : 'border-[#3a3a3a]'}`}
                >
                  <span className="block text-xs font-bold">{hindi ? EFFECT_HI[effect.id]?.label ?? effect.label : effect.label}</span>
                  <span className="block text-[11px] text-[#777777] mt-1">{hindi ? EFFECT_HI[effect.id]?.description ?? effect.description : effect.description}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const previewTheme = getThemeById(previewThemeId);
  const autoMoodColor = suggestColorFromText(title, description);
  const previewAccent =
    styleMode === 'custom' && accentColor
      ? hexColour(accentColor)
      : styleMode === 'predefined' && themeId
        ? previewTheme.colors.primary
        : title.trim() || description.trim()
          ? autoMoodColor
          : DEFAULT_PREVIEW_ACCENT;
  const previewInk =
    styleMode === 'predefined' && themeId ? previewTheme.colors.onPrimary : inkForAccent(previewAccent);
  const coverReady = coverComplete(values);
  const publishReady = mode === 'full' ? ready && coverReady : ready;
  const previewLocation = isOnline ? (onlineUrl ? 'Google Meet' : tr('Online event', 'ऑनलाइन इवेंट')) : (locationName || address || tr('Location TBD', 'जगह तय नहीं'));

  const previewWatch = [
    title,
    description,
    startAt,
    previewLocation,
    previewAccent,
    previewThemeId,
    previewFont,
    previewEffect,
    dressCode,
    foodInfo,
    parkingInfo,
    accommodationInfo,
    String(costPerPerson),
    emojiDecorations.join(''),
    stickerId,
    customCoverUrl,
    styleMode || '',
    coverMode,
  ].join('|');

  const renderFullInvite = (compact = false) => (
    <InviteCardRenderer
      data={{
        title: title || tr('Your Event Title', 'आपके इवेंट का शीर्षक'),
        description: description || tr('Event description will appear here to welcome your guests.', 'मेहमानों के स्वागत के लिए इवेंट का विवरण यहां दिखेगा।'),
        themeId: previewThemeId,
        fontId: previewFont,
        effectId: previewEffect,
        accentColor: previewAccent,
        backgroundMode: styleMode === 'custom' ? coverMode : 'gradient',
        coverPath: styleMode === 'custom' ? customCoverUrl || undefined : undefined,
        startAt,
        timeZone: clientTimeZone(),
        locationName: locationName || tr('Venue location', 'इवेंट की जगह'),
        address: isOnline ? '' : address,
        isOnline,
        dressCode,
        foodSituation: foodInfo,
        parkingInfo,
        accommodationInfo,
        costPerPerson: costPerPerson === '' ? 0 : Number(costPerPerson),
        emojiDecorations,
        stickerId,
        compact,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-3 text-xs">
        {isOnline && onlineUrl && (
          <a href={onlineUrl} target="_blank" rel="noreferrer" className="font-semibold underline">
            {tr('Join Google Meet', 'Google Meet से जुड़ें')}
          </a>
        )}
        {!isOnline && (mapsUrlOverride || address || locationName) && (
          <a href={mapsUrlOverride || buildGoogleMapsSearchUrl(address || locationName)} target="_blank" rel="noreferrer" className="font-semibold underline">
            {tr('Open in Google Maps', 'Google Maps में खोलें')}
          </a>
        )}
        {driveAlbumUrl && (
          <a href={driveAlbumUrl} target="_blank" rel="noreferrer" className="font-semibold underline">
            {tr('Google Drive Album', 'Google Drive एल्बम')}
          </a>
        )}
      </div>
    </InviteCardRenderer>
  );

  const previewCard = (
    <EventPreview3D
      title={title || tr('Your Event Title', 'आपके इवेंट का शीर्षक')}
      description={description || tr('Your invitation, as guests first see it.', 'आपका निमंत्रण, जैसा मेहमान उसे पहली बार देखते हैं।')}
      startAt={startAt}
      href="#preview"
      actionLabel={tr('Open Preview', 'पूर्वावलोकन खोलें')}
      accentColor={previewAccent}
      badgeColor={styleMode === 'predefined' && themeId ? previewTheme.colors.badgeBg : undefined}
      textColor={previewInk}
      metaText={previewLocation}
      coverImage={styleMode === 'custom' ? customCoverUrl || undefined : undefined}
      emojis={emojiDecorations}
      onSelect={() => setPreviewModalOpen(true)}
      timeZone={clientTimeZone()}
    />
  );

  const livePreview = (
    <div className="rounded-3xl border border-[#3a3a3a] bg-[#151515] p-3 lg:flex lg:h-full lg:min-h-0 lg:flex-col">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#777777] flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5 text-[#D7FF00]" /> {tr('Live preview', 'लाइव पूर्वावलोकन')}
        </p>
        <button
          type="button"
          onClick={() => setPreviewModalOpen(true)}
          className="min-h-11 text-xs font-semibold text-[#D7FF00] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D7FF00]"
        >
          {tr('Larger full invite', 'पूरा निमंत्रण बड़ा देखें')}
        </button>
      </div>
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-full bg-[#221f1c] p-1 lg:hidden" role="tablist" aria-label={tr('Preview', 'पूर्वावलोकन')}>
        <button
          type="button"
          role="tab"
          aria-selected={phonePreview === 'card'}
          onClick={() => setPhonePreview('card')}
          className={`min-h-11 rounded-full px-3 text-xs font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D7FF00] ${phonePreview === 'card' ? 'bg-[#D7FF00] text-[#151515]' : 'text-[#f5f2ea]'}`}
        >
          {tr('3D invite', '3D निमंत्रण')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={phonePreview === 'invite'}
          onClick={() => setPhonePreview('invite')}
          className={`min-h-11 rounded-full px-3 text-xs font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D7FF00] ${phonePreview === 'invite' ? 'bg-[#D7FF00] text-[#151515]' : 'text-[#f5f2ea]'}`}
        >
          {tr('Full invite', 'पूरा निमंत्रण')}
        </button>
      </div>
      <div className="lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-2 lg:gap-3">
        <div className={`${phonePreview === 'invite' ? 'hidden lg:flex' : 'flex'} min-h-0 min-w-0 flex-col lg:items-stretch`}>
          <p className="mb-1 hidden text-[10px] font-bold uppercase tracking-wider text-[#777777] lg:block">{tr('3D invite', '3D निमंत्रण')}</p>
          <div className="flex w-full justify-center py-1 lg:hidden">{previewCard}</div>
          <div className="hidden min-h-0 w-full flex-1 lg:flex">
            <FitBox watch={previewWatch} layoutWidth={220}>
              {previewCard}
            </FitBox>
          </div>
        </div>
        <div className={`${phonePreview === 'card' ? 'hidden lg:flex' : 'flex'} min-h-0 min-w-0 flex-col`}>
          <p className="mb-1 hidden text-[10px] font-bold uppercase tracking-wider text-[#777777] lg:block">{tr('Full invite', 'पूरा निमंत्रण')}</p>
          <div className="w-full lg:hidden">{renderFullInvite(true)}</div>
          <div className="hidden min-h-0 w-full flex-1 lg:flex">
            <FitBox watch={previewWatch} layoutWidth={360}>
              {renderFullInvite(false)}
            </FitBox>
          </div>
        </div>
      </div>
    </div>
  );

  const leftBlank = tr('Left blank', 'खाली छोड़ा गया');
  const formatLabel = formatChoice === 'in-person' ? tr('in-person', 'आमने-सामने') : formatChoice === 'online' ? tr('online', 'ऑनलाइन') : '';
  const reviewRows = [
    ['Essentials', sectionStatus('essentials', values), title ? `${title}, ${formatLabel || tr('format not chosen', 'फ़ॉर्मेट नहीं चुना')}` : leftBlank],
    ['Cover & style', sectionStatus('cover', values), themeId ? themeName(themeId, getThemeById(themeId).name) : tr('No theme chosen', 'कोई थीम नहीं चुनी')],
    ['Guest guide', sectionStatus('guide', values), [dressCode, foodInfo, parkingInfo, accommodationInfo].filter(Boolean).join(', ') || leftBlank],
    ['Music & activities', sectionStatus('music', values), [musicUrl, performers].filter(Boolean).join(', ') || leftBlank],
    ['Cost & payment', sectionStatus('cost', values), costPerPerson === '' && !paymentHandle ? leftBlank : [costPerPerson === '' ? '' : `₹ ${costPerPerson}`, paymentHandle].filter(Boolean).join(', ')],
    ['Decorations & photos', sectionStatus('decor', values), emojiDecorations.length || stickerId || accentColor || driveAlbumUrl ? tr('Added', 'जोड़ा गया') : leftBlank],
    ['RSVP & guest limits', sectionStatus('rsvp', values), plusOnesChoice || visibilityChoice || capacity !== '' ? tr('Choices saved', 'पसंद सेव हो गई') : tr('Left blank. Capacity stays unlimited if empty.', 'खाली छोड़ा गया। खाली होने पर क्षमता असीमित रहती है।')],
    ['Custom questions', sectionStatus('questions', values), questionnaires.length ? tr(`${questionnaires.length} questions`, `${questionnaires.length} सवाल`) : leftBlank],
  ] as const;

  const pageIntro = (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-serif font-bold tracking-tight text-foreground">{dict.event.createTitle}</h1>
        <p className="text-sm text-[#777777] mt-1">{tr('Start fast, or open every section. Nothing is filled in for you.', 'जल्दी शुरू करें, या हर सेक्शन खोलें। आपके लिए कुछ भी पहले से भरा नहीं है।')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6" role="group" aria-label={tr('Create mode', 'बनाने का तरीका')}>
        <button
          type="button"
          aria-pressed={mode === 'quick'}
          onClick={() => setMode('quick')}
          className={`rounded-2xl border-2 p-4 text-left min-h-[96px] bg-[#151515] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D7FF00] ${mode === 'quick' ? 'border-[#D7FF00] text-[#f5f2ea]' : 'border-[#3a3a3a] text-[#f5f2ea]'}`}
        >
          <span className={`block font-bold ${mode === 'quick' ? 'text-[#D7FF00]' : ''}`}>{tr('Quick invite', 'क्विक निमंत्रण')}</span>
          <span className="block text-sm mt-1 opacity-80">{tr('Essentials only. Publish in about 30 seconds.', 'बस ज़रूरी जानकारी। लगभग 30 सेकंड में प्रकाशित करें।')}</span>
        </button>
        <button
          type="button"
          aria-pressed={mode === 'full'}
          onClick={() => {
            setMode('full');
            persistRef.current();
          }}
          className={`rounded-2xl border-2 p-4 text-left min-h-[96px] bg-[#151515] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D7FF00] ${mode === 'full' ? 'border-[#D7FF00] text-[#f5f2ea]' : 'border-[#3a3a3a] text-[#f5f2ea]'}`}
        >
          <span className={`block font-bold ${mode === 'full' ? 'text-[#D7FF00]' : ''}`}>{tr('Full setup', 'पूरा सेटअप')}</span>
          <span className="block text-sm mt-1 opacity-80">{tr('Essentials and cover are required. Everything else can stay blank.', 'ज़रूरी जानकारी और कवर ज़रूरी हैं। बाकी सब खाली छोड़ सकते हैं।')}</span>
        </button>
      </div>

      {savedAt && (
        <p className="text-xs text-[#FF3D9A] mb-4" aria-live="polite">{hindi ? draftSavedLabelHi(savedAt, nowTick) : draftSavedLabel(savedAt, nowTick)}</p>
      )}
      {error && (
        <div className="mb-4 p-3 rounded-xl border border-[#FF3D9A] text-sm text-[#FF3D9A]" role="alert">{localizeError(error, hindi)}</div>
      )}
    </>
  );

  return (
    <div className="max-w-7xl mx-auto pt-2 pb-28 text-[#f5f2ea]">
      {mode ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="order-2 lg:order-1 lg:col-span-6 space-y-4">
            {pageIntro}
      {mode === 'quick' && (
        <div className="rounded-3xl bg-[#151515] border border-[#3a3a3a] p-4 sm:p-6 space-y-5">
          {essentialsFields}
          {themePicker}
          <button type="button" className="min-h-11 w-full text-left text-sm text-[#FF3D9A] underline-offset-2 hover:underline" onClick={() => setMode('full')}>
            {tr('Want more details? Switch to Full setup', 'और जानकारी जोड़नी है? पूरे सेटअप पर जाएं')}
          </button>
        </div>
      )}

      {mode === 'full' && (
        <div className="rounded-3xl bg-[#151515] border border-[#3a3a3a] p-3 sm:p-4">
          <div className="px-2 pt-2 pb-4">
            <div className="flex items-center justify-between text-xs text-[#777777] mb-2">
              <span>{ready && coverReady ? tr('Required steps done', 'ज़रूरी स्टेप पूरे हुए') : tr(`${(ready ? 1 : 0) + (coverReady ? 1 : 0)} of 2 required`, `2 में से ${(ready ? 1 : 0) + (coverReady ? 1 : 0)} ज़रूरी स्टेप पूरे`)}</span>
              <span>{tr(`${added} of 6 optional sections added`, `6 में से ${added} वैकल्पिक सेक्शन जोड़े गए`)}</span>
            </div>
            <div className="h-2 rounded-full bg-[#221f1c] overflow-hidden" aria-hidden="true">
              <div className="h-full bg-[#D7FF00] motion-reduce:transition-none transition-[width] duration-300" style={{ width: `${((ready ? 1 : 0) + (coverReady ? 1 : 0) + added) / 8 * 100}%` }} />
            </div>
          </div>
          <div className="space-y-2">
            {SECTIONS.map((section) => {
              const status = section.id === 'review' ? (publishReady ? 'done' : 'not-started') : sectionStatus(section.id, values);
              const open = openSection === section.id;
              return (
                <section key={section.id} className="rounded-2xl border border-[#3a3a3a] bg-[#1c1c1c] overflow-hidden">
                  <h2>
                    <button
                      type="button"
                      id={`${section.id}-tab`}
                      aria-expanded={open}
                      aria-controls={`${section.id}-panel`}
                      onClick={() => openAndSave(section.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D7FF00] ${open ? 'border-l-4 border-[#D7FF00]' : ''}`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">
                          {tr(section.name, SECTION_HI[section.id].name)}
                          {section.required && (
                            <span className="ml-2 align-middle text-[10px] font-bold uppercase tracking-wider text-[#FF3D9A]">{tr('Required', 'ज़रूरी')}</span>
                          )}
                        </span>
                        <span className="block text-xs text-[#777777]">{tr(section.hint, SECTION_HI[section.id].hint)}</span>
                      </span>
                      <span className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold ${status === 'done' ? 'bg-[#D7FF00] text-[#151515]' : status === 'in-progress' ? 'text-[#D7FF00]' : 'text-[#777777]'}`}>
                        {status === 'done' && <Check className="w-3 h-3" aria-hidden="true" />}
                        {status === 'done' ? tr('Done', 'पूरा') : status === 'in-progress' ? tr('In progress', 'जारी है') : tr('Not started', 'शुरू नहीं हुआ')}
                      </span>
                    </button>
                  </h2>
                  {open && (
                    <div id={`${section.id}-panel`} role="region" aria-labelledby={`${section.id}-tab`} className="px-4 pb-4 motion-reduce:transition-none">
                      {section.id === 'essentials' && essentialsFields}
                      {section.id === 'cover' && (
                        <div data-field-key="coverStyle" className={missedRing('coverStyle')}>
                          {themePicker}
                          {showErrors && !coverReady && (
                            <p className="mt-3 text-sm text-[#FF3D9A]" role="alert">
                              {localizeErrorList(Object.values(coverErrors(values)), hindi)}
                            </p>
                          )}
                        </div>
                      )}
                      {section.id === 'guide' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Input label={tr('Dress code', 'ड्रेस कोड')} placeholder={tr('e.g. Smart casual', 'उदा. स्मार्ट कैज़ुअल')} value={dressCode} onChange={(e) => setDressCode(e.target.value)} />
                          <Input label={tr('Food and drinks', 'खाना और ड्रिंक्स')} placeholder={tr('e.g. Dinner is on us', 'उदा. डिनर हमारी तरफ़ से')} value={foodInfo} onChange={(e) => setFoodInfo(e.target.value)} />
                          <Input label={tr('Parking', 'पार्किंग')} placeholder={tr('e.g. Street parking', 'उदा. सड़क किनारे पार्किंग')} value={parkingInfo} onChange={(e) => setParkingInfo(e.target.value)} />
                          <Input label={tr('Accommodation', 'ठहरने की व्यवस्था')} placeholder={tr('e.g. Two spare rooms', 'उदा. दो खाली कमरे')} value={accommodationInfo} onChange={(e) => setAccommodationInfo(e.target.value)} />
                        </div>
                      )}
                      {section.id === 'music' && (
                        <div className="space-y-4">
                          <div className="rounded-2xl border border-[#3a3a3a] bg-[#1a1816] p-3 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-bold text-[#f5f2ea] flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-[#D7FF00]" /> {tr('Top on the Week (Spotify)', 'इस हफ़्ते के टॉप (Spotify)')}
                              </p>
                              <span className="rounded-full bg-[#D7FF00]/15 text-[#D7FF00] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                                {tr('Weekly Picks', 'वीकली पिक्स')}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {getTopOfTheWeekSpotify().map((rec, idx) => {
                                const selected = musicUrl.trim() === rec.url;
                                return (
                                  <button
                                    key={rec.id}
                                    type="button"
                                    onClick={() => {
                                      setMusicUrl(rec.url);
                                      setShowPlaylist(true);
                                      if (missedField === 'musicUrl') setMissedField(null);
                                    }}
                                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition flex items-center gap-1.5 ${
                                      selected
                                        ? 'border-[#D7FF00] bg-[#D7FF00] text-[#151515]'
                                        : 'border-[#3a3a3a] bg-[#221f1c] text-[#f5f2ea] hover:border-[#D7FF00]/60'
                                    }`}
                                    title={rec.blurb}
                                  >
                                    {idx === 0 && (
                                      <span className={`text-[10px] font-extrabold uppercase ${selected ? 'text-[#151515]' : 'text-[#D7FF00]'}`}>
                                        {tr('#1 Top', '#1 टॉप')}
                                      </span>
                                    )}
                                    <span>{rec.name}</span>
                                  </button>
                                );
                              })}
                              {getSpotifyRecommendations({ themeId }).slice(0, 2).map((rec) => {
                                if (getTopOfTheWeekSpotify().some((t) => t.url === rec.url)) return null;
                                const selected = musicUrl.trim() === rec.url;
                                return (
                                  <button
                                    key={rec.id}
                                    type="button"
                                    onClick={() => {
                                      setMusicUrl(rec.url);
                                      setShowPlaylist(true);
                                      if (missedField === 'musicUrl') setMissedField(null);
                                    }}
                                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                      selected
                                        ? 'border-[#D7FF00] bg-[#D7FF00] text-[#151515]'
                                        : 'border-[#3a3a3a] bg-[#221f1c] text-[#f5f2ea] hover:border-[#D7FF00]/60'
                                    }`}
                                    title={rec.blurb}
                                  >
                                    {rec.name}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div data-field-key="musicUrl" className={missedRing('musicUrl')}>
                              <Input
                                label={tr('Playlist link (editable)', 'प्लेलिस्ट लिंक (बदल सकते हैं)')}
                                placeholder="https://open.spotify.com/playlist/..."
                                value={musicUrl}
                                onChange={(e) => {
                                  setMusicUrl(e.target.value);
                                  if (missedField === 'musicUrl') setMissedField(null);
                                }}
                              />
                              {musicUrl.trim() && (
                                <a href={normalizeExternalUrl(musicUrl)} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-[#FF3D9A]">
                                  <Music className="w-3 h-3" /> {tr('Open on Spotify', 'Spotify पर खोलें')}
                                </a>
                              )}
                            </div>
                            <Input label={tr('Performers or activities', 'कलाकार या गतिविधियां')} placeholder={tr('e.g. DJ, board games', 'उदा. DJ, बोर्ड गेम')} value={performers} onChange={(e) => setPerformers(e.target.value)} />
                          </div>
                        </div>
                      )}
                      {section.id === 'cost' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Input label={tr('Cost per person', 'प्रति व्यक्ति खर्च')} type="number" min={0} placeholder={tr('Leave empty if there is no cost', 'कोई खर्च न हो तो खाली छोड़ें')} value={costPerPerson} onChange={(e) => setCostPerPerson(e.target.value === '' ? '' : Number(e.target.value))} />
                          <Input label={tr('UPI or payment ID', 'UPI या पेमेंट ID')} placeholder="username@okhdfcbank" value={paymentHandle} onChange={(e) => setPaymentHandle(e.target.value)} />
                        </div>
                      )}
                      {section.id === 'decor' && (
                        <div className="space-y-4">
                          <div className="flex flex-wrap gap-1.5">
                            {EMOJI_SET.map((emoji) => (
                              <button key={emoji} type="button" aria-pressed={emojiDecorations.includes(emoji)} onClick={() => toggleEmoji(emoji)} className={`text-xl w-10 h-10 rounded-lg ${emojiDecorations.includes(emoji) ? 'bg-[#D7FF00] text-[#151515]' : 'bg-[#221f1c]'}`}>{emoji}</button>
                            ))}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              placeholder={tr('Type or paste any custom emoji (e.g. 🎧)', 'कोई भी अपनी पसंद का इमोजी टाइप या पेस्ट करें (उदा. 🎧)')}
                              aria-label={tr('Custom emoji', 'अपना इमोजी')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  const val = e.currentTarget.value.trim();
                                  const tokens = val ? splitEmojiTokens(val, MAX_EMOJI_DECORATIONS) : null;
                                  if (tokens) {
                                    setEmojiDecorations((current) => {
                                      const next = [...current];
                                      for (const token of tokens) {
                                        if (!next.includes(token) && next.length < MAX_EMOJI_DECORATIONS) next.push(token);
                                      }
                                      return next;
                                    });
                                    e.currentTarget.value = '';
                                    setEmojiHint(false);
                                  } else if (val) {
                                    setEmojiHint(true);
                                  }
                                }
                              }}
                              className="flex-1 min-h-[40px] px-3 rounded-xl border border-[#3a3a3a] bg-[#151515] text-sm text-white placeholder:text-[#777777]"
                            />
                            <span className="text-[11px] text-[#777777] shrink-0">
                              {emojiDecorations.length}/{MAX_EMOJI_DECORATIONS} · {tr('Press Enter', 'Enter दबाएं')}
                            </span>
                            {emojiHint && (
                              <span role="alert" className="basis-full text-[11px] text-[#ff7a7a]">
                                {tr('Only emoji can be added here, not text.', 'यहां सिर्फ़ इमोजी जोड़े जा सकते हैं, टेक्स्ट नहीं।')}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {STICKERS.map((sticker) => (
                              <button key={sticker.id} type="button" aria-pressed={stickerId === sticker.id} onClick={() => setStickerId(stickerId === sticker.id ? '' : sticker.id)} className={`rounded-xl border p-1 ${stickerId === sticker.id ? 'border-[#D7FF00]' : 'border-[#3a3a3a]'}`}>
                                <img src={sticker.src} alt={hindi ? STICKER_HI[sticker.id] ?? sticker.label : sticker.label} className="w-10 h-10" />
                              </button>
                            ))}
                          </div>
                          <div data-field-key="driveAlbumUrl" className={`flex flex-col sm:flex-row gap-2 ${missedRing('driveAlbumUrl')}`}>
                            <Input
                              placeholder={dict.event.drivePh}
                              value={driveAlbumUrl}
                              onChange={(e) => {
                                setDriveAlbumUrl(e.target.value);
                                if (missedField === 'driveAlbumUrl') setMissedField(null);
                              }}
                            />
                            <Button
                              variant="outline"
                              size="sm"
                              type="button"
                              isLoading={driveBusy}
                              onClick={handleAutoCreateDriveFolder}
                            >
                              {tr('Auto-create Drive Folder', 'Drive फ़ोल्डर अपने आप बनाएं')}
                            </Button>
                          </div>
                          {driveNote && <p role="status" className="text-xs text-[#D7FF00]">{driveNote}</p>}
                          {driveAlbumUrl && !isValidDriveUrl(driveAlbumUrl) && <p className="text-xs text-[#FF3D9A]">{tr('Use a Google Drive link.', 'Google Drive लिंक का उपयोग करें।')}</p>}
                          <button type="button" className="text-xs text-[#FF3D9A]" onClick={() => setShowDriveHelp((open) => !open)}>{showDriveHelp ? tr('Hide instructions', 'निर्देश छिपाएं') : dict.event.driveHelpToggle}</button>
                          {showDriveHelp && (
                            <ol className="list-decimal list-inside text-xs text-[#777777] space-y-1">
                              <li>{dict.event.driveHelpStep1}</li>
                              <li>{dict.event.driveHelpStep2}</li>
                              <li>{dict.event.driveHelpStep3}</li>
                              <li>{dict.event.driveHelpStep4}</li>
                            </ol>
                          )}
                          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[#D7FF00]" checked={showPhotos} onChange={(e) => setShowPhotos(e.target.checked)} /> {tr('Show the photo album on the invite', 'निमंत्रण पर फोटो एल्बम दिखाएं')}</label>
                        </div>
                      )}
                      {section.id === 'rsvp' && (
                        <div className="space-y-4">
                          <fieldset>
                            <legend className="text-xs uppercase tracking-wider text-[#777777]">{tr('Plus ones', 'प्लस वन')}</legend>
                            <div className="flex gap-2 mt-2">
                              <button type="button" aria-pressed={plusOnesChoice === 'yes'} className={choiceButton(plusOnesChoice === 'yes')} onClick={() => setPlusOnesChoice('yes')}>{tr('Allow +1s', '+1 की अनुमति दें')}</button>
                              <button type="button" aria-pressed={plusOnesChoice === 'no'} className={choiceButton(plusOnesChoice === 'no')} onClick={() => setPlusOnesChoice('no')}>{tr('No +1s', 'कोई +1 नहीं')}</button>
                            </div>
                          </fieldset>
                          {plusOnesChoice === 'yes' && (
                            <Input label={dict.event.maxPlusOnes} type="number" min={1} max={10} placeholder={tr('e.g. 1', 'उदा. 1')} value={maxPlusOnes} onChange={(e) => setMaxPlusOnes(e.target.value === '' ? '' : Number(e.target.value))} />
                          )}
                          <Input label={dict.event.capacity} type="number" placeholder={tr('Unlimited if empty', 'खाली होने पर असीमित')} value={capacity} onChange={(e) => setCapacity(e.target.value === '' ? '' : Number(e.target.value))} />
                          <fieldset>
                            <legend className="text-xs uppercase tracking-wider text-[#777777]">{dict.event.visibilityLabel}</legend>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {([['unlisted', tr('Unlisted', 'अनलिस्टेड')], ['private', tr('Private', 'निजी')], ['public', tr('Public', 'सार्वजनिक')]] as const).map(([id, label]) => (
                                <button key={id} type="button" aria-pressed={visibilityChoice === id} className={choiceButton(visibilityChoice === id)} onClick={() => setVisibilityChoice(id)}>{label}</button>
                              ))}
                            </div>
                          </fieldset>
                          <Input label={tr('Event password', 'इवेंट का पासवर्ड')} type="password" placeholder={tr('Leave blank for an open link', 'खुले लिंक के लिए खाली छोड़ें')} value={eventPassword} onChange={(e) => setEventPassword(e.target.value)} />
                          <Input label={tr('Registry link', 'रजिस्ट्री लिंक')} placeholder="https://..." value={registryUrl} onChange={(e) => setRegistryUrl(e.target.value)} />
                          <fieldset>
                            <legend className="text-xs uppercase tracking-wider text-[#777777]">{tr('Host approval', 'होस्ट की मंज़ूरी')}</legend>
                            <div className="flex gap-2 mt-2">
                              <button type="button" aria-pressed={requireChoice === 'yes'} className={choiceButton(requireChoice === 'yes')} onClick={() => setRequireChoice('yes')}>{tr('Ask me first', 'पहले मुझसे पूछें')}</button>
                              <button type="button" aria-pressed={requireChoice === 'no'} className={choiceButton(requireChoice === 'no')} onClick={() => setRequireChoice('no')}>{tr('Confirm guests yourself', 'मेहमानों को खुद कन्फ़र्म करें')}</button>
                            </div>
                          </fieldset>
                          <fieldset>
                            <legend className="text-xs uppercase tracking-wider text-[#777777]">{tr('Guests can add', 'मेहमान जोड़ सकते हैं')}</legend>
                            <div className="flex flex-wrap gap-3 mt-2 text-sm">
                              <label className="inline-flex items-center gap-2"><input className="accent-[#D7FF00]" type="checkbox" checked={guestEditableFields.music} onChange={(e) => setGuestEditableFields((fields) => ({ ...fields, music: e.target.checked }))} /> {tr('Playlist', 'प्लेलिस्ट')}</label>
                              <label className="inline-flex items-center gap-2"><input className="accent-[#D7FF00]" type="checkbox" checked={guestEditableFields.food} onChange={(e) => setGuestEditableFields((fields) => ({ ...fields, food: e.target.checked }))} /> {tr('Food notes', 'खाने के नोट्स')}</label>
                              <label className="inline-flex items-center gap-2"><input className="accent-[#D7FF00]" type="checkbox" checked={guestEditableFields.photos} onChange={(e) => setGuestEditableFields((fields) => ({ ...fields, photos: e.target.checked }))} /> {tr('Photos', 'फोटो')}</label>
                              <label className="inline-flex items-center gap-2"><input className="accent-[#D7FF00]" type="checkbox" checked={showPlaylist} onChange={(e) => setShowPlaylist(e.target.checked)} /> {tr('Show playlist', 'प्लेलिस्ट दिखाएं')}</label>
                            </div>
                          </fieldset>
                        </div>
                      )}
                      {section.id === 'questions' && (
                        <div className="space-y-3">
                          {questionnaires.length > 0 && (
                            <ul className="space-y-2">
                              {questionnaires.map((question) => (
                                <li key={question.id} className="flex items-center justify-between gap-2 text-sm">
                                  <span>{question.prompt}</span>
                                  <button type="button" className="text-[#FF3D9A] text-xs" onClick={() => setQuestionnaires(questionnaires.filter((item) => item.id !== question.id))}>{tr('Remove', 'हटाएं')}</button>
                                </li>
                              ))}
                            </ul>
                          )}
                          {questionnaires.length === 0 && !askingQuestion && <p className="text-sm text-[#777777]">{tr('No questions yet.', 'अभी कोई सवाल नहीं।')}</p>}
                          {askingQuestion && (
                            <div className="flex gap-2">
                              <Input placeholder={tr('e.g. Any song requests?', 'उदा. कोई गाने की फ़रमाइश?')} value={newQuestionPrompt} onChange={(e) => setNewQuestionPrompt(e.target.value)} />
                              <Button type="button" variant="secondary" className="shrink-0" onClick={() => {
                                if (!newQuestionPrompt.trim() || questionnaires.length >= 10) return;
                                setQuestionnaires([...questionnaires, { id: `q-${Date.now()}`, prompt: newQuestionPrompt.trim(), required: false }]);
                                setNewQuestionPrompt('');
                                setAskingQuestion(false);
                              }}>{tr('Add', 'जोड़ें')}</Button>
                            </div>
                          )}
                          {questionnaires.length < 10 && (
                            <button type="button" className="text-sm font-semibold text-[#FF3D9A]" onClick={() => setAskingQuestion(true)}>{tr('Add a question', 'सवाल जोड़ें')}</button>
                          )}
                        </div>
                      )}
                      {section.id === 'review' && (
                        <div className="space-y-4">
                          <p className="text-sm text-[#777777]">{tr('Essentials and Cover & style are required. Every other section can stay blank. The 3D invite and the full invite stay on screen while you fill this in.', 'ज़रूरी जानकारी और कवर व स्टाइल ज़रूरी हैं। बाकी हर सेक्शन खाली छोड़ सकते हैं। इसे भरते समय 3D निमंत्रण और पूरा निमंत्रण स्क्रीन पर दिखते रहते हैं।')}</p>
                          <CollaboratorInvite people={collaborators} onChange={setCollaborators} />
                          {!ready && (
                            <button type="button" className="text-sm text-[#FF3D9A] font-semibold" onClick={() => { setShowErrors(true); setOpenSection('essentials'); }}>
                              {tr('Essentials are missing. Fix them.', 'ज़रूरी जानकारी बाकी है। उसे पूरा करें।')}
                            </button>
                          )}
                          {ready && !coverReady && (
                            <button type="button" className="text-sm text-[#FF3D9A] font-semibold" onClick={() => { setShowErrors(true); setOpenSection('cover'); }}>
                              {tr('Cover & style is missing. Choose a look.', 'कवर और स्टाइल बाकी है। एक लुक चुनें।')}
                            </button>
                          )}
                          <ul className="space-y-2">
                            {reviewRows.map(([name, status, summary], index) => (
                              <li key={name} className="flex items-start justify-between gap-3 rounded-xl border border-[#3a3a3a] px-3 py-2">
                                <span>
                                  <span className="block text-sm font-semibold">{tr(name, SECTION_HI[SECTIONS[index].id].name)}</span>
                                  <span className="block text-xs text-[#777777]">{summary}</span>
                                </span>
                                <button type="button" className="text-xs font-semibold text-[#FF3D9A] shrink-0" onClick={() => setOpenSection(SECTIONS[index].id)}>
                                  {status === 'done' ? tr('Edit', 'बदलें') : tr('Add', 'जोड़ें')}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      )}
            <div className="mt-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#3a3a3a] bg-[#151515] px-3 py-2">
            {mode === 'full' ? (
              <div className="flex gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={goBack} disabled={openSection === 'essentials'}>{tr('Back', 'पीछे')}</Button>
                <Button type="button" variant="secondary" size="sm" onClick={goNext} disabled={openSection === 'review'}>{tr('Next', 'आगे')}</Button>
              </div>
            ) : <span />}
            <div className="flex flex-col items-stretch sm:items-end gap-2">
              {!publishReady && (mode === 'quick' || openSection === 'review') && (
                <p className="text-xs text-[#FF3D9A] sm:text-right" role="status">
                  {localizeErrorList(
                    [
                      ...Object.values(errors),
                      ...(mode === 'full' ? Object.values(coverErrors(values)) : []),
                    ],
                    hindi,
                  )}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" size="sm" isLoading={loading} onClick={saveDraft}>
                <Save className="w-4 h-4" /> {dict.event.saveDraft}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={deleteDraft}>
                <Trash2 className="w-4 h-4" /> {dict.event.deleteDraft}
              </Button>
              <Button type="button" variant="primary" size="sm" isLoading={loading} onClick={() => { setShowErrors(true); handleSubmit(true); }}>
                <Share2 className="w-4 h-4" /> {tr('Publish', 'प्रकाशित करें')}
              </Button>
              </div>
            </div>
          </div>
        </div>
          </div>
          <div className="order-1 min-w-0 lg:sticky lg:top-20 lg:z-30 lg:order-2 lg:col-span-6 lg:h-[calc(100dvh-14rem)]">
            {livePreview}
          </div>
        </div>
      ) : (
        pageIntro
      )}

      {previewModalOpen && (
        <div
          className="fixed inset-0 z-[120] flex justify-center bg-[#101010]"
          role="dialog"
          aria-modal="true"
          aria-label={tr('Full invitation preview', 'पूरे निमंत्रण का पूर्वावलोकन')}
        >
          <div className="flex h-full w-full max-w-lg flex-col bg-[#151515]">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#3a3a3a] px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
              <p className="text-sm font-semibold text-[#f5f2ea]">{tr('Full invite', 'पूरा निमंत्रण')}</p>
              <Button type="button" variant="secondary" size="sm" onClick={() => setPreviewModalOpen(false)}>
                {tr('Close Preview', 'पूर्वावलोकन बंद करें')}
              </Button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              {renderFullInvite(false)}
            </div>
          </div>
        </div>
      )}

      <ImageCropperModal isOpen={cropperOpen} onClose={() => setCropperOpen(false)} onSave={(dataUrl) => setCustomCoverUrl(dataUrl)} />
    </div>
  );
}
