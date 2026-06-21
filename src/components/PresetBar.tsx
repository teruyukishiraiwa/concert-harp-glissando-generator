import { Check, Link2, Save, Trash2 } from 'lucide-react';
import type { Strings } from '../i18n';
import type { PresetRecord } from '../core/presets';

interface Props {
  t: Strings;
  name: string;
  onNameChange: (name: string) => void;
  presets: PresetRecord[];
  copied: boolean;
  error?: string | null;
  onSave: () => void;
  onCopyLink: () => void;
  onLoad: (record: PresetRecord) => void;
  onDelete: (id: string) => void;
}

function describe(record: PresetRecord): string {
  const { mode } = record.doc;
  const tag = mode === 'reverse' ? 'Sound → Pedals' : 'Pedals → Sound';
  return `${tag} · ${record.doc.settings.tempo} BPM`;
}

export function PresetBar({
  t,
  name,
  onNameChange,
  presets,
  copied,
  error,
  onSave,
  onCopyLink,
  onLoad,
  onDelete,
}: Props) {
  return (
    <section className="card preset-card">
      <h2>{t.presets}</h2>
      <div className="preset-save">
        <input
          type="text"
          value={name}
          placeholder={t.presetName}
          onChange={(e) => onNameChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSave();
          }}
        />
        <button type="button" onClick={onSave}>
          <Save size={16} /> {t.save}
        </button>
        <button type="button" className={copied ? 'copied' : ''} onClick={onCopyLink}>
          {copied ? <Check size={16} /> : <Link2 size={16} />} {copied ? t.copied : t.copyLink}
        </button>
      </div>

      {error && <p className="warning preset-error">{error}</p>}

      {presets.length === 0 ? (
        <p className="muted-note">{t.noPresets}</p>
      ) : (
        <ul className="preset-list">
          {presets.map((record) => (
            <li key={record.id}>
              <span className="preset-name">{record.name}</span>
              <span className="preset-meta">{describe(record)}</span>
              <button type="button" onClick={() => onLoad(record)}>
                {t.load}
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label={t.remove}
                title={t.remove}
                onClick={() => onDelete(record.id)}
              >
                <Trash2 size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}