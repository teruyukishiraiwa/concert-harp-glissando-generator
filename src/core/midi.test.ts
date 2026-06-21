import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from './defaults';
import { generateGlissando } from './glissando';
import { writeMidiFile } from './midi';

describe('MIDI writer', () => {
  const gliss = generateGlissando(DEFAULT_SETTINGS);
  const bytes = writeMidiFile(gliss);

  it('starts with the MThd header chunk', () => {
    expect(Array.from(bytes.slice(0, 4))).toEqual([0x4d, 0x54, 0x68, 0x64]);
  });

  it('is a Type 1 file with two tracks and PPQ 960', () => {
    expect(bytes[8]).toBe(0x00);
    expect(bytes[9]).toBe(0x01); // format 1
    expect(bytes[10]).toBe(0x00);
    expect(bytes[11]).toBe(0x02); // 2 tracks
    expect((bytes[12] << 8) | bytes[13]).toBe(960); // PPQ
  });

  it('contains two MTrk chunks', () => {
    const text = Array.from(bytes)
      .map((b) => String.fromCharCode(b))
      .join('');
    const matches = text.match(/MTrk/g) ?? [];
    expect(matches).toHaveLength(2);
  });

  it('normalizes invalid tempo before writing set-tempo bytes', () => {
    const invalidTempo = generateGlissando({ ...DEFAULT_SETTINGS, tempo: 0 });
    const output = writeMidiFile(invalidTempo);
    const tempoIndex = Array.from(output).findIndex(
      (_, i, a) => a[i] === 0xff && a[i + 1] === 0x51 && a[i + 2] === 0x03,
    );
    expect(tempoIndex).toBeGreaterThanOrEqual(0);
    // 20 BPM = 3,000,000 microseconds per quarter note = 0x2d c6 c0.
    expect(Array.from(output.slice(tempoIndex + 3, tempoIndex + 6))).toEqual([0x2d, 0xc6, 0xc0]);
  });

  it('writes the selected Program Change byte when enabled', () => {
    const programGliss = generateGlissando({
      ...DEFAULT_SETTINGS,
      programChangeEnabled: true,
      programNumber: 24,
    });
    const output = Array.from(writeMidiFile(programGliss));
    const programIndex = output.findIndex((byte, i, a) => byte === 0xc0 && a[i + 1] === 23);
    expect(programIndex).toBeGreaterThanOrEqual(0);
  });
});