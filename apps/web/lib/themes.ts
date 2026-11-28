export type BackgroundEffectId =
  | 'none'
  | 'aurora'
  | 'grain'
  | 'starfield'
  | 'orbs'
  | 'shimmer'
  | 'confetti'
  | 'hearts'
  | 'balloons';

export type ButtonStyleId = 'pill' | 'rounded' | 'sharp' | 'glass';

export type FontOptionId =
  | 'editorial'
  | 'modern'
  | 'playful'
  | 'serif-luxe'
  | 'mono-studio'
  | 'clean-sans'
  | 'classic'
  | 'fancy'
  | 'elegant'
  | 'spray'
  | 'doodle';

export interface FontOption {
  id: FontOptionId;
  label: string;
  displayFont: string;
  bodyFont: string;
  sample: string;
}

export interface BackgroundEffectOption {
  id: BackgroundEffectId;
  label: string;
  description: string;
  emoji: string;
  category: 'all' | 'trending' | 'seasonal' | 'classic' | 'fun';
}

export interface InviteThemeConfig {
  id: string;
  name: string;
  category: 'celebration' | 'minimal' | 'meal' | 'nightlife' | 'cultural' | 'outdoor' | 'night-in';
  isDark: boolean;
  coverPath: string;
  defaultFont: FontOptionId;
  defaultEffect: BackgroundEffectId;
  buttonStyle: ButtonStyleId;
  colors: {
    canvas: string;
    surface: string;
    text: string;
    muted: string;
    primary: string;
    onPrimary: string;
    border: string;
    badgeBg: string;
  };
}

export const FONT_OPTIONS: FontOption[] = [
  {
    id: 'classic',
    label: 'Handwritten',
    displayFont: '"Caveat", "Comic Sans MS", cursive',
    bodyFont: '"Caveat", "Comic Sans MS", cursive',
    sample: 'event',
  },
  {
    id: 'fancy',
    label: 'Script',
    displayFont: '"Pacifico", "Segoe Script", cursive',
    bodyFont: '"Nunito", system-ui, sans-serif',
    sample: 'event',
  },
  {
    id: 'playful',
    label: 'Bubbly',
    displayFont: '"Fredoka", "Nunito", system-ui, sans-serif',
    bodyFont: '"Fredoka", "Nunito", system-ui, sans-serif',
    sample: 'event',
  },
  {
    id: 'elegant',
    label: 'Marker',
    displayFont: '"Permanent Marker", "Comic Sans MS", cursive',
    bodyFont: '"Nunito", system-ui, sans-serif',
    sample: 'event',
  },
  {
    id: 'editorial',
    label: 'Poster',
    displayFont: '"Abril Fatface", Georgia, serif',
    bodyFont: '"Nunito", system-ui, sans-serif',
    sample: 'event',
  },
  {
    id: 'modern',
    label: 'Block',
    displayFont: '"Lilita One", "Arial Black", system-ui, sans-serif',
    bodyFont: '"Nunito", system-ui, sans-serif',
    sample: 'event',
  },
  {
    id: 'spray',
    label: 'Spray',
    displayFont: '"Bungee", "Arial Black", system-ui, sans-serif',
    bodyFont: '"Nunito", system-ui, sans-serif',
    sample: 'event',
  },
  {
    id: 'doodle',
    label: 'Doodle',
    displayFont: '"Gochi Hand", "Comic Sans MS", cursive',
    bodyFont: '"Gochi Hand", "Comic Sans MS", cursive',
    sample: 'event',
  },
  {
    id: 'serif-luxe',
    label: 'Story',
    displayFont: '"Fraunces", Georgia, serif',
    bodyFont: '"Nunito", system-ui, sans-serif',
    sample: 'event',
  },
  {
    id: 'mono-studio',
    label: 'Mono',
    displayFont: '"JetBrains Mono", ui-monospace, monospace',
    bodyFont: '"Nunito", system-ui, sans-serif',
    sample: 'event',
  },
  {
    id: 'clean-sans',
    label: 'Round',
    displayFont: '"Nunito", system-ui, sans-serif',
    bodyFont: '"Nunito", system-ui, sans-serif',
    sample: 'event',
  },
];

export const BACKGROUND_EFFECTS: BackgroundEffectOption[] = [
  { id: 'none', label: 'None', description: 'Clean surface', emoji: '🚫', category: 'classic' },
  { id: 'aurora', label: 'Aurora', description: 'Drifting glow', emoji: '🌌', category: 'trending' },
  { id: 'orbs', label: 'Orbs', description: 'Floating lights', emoji: '🫧', category: 'fun' },
  { id: 'starfield', label: 'Stars', description: 'Twinkling night', emoji: '✨', category: 'classic' },
  { id: 'shimmer', label: 'Shimmer', description: 'Silk light sweep', emoji: '💫', category: 'trending' },
  { id: 'grain', label: 'Grain', description: 'Film texture', emoji: '🎞️', category: 'classic' },
  { id: 'confetti', label: 'Confetti', description: 'Falling celebration', emoji: '🎊', category: 'trending' },
  { id: 'hearts', label: 'Hearts', description: 'Floating hearts', emoji: '💕', category: 'seasonal' },
  { id: 'balloons', label: 'Balloons', description: 'Rising balloons', emoji: '🎈', category: 'fun' },
];

export const INVITE_THEMES: InviteThemeConfig[] = [
  {
    id: 'birthday',
    name: 'Sleepover',
    category: 'night-in',
    isDark: false,
    coverPath: '/assets/covers/birthday.svg',
    defaultFont: 'playful',
    defaultEffect: 'aurora',
    buttonStyle: 'pill',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#ff3d9a',
      onPrimary: '#151515',
      border: '#151515',
      badgeBg: '#d7ff00',
    },
  },
  {
    id: 'wedding',
    name: 'Ivory & Ink Wedding',
    category: 'cultural',
    isDark: false,
    coverPath: '/assets/covers/wedding.svg',
    defaultFont: 'serif-luxe',
    defaultEffect: 'shimmer',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#151515',
      onPrimary: '#f5f2ea',
      border: '#151515',
      badgeBg: '#ff764a',
    },
  },
  {
    id: 'dinner',
    name: 'Rooftop Supper',
    category: 'meal',
    isDark: false,
    coverPath: '/assets/covers/dinner.svg',
    defaultFont: 'editorial',
    defaultEffect: 'grain',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#d7ff00',
      onPrimary: '#151515',
      border: '#151515',
      badgeBg: '#d7ff00',
    },
  },
  {
    id: 'house-party',
    name: 'Neon House Party',
    category: 'nightlife',
    isDark: true,
    coverPath: '/assets/covers/house-party.svg',
    defaultFont: 'modern',
    defaultEffect: 'orbs',
    buttonStyle: 'pill',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#f5f2ea',
      muted: '#878787',
      primary: '#d7ff00',
      onPrimary: '#151515',
      border: '#d7ff00',
      badgeBg: '#ff3d9a',
    },
  },
  {
    id: 'meetup',
    name: 'Friday Plans',
    category: 'minimal',
    isDark: false,
    coverPath: '/assets/covers/meetup.svg',
    defaultFont: 'clean-sans',
    defaultEffect: 'none',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#ffffff',
      surface: '#f5f2ea',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#5b6cff',
      onPrimary: '#ffffff',
      border: '#151515',
      badgeBg: '#5b6cff',
    },
  },
  {
    id: 'festival',
    name: 'Sangeet Night',
    category: 'cultural',
    isDark: false,
    coverPath: '/assets/covers/festival.svg',
    defaultFont: 'serif-luxe',
    defaultEffect: 'shimmer',
    buttonStyle: 'pill',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#ff3d9a',
      onPrimary: '#151515',
      border: '#ff764a',
      badgeBg: '#ff764a',
    },
  },
  {
    id: 'graduation',
    name: 'Board Game Night',
    category: 'night-in',
    isDark: false,
    coverPath: '/assets/covers/graduation.svg',
    defaultFont: 'editorial',
    defaultEffect: 'shimmer',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#5b6cff',
      onPrimary: '#ffffff',
      border: '#151515',
      badgeBg: '#d7ff00',
    },
  },
  {
    id: 'trip',
    name: 'Coastal Escape',
    category: 'outdoor',
    isDark: false,
    coverPath: '/assets/covers/trip.svg',
    defaultFont: 'modern',
    defaultEffect: 'aurora',
    buttonStyle: 'pill',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#5b6cff',
      onPrimary: '#ffffff',
      border: '#151515',
      badgeBg: '#8cffcb',
    },
  },
  {
    id: 'midnight-disco',
    name: 'Midnight Disco',
    category: 'nightlife',
    isDark: true,
    coverPath: '/assets/covers/house-party.svg',
    defaultFont: 'modern',
    defaultEffect: 'starfield',
    buttonStyle: 'glass',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#f5f2ea',
      muted: '#878787',
      primary: '#ff3d9a',
      onPrimary: '#151515',
      border: '#d7ff00',
      badgeBg: '#d7ff00',
    },
  },
  {
    id: 'chai-evening',
    name: 'Chai & Conversations',
    category: 'cultural',
    isDark: false,
    coverPath: '/assets/covers/dinner.svg',
    defaultFont: 'editorial',
    defaultEffect: 'grain',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#ff764a',
      onPrimary: '#151515',
      border: '#151515',
      badgeBg: '#ff764a',
    },
  },
  {
    id: 'rooftop-sunset',
    name: 'Rooftop Sunset',
    category: 'celebration',
    isDark: true,
    coverPath: '/assets/covers/festival.svg',
    defaultFont: 'modern',
    defaultEffect: 'aurora',
    buttonStyle: 'pill',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#f5f2ea',
      muted: '#878787',
      primary: '#ff764a',
      onPrimary: '#151515',
      border: '#ff3d9a',
      badgeBg: '#ff764a',
    },
  },
  {
    id: 'minimal-ink',
    name: 'Minimal Ink',
    category: 'minimal',
    isDark: false,
    coverPath: '/assets/covers/meetup.svg',
    defaultFont: 'mono-studio',
    defaultEffect: 'grain',
    buttonStyle: 'sharp',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#151515',
      onPrimary: '#f5f2ea',
      border: '#151515',
      badgeBg: '#d7ff00',
    },
  },
  {
    id: 'neon-arcade',
    name: 'Cyber Arcade',
    category: 'nightlife',
    isDark: true,
    coverPath: '/assets/covers/house-party.svg',
    defaultFont: 'mono-studio',
    defaultEffect: 'orbs',
    buttonStyle: 'sharp',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#f5f2ea',
      muted: '#878787',
      primary: '#5b6cff',
      onPrimary: '#ffffff',
      border: '#d7ff00',
      badgeBg: '#5b6cff',
    },
  },
  {
    id: 'garden-brunch',
    name: 'Garden Brunch',
    category: 'meal',
    isDark: false,
    coverPath: '/assets/covers/trip.svg',
    defaultFont: 'serif-luxe',
    defaultEffect: 'orbs',
    buttonStyle: 'pill',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#8cffcb',
      onPrimary: '#151515',
      border: '#151515',
      badgeBg: '#8cffcb',
    },
  },
  {
    id: 'diwali-glow',
    name: 'Diwali Diya Glow',
    category: 'cultural',
    isDark: true,
    coverPath: '/assets/covers/festival.svg',
    defaultFont: 'serif-luxe',
    defaultEffect: 'starfield',
    buttonStyle: 'pill',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#f5f2ea',
      muted: '#878787',
      primary: '#ff764a',
      onPrimary: '#151515',
      border: '#ff3d9a',
      badgeBg: '#ff764a',
    },
  },
  {
    id: 'monsoon-jazz',
    name: 'Monsoon Jazz',
    category: 'meal',
    isDark: true,
    coverPath: '/assets/covers/dinner.svg',
    defaultFont: 'editorial',
    defaultEffect: 'aurora',
    buttonStyle: 'glass',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#f5f2ea',
      muted: '#878787',
      primary: '#5b6cff',
      onPrimary: '#ffffff',
      border: '#8cffcb',
      badgeBg: '#5b6cff',
    },
  },
  {
    id: 'retro-polaroid',
    name: 'Retro Polaroid',
    category: 'meal',
    isDark: false,
    coverPath: '/assets/covers/birthday.svg',
    defaultFont: 'playful',
    defaultEffect: 'grain',
    buttonStyle: 'sharp',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#ff3d9a',
      onPrimary: '#151515',
      border: '#151515',
      badgeBg: '#ff3d9a',
    },
  },
  {
    id: 'velvet-gala',
    name: 'Velvet Gala',
    category: 'celebration',
    isDark: true,
    coverPath: '/assets/covers/wedding.svg',
    defaultFont: 'serif-luxe',
    defaultEffect: 'shimmer',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#f5f2ea',
      muted: '#878787',
      primary: '#ff3d9a',
      onPrimary: '#151515',
      border: '#f5f2ea',
      badgeBg: '#ff3d9a',
    },
  },
  {
    id: 'beach-bonfire',
    name: 'Beach Bonfire',
    category: 'outdoor',
    isDark: true,
    coverPath: '/assets/covers/trip.svg',
    defaultFont: 'clean-sans',
    defaultEffect: 'orbs',
    buttonStyle: 'pill',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#f5f2ea',
      muted: '#878787',
      primary: '#ff764a',
      onPrimary: '#151515',
      border: '#ff764a',
      badgeBg: '#ff764a',
    },
  },
  {
    id: 'studio-loft',
    name: 'Studio Launch',
    category: 'minimal',
    isDark: true,
    coverPath: '/assets/covers/graduation.svg',
    defaultFont: 'modern',
    defaultEffect: 'none',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#ffffff',
      muted: '#878787',
      primary: '#d7ff00',
      onPrimary: '#151515',
      border: '#ffffff',
      badgeBg: '#d7ff00',
    },
  },
  {
    id: 'birthday-party',
    name: 'Birthday Party',
    category: 'celebration',
    isDark: false,
    coverPath: '/assets/covers/birthday.svg',
    defaultFont: 'playful',
    defaultEffect: 'balloons',
    buttonStyle: 'pill',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#ff3d9a',
      onPrimary: '#151515',
      border: '#151515',
      badgeBg: '#d7ff00',
    },
  },
  {
    id: 'welcome-home',
    name: 'Welcome Home Party',
    category: 'celebration',
    isDark: false,
    coverPath: '/assets/covers/house-party.svg',
    defaultFont: 'clean-sans',
    defaultEffect: 'shimmer',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#d7ff00',
      onPrimary: '#151515',
      border: '#151515',
      badgeBg: '#d7ff00',
    },
  },
  {
    id: 'christmas-party',
    name: 'Christmas Party',
    category: 'celebration',
    isDark: true,
    coverPath: '/assets/covers/festival.svg',
    defaultFont: 'modern',
    defaultEffect: 'starfield',
    buttonStyle: 'pill',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#ffffff',
      muted: '#878787',
      primary: '#d7ff00',
      onPrimary: '#151515',
      border: '#ffffff',
      badgeBg: '#ff3d9a',
    },
  },
];

/** Occasion themes shown in the Theme Studio orbit. Other records stay in the engine. */
export const STUDIO_THEME_IDS = [
  'dinner',
  'birthday',
  'house-party',
  'festival',
  'wedding',
  'garden-brunch',
  'beach-bonfire',
  'meetup',
  'graduation',
  'studio-loft',
  'birthday-party',
  'welcome-home',
  'christmas-party',
] as const;

/** Blank look used until the host picks a predefined theme. */
export const PLAIN_INVITE: InviteThemeConfig = {
  id: 'plain',
  name: 'Your invite',
  category: 'minimal',
  isDark: false,
  coverPath: '',
  defaultFont: 'playful',
  defaultEffect: 'none',
  buttonStyle: 'rounded',
  colors: {
    canvas: '#f5f2ea',
    surface: '#ffffff',
    text: '#151515',
    muted: '#6e6e6e',
    primary: '#151515',
    onPrimary: '#f5f2ea',
    border: '#e4e0d6',
    badgeBg: '#f5f2ea',
  },
};

export function getThemeById(themeId?: string | null): InviteThemeConfig {
  if (themeId === '' || themeId === 'plain') return PLAIN_INVITE;
  return INVITE_THEMES.find((t) => t.id === themeId) || INVITE_THEMES[0];
}

export function getFontById(fontId?: string | null): FontOption {
  return FONT_OPTIONS.find((f) => f.id === fontId) || FONT_OPTIONS[0];
}

export function pickRandomThemeSelection(): {
  themeId: string;
  fontId: FontOptionId;
  effectId: BackgroundEffectId;
  accentColor: string;
} {
  const theme = INVITE_THEMES[Math.floor(Math.random() * INVITE_THEMES.length)];
  const font = FONT_OPTIONS[Math.floor(Math.random() * FONT_OPTIONS.length)];
  const effect = BACKGROUND_EFFECTS[Math.floor(Math.random() * BACKGROUND_EFFECTS.length)];
  return {
    themeId: theme.id,
    fontId: font.id,
    effectId: effect.id,
    accentColor: theme.colors.primary,
  };
}
