import { ArrowRight, Camera } from 'lucide-react';
import { positionGlyph } from '../core/harp';
import type { PedalChangeAnalysis } from '../core/pedalChange';
import type { Strings } from '../i18n';
import type { PedalState } from '../core/types';
import { PedalDiagram } from './PedalDiagram';

interface Props {
  t: Strings;
  from: PedalState;
  to: PedalState;
  analysis: PedalChangeAnalysis;
  onCapture: () => void;
}

export function PedalChangePanel({ t, from, to, analysis, onCapture }: Props) {
  const status =
    analysis.totalCount === 0
      ? { kind: 'none', text: t.noChange }
      : analysis.simultaneous
        ? { kind: 'ok', text: t.simultaneousOk }
        : { kind: 'warn', text: t.movesNeeded.replace('{n}', String(analysis.minMoves)) };

  return (
    <section className="card pedalchange-card">
      <h2>{t.pedalChangeTitle}</h2>
      <p className="mode-hint pc-hint">{t.pedalChangeHint}</p>

      <div className="pc-transition">
        <div className="pc-state">
          <span className="pc-state-label">{t.fromLabel}</span>
          <PedalDiagram pedals={from} variant="panel" />
        </div>
        <ArrowRight className="pc-arrow" size={22} />
        <div className="pc-state">
          <span className="pc-state-label">{t.toLabel}</span>
          <PedalDiagram pedals={to} variant="panel" />
        </div>
        <button type="button" className="pc-capture" onClick={onCapture}>
          <Camera size={16} /> {t.captureFrom}
        </button>
      </div>

      <div className={`pc-status ${status.kind}`}>
        <span className="pc-status-text">{status.text}</span>
        {analysis.totalCount > 0 && (
          <span className="pc-foot-counts">
            {t.leftFoot} {analysis.leftCount} · {t.rightFoot} {analysis.rightCount}
          </span>
        )}
      </div>

      {analysis.totalCount > 0 && (
        <div className="pc-changes">
          <span className="result-label">{t.changesLabel}</span>
          <span className="chips">
            {analysis.changes.map((change) => (
              <span className={`chip pc-chip ${change.foot}`} key={change.letter}>
                {change.letter} {positionGlyph(change.from)}→{positionGlyph(change.to)}
              </span>
            ))}
          </span>
        </div>
      )}
    </section>
  );
}
