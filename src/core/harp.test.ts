import { describe, expect, it } from 'vitest';
import { recognizeSonority } from './chords';
import {
  HARP_STRINGS,
  HOME_PEDALS,
  ALL_NATURAL,
  pedalPitchClasses,
  soundingMidi,
  soundingPitchClass,
} from './harp';

describe('harp string layout', () => {
  it('has 47 strings spanning C1 to G7', () => {
    expect(HARP_STRINGS).toHaveLength(47);
    expect(HARP_STRINGS[0]).toMatchObject({ letter: 'C', naturalMidi: 24 });
    expect(HARP_STRINGS[HARP_STRINGS.length - 1]).toMatchObject({ letter: 'G', naturalMidi: 103 });
  });

  it('only contains diatonic letter strings', () => {
    const letters = new Set(HARP_STRINGS.map((s) => s.letter));
    expect([...letters].sort()).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
  });
});

describe('pedal to pitch mapping', () => {
  it('applies flat/natural/sharp offsets', () => {
    expect(soundingPitchClass('C', { ...ALL_NATURAL, C: 'flat' })).toBe(11); // Cb = B
    expect(soundingPitchClass('C', { ...ALL_NATURAL, C: 'natural' })).toBe(0);
    expect(soundingPitchClass('C', { ...ALL_NATURAL, C: 'sharp' })).toBe(1);
    expect(soundingPitchClass('B', { ...ALL_NATURAL, B: 'sharp' })).toBe(0); // B# = C
  });

  it('home tuning (all flat) sounds C-flat major', () => {
    const pcs = pedalPitchClasses(HOME_PEDALS);
    expect(pcs).toEqual([1, 3, 4, 6, 8, 10, 11]);
    const recognized = recognizeSonority(pcs);
    expect(recognized.match?.template.id).toBe('major-scale');
    expect(recognized.match?.root).toBe(11);
  });

  it('all-natural pedals sound the C major scale', () => {
    expect(pedalPitchClasses(ALL_NATURAL)).toEqual([0, 2, 4, 5, 7, 9, 11]);
  });

  it('shifts a string by its pedal offset', () => {
    const middleC = HARP_STRINGS.find((s) => s.naturalMidi === 60)!;
    expect(soundingMidi(middleC, { ...ALL_NATURAL, C: 'sharp' })).toBe(61);
    expect(soundingMidi(middleC, { ...ALL_NATURAL, C: 'flat' })).toBe(59);
  });
});
