/**
 * FLIP (First-Last-Invert-Play) math helpers.
 *
 * Used by the public invitation experience to animate the shared 3D
 * invitation card between its hero (collapsed) and expanded layouts
 * without remounting the component or duplicating it in the DOM.
 *
 * Pure functions only — no DOM access — so they can be unit tested.
 */

export interface FlipRect {
  left: number;
  top: number;
  width: number;
}

export interface FlipDelta {
  /** Horizontal shift from the first (old) position to the last (new) position. */
  dx: number;
  /** Vertical shift from the first (old) position to the last (new) position. */
  dy: number;
  /** Scale factor: firstWidth / lastWidth (uniform scale, aspect is preserved by CSS). */
  scale: number;
  /** True when the change is so small that animating is pointless. */
  isStatic: boolean;
}

const EPSILON = 0.01;

export function getFlipDelta(first: FlipRect, last: FlipRect): FlipDelta {
  const safeScale = last.width > 0 ? first.width / last.width : 1;
  const dx = first.left - last.left;
  const dy = first.top - last.top;
  const isStatic =
    Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(safeScale - 1) < EPSILON;
  return { dx, dy, scale: safeScale, isStatic };
}

/** CSS transform that inverts a FLIP change (Invert + Play). */
export function flipInvertTransform(delta: FlipDelta): string {
  return `translate(${delta.dx}px, ${delta.dy}px) scale(${delta.scale})`;
}
