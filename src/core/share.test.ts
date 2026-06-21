import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from './defaults';
import { buildDoc, decodeDoc, encodeDoc, sanitizeDoc } from './share';

describe('share document codec', () => {
  it('round-trips a document through encode/decode', () => {
    const doc = buildDoc('reverse', 7, 'whole-tone', {
      ...DEFAULT_SETTINGS,
      pedals: { ...DEFAULT_SETTINGS.pedals, F: 'flat', C: 'sharp' },
      tempo: 96,
    });
    const back = decodeDoc(encodeDoc(doc));
    expect(back).not.toBeNull();
    expect(back!.mode).toBe('reverse');
    expect(back!.reverseRoot).toBe(7);
    expect(back!.reverseQuality).toBe('whole-tone');
    expect(back!.settings.pedals.F).toBe('flat');
    expect(back!.settings.pedals.C).toBe('sharp');
    expect(back!.settings.tempo).toBe(96);
  });

  it('returns null for malformed payloads', () => {
    expect(decodeDoc('not-base64-$$$')).toBeNull();
  });

  it('clamps and validates out-of-range values', () => {
    const doc = sanitizeDoc({
      mode: 'sideways',
      reverseRoot: 99,
      reverseQuality: 'bogus',
      settings: {
        rangeLowIndex: 9999,
        rangeHighIndex: -5,
        direction: 'spiral',
        tempo: 9999,
        durationBeats: Number.NaN,
        gatePercent: 0,
        midiChannel: 99,
        programNumber: -10,
        pedals: { D: 'doubleflat' },
        velocity: { min: 999, max: -5, curve: 'wobble' },
      },
    });
    expect(doc.mode).toBe('forward');
    expect(doc.reverseRoot).toBe(11);
    expect(doc.reverseQuality).toBe('dom7');
    expect(doc.settings.rangeLowIndex).toBeLessThanOrEqual(doc.settings.rangeHighIndex);
    expect(doc.settings.tempo).toBe(300);
    expect(doc.settings.durationBeats).toBe(DEFAULT_SETTINGS.durationBeats);
    expect(doc.settings.gatePercent).toBe(1);
    expect(doc.settings.midiChannel).toBe(16);
    expect(doc.settings.programNumber).toBe(1);
    expect(doc.settings.direction).toBe(DEFAULT_SETTINGS.direction);
    expect(doc.settings.pedals.D).toBe(DEFAULT_SETTINGS.pedals.D);
    expect(doc.settings.velocity.curve).toBe(DEFAULT_SETTINGS.velocity.curve);
    expect(doc.settings.velocity.min).toBe(127);
  });
});
