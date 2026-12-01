import { describe, expect, it } from 'vitest';
import { inkOnPastel, toPastel } from '../lib/pastel';

describe('pastel preview colours', () => {
  it('softens a neon lime and a deep blue', () => {
    const lime = toPastel('#d7ff00');
    const blue = toPastel('#2446C8');
    expect(lime).not.toBe('#d7ff00');
    expect(blue).not.toBe('#2446C8');
    expect(inkOnPastel(lime)).toBe('#151515');
    expect(inkOnPastel(blue)).toBe('#151515');
  });
});
