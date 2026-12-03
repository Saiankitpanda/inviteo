export type BackgroundEffectId =
  | 'none'
  | 'orbs'
  | 'confetti'
  | 'hearts'
  | 'balloons'
  | 'gingham'
  | 'stripes'
  | 'aurora'
  | 'grain'
  | 'starfield'
  | 'shimmer';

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
  { id: 'starfield', label: 'Stars', description: 'Sparkle circles', emoji: '✦', category: 'classic' },
  { id: 'orbs', label: 'Glow', description: 'Soft light wash', emoji: '🌕', category: 'fun' },
  { id: 'gingham', label: 'Gingham', description: 'White checks', emoji: '▦', category: 'classic' },
  { id: 'stripes', label: 'Stripes', description: 'White bands', emoji: '▤', category: 'classic' },
  { id: 'confetti', label: 'Confetti', description: 'Falling paper', emoji: '🎊', category: 'trending' },
  { id: 'hearts', label: 'Hearts', description: 'Drifting hearts', emoji: '💕', category: 'seasonal' },
  { id: 'balloons', label: 'Balloons', description: 'Drifting balloons', emoji: '🎈', category: 'fun' },
];

export const INVITE_THEMES: InviteThemeConfig[] = [
  {
    id: 'birthday',
    name: 'Sleepover',
    category: 'night-in',
    isDark: false,
    coverPath: '/assets/covers/birthday.svg',
    defaultFont: 'playful',
    defaultEffect: 'hearts',
    buttonStyle: 'pill',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#7c4dff',
      onPrimary: '#ffffff',
      border: '#151515',
      badgeBg: '#c4b5fd',
    },
  },
  {
    id: 'wedding',
    name: 'Ivory & Ink Wedding',
    category: 'cultural',
    isDark: false,
    coverPath: '/assets/covers/wedding.svg',
    defaultFont: 'serif-luxe',
    defaultEffect: 'stripes',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#8a3d78',
      onPrimary: '#ffffff',
      border: '#151515',
      badgeBg: '#e7c6d4',
    },
  },
  {
    id: 'dinner',
    name: 'Rooftop Supper',
    category: 'meal',
    isDark: false,
    coverPath: '/assets/covers/dinner.svg',
    defaultFont: 'editorial',
    defaultEffect: 'stripes',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#c43b62',
      onPrimary: '#ffffff',
      border: '#151515',
      badgeBg: '#f0c2ce',
    },
  },
  {
    id: 'house-party',
    name: 'Neon House Party',
    category: 'nightlife',
    isDark: true,
    coverPath: '/assets/covers/house-party.svg',
    defaultFont: 'modern',
    defaultEffect: 'starfield',
    buttonStyle: 'pill',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#f5f2ea',
      muted: '#878787',
      primary: '#19b8c9',
      onPrimary: '#151515',
      border: '#19b8c9',
      badgeBg: '#b6f3ea',
    },
  },
  {
    id: 'meetup',
    name: 'Friday Plans',
    category: 'minimal',
    isDark: false,
    coverPath: '/assets/covers/meetup.svg',
    defaultFont: 'clean-sans',
    defaultEffect: 'gingham',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#ffffff',
      surface: '#f5f2ea',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#2f74e6',
      onPrimary: '#ffffff',
      border: '#151515',
      badgeBg: '#c9dcff',
    },
  },
  {
    id: 'festival',
    name: 'Sangeet Night',
    category: 'cultural',
    isDark: false,
    coverPath: '/assets/covers/festival.svg',
    defaultFont: 'serif-luxe',
    defaultEffect: 'confetti',
    buttonStyle: 'pill',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#e6b325',
      onPrimary: '#151515',
      border: '#e6b325',
      badgeBg: '#ffe08a',
    },
  },
  {
    id: 'graduation',
    name: 'Board Game Night',
    category: 'night-in',
    isDark: false,
    coverPath: '/assets/covers/graduation.svg',
    defaultFont: 'editorial',
    defaultEffect: 'confetti',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#7a8f2a',
      onPrimary: '#151515',
      border: '#151515',
      badgeBg: '#e4eebe',
    },
  },
  {
    id: 'trip',
    name: 'Coastal Escape',
    category: 'outdoor',
    isDark: false,
    coverPath: '/assets/covers/trip.svg',
    defaultFont: 'modern',
    defaultEffect: 'orbs',
    buttonStyle: 'pill',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#1f8fb8',
      onPrimary: '#ffffff',
      border: '#151515',
      badgeBg: '#b7e4f2',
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
    defaultEffect: 'gingham',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#b86a32',
      onPrimary: '#151515',
      border: '#151515',
      badgeBg: '#f0d2b8',
    },
  },
  {
    id: 'rooftop-sunset',
    name: 'Rooftop Sunset',
    category: 'celebration',
    isDark: true,
    coverPath: '/assets/covers/festival.svg',
    defaultFont: 'modern',
    defaultEffect: 'stripes',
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
    defaultEffect: 'stripes',
    buttonStyle: 'sharp',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#4c5d73',
      onPrimary: '#ffffff',
      border: '#151515',
      badgeBg: '#d5dde6',
    },
  },
  {
    id: 'neon-arcade',
    name: 'Cyber Arcade',
    category: 'nightlife',
    isDark: true,
    coverPath: '/assets/covers/house-party.svg',
    defaultFont: 'mono-studio',
    defaultEffect: 'starfield',
    buttonStyle: 'sharp',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#f5f2ea',
      muted: '#878787',
      primary: '#d12fa0',
      onPrimary: '#ffffff',
      border: '#d12fa0',
      badgeBg: '#f7c3e4',
    },
  },
  {
    id: 'garden-brunch',
    name: 'Garden Brunch',
    category: 'meal',
    isDark: false,
    coverPath: '/assets/covers/trip.svg',
    defaultFont: 'serif-luxe',
    defaultEffect: 'gingham',
    buttonStyle: 'pill',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#2f9d62',
      onPrimary: '#151515',
      border: '#151515',
      badgeBg: '#c8efd8',
    },
  },
  {
    id: 'diwali-glow',
    name: 'Diwali Diya Glow',
    category: 'cultural',
    isDark: true,
    coverPath: '/assets/covers/festival.svg',
    defaultFont: 'serif-luxe',
    defaultEffect: 'orbs',
    buttonStyle: 'pill',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#f5f2ea',
      muted: '#878787',
      primary: '#e07a12',
      onPrimary: '#151515',
      border: '#e07a12',
      badgeBg: '#ffd7a8',
    },
  },
  {
    id: 'monsoon-jazz',
    name: 'Monsoon Jazz',
    category: 'meal',
    isDark: true,
    coverPath: '/assets/covers/dinner.svg',
    defaultFont: 'editorial',
    defaultEffect: 'stripes',
    buttonStyle: 'glass',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#f5f2ea',
      muted: '#878787',
      primary: '#355f8a',
      onPrimary: '#ffffff',
      border: '#8cffcb',
      badgeBg: '#c9d4ea',
    },
  },
  {
    id: 'retro-polaroid',
    name: 'Retro Polaroid',
    category: 'meal',
    isDark: false,
    coverPath: '/assets/covers/birthday.svg',
    defaultFont: 'playful',
    defaultEffect: 'gingham',
    buttonStyle: 'sharp',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#d96b4c',
      onPrimary: '#151515',
      border: '#151515',
      badgeBg: '#f8d2c6',
    },
  },
  {
    id: 'velvet-gala',
    name: 'Velvet Gala',
    category: 'celebration',
    isDark: true,
    coverPath: '/assets/covers/wedding.svg',
    defaultFont: 'serif-luxe',
    defaultEffect: 'hearts',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#f5f2ea',
      muted: '#878787',
      primary: '#7a2e4a',
      onPrimary: '#ffffff',
      border: '#f5f2ea',
      badgeBg: '#f0c9d4',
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
      primary: '#e25b2a',
      onPrimary: '#151515',
      border: '#e25b2a',
      badgeBg: '#ffd0c2',
    },
  },
  {
    id: 'studio-loft',
    name: 'Studio Launch',
    category: 'minimal',
    isDark: true,
    coverPath: '/assets/covers/graduation.svg',
    defaultFont: 'modern',
    defaultEffect: 'stripes',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#151515',
      surface: '#221f1c',
      text: '#ffffff',
      muted: '#878787',
      primary: '#3d4ad4',
      onPrimary: '#ffffff',
      border: '#ffffff',
      badgeBg: '#d5d8f8',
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
      primary: '#f23d86',
      onPrimary: '#151515',
      border: '#151515',
      badgeBg: '#ffd0e4',
    },
  },
  {
    id: 'welcome-home',
    name: 'Welcome Home Party',
    category: 'celebration',
    isDark: false,
    coverPath: '/assets/covers/house-party.svg',
    defaultFont: 'clean-sans',
    defaultEffect: 'balloons',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#f5f2ea',
      surface: '#ffffff',
      text: '#151515',
      muted: '#6e6e6e',
      primary: '#149a96',
      onPrimary: '#151515',
      border: '#151515',
      badgeBg: '#c8f3f0',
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
      primary: '#d1264a',
      onPrimary: '#ffffff',
      border: '#ffffff',
      badgeBg: '#ffd0d8',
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
