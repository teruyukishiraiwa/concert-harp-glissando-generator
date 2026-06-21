import type { CurveType, Direction, DynamicContourMode } from './types';

/** Shape a normalized position t in [0,1] by the given curve type. */
export function shape(t: number, curve: CurveType): number {
  const x = Math.min(1, Math.max(0, t));
  switch (curve) {
    case 'ease-in':
      return x * x;
    case 'ease-out':
      return 1 - (1 - x) * (1 - x);
    case 's-curve':
      return x * x * (3 - 2 * x);
    case 'linear':
    default:
      return x;
  }
}

/** Interpolate an integer value in [min,max] at position t, clamped. */
export function valueAt(min: number, max: number, t: number, curve: CurveType): number {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  const value = lo + (hi - lo) * shape(t, curve);
  return Math.round(value);
}

/**
 * Natural loudness progress (0..1) for a normalized sweep position, by direction:
 * ascending rises, descending falls, up-down peaks at the turn, down-up dips at it.
 */
export function naturalContourProgress(position: number, direction: Direction): number {
  const x = Math.min(1, Math.max(0, position));
  switch (direction) {
    case 'descending':
      return 1 - x;
    case 'down-up':
      return Math.abs(x * 2 - 1);
    case 'up-down':
      return 1 - Math.abs(x * 2 - 1);
    case 'ascending':
    default:
      return x;
  }
}

/** Velocity/value at a sweep position using a direction-aware contour and curve. */
export function contourValueAt(
  position: number,
  direction: Direction,
  mode: DynamicContourMode,
  min: number,
  max: number,
  curve: CurveType,
): number {
  const natural = naturalContourProgress(position, direction);
  const progress = mode === 'inverted' ? 1 - natural : natural;
  return valueAt(min, max, progress, curve);
}
