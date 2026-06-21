import { HARP_STRINGS, PEDAL_OFFSET } from './harp';
import type { Direction, GeneratedGlissando, PedalPosition } from './types';

const VEXFLOW_NOTE_NAMES = ['c', 'c#', 'd', 'eb', 'e', 'f', 'f#', 'g', 'ab', 'a', 'bb', 'b'];
const LETTER_TO_VEX = { C: 'c', D: 'd', E: 'e', F: 'f', G: 'g', A: 'a', B: 'b' } as const;

export type Clef = 'treble' | 'bass';

/** Convert a MIDI note to a VexFlow key string, e.g. 60 -> "c/4". */
export function midiToVexKey(midi: number): string {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${VEXFLOW_NOTE_NAMES[pc]}/${octave}`;
}

/** Accidental glyph implied by a pitch class, or null for naturals. */
export function accidentalForPitch(midi: number): '#' | 'b' | null {
  const pc = ((midi % 12) + 12) % 12;
  if (pc === 1 || pc === 6) return '#';
  if (pc === 3 || pc === 8 || pc === 10) return 'b';
  return null;
}

export function accidentalForPedalPosition(position: PedalPosition): '#' | 'b' | null {
  if (position === 'sharp') return '#';
  if (position === 'flat') return 'b';
  return null;
}

/** VexFlow key spelled by harp string letter plus pedal accidental. */
export function harpStringToVexKey(gliss: GeneratedGlissando, stringIndex: number): string {
  const str = HARP_STRINGS[stringIndex];
  const position = gliss.settings.pedals[str.letter];
  const accidental = accidentalForPedalPosition(position) ?? '';
  return `${LETTER_TO_VEX[str.letter]}${accidental}/${str.octave}`;
}

/** Notes at or above middle C sit on the treble staff, the rest on the bass. */
export function clefForPitch(midi: number): Clef {
  return midi >= 60 ? 'treble' : 'bass';
}

export interface GlissAnchor {
  pitch: number;
  clef: Clef;
  stringIndex: number;
  key: string;
  accidental: '#' | 'b' | null;
}

function anchorFromItem(
  gliss: GeneratedGlissando,
  item: { stringIndex: number; pitch: number },
): GlissAnchor {
  const str = HARP_STRINGS[item.stringIndex];
  const position = gliss.settings.pedals[str.letter];
  return {
    pitch: item.pitch,
    clef: clefForPitch(item.pitch),
    stringIndex: item.stringIndex,
    key: harpStringToVexKey(gliss, item.stringIndex),
    accidental: PEDAL_OFFSET[position] === 0 ? null : accidentalForPedalPosition(position),
  };
}

/**
 * The notes a harpist actually writes for a glissando: the starting note, the
 * turn note for up-down / down-up sweeps, and the final note — connected on the
 * page by a glissando line.
 */
export function glissandoAnchors(gliss: GeneratedGlissando): GlissAnchor[] {
  const ordered = gliss.orderedStrings;
  if (ordered.length === 0) return [];

  const start = ordered[0];
  const end = ordered[ordered.length - 1];
  const direction: Direction = gliss.settings.direction;

  let items: { stringIndex: number; pitch: number }[];
  if (direction === 'up-down') {
    const turn = ordered.reduce((best, item) => (item.pitch > best.pitch ? item : best), start);
    items = [start, turn, end];
  } else if (direction === 'down-up') {
    const turn = ordered.reduce((best, item) => (item.pitch < best.pitch ? item : best), start);
    items = [start, turn, end];
  } else {
    items = [start, end];
  }

  return items.map((item) => anchorFromItem(gliss, item));
}