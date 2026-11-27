/** Position of one card on the theme ring. Angle 0 is the front. */
export function placeOnOrbit(index: number, count: number, angle: number, radius: number) {
  const safeCount = Math.max(count, 1);
  const a = angle + (index / safeCount) * Math.PI * 2;
  const depth = (Math.cos(a) + 1) / 2;
  return {
    x: Math.sin(a) * radius,
    y: Math.cos(a) * radius * 0.15,
    depth,
    scale: 0.6 + depth * 0.4,
    opacity: 0.35 + depth * 0.65,
    tilt: Math.sin(a) * 12,
    z: Math.round(depth * 100),
  };
}
