import { recognizeSonority } from './chords';
import { contourValueAt } from './curves';
import { HARP_STRINGS, pedalPitchClasses, soundingMidi } from './harp';
import { normalizeGlissSettings } from './settings';
import { evenTickBoundaries, totalTicksForBeats } from './time';
import { PPQ } from './types';
import type {
  Direction,
  GeneratedGlissando,
  GlissSettings,
  NoteEvent,
} from './types';

interface OrderedString {
  stringIndex: number;
  pitch: number;
}

/** Order the in-range strings according to the sweep direction. */
function orderStrings(ascending: OrderedString[], direction: Direction): OrderedString[] {
  const up = ascending;
  const down = [...ascending].reverse();
  switch (direction) {
    case 'ascending':
      return up;
    case 'descending':
      return down;
    case 'up-down':
      // up, then back down without repeating the top turn note
      return up.concat(down.slice(1));
    case 'down-up':
      return down.concat(up.slice(1));
    default:
      return up;
  }
}

function clampIndex(index: number): number {
  return Math.min(HARP_STRINGS.length - 1, Math.max(0, Math.round(index)));
}

export function generateGlissando(settings: GlissSettings): GeneratedGlissando {
  const safeSettings = normalizeGlissSettings(settings);
  const low = clampIndex(Math.min(safeSettings.rangeLowIndex, safeSettings.rangeHighIndex));
  const high = clampIndex(Math.max(safeSettings.rangeLowIndex, safeSettings.rangeHighIndex));

  const ascending: OrderedString[] = [];
  for (let index = low; index <= high; index += 1) {
    const str = HARP_STRINGS[index];
    ascending.push({ stringIndex: index, pitch: soundingMidi(str, safeSettings.pedals) });
  }

  const orderedStrings = orderStrings(ascending, safeSettings.direction);
  const totalTicks = totalTicksForBeats(safeSettings.durationBeats);
  const boundaries = evenTickBoundaries(totalTicks, orderedStrings.length);
  const gate = Math.max(1, safeSettings.gatePercent) / 100;

  const notes: NoteEvent[] = orderedStrings.map((item, i) => {
    const startTick = boundaries[i];
    const stepTicks = boundaries[i + 1] - boundaries[i];
    const durationTicks = Math.max(1, Math.round(stepTicks * gate));
    const position = orderedStrings.length > 1 ? i / (orderedStrings.length - 1) : 0;
    const velocity = Math.min(
      127,
      Math.max(
        1,
        contourValueAt(
          position,
          safeSettings.direction,
          safeSettings.dynamicContourMode,
          safeSettings.velocity.min,
          safeSettings.velocity.max,
          safeSettings.velocity.curve,
        ),
      ),
    );
    return {
      pitch: Math.min(127, Math.max(0, item.pitch)),
      startTick,
      durationTicks,
      velocity,
      stringIndex: item.stringIndex,
    };
  });

  const sonority = recognizeSonority(pedalPitchClasses(safeSettings.pedals));
  const pitches = notes.map((note) => note.pitch);

  return {
    settings: safeSettings,
    ppq: PPQ,
    totalTicks,
    orderedStrings,
    notes,
    sonority,
    summary: {
      noteCount: notes.length,
      minPitch: pitches.length ? Math.min(...pitches) : 0,
      maxPitch: pitches.length ? Math.max(...pitches) : 0,
      distinctPitchClasses: sonority.pitchClasses.length,
    },
  };
}
