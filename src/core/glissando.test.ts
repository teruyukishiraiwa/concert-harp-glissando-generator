import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from './defaults';
import { generateGlissando } from './glissando';
import { evenTickBoundaries } from './time';

describe('glissando generation', () => {
  it('emits one note per swept string when ascending', () => {
    const gliss = generateGlissando({ ...DEFAULT_SETTINGS, rangeLowIndex: 0, rangeHighIndex: 6, direction: 'ascending' });
    expect(gliss.notes).toHaveLength(7);
    const pitches = gliss.notes.map((n) => n.pitch);
    expect([...pitches]).toEqual([...pitches].sort((a, b) => a - b));
  });

  it('up-down sweep turns without repeating the top note', () => {
    const gliss = generateGlissando({ ...DEFAULT_SETTINGS, rangeLowIndex: 0, rangeHighIndex: 2, direction: 'up-down' });
    expect(gliss.orderedStrings.map((s) => s.stringIndex)).toEqual([0, 1, 2, 1, 0]);
  });

  it('never produces zero or negative note durations', () => {
    const gliss = generateGlissando({ ...DEFAULT_SETTINGS, gatePercent: 1 });
    for (const note of gliss.notes) {
      expect(note.durationTicks).toBeGreaterThan(0);
    }
  });

  it('recognises the sonority of the pedal setting', () => {
    const gliss = generateGlissando(DEFAULT_SETTINGS); // all-natural => C major scale
    expect(gliss.sonority.match?.template.id).toBe('major-scale');
  });
});

describe('tick boundaries', () => {
  it('ends exactly on the total tick count', () => {
    const boundaries = evenTickBoundaries(1000, 7);
    expect(boundaries[0]).toBe(0);
    expect(boundaries[boundaries.length - 1]).toBe(1000);
    expect(boundaries).toHaveLength(8);
  });
});
