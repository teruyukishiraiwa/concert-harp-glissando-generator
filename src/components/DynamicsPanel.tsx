import type { Strings } from '../i18n';
import type { CurveType, DynamicContourMode, DynamicSettings } from '../core/types';

interface Props {
  t: Strings;
  velocity: DynamicSettings;
  contour: DynamicContourMode;
  onVelocity: (next: DynamicSettings) => void;
  onContour: (mode: DynamicContourMode) => void;
}

const clampVel = (value: number) => Math.min(127, Math.max(1, Math.round(value || 0)));

export function DynamicsPanel({ t, velocity, contour, onVelocity, onContour }: Props) {
  const curves: { value: CurveType; label: string }[] = [
    { value: 'linear', label: t.curveLinear },
    { value: 'ease-in', label: t.curveEaseIn },
    { value: 'ease-out', label: t.curveEaseOut },
    { value: 's-curve', label: t.curveSCurve },
  ];

  return (
    <section className="card">
      <h2>{t.dynamics}</h2>

      <label className="field">
        <span>{t.contour}</span>
        <div className="mode-switch contour-switch" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={contour === 'natural'}
            className={contour === 'natural' ? 'active' : ''}
            onClick={() => onContour('natural')}
          >
            {t.contourNatural}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={contour === 'inverted'}
            className={contour === 'inverted' ? 'active' : ''}
            onClick={() => onContour('inverted')}
          >
            {t.contourInverted}
          </button>
        </div>
      </label>

      <label className="field velocity-field">
        <span>
          {t.velocityMin} — {velocity.min}
        </span>
        <div className="slider-row">
          <input
            type="range"
            min={1}
            max={127}
            value={velocity.min}
            onChange={(e) => onVelocity({ ...velocity, min: clampVel(Number(e.target.value)) })}
          />
          <input
            type="number"
            min={1}
            max={127}
            value={velocity.min}
            onChange={(e) => onVelocity({ ...velocity, min: clampVel(Number(e.target.value)) })}
            className="slider-num"
          />
        </div>
      </label>

      <label className="field velocity-field">
        <span>
          {t.velocityMax} — {velocity.max}
        </span>
        <div className="slider-row">
          <input
            type="range"
            min={1}
            max={127}
            value={velocity.max}
            onChange={(e) => onVelocity({ ...velocity, max: clampVel(Number(e.target.value)) })}
          />
          <input
            type="number"
            min={1}
            max={127}
            value={velocity.max}
            onChange={(e) => onVelocity({ ...velocity, max: clampVel(Number(e.target.value)) })}
            className="slider-num"
          />
        </div>
      </label>

      <label className="field">
        <span>{t.curve}</span>
        <select
          value={velocity.curve}
          onChange={(e) => onVelocity({ ...velocity, curve: e.target.value as CurveType })}
        >
          {curves.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}
