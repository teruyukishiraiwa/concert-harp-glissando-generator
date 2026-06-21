import { LEFT_FOOT_PEDALS, RIGHT_FOOT_PEDALS } from '../core/harp';
import type { Strings } from '../i18n';
import type { Letter, PedalPosition, PedalState } from '../core/types';
import { PedalDiagram } from './PedalDiagram';

const POSITIONS: { value: PedalPosition; glyph: string }[] = [
  { value: 'flat', glyph: '♭' },
  { value: 'natural', glyph: '♮' },
  { value: 'sharp', glyph: '♯' },
];

interface Props {
  pedals: PedalState;
  onChange: (letter: Letter, position: PedalPosition) => void;
  t: Strings;
}

function PedalColumn({
  letter,
  position,
  onChange,
}: {
  letter: Letter;
  position: PedalPosition;
  onChange: (letter: Letter, position: PedalPosition) => void;
}) {
  return (
    <div className="pedal-col">
      <div className="pedal-col-name">{letter}</div>
      <div className="pedal-seg">
        {POSITIONS.map(({ value, glyph }) => (
          <button
            key={value}
            type="button"
            className={`pedal-seg-btn${position === value ? ' active' : ''}`}
            onClick={() => onChange(letter, value)}
            aria-pressed={position === value}
            aria-label={`${letter} ${value}`}
          >
            {glyph}
          </button>
        ))}
      </div>
    </div>
  );
}

export function PedalBoard({ pedals, onChange, t }: Props) {
  return (
    <div className="pedal-board">
      <PedalDiagram pedals={pedals} onChange={onChange} />
      <div className="pedal-feet">
        <div className="pedal-foot">
          <span className="foot-label">{t.leftFoot}</span>
          <div className="pedal-cols">
            {LEFT_FOOT_PEDALS.map((letter) => (
              <PedalColumn key={letter} letter={letter} position={pedals[letter]} onChange={onChange} />
            ))}
          </div>
        </div>
        <div className="pedal-foot">
          <span className="foot-label">{t.rightFoot}</span>
          <div className="pedal-cols">
            {RIGHT_FOOT_PEDALS.map((letter) => (
              <PedalColumn key={letter} letter={letter} position={pedals[letter]} onChange={onChange} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
