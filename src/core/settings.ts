import { DEFAULT_SETTINGS } from './defaults';
import { HARP_STRINGS, LETTERS } from './harp';
import type {
  CurveType,
  Direction,
  DynamicContourMode,
  GlissSettings,
  Letter,
  PedalPosition,
  PedalState,
} from './types';

const MAX_INDEX = HARP_STRINGS.length - 1;
const DIRECTIONS: Direction[] = ['ascending', 'descending', 'up-down', 'down-up'];
const CURVES: CurveType[] = ['linear', 'ease-in', 'ease-out', 's-curve'];
const CONTOURS: DynamicContourMode[] = ['natural', 'inverted'];
const POSITIONS: PedalPosition[] = ['flat', 'natural', 'sharp'];

function finiteNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function clampNumber(value: unknown, lo: number, hi: number, fallback: number): number {
  const n = finiteNumber(value, fallback);
  return Math.min(hi, Math.max(lo, n));
}

function clampInt(value: unknown, lo: number, hi: number, fallback: number): number {
  return Math.round(clampNumber(value, lo, hi, fallback));
}

function oneOf<T extends string>(value: unknown, allowed: T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function normalizePedals(raw: PedalState): PedalState {
  const source = (raw ?? {}) as Record<string, unknown>;
  const pedals = {} as PedalState;
  for (const letter of LETTERS) {
    pedals[letter as Letter] = oneOf(source[letter], POSITIONS, DEFAULT_SETTINGS.pedals[letter]);
  }
  return pedals;
}

export function normalizeGlissSettings(settings: GlissSettings): GlissSettings {
  const source = (settings ?? DEFAULT_SETTINGS) as GlissSettings;
  const velocity = source.velocity ?? DEFAULT_SETTINGS.velocity;
  const low = clampInt(source.rangeLowIndex, 0, MAX_INDEX, DEFAULT_SETTINGS.rangeLowIndex);
  const high = clampInt(source.rangeHighIndex, 0, MAX_INDEX, DEFAULT_SETTINGS.rangeHighIndex);

  return {
    pedals: normalizePedals(source.pedals),
    rangeLowIndex: Math.min(low, high),
    rangeHighIndex: Math.max(low, high),
    direction: oneOf(source.direction, DIRECTIONS, DEFAULT_SETTINGS.direction),
    tempo: clampInt(source.tempo, 20, 300, DEFAULT_SETTINGS.tempo),
    durationBeats: clampNumber(
      source.durationBeats,
      0.25,
      64,
      DEFAULT_SETTINGS.durationBeats,
    ),
    gatePercent: clampInt(source.gatePercent, 1, 150, DEFAULT_SETTINGS.gatePercent),
    velocity: {
      min: clampInt(velocity.min, 1, 127, DEFAULT_SETTINGS.velocity.min),
      max: clampInt(velocity.max, 1, 127, DEFAULT_SETTINGS.velocity.max),
      curve: oneOf(velocity.curve, CURVES, DEFAULT_SETTINGS.velocity.curve),
    },
    dynamicContourMode: oneOf(
      source.dynamicContourMode,
      CONTOURS,
      DEFAULT_SETTINGS.dynamicContourMode,
    ),
    midiChannel: clampInt(source.midiChannel, 1, 16, DEFAULT_SETTINGS.midiChannel),
    programChangeEnabled: Boolean(source.programChangeEnabled),
    programNumber: clampInt(source.programNumber, 1, 128, DEFAULT_SETTINGS.programNumber),
  };
}
