/**
 * Derives a vibrant, high-contrast theme accent colour from the event title
 * and description that the host types, so every invite automatically gets a
 * fitting mood colour even without manually picking a hex swatch.
 */

const MOOD_RULES: Array<{ pattern: RegExp; color: string }> = [
  { pattern: /\b(night|nighty|midnight|neon|disco|club|rave|afterparty|dj)\b/i, color: '#6366F1' },
  { pattern: /\b(birthday|bday|soiree|soirée|cake|celebration|bash)\b/i, color: '#FF3D9A' },
  { pattern: /\b(sunset|rooftop|bonfire|beach|summer|golden|terrace)\b/i, color: '#FF6B35' },
  { pattern: /\b(dinner|supper|brunch|coffee|eat|food|lunch|pizza|taco|bbq)\b/i, color: '#E05A2B' },
  { pattern: /\b(game|gaming|office|product|work|session|meeting|meetup|hack|demo)\b/i, color: '#2563EB' },
  { pattern: /\b(wedding|sangeet|mehendi|engagement|reception|anniversary)\b/i, color: '#B45309' },
  { pattern: /\b(picnic|garden|hike|camp|park|outdoor|nature|trip)\b/i, color: '#059669' },
  { pattern: /\b(music|acoustic|jam|concert|vinyl|karaoke|sing)\b/i, color: '#9333EA' },
];

const CURATED_PALETTE = [
  '#FF6B35',
  '#FF3D9A',
  '#6366F1',
  '#2563EB',
  '#059669',
  '#E05A2B',
  '#9333EA',
  '#0D9488',
];

export function suggestColorFromText(title?: string | null, description?: string | null): string {
  const combined = `${title || ''} ${description || ''}`.trim();
  if (!combined) return CURATED_PALETTE[0];

  for (const rule of MOOD_RULES) {
    if (rule.pattern.test(combined)) {
      return rule.color;
    }
  }

  let hash = 0;
  for (let i = 0; i < combined.length; i += 1) {
    hash = (hash * 31 + combined.charCodeAt(i)) >>> 0;
  }
  return CURATED_PALETTE[hash % CURATED_PALETTE.length];
}
