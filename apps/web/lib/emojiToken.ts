const KEYCAP = /^[0-9#*]\uFE0F?\u20E3$/u;
const PICTOGRAPH = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u;

function graphemes(value: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(value), (part) => part.segment);
  }
  return Array.from(value);
}

function isSingleEmoji(grapheme: string): boolean {
  if (grapheme.length > 16) return false;
  if (KEYCAP.test(grapheme)) return true;
  if (/[A-Za-z0-9\s]/.test(grapheme)) return false;
  return PICTOGRAPH.test(grapheme);
}

/** True when `value` is exactly one emoji (including ZWJ, skin-tone, flag and keycap sequences), never text like "abc". */
export function isEmojiToken(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const v = value.trim();
  if (!v) return false;
  const parts = graphemes(v);
  return parts.length === 1 && isSingleEmoji(parts[0]);
}

/** Splits input such as "🎉🎊" into emoji; returns null if any part is not an emoji. */
export function splitEmojiTokens(value: string, max = 6): string[] | null {
  const v = value.replace(/\s+/g, '');
  if (!v) return null;
  const parts = graphemes(v);
  if (!parts.every(isSingleEmoji)) return null;
  return Array.from(new Set(parts)).slice(0, max);
}

export function onlyEmojiTokens(values: unknown, max = 6): string[] {
  if (!Array.isArray(values)) return [];
  return values.filter(isEmojiToken).map((v) => v.trim()).slice(0, max);
}
