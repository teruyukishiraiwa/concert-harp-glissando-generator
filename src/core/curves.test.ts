import { describe, expect, it } from 'vitest';
import { contourValueAt, naturalContourProgress } from './curves';
import { DEFAULT_SETTINGS } from './defaults';
import { generateGlissando } from './glissando';

describe('dynamic contour', () => {
  it('shapes the natural progress by direction', () => {
    expect(naturalContourProgress(0, 'ascending')).toBe(0);
    expect(naturalContourProgress(1, 'ascending')).toBe(1);
    expect(naturalContourProgress(0, 'descending')).toBe(1);
    expect(naturalContourProgress(1, 'descending')).toBe(0);
    // up-down peaks in the middle (the turn), down-up dips there
    expect(naturalContourProgress(0.5, 'up-down')).toBe(1);
    expect(naturalContourProgress(0.5, 'down-up')).toBe(0);
  });

  it('inverted mode mirrors the natural value', () => {
    const nat = contourValueAt(0, 'ascending', 'natural', 40, 100, 'linear');
    const inv = contourValueAt(0, 'ascending', 'inverted', 40, 100, 'linear');
    expect(nat).toBe(40);
    expect(inv).toBe(100);
  });
});

describe('generated velocity follows the contour', () => {
  const base = { ...DEFAULT_SETTINGS, rangeLowIndex: 0, rangeHighIndex: 6, velocity: { min: 40, max: 110, curve: 'linear' as const } };

  it('ascending natural rises from soft to loud', () => {
    const notes = generateGlissando({ ...base, direction: 'ascending' }).notes;
    expect(notes[0].velocity).toBeLessThan(notes[notes.length - 1].velocity);
  });

  it('descending natural falls from loud to soft', () => {
    const notes = generateGlissando({ ...base, direction: 'descending' }).notes;
    expect(notes[0].velocity).toBeGreaterThan(notes[notes.length - 1].velocity);
  });

  it('inverted reverses the ascending shape', () => {
    const notes = generateGlissando({ ...base, direction: 'ascending', dynamicContourMode: 'inverted' }).notes;
    expect(notes[0].velocity).toBeGreaterThan(notes[notes.length - 1].velocity);
  });

  it('keeps velocity within the configured range', () => {
    const notes = generateGlissando({ ...base, direction: 'up-down' }).notes;
    for (const note of notes) {
      expect(note.velocity).toBeGreaterThanOrEqual(40);
      expect(note.velocity).toBeLessThanOrEqual(110);
    }
  });
});
