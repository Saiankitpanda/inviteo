import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../lib/contrast';
import { inkOnPastel, previewCardColors, toPastel } from '../lib/pastel';

describe('pastel preview colours', () => {
  it('softens a neon lime and a deep blue', () => {
    const lime = toPastel('#d7ff00');
    const blue = toPastel('#2446C8');
    expect(lime).not.toBe('#d7ff00');
    expect(blue).not.toBe('#2446C8');
    expect(inkOnPastel(lime)).toBe('#151515');
    expect(inkOnPastel(blue)).toBe('#151515');
  });

  it('keeps preview text readable and replaces a gray ink card with the badge colour', () => {
    const wedding = previewCardColors('#151515', { text: '#f5f2ea', badge: '#ff764a' });
    expect(wedding.fill).toBe(toPastel('#ff764a'));
    expect(contrastRatio(wedding.fg, wedding.fill)).toBeGreaterThanOrEqual(4.5);
    expect(wedding.fg).toBe('#151515');

    const disco = previewCardColors('#ff3d9a', { text: '#151515', badge: '#d7ff00' });
    expect(disco.fill).toBe(toPastel('#ff3d9a'));
    expect(contrastRatio(disco.fg, disco.fill)).toBeGreaterThanOrEqual(4.5);

    const dayAndDark = [wedding, disco];
    for (const card of dayAndDark) {
      expect(contrastRatio(card.fg, card.fill)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
