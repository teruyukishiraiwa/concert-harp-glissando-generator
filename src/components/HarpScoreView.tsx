import { useEffect, useRef } from 'react';
import { glissandoAnchors } from '../core/notation';
import type { GeneratedGlissando } from '../core/types';

interface Props {
  gliss: GeneratedGlissando;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

/**
 * Renders the glissando the way it appears on the page: a grand staff (treble +
 * bass) showing the anchor notes connected by a slanted "gliss." line.
 */
export function HarpScoreView({ gliss }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const element = hostRef.current;
    if (!element) return;
    let cancelled = false;
    element.innerHTML = '';

    const anchors = glissandoAnchors(gliss);
    const width = Math.max(440, anchors.length * 130 + 150);
    const trebleY = 18;
    const bassY = 104;
    const height = 210;

    async function render() {
      const vexflow = await import('vexflow');
      if (cancelled || !element) return;
      try {
        await document.fonts.load('64px Bravura');
        await document.fonts.ready;
      } catch {
        /* fall through and render with whatever font is available */
      }
      if (cancelled || !element) return;

      const { Accidental, Formatter, GhostNote, Renderer, Stave, StaveConnector, StaveNote, Voice } =
        vexflow;

      element.innerHTML = '';
      const renderer = new Renderer(element, Renderer.Backends.SVG);
      renderer.resize(width, height);
      const context = renderer.getContext();

      const treble = new Stave(14, trebleY, width - 28).addClef('treble');
      const bass = new Stave(14, bassY, width - 28).addClef('bass');
      treble.setContext(context).draw();
      bass.setContext(context).draw();

      new StaveConnector(treble, bass).setType('brace').setContext(context).draw();
      new StaveConnector(treble, bass).setType('singleLeft').setContext(context).draw();
      new StaveConnector(treble, bass).setType('singleRight').setContext(context).draw();

      const realNotes: InstanceType<typeof StaveNote>[] = [];
      const trebleTickables: (InstanceType<typeof StaveNote> | InstanceType<typeof GhostNote>)[] = [];
      const bassTickables: (InstanceType<typeof StaveNote> | InstanceType<typeof GhostNote>)[] = [];

      anchors.forEach((anchor) => {
        const note = new StaveNote({ keys: [anchor.key], duration: 'h', clef: anchor.clef });
        if (anchor.accidental) note.addModifier(new Accidental(anchor.accidental), 0);
        realNotes.push(note);
        if (anchor.clef === 'treble') {
          trebleTickables.push(note);
          bassTickables.push(new GhostNote({ duration: 'h' }));
        } else {
          bassTickables.push(note);
          trebleTickables.push(new GhostNote({ duration: 'h' }));
        }
      });

      const beats = Math.max(2, anchors.length * 2);
      const trebleVoice = new Voice({ numBeats: beats, beatValue: 4 }).setMode(Voice.Mode.SOFT);
      const bassVoice = new Voice({ numBeats: beats, beatValue: 4 }).setMode(Voice.Mode.SOFT);
      trebleVoice.addTickables(trebleTickables);
      bassVoice.addTickables(bassTickables);

      new Formatter().joinVoices([trebleVoice]).joinVoices([bassVoice]).format([trebleVoice, bassVoice], width - 150);
      trebleVoice.draw(context, treble);
      bassVoice.draw(context, bass);

      // Draw the glissando line(s) between consecutive anchor noteheads.
      const svg = element.querySelector('svg');
      if (svg) {
        const lineColor = cssVar('--accent', '#d9b25f');
        for (let i = 0; i < realNotes.length - 1; i += 1) {
          const a = noteHeadPoint(realNotes[i]);
          const b = noteHeadPoint(realNotes[i + 1]);
          if (!a || !b) continue;
          const line = document.createElementNS(SVG_NS, 'line');
          line.setAttribute('x1', String(a.x + 12));
          line.setAttribute('y1', String(a.y + (b.y > a.y ? 6 : -6)));
          line.setAttribute('x2', String(b.x - 4));
          line.setAttribute('y2', String(b.y + (b.y > a.y ? -6 : 6)));
          line.setAttribute('stroke', lineColor);
          line.setAttribute('stroke-width', '2');
          svg.appendChild(line);

          const text = document.createElementNS(SVG_NS, 'text');
          text.setAttribute('x', String((a.x + b.x) / 2 - 12));
          text.setAttribute('y', String((a.y + b.y) / 2 - 8));
          text.setAttribute('fill', lineColor);
          text.setAttribute('font-style', 'italic');
          text.setAttribute('font-size', '13');
          text.textContent = 'gliss.';
          svg.appendChild(text);
        }
      }
    }

    void render();
    return () => {
      cancelled = true;
    };
  }, [gliss]);

  return <div ref={hostRef} className="harp-score" aria-label="Glissando score" />;
}

function noteHeadPoint(note: { getAbsoluteX: () => number; getYs?: () => number[] }): { x: number; y: number } | null {
  try {
    const x = note.getAbsoluteX();
    const ys = note.getYs?.() ?? [];
    const y = ys.length ? ys[0] : 0;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x, y };
  } catch {
    return null;
  }
}
