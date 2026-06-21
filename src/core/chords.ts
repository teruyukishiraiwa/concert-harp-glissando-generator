import type { RecognizedSonority, SonorityTemplate } from './types';

/**
 * Library of glissando-friendly sonorities. Intervals are semitones from a root.
 * Ordered roughly from most specific/idiomatic to most general so that, when two
 * templates share the same pitch-class set, the earlier (more meaningful) one wins.
 */
export const SONORITIES: SonorityTemplate[] = [
  // Sevenths (the classic harp glissando chords)
  { id: 'dom7', name: 'Dominant 7th', intervals: [0, 4, 7, 10] },
  { id: 'dim7', name: 'Diminished 7th', intervals: [0, 3, 6, 9] },
  { id: 'min7', name: 'Minor 7th', intervals: [0, 3, 7, 10] },
  { id: 'maj7', name: 'Major 7th', intervals: [0, 4, 7, 11] },
  { id: 'halfdim7', name: 'Half-diminished 7th', intervals: [0, 3, 6, 10] },
  // Extended
  { id: 'dom9', name: 'Dominant 9th', intervals: [0, 2, 4, 7, 10] },
  // Pentatonics
  { id: 'maj-pent', name: 'Major Pentatonic', intervals: [0, 2, 4, 7, 9] },
  { id: 'min-pent', name: 'Minor Pentatonic', intervals: [0, 3, 5, 7, 10] },
  // Symmetric
  { id: 'whole-tone', name: 'Whole Tone', intervals: [0, 2, 4, 6, 8, 10] },
  // Triads
  { id: 'major', name: 'Major Triad', intervals: [0, 4, 7] },
  { id: 'minor', name: 'Minor Triad', intervals: [0, 3, 7] },
  { id: 'dim', name: 'Diminished Triad', intervals: [0, 3, 6] },
  { id: 'aug', name: 'Augmented Triad', intervals: [0, 4, 8] },
  // Seven-note scales
  { id: 'major-scale', name: 'Major Scale', intervals: [0, 2, 4, 5, 7, 9, 11] },
  { id: 'natural-minor', name: 'Natural Minor', intervals: [0, 2, 3, 5, 7, 8, 10] },
  { id: 'harmonic-minor', name: 'Harmonic Minor', intervals: [0, 2, 3, 5, 7, 8, 11] },
];

export function getSonority(id: string): SonorityTemplate {
  return SONORITIES.find((s) => s.id === id) ?? SONORITIES[0];
}

/** Pitch-class set for a template at a given root (0..11), sorted ascending. */
export function pitchClassSet(template: SonorityTemplate, root: number): number[] {
  const set = new Set(template.intervals.map((i) => (((root + i) % 12) + 12) % 12));
  return [...set].sort((a, b) => a - b);
}

function sameSet(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((value, index) => value === b[index]);
}

/**
 * Match a set of sounding pitch classes against the library at all 12 roots.
 * Returns the first exact match in library order, preferring a root that is a
 * member of the set (so an inversion is named by a chord tone, not arbitrarily).
 */
export function recognizeSonority(pitchClasses: number[]): RecognizedSonority {
  const sorted = [...new Set(pitchClasses)].sort((a, b) => a - b);

  for (const template of SONORITIES) {
    const rootsInSet: number[] = [];
    const rootsOutside: number[] = [];
    for (let root = 0; root < 12; root += 1) {
      if (sameSet(pitchClassSet(template, root), sorted)) {
        (sorted.includes(root) ? rootsInSet : rootsOutside).push(root);
      }
    }
    const root = rootsInSet[0] ?? rootsOutside[0];
    if (root !== undefined) {
      return { pitchClasses: sorted, match: { root, template } };
    }
  }

  return { pitchClasses: sorted, match: null };
}
