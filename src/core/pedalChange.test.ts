import { describe, expect, it } from 'vitest';
import { ALL_NATURAL } from './harp';
import { analyzePedalChange } from './pedalChange';

describe('pedal-change analysis', () => {
  it('reports no change for identical settings', () => {
    const a = analyzePedalChange(ALL_NATURAL, ALL_NATURAL);
    expect(a.totalCount).toBe(0);
    expect(a.simultaneous).toBe(true);
    expect(a.minMoves).toBe(0);
  });

  it('allows one pedal per foot in a single motion', () => {
    // C is a left-foot pedal, F is a right-foot pedal.
    const to = { ...ALL_NATURAL, C: 'sharp' as const, F: 'flat' as const };
    const a = analyzePedalChange(ALL_NATURAL, to);
    expect(a.leftCount).toBe(1);
    expect(a.rightCount).toBe(1);
    expect(a.simultaneous).toBe(true);
    expect(a.minMoves).toBe(1);
  });

  it('flags two changes on the same foot as not simultaneous', () => {
    // C and D are both left-foot pedals.
    const to = { ...ALL_NATURAL, C: 'sharp' as const, D: 'flat' as const };
    const a = analyzePedalChange(ALL_NATURAL, to);
    expect(a.leftCount).toBe(2);
    expect(a.rightCount).toBe(0);
    expect(a.simultaneous).toBe(false);
    expect(a.minMoves).toBe(2);
  });

  it('takes max(left,right) successive motions when both feet are busy', () => {
    const to = {
      ...ALL_NATURAL,
      C: 'sharp' as const,
      D: 'flat' as const, // 2 left
      E: 'flat' as const,
      F: 'sharp' as const,
      G: 'flat' as const, // 3 right
    };
    const a = analyzePedalChange(ALL_NATURAL, to);
    expect(a.leftCount).toBe(2);
    expect(a.rightCount).toBe(3);
    expect(a.minMoves).toBe(3);
    expect(a.simultaneous).toBe(false);
  });

  it('records the foot and direction of each change', () => {
    const a = analyzePedalChange(ALL_NATURAL, { ...ALL_NATURAL, B: 'flat' as const });
    expect(a.changes).toHaveLength(1);
    expect(a.changes[0]).toMatchObject({ letter: 'B', from: 'natural', to: 'flat', foot: 'left' });
  });
});
