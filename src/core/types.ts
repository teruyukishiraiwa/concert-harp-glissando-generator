export const PPQ = 960;

/** The seven diatonic letter names that each map to one harp pedal. */
export type Letter = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';

/** Each pedal has three detents. Home tuning (all flat) sounds C-flat major. */
export type PedalPosition = 'flat' | 'natural' | 'sharp';

/** One position per letter. */
export type PedalState = Record<Letter, PedalPosition>;

export type Mode = 'forward' | 'reverse';

export type Direction = 'ascending' | 'descending' | 'up-down' | 'down-up';

export type CurveType = 'linear' | 'ease-in' | 'ease-out' | 's-curve';

/** Direction-aware loudness shape across the sweep. */
export type DynamicContourMode = 'natural' | 'inverted';

/** A single physical string on the instrument. */
export interface HarpString {
  /** 0-based position from lowest to highest string. */
  index: number;
  letter: Letter;
  /** Scientific octave number (C4 = middle C). */
  octave: number;
  /** MIDI number of this string when its pedal is natural. */
  naturalMidi: number;
}

/** A chord or scale template, intervals in semitones from a root. */
export interface SonorityTemplate {
  id: string;
  name: string;
  intervals: number[];
}

/** Result of recognising the pitch classes produced by a pedal state. */
export interface RecognizedSonority {
  /** Distinct sounding pitch classes (0..11), sorted ascending. */
  pitchClasses: number[];
  /** Best library match, or null when nothing matches exactly. */
  match: { root: number; template: SonorityTemplate } | null;
}

/** A candidate pedal setting produced by the reverse solver. */
export interface PedalSolution {
  pedals: PedalState;
  /** Sounding pitch classes this setting produces (sorted). */
  pitchClasses: number[];
  /** Number of pedals away from natural (lower is tidier). */
  accidentalCount: number;
  /** Number of pedals away from the C-flat-major home (lower = fewer moves). */
  pedalMoves: number;
}

export interface DynamicSettings {
  min: number;
  max: number;
  curve: CurveType;
}

export interface GlissSettings {
  pedals: PedalState;
  /** Sweep bounds as string indices (inclusive), low and high. */
  rangeLowIndex: number;
  rangeHighIndex: number;
  direction: Direction;
  tempo: number;
  /** Glissando length in beats. */
  durationBeats: number;
  gatePercent: number;
  velocity: DynamicSettings;
  dynamicContourMode: DynamicContourMode;
  midiChannel: number;
  programChangeEnabled: boolean;
  programNumber: number;
}

export interface NoteEvent {
  pitch: number;
  startTick: number;
  durationTicks: number;
  velocity: number;
  stringIndex: number;
}

export interface GeneratedGlissando {
  settings: GlissSettings;
  ppq: number;
  totalTicks: number;
  /** Ordered sounding strings used by the sweep. */
  orderedStrings: { stringIndex: number; pitch: number }[];
  notes: NoteEvent[];
  sonority: RecognizedSonority;
  summary: {
    noteCount: number;
    minPitch: number;
    maxPitch: number;
    distinctPitchClasses: number;
  };
}
