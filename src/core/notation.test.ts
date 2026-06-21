import { describe, expect, it } from 'vitest';
import { ALL_NATURAL } from './harp';
import { DEFAULT_SETTINGS } from './defaults';
import { generateGlissando } from './glissando';
import {
  accidentalForPedalPosition,
  accidentalForPitch,
  clefForPitch,
  glissandoAnchors,
  harpStringToVexKey,
  midiToVexKey,
} from './notation';

describe('notation helpers', () => {
  it('maps MIDI to VexFlow keys', () => {
    expect(midiToVexKey(60)).toBe('c/4');
    expect(midiToVexKey(61)).toBe('c#/4');
    expect(midiToVexKey(63)).toBe('eb/4');
  });

  it('chooses accidentals from pitch class', () => {
    expect(accidentalForPitch(61)).toBe('#'); // C#
    expect(accidentalForPitch(63)).toBe('b'); // Eb
    expect(accidentalForPitch(60)).toBeNull(); // C natural
  });

  it('chooses accidentals from pedal position', () => {
    expect(accidentalForPedalPosition('flat')).toBe('b');
    expect(accidentalForPedalPosition('natural')).toBeNull();
    expect(accidentalForPedalPosition('sharp')).toBe('#');
  });

  it('splits clefs at middle C', () => {
    expect(clefForPitch(60)).toBe('treble');
    expect(clefForPitch(59)).toBe('bass');
  });

  it('gives start and end anchors for a one-way sweep', () => {
    const gliss = generateGlissando({ ...DEFAULT_SETTINGS, direction: 'ascending' });
    const anchors = glissandoAnchors(gliss);
    expect(anchors).toHaveLength(2);
    expect(anchors[0].pitch).toBeLessThan(anchors[1].pitch);
  });

  it('adds a turn anchor for up-down sweeps', () => {
    const gliss = generateGlissando({ ...DEFAULT_SETTINGS, direction: 'up-down' });
    const anchors = glissandoAnchors(gliss);
    expect(anchors).toHaveLength(3);
    // the middle anchor is the highest (the turn)
    expect(anchors[1].pitch).toBeGreaterThanOrEqual(anchors[0].pitch);
    expect(anchors[1].pitch).toBeGreaterThanOrEqual(anchors[2].pitch);
  });

  it('spells VexFlow anchors by harp string plus pedal accidental', () => {
    const gliss = generateGlissando({
      ...DEFAULT_SETTINGS,
      pedals: { ...ALL_NATURAL, F: 'flat' },
      rangeLowIndex: 3,
      rangeHighIndex: 3,
    });
    expect(harpStringToVexKey(gliss, 3)).toBe('fb/1');
    expect(glissandoAnchors(gliss)[0].key).toBe('fb/1');
    expect(glissandoAnchors(gliss)[0].accidental).toBe('b');
  });
});