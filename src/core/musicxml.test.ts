import { describe, expect, it } from 'vitest';
import { ALL_NATURAL } from './harp';
import { DEFAULT_SETTINGS } from './defaults';
import { generateGlissando } from './glissando';
import { buildMusicXml, pedalSettingText } from './musicxml';

describe('MusicXML export', () => {
  const gliss = generateGlissando({ ...DEFAULT_SETTINGS, rangeLowIndex: 0, rangeHighIndex: 6 });
  const xml = buildMusicXml(gliss);

  it('is a well-formed score-partwise document', () => {
    expect(xml.startsWith('<?xml')).toBe(true);
    expect(xml).toContain('<score-partwise version="4.0">');
    expect(xml).toContain('<clef>');
  });

  it('emits one note per swept string', () => {
    const noteCount = (xml.match(/<note>/g) ?? []).length;
    expect(noteCount).toBe(gliss.notes.length);
  });

  it('spells notes by harp string letter with pedal accidentals', () => {
    // F pedal flat => the F string is written F-flat, never E.
    const flatF = generateGlissando({
      ...DEFAULT_SETTINGS,
      pedals: { ...ALL_NATURAL, F: 'flat' },
      rangeLowIndex: 0,
      rangeHighIndex: 6,
    });
    const flatXml = buildMusicXml(flatF);
    expect(flatXml).toContain('<step>F</step>');
    expect(flatXml).toContain('<alter>-1</alter>');
    expect(flatXml).toContain('<accidental>flat</accidental>');
  });

  it('documents the pedal setting as text', () => {
    expect(pedalSettingText(gliss)).toBe('D♮ C♮ B♮ | E♮ F♮ G♮ A♮');
    expect(xml).toContain('<words>Pedals: D♮ C♮ B♮ | E♮ F♮ G♮ A♮</words>');
  });
});
