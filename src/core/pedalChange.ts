import { LEFT_FOOT_PEDALS, RIGHT_FOOT_PEDALS } from './harp';
import type { Letter, PedalPosition, PedalState } from './types';

export type Foot = 'left' | 'right';

export interface PedalChange {
  letter: Letter;
  from: PedalPosition;
  to: PedalPosition;
  foot: Foot;
}

export interface PedalChangeAnalysis {
  changes: PedalChange[];
  leftCount: number;
  rightCount: number;
  totalCount: number;
  /** True when each foot moves at most one pedal — playable in a single motion. */
  simultaneous: boolean;
  /** Fewest successive pedal motions needed: max(left, right). */
  minMoves: number;
}

// Diagram / playing order: left foot D C B, then right foot E F G A.
const FOOT_ORDER: { letter: Letter; foot: Foot }[] = [
  ...LEFT_FOOT_PEDALS.map((letter) => ({ letter, foot: 'left' as Foot })),
  ...RIGHT_FOOT_PEDALS.map((letter) => ({ letter, foot: 'right' as Foot })),
];

/**
 * Analyse the physical pedal motion needed to move from one setting to another.
 *
 * Each foot operates one pedal at a time, but the two feet move independently, so
 * a change is playable in a single simultaneous motion only when neither foot has
 * to move more than one pedal. Otherwise the changes must be staggered, needing
 * max(leftChanges, rightChanges) successive motions (and time to prepare them).
 */
export function analyzePedalChange(from: PedalState, to: PedalState): PedalChangeAnalysis {
  const changes: PedalChange[] = [];
  for (const { letter, foot } of FOOT_ORDER) {
    if (from[letter] !== to[letter]) {
      changes.push({ letter, from: from[letter], to: to[letter], foot });
    }
  }

  const leftCount = changes.filter((c) => c.foot === 'left').length;
  const rightCount = changes.filter((c) => c.foot === 'right').length;

  return {
    changes,
    leftCount,
    rightCount,
    totalCount: changes.length,
    simultaneous: leftCount <= 1 && rightCount <= 1,
    minMoves: Math.max(leftCount, rightCount),
  };
}
