import { LEFT_FOOT_PEDALS, RIGHT_FOOT_PEDALS, pedalSpelling } from '../core/harp';
import type { Letter, PedalPosition, PedalState } from '../core/types';

const CYCLE: PedalPosition[] = ['flat', 'natural', 'sharp'];

function nextPosition(position: PedalPosition): PedalPosition {
  return CYCLE[(CYCLE.indexOf(position) + 1) % CYCLE.length];
}

interface Props {
  pedals: PedalState;
  onChange?: (letter: Letter, position: PedalPosition) => void;
  /** 'panel' = coloured UI control; 'score' = monochrome ink for sheet music. */
  variant?: 'panel' | 'score';
}

/**
 * The standard concert-harp pedal diagram: left group D C B, a divider, then
 * right group E F G A. Each mark sits above the centre line (flat), across it
 * (natural), or below it (sharp). Marks are clickable to cycle positions.
 */
export function PedalDiagram({ pedals, onChange, variant = 'panel' }: Props) {
  const order: { letter: Letter; x: number }[] = [
    ...LEFT_FOOT_PEDALS.map((letter, i) => ({ letter, x: 42 + i * 34 })),
    ...RIGHT_FOOT_PEDALS.map((letter, i) => ({ letter, x: 176 + i * 34 })),
  ];

  const lineY = 56;
  const dividerX = 142;

  const markY = (position: PedalPosition): { y1: number; y2: number } => {
    if (position === 'flat') return { y1: 26, y2: lineY - 2 };
    if (position === 'sharp') return { y1: lineY + 2, y2: 86 };
    return { y1: lineY - 15, y2: lineY + 15 };
  };

  return (
    <svg
      className={`pedal-diagram ${variant}`}
      viewBox="0 0 320 110"
      role="img"
      aria-label="Harp pedal diagram"
    >
      <line className="pd-centre" x1="20" y1={lineY} x2="300" y2={lineY} />
      <line className="pd-divider" x1={dividerX} y1="22" x2={dividerX} y2="90" />

      {order.map(({ letter, x }) => {
        const position = pedals[letter];
        const { y1, y2 } = markY(position);
        return (
          <g
            key={letter}
            className={onChange ? 'pd-mark interactive' : 'pd-mark'}
            onClick={() => onChange?.(letter, nextPosition(position))}
          >
            {onChange && <rect x={x - 14} y="20" width="28" height="74" fill="transparent" />}
            <line className={`pd-stroke pos-${position}`} x1={x} y1={y1} x2={x} y2={y2} />
            <text className="pd-label" x={x} y="104" textAnchor="middle">
              {pedalSpelling(letter, position)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
