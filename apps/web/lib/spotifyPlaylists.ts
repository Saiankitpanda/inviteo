/**
 * Curated Spotify playlist recommendations by event category + invite theme.
 * Hosts can one-tap apply / auto-generate on publish; guests can suggest when allowed.
 */

export type SpotifyRec = {
  id: string;
  name: string;
  url: string;
  blurb: string;
  isTopOfWeek?: boolean;
};

export const TOP_OF_THE_WEEK_SPOTIFY: SpotifyRec[] = [
  {
    id: '37i9dQZF1DXcBWIGoYBM5M',
    name: 'Today’s Top Hits',
    url: 'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M',
    blurb: '#1 Top on the Week · Global chart hits',
    isTopOfWeek: true,
  },
  {
    id: '37i9dQZEVXbLiRSasKsNU9',
    name: 'Viral 50 — Global',
    url: 'https://open.spotify.com/playlist/37i9dQZEVXbLiRSasKsNU9',
    blurb: 'Top viral tracks this week',
    isTopOfWeek: true,
  },
  {
    id: '37i9dQZF1DX4WYpdgoIcn6',
    name: 'Chill Hits',
    url: 'https://open.spotify.com/playlist/37i9dQZF1DX4WYpdgoIcn6',
    blurb: 'Trending relaxed hits this week',
    isTopOfWeek: true,
  },
  {
    id: '37i9dQZF1DX0BcQWzuB7ZO',
    name: 'Dance Hits',
    url: 'https://open.spotify.com/playlist/37i9dQZF1DX0BcQWzuB7ZO',
    blurb: 'Weekly party & dance floor picks',
    isTopOfWeek: true,
  },
];

export function getTopOfTheWeekSpotify(): SpotifyRec[] {
  return TOP_OF_THE_WEEK_SPOTIFY;
}

const REC_SETS: Record<string, SpotifyRec[]> = {
  birthday: [
    {
      id: '37i9dQZF1DXdPec7aLTmlC',
      name: 'Happy Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DXdPec7aLTmlC',
      blurb: 'Upbeat crowd-pleasers',
    },
    {
      id: '37i9dQZF1DX0XUsuxWHRQd',
      name: 'RapCaviar',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX0XUsuxWHRQd',
      blurb: 'Party energy',
    },
  ],
  wedding: [
    {
      id: '37i9dQZF1DX7Z7kYp26NsW',
      name: 'Soft Pop Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX7Z7kYp26NsW',
      blurb: 'Romantic soft pop',
    },
    {
      id: '37i9dQZF1DWVqckwNwncJY',
      name: 'Lofi Beats',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DWVqckwNwncJY',
      blurb: 'Calm cocktail hour',
    },
  ],
  dinner: [
    {
      id: '37i9dQZF1DX4WYpdgoIcn6',
      name: 'Chill Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX4WYpdgoIcn6',
      blurb: 'Conversation-friendly',
    },
    {
      id: '37i9dQZF1DX4sW8tdY9zNe',
      name: 'Jazz Vibes',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX4sW8tdY9zNe',
      blurb: 'Dinner jazz',
    },
  ],
  'house-party': [
    {
      id: '37i9dQZF1DX0BcQWzuB7ZO',
      name: 'Dance Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX0BcQWzuB7ZO',
      blurb: 'Dance floor ready',
    },
    {
      id: '37i9dQZF1DXcBWIGoYBM5M',
      name: 'Today’s Top Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M',
      blurb: 'Current chart energy',
    },
  ],
  meetup: [
    {
      id: '37i9dQZF1DX4WYpdgoIcn6',
      name: 'Chill Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX4WYpdgoIcn6',
      blurb: 'Background friendly',
    },
  ],
  festival: [
    {
      id: '37i9dQZF1DX0BcQWzuB7ZO',
      name: 'Dance Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX0BcQWzuB7ZO',
      blurb: 'Celebration energy',
    },
  ],
  graduation: [
    {
      id: '37i9dQZF1DXdPec7aLTmlC',
      name: 'Happy Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DXdPec7aLTmlC',
      blurb: 'Proud & upbeat',
    },
  ],
  trip: [
    {
      id: '37i9dQZF1DX1s9knjP51Oa',
      name: 'Cardio',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX1s9knjP51Oa',
      blurb: 'Road-trip energy',
    },
  ],
  // Theme-id extras (invite themes that are not event categories)
  'midnight-disco': [
    {
      id: '37i9dQZF1DX0BcQWzuB7ZO',
      name: 'Dance Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX0BcQWzuB7ZO',
      blurb: 'Late-night dance',
    },
  ],
  'neon-arcade': [
    {
      id: '37i9dQZF1DXcBWIGoYBM5M',
      name: 'Today’s Top Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M',
      blurb: 'Neon chart energy',
    },
  ],
  'chai-evening': [
    {
      id: '37i9dQZF1DX4sW8tdY9zNe',
      name: 'Jazz Vibes',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX4sW8tdY9zNe',
      blurb: 'Warm evening jazz',
    },
  ],
  'diwali-glow': [
    {
      id: '37i9dQZF1DX0BcQWzuB7ZO',
      name: 'Dance Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX0BcQWzuB7ZO',
      blurb: 'Festive celebration',
    },
  ],
  'monsoon-jazz': [
    {
      id: '37i9dQZF1DX4sW8tdY9zNe',
      name: 'Jazz Vibes',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX4sW8tdY9zNe',
      blurb: 'Rainy-night jazz',
    },
  ],
  'garden-brunch': [
    {
      id: '37i9dQZF1DX4WYpdgoIcn6',
      name: 'Chill Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX4WYpdgoIcn6',
      blurb: 'Sunny brunch vibes',
    },
  ],
  'beach-bonfire': [
    {
      id: '37i9dQZF1DX1s9knjP51Oa',
      name: 'Cardio',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX1s9knjP51Oa',
      blurb: 'Coastal energy',
    },
  ],
  'velvet-gala': [
    {
      id: '37i9dQZF1DX7Z7kYp26NsW',
      name: 'Soft Pop Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX7Z7kYp26NsW',
      blurb: 'Gala glam',
    },
  ],
  'rooftop-sunset': [
    {
      id: '37i9dQZF1DX4WYpdgoIcn6',
      name: 'Chill Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX4WYpdgoIcn6',
      blurb: 'Golden-hour chill',
    },
  ],
  'minimal-ink': [
    {
      id: '37i9dQZF1DWVqckwNwncJY',
      name: 'Lofi Beats',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DWVqckwNwncJY',
      blurb: 'Clean focus beats',
    },
  ],
  'studio-loft': [
    {
      id: '37i9dQZF1DWVqckwNwncJY',
      name: 'Lofi Beats',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DWVqckwNwncJY',
      blurb: 'Studio ambient',
    },
  ],
  'retro-polaroid': [
    {
      id: '37i9dQZF1DXdPec7aLTmlC',
      name: 'Happy Hits',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DXdPec7aLTmlC',
      blurb: 'Nostalgic feel-good',
    },
  ],
};

const THEME_CATEGORY_TO_SET: Record<string, string> = {
  celebration: 'birthday',
  nightlife: 'house-party',
  cultural: 'festival',
  editorial: 'dinner',
  meal: 'dinner',
  outdoor: 'trip',
  minimal: 'meetup',
  'night-in': 'birthday',
};

const FALLBACK: SpotifyRec[] = [
  {
    id: '37i9dQZF1DXcBWIGoYBM5M',
    name: 'Today’s Top Hits',
    url: 'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M',
    blurb: 'Safe crowd favorite',
  },
  {
    id: '37i9dQZF1DX4WYpdgoIcn6',
    name: 'Chill Hits',
    url: 'https://open.spotify.com/playlist/37i9dQZF1DX4WYpdgoIcn6',
    blurb: 'Easy listening',
  },
];

export type SpotifyRecOptions = {
  category?: string | null;
  themeId?: string | null;
  themeCategory?: string | null;
};

function normalizeKey(raw?: string | null): string {
  return String(raw || '')
    .trim()
    .toLowerCase();
}

function dedupeRecs(list: SpotifyRec[]): SpotifyRec[] {
  const seen = new Set<string>();
  return list.filter((rec) => {
    if (seen.has(rec.url)) return false;
    seen.add(rec.url);
    return true;
  });
}

/** Theme-aware recommendations (theme id → theme mood → event category → fallback). */
export function getSpotifyRecommendations(
  categoryOrOpts?: string | SpotifyRecOptions | null
): SpotifyRec[] {
  const opts: SpotifyRecOptions =
    typeof categoryOrOpts === 'string' || categoryOrOpts == null
      ? { category: categoryOrOpts }
      : categoryOrOpts;

  const themeId = normalizeKey(opts.themeId);
  const category = normalizeKey(opts.category);
  const themeCategory = normalizeKey(opts.themeCategory);
  const fromThemeCategory = THEME_CATEGORY_TO_SET[themeCategory];

  const merged = [
    ...(themeId && REC_SETS[themeId] ? REC_SETS[themeId] : []),
    ...(category && REC_SETS[category] ? REC_SETS[category] : []),
    ...(fromThemeCategory && REC_SETS[fromThemeCategory] ? REC_SETS[fromThemeCategory] : []),
    ...FALLBACK,
  ];

  const unique = dedupeRecs(merged);
  return unique.length ? unique.slice(0, 6) : FALLBACK;
}

/** Picks the best playlist URL for the current theme (used for auto-generate). */
export function pickSpotifyPlaylistForTheme(opts?: SpotifyRecOptions | null): SpotifyRec {
  return getSpotifyRecommendations(opts || {})[0] || FALLBACK[0];
}

export function isValidSpotifyUrl(raw?: string | null): boolean {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return false;
  try {
    const u = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    return u.hostname === 'open.spotify.com' || u.hostname === 'play.spotify.com';
  } catch {
    return false;
  }
}
