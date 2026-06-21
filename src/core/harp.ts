import type { HarpString, Letter, PedalPosition, PedalState } from './types';

/** Chromatic spelling used for display of real (sounding) pitches. */
export const NOTE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

/** Diatonic letters in pitch order within an octave. */
export const LETTERS: Letter[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

/** Natural pitch class of each letter. */
export const NATURAL_PITCH_CLASS: Record<Letter, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

/** Semitone offset applied by a pedal position. Home (flat) sounds C-flat major. */
export const PEDAL_OFFSET: Record<PedalPosition, number> = {
  flat: -1,
  natural: 0,
  sharp: 1,
};

/** Physical pedal layout: left foot D C B, right foot E F G A. */
export const LEFT_FOOT_PEDALS: Letter[] = ['D', 'C', 'B'];
export const RIGHT_FOOT_PEDALS: Letter[] = ['E', 'F', 'G', 'A'];

/** Lowest and highest natural-reference MIDI of the 47-string concert harp. */
export const LOWEST_STRING_MIDI = 24; // C1
export const HIGHEST_STRING_MIDI = 103; // G7

export const ALL_NATURAL: PedalState = {
  C: 'natural',
  D: 'natural',
  E: 'natural',
  F: 'natural',
  G: 'natural',
  A: 'natural',
  B: 'natural',
};

/** Home tuning of the concert harp: all pedals up, sounding C-flat major. */
export const HOME_PEDALS: PedalState = {
  C: 'flat',
  D: 'flat',
  E: 'flat',
  F: 'flat',
  G: 'flat',
  A: 'flat',
  B: 'flat',
};

function letterOfMidi(midi: number): Letter | null {
  const pc = ((midi % 12) + 12) % 12;
  const entry = LETTERS.find((letter) => NATURAL_PITCH_CLASS[letter] === pc);
  return entry ?? null;
}

/**
 * Build the 47 strings from C1 (MIDI 24) up to G7 (MIDI 103), one per diatonic
 * letter. Only natural-letter pitch classes form strings; accidentals are made
 * by the pedals, not by extra strings.
 */
export function buildStrings(): HarpString[] {
  const strings: HarpString[] = [];
  let index = 0;
  for (let midi = LOWEST_STRING_MIDI; midi <= HIGHEST_STRING_MIDI; midi += 1) {
    const letter = letterOfMidi(midi);
    if (!letter) continue;
    const octave = Math.floor(midi / 12) - 1;
    strings.push({ index, letter, octave, naturalMidi: midi });
    index += 1;
  }
  return strings;
}

export const HARP_STRINGS: HarpString[] = buildStrings();

/** Sounding pitch class of a letter under the given pedal state (0..11). */
export function soundingPitchClass(letter: Letter, pedals: PedalState): number {
  const base = NATURAL_PITCH_CLASS[letter] + PEDAL_OFFSET[pedals[letter]];
  return ((base % 12) + 12) % 12;
}

/** Sounding MIDI pitch of a physical string under the given pedal state. */
export function soundingMidi(str: HarpString, pedals: PedalState): number {
  return str.naturalMidi + PEDAL_OFFSET[pedals[str.letter]];
}

/** Distinct sounding pitch classes produced by a pedal state, sorted ascending. */
export function pedalPitchClasses(pedals: PedalState): number[] {
  const set = new Set<number>();
  for (const letter of LETTERS) {
    set.add(soundingPitchClass(letter, pedals));
  }
  return [...set].sort((a, b) => a - b);
}

export function midiNoteName(midi: number): string {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${NOTE_NAMES[pc]}${octave}`;
}

export function pitchClassName(pc: number): string {
  return NOTE_NAMES[((pc % 12) + 12) % 12];
}

/** Spelling of a pedal position for the given letter, e.g. "D#", "Eb", "F". */
export function pedalSpelling(letter: Letter, position: PedalPosition): string {
  if (position === 'flat') return `${letter}b`;
  if (position === 'sharp') return `${letter}#`;
  return letter;
}

/** Accidental glyph for a pedal position: ♭ / ♮ / ♯. */
export function positionGlyph(position: PedalPosition): string {
  if (position === 'flat') return '♭';
  if (position === 'sharp') return '♯';
  return '♮';
}
