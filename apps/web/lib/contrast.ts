function channel(value: number): number {
  const s = value / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const full = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  const n = parseInt(full, 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

/** Ink colour with the higher WCAG contrast on `background`; `fallback` when the colour cannot be parsed. */
export function readableInk(background: string, fallback = '#151515'): string {
  const lum = luminance(background);
  if (lum === null) return fallback;
  const contrastWithDark = (lum + 0.05) / (luminance('#151515')! + 0.05);
  const contrastWithWhite = 1.05 / (lum + 0.05);
  return contrastWithDark >= contrastWithWhite ? '#151515' : '#ffffff';
}
