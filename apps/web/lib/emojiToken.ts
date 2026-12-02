/** True when `value` is a single emoji (or ZWJ/flag sequence), never plain text like "abc". */
export function isEmojiToken(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const v = value.trim();
  if (!v || v.length > 16) return false;
  if (/[A-Za-z0-9\s]/.test(v)) return false;
  return /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(v);
}

export function onlyEmojiTokens(values: unknown, max = 6): string[] {
  if (!Array.isArray(values)) return [];
  return values.filter(isEmojiToken).map((v) => v.trim()).slice(0, max);
}
