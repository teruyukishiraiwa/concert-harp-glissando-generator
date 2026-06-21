import { SONORITIES, getSonority, pitchClassSet } from './chords';
import {
  LETTERS,
  NATURAL_PITCH_CLASS,
  NOTE_NAMES,
  PEDAL_OFFSET,
  pedalPitchClasses,
} from './harp';
import type { Letter, PedalPosition, PedalSolution, PedalState } from './types';

const POSITIONS: PedalPosition[] = ['flat', 'natural', 'sharp'];
const MAX_ALTERNATIVES = 4;

const PREFERRED_ALTERNATIVES: Record<string, string[]> = {
  major: ['maj-pent', 'major-scale', 'dom9'],
  minor: ['min-pent', 'natural-minor'],
  dim: ['dim7'],
  aug: ['whole-tone'],
};

export type ReversePlayabilityReason = 'playable' | 'blocked-letter' | 'coverage-mismatch';

export interface PlayableAlternative {
  root: number;
  sonorityId: string;
  name: string;
  targetPitchClasses: number[];
  addedPitchClasses: number[];
  solutionCount: number;
}

export interface ReverseTargetAnalysis {
  root: number;
  sonorityId: string;
  targetPitchClasses: number[];
  solutions: PedalSolution[];
  playable: boolean;
  reason: ReversePlayabilityReason;
  blockedLetters: Letter[];
  alternatives: PlayableAlternative[];
}

function positionPitchClass(letter: Letter, position: PedalPosition): number {
  const base = NATURAL_PITCH_CLASS[letter] + PEDAL_OFFSET[position];
  return ((base % 12) + 12) % 12;
}

function samePitchClassSet(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((value, index) => value === b[index]);
}

function includesAllPitchClasses(candidate: number[], required: number[]): boolean {
  const candidateSet = new Set(candidate);
  return required.every((pc) => candidateSet.has(pc));
}

function addedPitchClasses(candidate: number[], original: number[]): number[] {
  const originalSet = new Set(original);
  return candidate.filter((pc) => !originalSet.has(pc));
}

function preferredRank(sourceSonorityId: string, candidateSonorityId: string): number {
  const preferred = PREFERRED_ALTERNATIVES[sourceSonorityId] ?? [];
  const index = preferred.indexOf(candidateSonorityId);
  return index === -1 ? Number.POSITIVE_INFINITY : index;
}

function sonorityRank(sonorityId: string): number {
  const index = SONORITIES.findIndex((s) => s.id === sonorityId);
  return index === -1 ? Number.POSITIVE_INFINITY : index;
}

function blockedLettersForTarget(target: number[]): Letter[] {
  const targetSet = new Set(target.map((pc) => ((pc % 12) + 12) % 12));
  return LETTERS.filter((letter) => !POSITIONS.some((p) => targetSet.has(positionPitchClass(letter, p))));
}

/** Target pitch-class set for a root + library sonority id. */
export function targetFromSonority(root: number, sonorityId: string): number[] {
  return pitchClassSet(getSonority(sonorityId), root);
}

function accidentalCount(pedals: PedalState): number {
  return LETTERS.filter((letter) => pedals[letter] !== 'natural').length;
}

function pedalMovesFromHome(pedals: PedalState): number {
  // Home tuning is all flat; count pedals that have left that position.
  return LETTERS.filter((letter) => pedals[letter] !== 'flat').length;
}

/**
 * Find every pedal setting whose strings sound only pitch classes inside the
 * target set and together cover the whole target, i.e. a single uninterrupted
 * glissando that spells exactly the requested sonority.
 *
 * Returns solutions ranked tidiest-first. An empty array means the sonority is
 * not achievable as a pure glissando.
 */
export function solvePedals(target: number[]): PedalSolution[] {
  const targetSet = new Set(target.map((pc) => ((pc % 12) + 12) % 12));
  if (targetSet.size === 0) return [];

  // Per-letter positions whose sounding pitch class lands inside the target.
  const choices: { letter: Letter; positions: PedalPosition[] }[] = [];
  for (const letter of LETTERS) {
    const positions = POSITIONS.filter((p) => targetSet.has(positionPitchClass(letter, p)));
    if (positions.length === 0) {
      // This letter cannot avoid sounding a non-target pitch -> no pure gliss.
      return [];
    }
    choices.push({ letter, positions });
  }

  const solutions: PedalSolution[] = [];

  const walk = (index: number, partial: Partial<PedalState>): void => {
    if (index === choices.length) {
      const pedals = partial as PedalState;
      const pcs = pedalPitchClasses(pedals);
      // Must cover the entire target (no missing chord tones).
      if (pcs.length === targetSet.size && pcs.every((pc) => targetSet.has(pc))) {
        solutions.push({
          pedals: { ...pedals },
          pitchClasses: pcs,
          accidentalCount: accidentalCount(pedals),
          pedalMoves: pedalMovesFromHome(pedals),
        });
      }
      return;
    }
    const { letter, positions } = choices[index];
    for (const position of positions) {
      partial[letter] = position;
      walk(index + 1, partial);
    }
  };

  walk(0, {});

  solutions.sort(
    (a, b) =>
      a.accidentalCount - b.accidentalCount ||
      a.pedalMoves - b.pedalMoves ||
      stableKey(a.pedals).localeCompare(stableKey(b.pedals)),
  );

  return solutions;
}

export function playableRootCount(sonorityId: string): number {
  let count = 0;
  for (let root = 0; root < 12; root += 1) {
    if (solvePedals(targetFromSonority(root, sonorityId)).length > 0) count += 1;
  }
  return count;
}

export function findPlayableAlternatives(root: number, sonorityId: string): PlayableAlternative[] {
  const original = targetFromSonority(root, sonorityId);
  const alternatives: PlayableAlternative[] = [];

  for (const candidate of SONORITIES) {
    if (candidate.id === sonorityId) continue;

    const candidateTarget = pitchClassSet(candidate, root);
    if (samePitchClassSet(candidateTarget, original)) continue;
    if (!includesAllPitchClasses(candidateTarget, original)) continue;

    const solutions = solvePedals(candidateTarget);
    if (solutions.length === 0) continue;

    alternatives.push({
      root,
      sonorityId: candidate.id,
      name: `${NOTE_NAMES[root]} ${candidate.name}`,
      targetPitchClasses: candidateTarget,
      addedPitchClasses: addedPitchClasses(candidateTarget, original),
      solutionCount: solutions.length,
    });
  }

  alternatives.sort((a, b) => {
    const preferred = preferredRank(sonorityId, a.sonorityId) - preferredRank(sonorityId, b.sonorityId);
    if (preferred !== 0) return preferred;
    return (
      a.addedPitchClasses.length - b.addedPitchClasses.length ||
      a.targetPitchClasses.length - b.targetPitchClasses.length ||
      sonorityRank(a.sonorityId) - sonorityRank(b.sonorityId)
    );
  });

  return alternatives.slice(0, MAX_ALTERNATIVES);
}

export function analyzeReverseTarget(root: number, sonorityId: string): ReverseTargetAnalysis {
  const targetPitchClasses = targetFromSonority(root, sonorityId);
  const blockedLetters = blockedLettersForTarget(targetPitchClasses);
  const solutions = solvePedals(targetPitchClasses);
  const playable = solutions.length > 0;

  return {
    root,
    sonorityId,
    targetPitchClasses,
    solutions,
    playable,
    reason: playable ? 'playable' : blockedLetters.length > 0 ? 'blocked-letter' : 'coverage-mismatch',
    blockedLetters,
    alternatives: playable ? [] : findPlayableAlternatives(root, sonorityId),
  };
}

function stableKey(pedals: PedalState): string {
  return LETTERS.map((letter) => `${letter}:${pedals[letter]}`).join('|');
}