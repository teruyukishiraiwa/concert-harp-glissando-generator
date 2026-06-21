import { ALL_NATURAL, HARP_STRINGS } from './harp';
import type { GlissSettings, PedalState } from './types';

/** Index of the lowest string at or above the given MIDI note. */
function indexAtOrAbove(midi: number): number {
  const found = HARP_STRINGS.find((s) => s.naturalMidi >= midi);
  return found ? found.index : 0;
}

export const DEFAULT_PEDALS: PedalState = { ...ALL_NATURAL };

export const DEFAULT_SETTINGS: GlissSettings = {
  pedals: { ...DEFAULT_PEDALS },
  rangeLowIndex: indexAtOrAbove(48), // C3
  rangeHighIndex: indexAtOrAbove(84), // C6
  direction: 'ascending',
  tempo: 120,
  durationBeats: 2,
  gatePercent: 90,
  velocity: { min: 72, max: 108, curve: 'linear' },
  dynamicContourMode: 'natural',
  midiChannel: 1,
  programChangeEnabled: false,
  programNumber: 47, // GM Orchestral Harp
};
