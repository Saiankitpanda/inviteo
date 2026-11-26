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
  | 'elegant';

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
  category: 'celebration' | 'minimal' | 'editorial' | 'nightlife' | 'cultural' | 'outdoor';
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
    label: 'Classic',
    displayFont: '"Inter", system-ui, "Noto Sans Devanagari", sans-serif',
    bodyFont: '"Inter", system-ui, "Noto Sans Devanagari", sans-serif',
    sample: 'Pasta night!',
  },
  {
    id: 'serif-luxe',
    label: 'Eclectic',
    displayFont: '"Fraunces", Georgia, "Noto Sans Devanagari", serif',
    bodyFont: '"Inter", system-ui, "Noto Sans Devanagari", sans-serif',
    sample: 'Mehndi & Gala',
  },
  {
    id: 'fancy',
    label: 'Fancy',
    displayFont: '"Playfair Display", "Fraunces", Georgia, cursive',
    bodyFont: '"Inter", system-ui, "Noto Sans Devanagari", sans-serif',
    sample: 'dinna party',
  },
  {
    id: 'mono-studio',
    label: 'Digital',
    displayFont: '"JetBrains Mono", ui-monospace, monospace',
    bodyFont: '"Inter", system-ui, "Noto Sans Devanagari", sans-serif',
    sample: 'LAUNCH // 2026',
  },
  {
    id: 'editorial',
    label: 'Literary',
    displayFont: '"Playfair Display", Georgia, "Noto Sans Devanagari", serif',
    bodyFont: '"Inter", system-ui, "Noto Sans Devanagari", sans-serif',
    sample: 'Soirée & Supper',
  },
  {
    id: 'elegant',
    label: 'Elegant',
    displayFont: '"Space Grotesk", "Inter", system-ui, sans-serif',
    bodyFont: '"Inter", system-ui, "Noto Sans Devanagari", sans-serif',
    sample: 'EVENING SOIRÉE',
  },
  {
    id: 'playful',
    label: 'Simple',
    displayFont: '"Plus Jakarta Sans", system-ui, "Noto Sans Devanagari", sans-serif',
    bodyFont: '"Plus Jakarta Sans", system-ui, "Noto Sans Devanagari", sans-serif',
    sample: 'House Party!',
  },
  {
    id: 'modern',
    label: 'Modern',
    displayFont: '"Space Grotesk", "Inter", "Noto Sans Devanagari", sans-serif',
    bodyFont: '"Inter", system-ui, "Noto Sans Devanagari", sans-serif',
    sample: 'Rooftop Sessions',
  },
  {
    id: 'clean-sans',
    label: 'Clean',
    displayFont: '"Inter", system-ui, "Noto Sans Devanagari", sans-serif',
    bodyFont: '"Inter", system-ui, "Noto Sans Devanagari", sans-serif',
    sample: 'Sunday Brunch',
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
    name: 'Amethyst Confetti',
    category: 'celebration',
    isDark: false,
    coverPath: '/assets/covers/birthday.svg',
    defaultFont: 'playful',
    defaultEffect: 'aurora',
    buttonStyle: 'pill',
    colors: {
      canvas: '#f5f3ff',
      surface: 'rgba(255, 255, 255, 0.86)',
      text: '#17152b',
      muted: '#59566d',
      primary: '#6d28d9',
      onPrimary: '#ffffff',
      border: 'rgba(109, 40, 217, 0.20)',
      badgeBg: 'rgba(109, 40, 217, 0.12)',
    },
  },
  {
    id: 'wedding',
    name: 'Ivory & Gold',
    category: 'cultural',
    isDark: false,
    coverPath: '/assets/covers/wedding.svg',
    defaultFont: 'serif-luxe',
    defaultEffect: 'shimmer',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#fdfbf7',
      surface: 'rgba(255, 252, 245, 0.90)',
      text: '#292018',
      muted: '#6b5b4b',
      primary: '#9a6b2f',
      onPrimary: '#ffffff',
      border: 'rgba(154, 107, 47, 0.22)',
      badgeBg: 'rgba(154, 107, 47, 0.12)',
    },
  },
  {
    id: 'dinner',
    name: 'Candlelit Supper',
    category: 'editorial',
    isDark: true,
    coverPath: '/assets/covers/dinner.svg',
    defaultFont: 'editorial',
    defaultEffect: 'grain',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#161114',
      surface: 'rgba(32, 24, 28, 0.88)',
      text: '#faf5f2',
      muted: '#cbbab4',
      primary: '#e07a5f',
      onPrimary: '#161114',
      border: 'rgba(255, 235, 225, 0.16)',
      badgeBg: 'rgba(224, 122, 95, 0.18)',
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
      canvas: '#0f1021',
      surface: 'rgba(24, 25, 48, 0.86)',
      text: '#f8fafc',
      muted: '#b8c0dc',
      primary: '#ec4899',
      onPrimary: '#ffffff',
      border: 'rgba(236, 72, 153, 0.28)',
      badgeBg: 'rgba(236, 72, 153, 0.18)',
    },
  },
  {
    id: 'meetup',
    name: 'Studio Meetup',
    category: 'minimal',
    isDark: false,
    coverPath: '/assets/covers/meetup.svg',
    defaultFont: 'clean-sans',
    defaultEffect: 'none',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#f4f7fb',
      surface: 'rgba(255, 255, 255, 0.90)',
      text: '#0f172a',
      muted: '#475569',
      primary: '#1d4ed8',
      onPrimary: '#ffffff',
      border: 'rgba(29, 78, 216, 0.18)',
      badgeBg: 'rgba(29, 78, 216, 0.10)',
    },
  },
  {
    id: 'festival',
    name: 'Saffron & Marigold',
    category: 'cultural',
    isDark: false,
    coverPath: '/assets/covers/festival.svg',
    defaultFont: 'serif-luxe',
    defaultEffect: 'shimmer',
    buttonStyle: 'pill',
    colors: {
      canvas: '#fff8ed',
      surface: 'rgba(255, 251, 242, 0.90)',
      text: '#2d1606',
      muted: '#784824',
      primary: '#c2410c',
      onPrimary: '#ffffff',
      border: 'rgba(194, 65, 12, 0.22)',
      badgeBg: 'rgba(194, 65, 12, 0.12)',
    },
  },
  {
    id: 'graduation',
    name: 'Emerald Honours',
    category: 'celebration',
    isDark: false,
    coverPath: '/assets/covers/graduation.svg',
    defaultFont: 'editorial',
    defaultEffect: 'shimmer',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#f0fdf4',
      surface: 'rgba(255, 255, 255, 0.88)',
      text: '#052e16',
      muted: '#3f624c',
      primary: '#047857',
      onPrimary: '#ffffff',
      border: 'rgba(4, 120, 87, 0.20)',
      badgeBg: 'rgba(4, 120, 87, 0.12)',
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
      canvas: '#ecfeff',
      surface: 'rgba(255, 255, 255, 0.88)',
      text: '#083344',
      muted: '#3b6676',
      primary: '#0e7490',
      onPrimary: '#ffffff',
      border: 'rgba(14, 116, 144, 0.20)',
      badgeBg: 'rgba(14, 116, 144, 0.12)',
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
      canvas: '#09090f',
      surface: 'rgba(22, 22, 36, 0.86)',
      text: '#f8fafc',
      muted: '#a8b0c8',
      primary: '#a855f7',
      onPrimary: '#ffffff',
      border: 'rgba(168, 85, 247, 0.28)',
      badgeBg: 'rgba(168, 85, 247, 0.18)',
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
      canvas: '#faf4ee',
      surface: 'rgba(255, 252, 248, 0.90)',
      text: '#2c1d14',
      muted: '#6e5243',
      primary: '#9a3412',
      onPrimary: '#ffffff',
      border: 'rgba(154, 52, 18, 0.20)',
      badgeBg: 'rgba(154, 52, 18, 0.11)',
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
      canvas: '#1a1118',
      surface: 'rgba(38, 24, 34, 0.86)',
      text: '#fff5f7',
      muted: '#d8b4c4',
      primary: '#f43f5e',
      onPrimary: '#ffffff',
      border: 'rgba(244, 63, 94, 0.28)',
      badgeBg: 'rgba(244, 63, 94, 0.18)',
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
      canvas: '#f8f8f6',
      surface: 'rgba(255, 255, 255, 0.95)',
      text: '#111111',
      muted: '#525252',
      primary: '#111111',
      onPrimary: '#ffffff',
      border: 'rgba(17, 17, 17, 0.18)',
      badgeBg: 'rgba(17, 17, 17, 0.08)',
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
      canvas: '#060c14',
      surface: 'rgba(12, 22, 36, 0.90)',
      text: '#ecfeff',
      muted: '#94a3b8',
      primary: '#06b6d4',
      onPrimary: '#04121c',
      border: 'rgba(6, 182, 212, 0.30)',
      badgeBg: 'rgba(6, 182, 212, 0.16)',
    },
  },
  {
    id: 'garden-brunch',
    name: 'Garden Brunch',
    category: 'outdoor',
    isDark: false,
    coverPath: '/assets/covers/trip.svg',
    defaultFont: 'serif-luxe',
    defaultEffect: 'orbs',
    buttonStyle: 'pill',
    colors: {
      canvas: '#f7fee7',
      surface: 'rgba(255, 255, 255, 0.88)',
      text: '#1a2e05',
      muted: '#4d6b2b',
      primary: '#3f6212',
      onPrimary: '#ffffff',
      border: 'rgba(63, 98, 18, 0.22)',
      badgeBg: 'rgba(63, 98, 18, 0.12)',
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
      canvas: '#190f0a',
      surface: 'rgba(40, 24, 16, 0.88)',
      text: '#fffbeb',
      muted: '#e5c687',
      primary: '#f59e0b',
      onPrimary: '#190f0a',
      border: 'rgba(245, 158, 11, 0.28)',
      badgeBg: 'rgba(245, 158, 11, 0.18)',
    },
  },
  {
    id: 'monsoon-jazz',
    name: 'Monsoon Jazz',
    category: 'editorial',
    isDark: true,
    coverPath: '/assets/covers/dinner.svg',
    defaultFont: 'editorial',
    defaultEffect: 'aurora',
    buttonStyle: 'glass',
    colors: {
      canvas: '#0d151c',
      surface: 'rgba(20, 32, 43, 0.88)',
      text: '#f1f5f9',
      muted: '#94a3b8',
      primary: '#38bdf8',
      onPrimary: '#082032',
      border: 'rgba(56, 189, 248, 0.26)',
      badgeBg: 'rgba(56, 189, 248, 0.16)',
    },
  },
  {
    id: 'retro-polaroid',
    name: 'Retro Polaroid',
    category: 'editorial',
    isDark: false,
    coverPath: '/assets/covers/birthday.svg',
    defaultFont: 'playful',
    defaultEffect: 'grain',
    buttonStyle: 'sharp',
    colors: {
      canvas: '#fef9ef',
      surface: 'rgba(255, 255, 255, 0.94)',
      text: '#1f2937',
      muted: '#6b7280',
      primary: '#be123c',
      onPrimary: '#ffffff',
      border: 'rgba(190, 18, 60, 0.22)',
      badgeBg: 'rgba(190, 18, 60, 0.10)',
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
      canvas: '#160b18',
      surface: 'rgba(34, 16, 38, 0.88)',
      text: '#fdf4ff',
      muted: '#d8b4fe',
      primary: '#e879f9',
      onPrimary: '#160b18',
      border: 'rgba(232, 121, 249, 0.26)',
      badgeBg: 'rgba(232, 121, 249, 0.16)',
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
      canvas: '#0f172a',
      surface: 'rgba(25, 36, 58, 0.88)',
      text: '#f8fafc',
      muted: '#cbd5e1',
      primary: '#fb923c',
      onPrimary: '#1c0f04',
      border: 'rgba(251, 146, 60, 0.28)',
      badgeBg: 'rgba(251, 146, 60, 0.16)',
    },
  },
  {
    id: 'studio-loft',
    name: 'Studio Loft',
    category: 'minimal',
    isDark: true,
    coverPath: '/assets/covers/graduation.svg',
    defaultFont: 'modern',
    defaultEffect: 'none',
    buttonStyle: 'rounded',
    colors: {
      canvas: '#18181b',
      surface: 'rgba(39, 39, 42, 0.90)',
      text: '#fafafa',
      muted: '#a1a1aa',
      primary: '#10b981',
      onPrimary: '#022c22',
      border: 'rgba(16, 185, 129, 0.28)',
      badgeBg: 'rgba(16, 185, 129, 0.16)',
    },
  },
];

export function getThemeById(themeId?: string | null): InviteThemeConfig {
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
