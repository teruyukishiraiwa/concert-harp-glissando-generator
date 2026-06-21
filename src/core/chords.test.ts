import { describe, expect, it } from 'vitest';
import { pitchClassSet, recognizeSonority, getSonority } from './chords';

describe('sonority recognition', () => {
  it('recognises a dominant 7th', () => {
    const set = pitchClassSet(getSonority('dom7'), 7); // G7 = G B D F
    const recognized = recognizeSonority(set);
    expect(recognized.match?.template.id).toBe('dom7');
    expect(recognized.match?.root).toBe(7);
  });

  it('recognises a diminished 7th', () => {
    const set = pitchClassSet(getSonority('dim7'), 0); // {0,3,6,9}
    expect(recognizeSonority(set).match?.template.id).toBe('dim7');
  });

  it('recognises the whole-tone scale', () => {
    const set = pitchClassSet(getSonority('whole-tone'), 0);
    expect(recognizeSonority(set).match?.template.id).toBe('whole-tone');
  });

  it('recognises a major pentatonic', () => {
    const set = pitchClassSet(getSonority('maj-pent'), 0); // C D E G A
    expect(recognizeSonority(set).match?.template.id).toBe('maj-pent');
  });

  it('returns no match for an unknown set', () => {
    expect(recognizeSonority([0, 1]).match).toBeNull();
  });
});
