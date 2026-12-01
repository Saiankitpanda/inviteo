/** Soften a hex colour toward white so 3D previews stay light and readable. */
export function toPastel(hex: string): string {
  const raw = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(raw)) return '#d5dcf6';
  const channels = [0, 2, 4].map((index) => Number.parseInt(raw.slice(index, index + 2), 16));
  const luminance = (0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]) / 255;
  const max = Math.max(...channels);
  const min = Math.min(...channels);
  const saturation = max === 0 ? 0 : (max - min) / max;
  const amount = Math.min(0.78, Math.max(0.42, 0.34 + saturation * 0.4 + (luminance < 0.35 ? 0.42 : 0)));
  const mixed = channels.map((channel) => Math.round(channel + (255 - channel) * amount));
  return `#${mixed.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

/** Dark ink on a light pastel, light ink only if the fill is still deep. */
export function inkOnPastel(hex: string): string {
  const raw = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(raw)) return '#151515';
  const r = Number.parseInt(raw.slice(0, 2), 16);
  const g = Number.parseInt(raw.slice(2, 4), 16);
  const b = Number.parseInt(raw.slice(4, 6), 16);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.62 ? '#151515' : '#f7f4ee';
}
