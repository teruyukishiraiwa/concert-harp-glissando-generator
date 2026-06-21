import { PPQ } from './types';

/** Total ticks for a glissando of the given length in beats. */
export function totalTicksForBeats(durationBeats: number): number {
  return Math.max(1, Math.round(durationBeats * PPQ));
}

/**
 * Evenly spaced tick boundaries for `stepCount` notes across `totalTicks`,
 * using cumulative rounding so the final boundary lands exactly on totalTicks.
 */
export function evenTickBoundaries(totalTicks: number, stepCount: number): number[] {
  const safeTotal = Math.max(1, Math.round(totalTicks));
  const safeSteps = Math.max(1, Math.round(stepCount));
  const boundaries: number[] = [];
  for (let index = 0; index <= safeSteps; index += 1) {
    boundaries.push(Math.round((index * safeTotal) / safeSteps));
  }
  boundaries[0] = 0;
  boundaries[boundaries.length - 1] = safeTotal;
  return boundaries;
}
