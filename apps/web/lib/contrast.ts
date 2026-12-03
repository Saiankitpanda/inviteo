function channel(value: number): number {
  const s = value / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function parseHex(hex: string): [number, number, number] | null {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const full = match[1].length === 3 ? match[1].split('').map((part) => part + part).join('') : match[1];
  const value = parseInt(full, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function luminance(hex: string): number | null {
  const rgb = parseHex(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb.map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foreground: string, background: string): number {
  const front = luminance(foreground);
  const back = luminance(background);
  if (front === null || back === null) return 1;
  const [lighter, darker] = front > back ? [front, back] : [back, front];
  return (lighter + 0.05) / (darker + 0.05);
}

function clears(foreground: string, background: string, minimum: number): boolean {
  return contrastRatio(foreground, background) >= minimum;
}

/** Mix `amount` of `ink` into `base`. Amount 0 returns base, 1 returns ink. */
export function mixHex(base: string, ink: string, amount: number): string {
  const from = parseHex(base);
  const to = parseHex(ink);
  if (!from || !to) return base;
  const weight = Math.min(1, Math.max(0, amount));
  const mixed = from.map((part, index) => Math.round(part * (1 - weight) + to[index] * weight));
  return `#${mixed.map((part) => part.toString(16).padStart(2, '0')).join('')}`;
}

/** Ink colour with the higher WCAG contrast on `background`; `fallback` when the colour cannot be parsed. */
export function readableInk(background: string, fallback = '#151515'): string {
  const lum = luminance(background);
  if (lum === null) return fallback;
  const contrastWithDark = (lum + 0.05) / (luminance('#151515')! + 0.05);
  const contrastWithWhite = 1.05 / (lum + 0.05);
  return contrastWithDark >= contrastWithWhite ? '#151515' : '#ffffff';
}

export interface CardPaletteInput {
  surface: string;
  text: string;
  muted: string;
  primary: string;
  badgeBg: string;
}

export interface CardPalette {
  title: string;
  kicker: string;
  accent: string;
  quiet: string;
  pillBg: string;
  pillText: string;
  rule: string;
}

/**
 * Colours for an invite card, taken from that theme's own palette.
 * A vivid accent is used only when it already clears its contrast floor,
 * so neon yellow stays neon on a dark card and never becomes pale-on-white text.
 * Title is large type (3:1). Kicker, description and guide chips are small type (4.5:1).
 */
export function cardPalette(colors: CardPaletteInput): CardPalette {
  const { surface, text, muted, primary, badgeBg } = colors;
  const title = clears(primary, surface, 3) ? primary : text;
  const kicker = clears(badgeBg, surface, 4.5) ? badgeBg : clears(primary, surface, 4.5) ? primary : text;
  const accent = clears(primary, surface, 3) ? primary : clears(badgeBg, surface, 3) ? badgeBg : text;
  const pillBg = mixHex(surface, badgeBg, 0.16);
  const pillText = [badgeBg, primary, text].find((candidate) => clears(candidate, pillBg, 4.5)) ?? readableInk(pillBg);
  const quiet = clears(muted, surface, 4.5) ? muted : text;
  return { title, kicker, accent, quiet, pillBg, pillText, rule: mixHex(surface, badgeBg, 0.45) };
}
