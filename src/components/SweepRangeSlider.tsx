import type { CSSProperties } from 'react';
import { midiNoteName } from '../core/harp';
import type { HarpString } from '../core/types';
import type { Strings } from '../i18n';

interface Props {
  lowIndex: number;
  highIndex: number;
  strings: HarpString[];
  onLowChange: (index: number) => void;
  onHighChange: (index: number) => void;
  t: Strings;
}

function stringLabel(strings: HarpString[], index: number): string {
  const safeIndex = Math.min(strings.length - 1, Math.max(0, Math.round(index)));
  return midiNoteName(strings[safeIndex].naturalMidi);
}

export function SweepRangeSlider({
  lowIndex,
  highIndex,
  strings,
  onLowChange,
  onHighChange,
  t,
}: Props) {
  const max = strings.length - 1;
  const low = Math.min(lowIndex, highIndex);
  const high = Math.max(lowIndex, highIndex);
  const lowPercent = max === 0 ? 0 : (low / max) * 100;
  const highPercent = max === 0 ? 0 : (high / max) * 100;

  return (
    <div className="range-control">
      <div className="range-values" aria-live="polite">
        <span>
          <span>{t.lowNote}</span>
          <strong>{stringLabel(strings, low)}</strong>
        </span>
        <span>
          <span>{t.highNote}</span>
          <strong>{stringLabel(strings, high)}</strong>
        </span>
      </div>

      <div
        className="range-slider"
        style={
          {
            '--range-low': `${lowPercent}%`,
            '--range-high': `${highPercent}%`,
          } as CSSProperties
        }
      >
        <div className="range-track" aria-hidden="true" />
        <input
          type="range"
          min={0}
          max={max}
          step={1}
          value={low}
          aria-label={t.lowNote}
          onChange={(event) => onLowChange(Math.min(Number(event.target.value), high))}
        />
        <input
          type="range"
          min={0}
          max={max}
          step={1}
          value={high}
          aria-label={t.highNote}
          onChange={(event) => onHighChange(Math.max(Number(event.target.value), low))}
        />
      </div>
    </div>
  );
}