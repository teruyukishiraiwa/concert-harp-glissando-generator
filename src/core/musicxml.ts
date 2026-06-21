import { HARP_STRINGS, PEDAL_OFFSET } from './harp';
import type { GeneratedGlissando, Letter, PedalPosition } from './types';

const ACCIDENTAL_GLYPH: Record<PedalPosition, string> = {
  flat: '♭',
  natural: '♮',
  sharp: '♯',
};
const NOTES_PER_MEASURE = 8; // eighth notes in 4/4

function clefForRange(minPitch: number, maxPitch: number): { sign: string; line: number } {
  const centre = (minPitch + maxPitch) / 2;
  return centre >= 60 ? { sign: 'G', line: 2 } : { sign: 'F', line: 4 };
}

function alterName(alter: number): string {
  return alter > 0 ? 'sharp' : 'flat';
}

/** Pedal setting as readable text, e.g. "D♮ C♮ B♭ | E♮ F♮ G♮ A♮". */
export function pedalSettingText(gliss: GeneratedGlissando): string {
  const part = (letters: Letter[]) =>
    letters.map((l) => `${l}${ACCIDENTAL_GLYPH[gliss.settings.pedals[l]]}`).join(' ');
  return `${part(['D', 'C', 'B'])} | ${part(['E', 'F', 'G', 'A'])}`;
}

/**
 * Write the glissando as MusicXML 4.0 (score-partwise). Notes are spelled by
 * their harp string letter plus the pedal accidental, so the enharmonic spelling
 * matches the pedal diagram (e.g. F-flat, not E).
 */
export function buildMusicXml(gliss: GeneratedGlissando): string {
  const pitches = gliss.notes.map((n) => n.pitch);
  const clef = clefForRange(
    pitches.length ? Math.min(...pitches) : 60,
    pitches.length ? Math.max(...pitches) : 72,
  );

  const noteXml = gliss.orderedStrings.map(({ stringIndex }) => {
    const str = HARP_STRINGS[stringIndex];
    const alter = PEDAL_OFFSET[gliss.settings.pedals[str.letter]];
    const lines = [
      '      <note>',
      '        <pitch>',
      `          <step>${str.letter}</step>`,
    ];
    if (alter !== 0) lines.push(`          <alter>${alter}</alter>`);
    lines.push(
      `          <octave>${str.octave}</octave>`,
      '        </pitch>',
      '        <duration>1</duration>',
      '        <type>eighth</type>',
    );
    if (alter !== 0) lines.push(`        <accidental>${alterName(alter)}</accidental>`);
    lines.push('      </note>');
    return lines.join('\n');
  });

  const measures: string[] = [];
  for (let start = 0; start < noteXml.length; start += NOTES_PER_MEASURE) {
    const measureNotes = noteXml.slice(start, start + NOTES_PER_MEASURE);
    const number = measures.length + 1;
    const head: string[] = [`    <measure number="${number}">`];
    if (number === 1) {
      head.push(
        '      <attributes>',
        '        <divisions>2</divisions>',
        '        <key><fifths>0</fifths></key>',
        '        <time><beats>4</beats><beat-type>4</beat-type></time>',
        `        <clef><sign>${clef.sign}</sign><line>${clef.line}</line></clef>`,
        '      </attributes>',
        '      <direction placement="above">',
        '        <direction-type>',
        `          <words>Pedals: ${pedalSettingText(gliss)}</words>`,
        '        </direction-type>',
        '      </direction>',
      );
    }
    measures.push([...head, ...measureNotes, '    </measure>'].join('\n'));
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">',
    '<score-partwise version="4.0">',
    '  <work><work-title>Concert Harp Glissando</work-title></work>',
    '  <identification>',
    '    <encoding><software>Concert Harp Glissando Generator</software></encoding>',
    '  </identification>',
    '  <part-list>',
    '    <score-part id="P1"><part-name>Harp</part-name></score-part>',
    '  </part-list>',
    '  <part id="P1">',
    ...measures,
    '  </part>',
    '</score-partwise>',
    '',
  ].join('\n');
}

export function downloadMusicXml(gliss: GeneratedGlissando): void {
  const xml = buildMusicXml(gliss);
  const blob = new Blob([xml], { type: 'application/vnd.recordare.musicxml+xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'concert-harp-glissando.musicxml';
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
