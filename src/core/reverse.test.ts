import { describe, expect, it } from 'vitest';
import { pedalPitchClasses } from './harp';
import { analyzeReverseTarget, playableRootCount, solvePedals, targetFromSonority } from './reverse';

describe('reverse pedal solver', () => {
  it('solves a Db dominant 7th as a pure glissando', () => {
    const target = targetFromSonority(1, 'dom7'); // {1,5,8,11}
    const solutions = solvePedals(target);
    expect(solutions.length).toBeGreaterThan(0);
    for (const solution of solutions) {
      // Every solution sounds exactly the target pitch classes, nothing else.
      expect(solution.pitchClasses).toEqual([...target].sort((a, b) => a - b));
      expect(pedalPitchClasses(solution.pedals)).toEqual(solution.pitchClasses);
    }
  });

  it('reports a C dominant 7th as impossible (the D string cannot land in the chord)', () => {
    expect(solvePedals(targetFromSonority(0, 'dom7'))).toEqual([]);
  });

  it('solves a diminished 7th', () => {
    const solutions = solvePedals(targetFromSonority(0, 'dim7'));
    expect(solutions.length).toBeGreaterThan(0);
    expect(solutions[0].pitchClasses).toEqual([0, 3, 6, 9]);
  });

  it('solves the whole-tone scale', () => {
    const solutions = solvePedals(targetFromSonority(0, 'whole-tone'));
    expect(solutions.length).toBeGreaterThan(0);
    expect(solutions[0].pitchClasses).toEqual([0, 2, 4, 6, 8, 10]);
  });

  it('ranks tidier (fewer accidentals) solutions first', () => {
    const solutions = solvePedals(targetFromSonority(0, 'whole-tone'));
    for (let i = 1; i < solutions.length; i += 1) {
      expect(solutions[i].accidentalCount).toBeGreaterThanOrEqual(solutions[i - 1].accidentalCount);
    }
  });

  it('counts playable roots for common sonorities', () => {
    expect(playableRootCount('major')).toBe(0);
    expect(playableRootCount('dim7')).toBe(12);
    expect(playableRootCount('dom7')).toBe(5);
  });

  it('reports C major triad as not playable and suggests idiomatic supersets', () => {
    const analysis = analyzeReverseTarget(0, 'major');
    expect(analysis.playable).toBe(false);
    expect(analysis.solutions).toEqual([]);
    expect(analysis.alternatives.map((a) => a.sonorityId)).toEqual(
      expect.arrayContaining(['maj-pent', 'major-scale', 'dom9']),
    );
    expect(analysis.alternatives[0].sonorityId).toBe('maj-pent');
  });

  it('suggests diminished 7th for diminished triad', () => {
    const analysis = analyzeReverseTarget(0, 'dim');
    expect(analysis.playable).toBe(false);
    expect(analysis.alternatives[0].sonorityId).toBe('dim7');
  });

  it('only returns alternatives that include the original target and have strict solutions', () => {
    const analysis = analyzeReverseTarget(0, 'major');
    for (const alternative of analysis.alternatives) {
      expect(alternative.solutionCount).toBeGreaterThan(0);
      expect(solvePedals(alternative.targetPitchClasses).length).toBe(alternative.solutionCount);
      for (const pc of analysis.targetPitchClasses) {
        expect(alternative.targetPitchClasses).toContain(pc);
      }
    }
  });
});
