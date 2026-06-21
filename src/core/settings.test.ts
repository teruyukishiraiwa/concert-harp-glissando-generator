import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from './defaults';
import { normalizeGlissSettings } from './settings';

const invalidSettings = {
  ...DEFAULT_SETTINGS,
  rangeLowIndex: Number.NaN,
  rangeHighIndex: Infinity,
  tempo: 0,
  durationBeats: Number.NaN,
  gatePercent: 999,
  midiChannel: 99,
  programNumber: -12,
  velocity: { min: Number.NaN, max: 999, curve: 'bad' },
} as unknown as typeof DEFAULT_SETTINGS;

describe('glissando settings normalization', () => {
  it('clamps numeric ranges and replaces non-finite values', () => {
    const normalized = normalizeGlissSettings(invalidSettings);
    expect(normalized.rangeLowIndex).toBe(DEFAULT_SETTINGS.rangeLowIndex);
    expect(normalized.rangeHighIndex).toBe(DEFAULT_SETTINGS.rangeHighIndex);
    expect(normalized.tempo).toBe(20);
    expect(normalized.durationBeats).toBe(DEFAULT_SETTINGS.durationBeats);
    expect(normalized.gatePercent).toBe(150);
    expect(normalized.midiChannel).toBe(16);
    expect(normalized.programNumber).toBe(1);
    expect(normalized.velocity.min).toBe(DEFAULT_SETTINGS.velocity.min);
    expect(normalized.velocity.max).toBe(127);
    expect(normalized.velocity.curve).toBe(DEFAULT_SETTINGS.velocity.curve);
  });
});