import { describe, expect, it } from 'vitest';
import { placeOnOrbit } from '../lib/orbit';

describe('theme orbit placement', () => {
  it('puts angle 0 at the front and the opposite card at the back', () => {
    const front = placeOnOrbit(0, 10, 0, 200);
    expect(front.depth).toBeCloseTo(1);
    expect(front.scale).toBeCloseTo(1);
    expect(front.opacity).toBeCloseTo(1);
    expect(front.x).toBeCloseTo(0);
    expect(front.tilt).toBeCloseTo(0);

    const back = placeOnOrbit(5, 10, 0, 200);
    expect(back.depth).toBeCloseTo(0);
    expect(back.scale).toBeCloseTo(0.6);
    expect(back.opacity).toBeCloseTo(0.35);
  });
});
