export type FormatChoice = '' | 'in-person' | 'online';
export type YesNo = '' | 'yes' | 'no';
export type VisibilityChoice = '' | 'unlisted' | 'private' | 'public';
export type SectionStatus = 'not-started' | 'in-progress' | 'done';

export interface CreateFormValues {
  title: string;
  description: string;
  formatChoice: FormatChoice;
  startAt: string;
  locationName: string;
  address: string;
  onlineUrl: string;
  hideUntilRsvp: boolean;
  themeId: string;
  fontId: string;
  effectId: string;
  accentColor: string;
  coverMode: 'gradient' | 'solid';
  driveAlbumUrl: string;
  showPlaylist: boolean;
  showPhotos: boolean;
  musicUrl: string;
  performers: string;
  costPerPerson: number | '';
  paymentHandle: string;
  dressCode: string;
  foodInfo: string;
  parkingInfo: string;
  accommodationInfo: string;
  plusOnesChoice: YesNo;
  maxPlusOnes: number | '';
  capacity: number | '';
  visibilityChoice: VisibilityChoice;
  eventPassword: string;
  registryUrl: string;
  approvalChoice: YesNo;
  guestMusic: boolean;
  guestFood: boolean;
  guestPhotos: boolean;
  questionnaires: Array<{ id: string; prompt: string; required: boolean }>;
  emojiDecorations: string[];
  stickerId: string;
  mapsUrlOverride: string;
  venuePhone: string;
  venueWebsite: string;
  mode: 'quick' | 'full' | null;
  styleMode: 'custom' | 'predefined' | null;
  openSection: string;
}

export interface StoredEventDraft {
  id: string;
  title: string;
  updatedAt: string;
  values: CreateFormValues;
}

const LIST_KEY = 'inviteo_event_drafts';
const LEGACY_KEY = 'inviteo_event_draft';

export function essentialsErrors(values: Pick<
  CreateFormValues,
  'title' | 'startAt' | 'formatChoice' | 'locationName' | 'address'
>): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!values.title.trim()) errors.title = 'Add an event title.';
  if (!values.startAt) errors.startAt = 'Add a date and start time.';
  if (!values.formatChoice) errors.format = 'Choose in-person or online.';
  if (!values.locationName.trim()) errors.location = 'Add a location or venue.';
  if (values.formatChoice === 'in-person' && !values.address.trim()) {
    errors.address = 'Add the street address for an in-person event.';
  }
  return errors;
}

export function essentialsComplete(values: CreateFormValues): boolean {
  return Object.keys(essentialsErrors(values)).length === 0;
}

const ACCENT_HEX = /^#[0-9a-fA-F]{6}$/;

/** Cover & style is required in Full setup: a predefined theme, or a custom accent. */
export function coverComplete(
  values: Pick<CreateFormValues, 'styleMode' | 'themeId' | 'accentColor'>,
): boolean {
  if (values.styleMode === 'predefined') return Boolean(values.themeId.trim());
  if (values.styleMode === 'custom') return ACCENT_HEX.test(values.accentColor.trim());
  return false;
}

export function coverErrors(
  values: Pick<CreateFormValues, 'styleMode' | 'themeId' | 'accentColor'>,
): Record<string, string> {
  if (coverComplete(values)) return {};
  if (values.styleMode === 'predefined') return { theme: 'Choose a theme.' };
  if (values.styleMode === 'custom') return { accent: 'Choose an accent colour.' };
  return { style: 'Choose Custom or Predefined.' };
}

function filled(...parts: Array<string | number | boolean | undefined>): boolean {
  return parts.some((part) => {
    if (typeof part === 'boolean') return part;
    if (typeof part === 'number') return true;
    return Boolean(part && String(part).trim());
  });
}

export function sectionStatus(id: string, values: CreateFormValues): SectionStatus {
  if (id === 'essentials') {
    if (essentialsComplete(values)) return 'done';
    if (
      filled(values.title, values.startAt, values.locationName, values.address, values.onlineUrl, values.description) ||
      values.formatChoice
    ) {
      return 'in-progress';
    }
    return 'not-started';
  }
  if (id === 'cover') {
    if (coverComplete(values)) return 'done';
    if (
      values.styleMode ||
      filled(values.themeId, values.fontId, values.effectId, values.accentColor)
    ) {
      return 'in-progress';
    }
    return 'not-started';
  }
  if (id === 'guide') {
    const any = filled(values.dressCode, values.foodInfo, values.parkingInfo, values.accommodationInfo);
    return any ? 'done' : 'not-started';
  }
  if (id === 'music') {
    return filled(values.musicUrl, values.performers) ? 'done' : 'not-started';
  }
  if (id === 'cost') {
    return filled(values.paymentHandle) || values.costPerPerson !== '' ? 'done' : 'not-started';
  }
  if (id === 'decor') {
    const any =
      values.emojiDecorations.length > 0 ||
      filled(values.stickerId, values.accentColor, values.driveAlbumUrl) ||
      values.showPhotos;
    return any ? 'done' : 'not-started';
  }
  if (id === 'rsvp') {
    const any =
      values.plusOnesChoice !== '' ||
      values.approvalChoice !== '' ||
      values.visibilityChoice !== '' ||
      values.capacity !== '' ||
      filled(values.eventPassword, values.registryUrl) ||
      values.guestMusic ||
      values.guestFood ||
      values.guestPhotos ||
      values.showPlaylist ||
      values.hideUntilRsvp;
    return any ? 'done' : 'not-started';
  }
  if (id === 'questions') {
    return values.questionnaires.length > 0 ? 'done' : 'not-started';
  }
  return 'not-started';
}

export const OPTIONAL_SECTION_IDS = ['guide', 'music', 'cost', 'decor', 'rsvp', 'questions'] as const;

export function addedSectionCount(values: CreateFormValues): number {
  return OPTIONAL_SECTION_IDS.filter((id) => sectionStatus(id, values) === 'done').length;
}

export function draftSavedLabel(updatedAt: string, now = Date.now()): string {
  const then = new Date(updatedAt).getTime();
  if (Number.isNaN(then)) return 'Draft saved';
  const minutes = Math.max(0, Math.round((now - then) / 60000));
  if (minutes < 1) return 'Draft saved, just now';
  if (minutes === 1) return 'Draft saved, 1 minute ago';
  return `Draft saved, ${minutes} minutes ago`;
}

function readList(): StoredEventDraft[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeList(list: StoredEventDraft[]) {
  localStorage.setItem(LIST_KEY, JSON.stringify(list.slice(0, 20)));
}

export function listEventDrafts(): StoredEventDraft[] {
  const list = readList().sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  if (list.length === 0 && typeof window !== 'undefined') {
    try {
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (!legacy) return list;
      const parsed = JSON.parse(legacy) as Partial<CreateFormValues> & { title?: string };
      if (!parsed || typeof parsed !== 'object') return list;
      const imported = upsertEventDraft({
        id: `legacy-${Date.now()}`,
        title: parsed.title || 'Untitled draft',
        updatedAt: new Date().toISOString(),
        values: { ...emptyCreateValues(), ...parsed, title: parsed.title || '' },
      });
      localStorage.removeItem(LEGACY_KEY);
      return [imported];
    } catch {
      return list;
    }
  }
  return list;
}

export function getEventDraft(id: string): StoredEventDraft | null {
  return listEventDrafts().find((draft) => draft.id === id) || null;
}

export function upsertEventDraft(draft: StoredEventDraft): StoredEventDraft {
  const list = readList().filter((item) => item.id !== draft.id);
  const next = { ...draft, title: draft.values.title.trim() || 'Untitled draft' };
  try {
    writeList([next, ...list]);
  } catch {
    const slim = {
      ...next,
      values: { ...next.values },
    };
    writeList([slim, ...list]);
  }
  return next;
}

export function removeEventDraft(id: string) {
  writeList(readList().filter((item) => item.id !== id));
  try {
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    // ignore
  }
}

export function emptyCreateValues(): CreateFormValues {
  return {
    title: '',
    description: '',
    formatChoice: '',
    startAt: '',
    locationName: '',
    address: '',
    onlineUrl: '',
    hideUntilRsvp: false,
    themeId: '',
    fontId: '',
    effectId: '',
    accentColor: '',
    coverMode: 'gradient',
    driveAlbumUrl: '',
    showPlaylist: false,
    showPhotos: false,
    musicUrl: '',
    performers: '',
    costPerPerson: '',
    paymentHandle: '',
    dressCode: '',
    foodInfo: '',
    parkingInfo: '',
    accommodationInfo: '',
    plusOnesChoice: '',
    maxPlusOnes: '',
    capacity: '',
    visibilityChoice: '',
    eventPassword: '',
    registryUrl: '',
    approvalChoice: '',
    guestMusic: false,
    guestFood: false,
    guestPhotos: false,
    questionnaires: [],
    emojiDecorations: [],
    stickerId: '',
    mapsUrlOverride: '',
    venuePhone: '',
    venueWebsite: '',
    mode: null,
    styleMode: null,
    openSection: 'essentials',
  };
}
