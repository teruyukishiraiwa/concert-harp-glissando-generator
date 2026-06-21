import { SONORITIES } from './chords';
import { DEFAULT_SETTINGS } from './defaults';
import { HARP_STRINGS, LETTERS } from './harp';
import { normalizeGlissSettings } from './settings';
import type {
  CurveType,
  Direction,
  DynamicContourMode,
  GlissSettings,
  Letter,
  Mode,
  PedalPosition,
  PedalState,
} from './types';

export const DOC_VERSION = 1;

/** A complete, shareable snapshot of the app's musical state. */
export interface HarpDoc {
  v: number;
  mode: Mode;
  reverseRoot: number;
  reverseQuality: string;
  settings: GlissSettings;
}

const MAX_INDEX = HARP_STRINGS.length - 1;
const DIRECTIONS: Direction[] = ['ascending', 'descending', 'up-down', 'down-up'];
const CURVES: CurveType[] = ['linear', 'ease-in', 'ease-out', 's-curve'];
const POSITIONS: PedalPosition[] = ['flat', 'natural', 'sharp'];

function clampInt(value: unknown, lo: number, hi: number, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(hi, Math.max(lo, Math.round(n)));
}

function clampNum(value: unknown, lo: number, hi: number, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(hi, Math.max(lo, n));
}

function oneOf<T extends string>(value: unknown, allowed: T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function sanitizePedals(raw: unknown): PedalState {
  const source = (raw ?? {}) as Record<string, unknown>;
  const pedals = {} as PedalState;
  for (const letter of LETTERS) {
    pedals[letter as Letter] = oneOf(source[letter], POSITIONS, DEFAULT_SETTINGS.pedals[letter]);
  }
  return pedals;
}

function sanitizeSettings(raw: unknown): GlissSettings {
  const s = (raw ?? {}) as Record<string, unknown>;
  const v = (s.velocity ?? {}) as Record<string, unknown>;
  const low = clampInt(s.rangeLowIndex, 0, MAX_INDEX, DEFAULT_SETTINGS.rangeLowIndex);
  const high = clampInt(s.rangeHighIndex, 0, MAX_INDEX, DEFAULT_SETTINGS.rangeHighIndex);
  return normalizeGlissSettings({
    pedals: sanitizePedals(s.pedals),
    rangeLowIndex: Math.min(low, high),
    rangeHighIndex: Math.max(low, high),
    direction: oneOf(s.direction, DIRECTIONS, DEFAULT_SETTINGS.direction),
    tempo: clampInt(s.tempo, 20, 300, DEFAULT_SETTINGS.tempo),
    durationBeats: clampNum(s.durationBeats, 0.25, 64, DEFAULT_SETTINGS.durationBeats),
    gatePercent: clampInt(s.gatePercent, 1, 150, DEFAULT_SETTINGS.gatePercent),
    velocity: {
      min: clampInt(v.min, 1, 127, DEFAULT_SETTINGS.velocity.min),
      max: clampInt(v.max, 1, 127, DEFAULT_SETTINGS.velocity.max),
      curve: oneOf(v.curve, CURVES, DEFAULT_SETTINGS.velocity.curve),
    },
    dynamicContourMode: oneOf<DynamicContourMode>(
      s.dynamicContourMode,
      ['natural', 'inverted'],
      DEFAULT_SETTINGS.dynamicContourMode,
    ),
    midiChannel: clampInt(s.midiChannel, 1, 16, DEFAULT_SETTINGS.midiChannel),
    programChangeEnabled: Boolean(s.programChangeEnabled),
    programNumber: clampInt(s.programNumber, 1, 128, DEFAULT_SETTINGS.programNumber),
  });
}

export function sanitizeDoc(raw: unknown): HarpDoc {
  const d = (raw ?? {}) as Record<string, unknown>;
  const validQuality = SONORITIES.some((s) => s.id === d.reverseQuality)
    ? (d.reverseQuality as string)
    : 'dom7';
  return {
    v: DOC_VERSION,
    mode: oneOf<Mode>(d.mode, ['forward', 'reverse'], 'forward'),
    reverseRoot: clampInt(d.reverseRoot, 0, 11, 0),
    reverseQuality: validQuality,
    settings: sanitizeSettings(d.settings),
  };
}

export function buildDoc(
  mode: Mode,
  reverseRoot: number,
  reverseQuality: string,
  settings: GlissSettings,
): HarpDoc {
  return { v: DOC_VERSION, mode, reverseRoot, reverseQuality, settings };
}

function base64UrlEncode(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeDoc(doc: HarpDoc): string {
  return base64UrlEncode(JSON.stringify(doc));
}

export function decodeDoc(encoded: string): HarpDoc | null {
  try {
    return sanitizeDoc(JSON.parse(base64UrlDecode(encoded)));
  } catch {
    return null;
  }
}

/** Read a shared document from the current URL hash (`#d=...`), if present. */
export function readDocFromUrl(): HarpDoc | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/[#&]d=([^&]+)/);
  return match ? decodeDoc(match[1]) : null;
}

/** Build a shareable absolute URL that encodes the given document in its hash. */
export function shareUrlFor(doc: HarpDoc): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#d=${encodeDoc(doc)}`;
}
