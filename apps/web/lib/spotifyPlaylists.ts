/**
 * Curated Spotify playlist recommendations by event category.
 * Hosts can one-tap apply; guests can suggest when host allows music edits.
 */

export type SpotifyRec = {
  id: string;
  name: string;
  url: string;
  blurb: string;
};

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

export function getSpotifyRecommendations(category?: string | null): SpotifyRec[] {
  const key = String(category || '')
    .trim()
    .toLowerCase();
  return REC_SETS[key] || FALLBACK;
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
