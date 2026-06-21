import { useEffect, useMemo, useRef, useState } from 'react';
import packageInfo from '../package.json';
import { Download, FileText, Globe, Info, Pause, Play, Printer, RotateCcw } from 'lucide-react';
import { CreditsDialog } from './components/CreditsDialog';
import { DynamicsPanel } from './components/DynamicsPanel';
import { HarpScoreView } from './components/HarpScoreView';
import { PedalBoard } from './components/PedalBoard';
import { PedalChangePanel } from './components/PedalChangePanel';
import { PedalDiagram } from './components/PedalDiagram';
import { PresetBar } from './components/PresetBar';
import { SweepRangeSlider } from './components/SweepRangeSlider';
import { analyzePedalChange } from './core/pedalChange';
import { deletePreset, listPresets, savePreset, type PresetRecord } from './core/presets';
import { buildDoc, readDocFromUrl, shareUrlFor, type HarpDoc } from './core/share';
import { SONORITIES } from './core/chords';
import { DEFAULT_SETTINGS } from './core/defaults';
import { generateGlissando } from './core/glissando';
import { HARP_STRINGS, NOTE_NAMES, midiNoteName, pitchClassName } from './core/harp';
import { downloadMidi } from './core/midi';
import { downloadMusicXml, pedalSettingText } from './core/musicxml';
import { playGlissando, preloadVoice, stopPreview, type VoiceId } from './core/preview';
import { normalizeGlissSettings } from './core/settings';
import { analyzeReverseTarget, playableRootCount } from './core/reverse';
import { DICTIONARIES, useStrings, type Lang } from './i18n';
import type {
  Direction,
  GlissSettings,
  Letter,
  Mode,
  PedalPosition,
  PedalSolution,
  PedalState,
} from './core/types';

const DIRECTIONS: Direction[] = ['ascending', 'descending', 'up-down', 'down-up'];
const APP_PUBLIC_URL = 'https://concert-harp-glissando-generator.pages.dev/';
const APP_REPOSITORY_URL = 'https://github.com/teruyukishiraiwa/concert-harp-glissando-generator';
const CREATOR_NAME = 'Teruyuki Shiraiwa';
const CREATOR_WEBSITE = 'https://teruyukishiraiwa.art/';

function sonorityName(root: number, name: string): string {
  return `${NOTE_NAMES[root]} ${name}`;
}

function displayVersion(version: string): string {
  return version.replace(/\.0$/, '');
}

export default function App() {
  const bootDoc = useMemo(() => readDocFromUrl(), []);
  const [lang, setLang] = useState<Lang>('en');
  const [mode, setMode] = useState<Mode>(bootDoc?.mode ?? 'forward');
  const [settings, setSettings] = useState<GlissSettings>(
    normalizeGlissSettings(bootDoc?.settings ?? DEFAULT_SETTINGS),
  );
  const [reverseRoot, setReverseRoot] = useState(bootDoc?.reverseRoot ?? 0);
  const [reverseQuality, setReverseQuality] = useState(bootDoc?.reverseQuality ?? 'dom7');
  const [volume, setVolume] = useState(0.85);
  const [voice, setVoice] = useState<VoiceId>('standard');
  const [playing, setPlaying] = useState(false);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const previewTimer = useRef<number | null>(null);
  const [presetList, setPresetList] = useState<PresetRecord[]>([]);
  const [presetName, setPresetName] = useState('');
  const [copied, setCopied] = useState(false);
  const [presetError, setPresetError] = useState<string | null>(null);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [showAllSolutions, setShowAllSolutions] = useState(false);
  const [tempoInput, setTempoInput] = useState(String(settings.tempo));
  const [fromPedals, setFromPedals] = useState<PedalState>(
    bootDoc?.settings.pedals ?? DEFAULT_SETTINGS.pedals,
  );

  const t = useStrings(lang);
  const gliss = useMemo(() => generateGlissando(settings), [settings]);
  const reverseAnalysis = useMemo(
    () => analyzeReverseTarget(reverseRoot, reverseQuality),
    [reverseRoot, reverseQuality],
  );
  const playabilityCounts = useMemo(
    () => new Map(SONORITIES.map((s) => [s.id, playableRootCount(s.id)])),
    [],
  );
  const solutions = reverseAnalysis.solutions;
  const visibleSolutions = showAllSolutions ? solutions : solutions.slice(0, 8);
  const solutionCountLabel = t.solutionCount
    .replace('{shown}', String(visibleSolutions.length))
    .replace('{total}', String(solutions.length));
  const pedalSettingsLabel = t.pedalSettingsCount.replace('{count}', String(solutions.length));

  // While hovering a reverse candidate, the score previews that candidate's
  // pedals without committing them; otherwise it shows the live settings.
  const hovered = mode === 'reverse' && hoverIndex !== null ? solutions[hoverIndex] : undefined;
  const displayPedals = hovered ? hovered.pedals : settings.pedals;
  const displayGliss = useMemo(
    () => (hovered ? generateGlissando({ ...settings, pedals: hovered.pedals }) : gliss),
    [hovered, settings, gliss],
  );

  const pedalChange = useMemo(
    () => analyzePedalChange(fromPedals, settings.pedals),
    [fromPedals, settings.pedals],
  );

  useEffect(() => {
    setShowAllSolutions(false);
    setHoverIndex(null);
  }, [reverseRoot, reverseQuality]);

  useEffect(() => {
    setTempoInput(String(settings.tempo));
  }, [settings.tempo]);

  const directionLabel: Record<Direction, string> = {
    ascending: t.ascending,
    descending: t.descending,
    'up-down': t.upDown,
    'down-up': t.downUp,
  };

  const setPedal = (letter: Letter, position: PedalPosition) =>
    setSettings((s) => normalizeGlissSettings({ ...s, pedals: { ...s.pedals, [letter]: position } }));

  const update = <K extends keyof GlissSettings>(key: K, value: GlissSettings[K]) =>
    setSettings((s) => normalizeGlissSettings({ ...s, [key]: value }));

  const commitTempoInput = () => {
    setSettings((s) => {
      const next = normalizeGlissSettings({ ...s, tempo: Number(tempoInput) });
      setTempoInput(String(next.tempo));
      return next;
    });
  };

  const applySolution = (solution: PedalSolution) => {
    setSettings((s) => normalizeGlissSettings({ ...s, pedals: { ...solution.pedals } }));
    setMode('forward');
  };

  useEffect(() => {
    listPresets()
      .then((records) => {
        setPresetList(records);
        setPresetError(null);
      })
      .catch(() => setPresetError(t.presetError));
  }, [t.presetError]);

  const currentDoc = (): HarpDoc => buildDoc(mode, reverseRoot, reverseQuality, settings);

  const applyDoc = (doc: HarpDoc) => {
    setMode(doc.mode);
    setReverseRoot(doc.reverseRoot);
    setReverseQuality(doc.reverseQuality);
    setSettings(normalizeGlissSettings(doc.settings));
  };

  const handleSavePreset = async () => {
    try {
      await savePreset(presetName, currentDoc());
      setPresetName('');
      setPresetList(await listPresets());
      setPresetError(null);
    } catch {
      setPresetError(t.presetError);
    }
  };

  const handleDeletePreset = async (id: string) => {
    try {
      await deletePreset(id);
      setPresetList(await listPresets());
      setPresetError(null);
    } catch {
      setPresetError(t.presetError);
    }
  };

  const handleCopyLink = async () => {
    const url = shareUrlFor(currentDoc());
    window.history.replaceState(null, '', url);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard may be blocked; the address bar still holds the link.
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const clearPreviewTimer = () => {
    if (previewTimer.current !== null) {
      window.clearTimeout(previewTimer.current);
      previewTimer.current = null;
    }
  };

  const stopAll = () => {
    stopPreview();
    clearPreviewTimer();
    setPlaying(false);
    setPreviewIndex(null);
  };

  const handleResetDefaults = () => {
    const defaultSettings = normalizeGlissSettings(DEFAULT_SETTINGS);
    stopAll();
    setMode('forward');
    setReverseRoot(0);
    setReverseQuality('dom7');
    setSettings(defaultSettings);
    setFromPedals(defaultSettings.pedals);
    setShowAllSolutions(false);
    setHoverIndex(null);
    setCopied(false);
    setPresetError(null);
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  };

  const playSettings = async (toPlay: GlissSettings, onEnd: () => void) => {
    const generated = generateGlissando(toPlay);
    clearPreviewTimer();
    await playGlissando(generated, { volume, voice });
    // Keep the Stop control active while the strings ring out (~RING tail in preview).
    const ms = (generated.totalTicks / generated.ppq) * (60_000 / generated.settings.tempo) + 4200;
    previewTimer.current = window.setTimeout(onEnd, ms);
  };

  const togglePlay = async () => {
    if (playing) {
      stopAll();
      return;
    }
    setPreviewIndex(null);
    setPlaying(true);
    await playSettings(settings, () => setPlaying(false));
  };

  const previewSolution = async (solution: PedalSolution, index: number) => {
    if (previewIndex === index) {
      stopAll();
      return;
    }
    setPlaying(false);
    setPreviewIndex(index);
    await playSettings({ ...settings, pedals: solution.pedals }, () => setPreviewIndex(null));
  };

  const sonority = gliss.sonority;

  return (
    <div className="app">
      <div className="stage" aria-hidden="true" />
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" fill="none" strokeLinecap="round">
              <line x1="7" y1="20" x2="33" y2="20" stroke="currentColor" strokeWidth="1.3" opacity="0.45" />
              <line x1="11" y1="11" x2="11" y2="20" stroke="currentColor" strokeWidth="2.2" />
              <line x1="15" y1="15" x2="15" y2="25" stroke="currentColor" strokeWidth="2.2" />
              <line x1="19" y1="20" x2="19" y2="29" stroke="currentColor" strokeWidth="2.2" />
              <line x1="24" y1="15" x2="24" y2="25" stroke="currentColor" strokeWidth="2.2" />
              <line x1="28" y1="11" x2="28" y2="20" stroke="currentColor" strokeWidth="2.2" />
              <line x1="32" y1="15" x2="32" y2="25" stroke="currentColor" strokeWidth="2.2" />
            </svg>
          </span>
          <div className="brand-text">
            <h1>{DICTIONARIES.en.appTitle}</h1>
            <p className="tagline">{t.tagline}</p>
          </div>
        </div>
        <div className="header-actions">
          <span className="version-pill">v{displayVersion(packageInfo.version)}</span>
          <button className="header-button" type="button" onClick={handleResetDefaults}>
            <RotateCcw size={16} /> {t.resetDefaults}
          </button>
          <button className="header-button" type="button" onClick={() => setCreditsOpen(true)}>
            <Info size={16} /> {t.credits}
          </button>
          <button className="lang-toggle" type="button" onClick={() => setLang(lang === 'en' ? 'ja' : 'en')}>
            <Globe size={16} /> {lang === 'en' ? '日本語' : 'English'}
          </button>
        </div>
      </header>

      <div className="mode-switch" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'forward'}
          className={mode === 'forward' ? 'active' : ''}
          onClick={() => setMode('forward')}
        >
          {t.modeForward}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'reverse'}
          className={mode === 'reverse' ? 'active' : ''}
          onClick={() => setMode('reverse')}
        >
          {t.modeReverse}
        </button>
      </div>
      <p className="mode-hint">{mode === 'forward' ? t.modeForwardHint : t.modeReverseHint}</p>

      <main className="layout">
        <section className="card pedal-card">
          <h2>{t.pedalBoard}</h2>
          <PedalBoard pedals={settings.pedals} onChange={setPedal} t={t} />
        </section>

        {mode === 'reverse' && (
          <section className="card">
            <h2>{t.reverseTarget}</h2>
            <div className="field-row">
              <label className="field">
                <span>{t.root}</span>
                <select value={reverseRoot} onChange={(e) => setReverseRoot(Number(e.target.value))}>
                  {NOTE_NAMES.map((name, pc) => (
                    <option key={pc} value={pc}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>{t.quality}</span>
                <select value={reverseQuality} onChange={(e) => setReverseQuality(e.target.value)}>
                  {SONORITIES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({t.playableRootCount.replace('{count}', String(playabilityCounts.get(s.id) ?? 0))})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="playability-panel">
              <span className={`playability-badge ${reverseAnalysis.playable ? 'playable' : 'not-playable'}`}>
                {reverseAnalysis.playable ? t.playable : t.notPlayable}
              </span>
              <span className="playability-summary">
                {reverseAnalysis.playable ? pedalSettingsLabel : t.strictGlissUnavailable}
              </span>
              {!reverseAnalysis.playable && reverseAnalysis.blockedLetters.length > 0 && (
                <span className="blocked-letters">
                  {t.blockedLetters.replace('{letters}', reverseAnalysis.blockedLetters.join(', '))}
                </span>
              )}
            </div>

            {!reverseAnalysis.playable && reverseAnalysis.alternatives.length > 0 && (
              <div className="alternatives-panel">
                <h3>{t.playableAlternatives}</h3>
                <ul className="alternative-list">
                  {reverseAnalysis.alternatives.map((alternative) => (
                    <li key={alternative.sonorityId}>
                      <div>
                        <strong>{alternative.name}</strong>
                        <span>
                          {t.addNotes.replace(
                            '{notes}',
                            alternative.addedPitchClasses.map((pc) => NOTE_NAMES[pc]).join(', '),
                          )}
                          {' → '}
                          {t.pedalSettingsCount.replace('{count}', String(alternative.solutionCount))}
                        </span>
                      </div>
                      <button type="button" onClick={() => setReverseQuality(alternative.sonorityId)}>
                        {t.useThisTarget}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="solutions-heading">
              <h3>{t.solutions}</h3>
              {solutions.length > 0 && (
                <div className="solutions-summary">
                  <span>{solutionCountLabel}</span>
                  {solutions.length > 8 && (
                    <button type="button" onClick={() => setShowAllSolutions((value) => !value)}>
                      {showAllSolutions ? t.showFewerSolutions : t.showAllSolutions}
                    </button>
                  )}
                </div>
              )}
            </div>
            {solutions.length === 0 ? (
              <p className="warning">{t.noSolution}</p>
            ) : (
              <ul className="solution-list">
                {visibleSolutions.map((solution, i) => (
                  <li
                    key={i}
                    className={hoverIndex === i ? 'hovering' : ''}
                    onMouseEnter={() => setHoverIndex(i)}
                    onMouseLeave={() => setHoverIndex((cur) => (cur === i ? null : cur))}
                  >
                    <code>
                      {(['D', 'C', 'B', 'E', 'F', 'G', 'A'] as Letter[])
                        .map((letter) => `${letter}${solution.pedals[letter] === 'flat' ? '♭' : solution.pedals[letter] === 'sharp' ? '♯' : '♮'}`)
                        .join('  ')}
                    </code>
                    <span className="solution-meta">
                      {solution.accidentalCount} {t.accidentals}
                    </span>
                    <button
                      type="button"
                      className={`icon-btn${previewIndex === i ? ' active' : ''}`}
                      aria-label={t.preview}
                      title={t.preview}
                      onClick={() => previewSolution(solution, i)}
                    >
                      {previewIndex === i ? <Pause size={15} /> : <Play size={15} />}
                    </button>
                    <button type="button" onClick={() => applySolution(solution)}>
                      {t.apply}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section className="card">
          <h2>{t.sweep}</h2>
          <SweepRangeSlider
            lowIndex={settings.rangeLowIndex}
            highIndex={settings.rangeHighIndex}
            strings={HARP_STRINGS}
            t={t}
            onLowChange={(index) => update('rangeLowIndex', index)}
            onHighChange={(index) => update('rangeHighIndex', index)}
          />
          <div className="field-row">
            <label className="field">
              <span>{t.direction}</span>
              <select
                value={settings.direction}
                onChange={(e) => update('direction', e.target.value as Direction)}
              >
                {DIRECTIONS.map((d) => (
                  <option key={d} value={d}>
                    {directionLabel[d]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="field-row sweep-timing-row">
            <label className="field">
              <span>{t.tempo}</span>
              <input
                type="number"
                min={20}
                max={300}
                value={tempoInput}
                onChange={(e) => setTempoInput(e.target.value)}
                onBlur={commitTempoInput}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    commitTempoInput();
                    e.currentTarget.blur();
                  }
                }}
              />
            </label>
            <label className="field">
              <span>
                {t.duration} ({t.beats})
              </span>
              <input
                type="number"
                min={0.25}
                step={0.25}
                value={settings.durationBeats}
                onChange={(e) => update('durationBeats', Number(e.target.value))}
              />
            </label>
            <label className="field">
              <span>{t.gate}</span>
              <input
                type="number"
                min={1}
                max={150}
                value={settings.gatePercent}
                onChange={(e) => update('gatePercent', Number(e.target.value))}
              />
            </label>
          </div>
        </section>

        <DynamicsPanel
          t={t}
          velocity={settings.velocity}
          contour={settings.dynamicContourMode}
          onVelocity={(next) => update('velocity', next)}
          onContour={(mode) => update('dynamicContourMode', mode)}
        />

        <section className="card score-card">
          <h2>
            {t.score}
            {hovered && <span className="preview-tag">{t.preview}</span>}
          </h2>
          <div className="print-only print-head">
            <div className="print-title">{t.appTitle}</div>
            <div className="print-meta">
              <span>
                {sonority.match
                  ? sonorityName(sonority.match.root, sonority.match.template.name)
                  : t.noMatch}
              </span>
              <span>Pedals: {pedalSettingText(gliss)}</span>
              <span>
                Range: {midiNoteName(gliss.summary.minPitch)}-{midiNoteName(gliss.summary.maxPitch)}
              </span>
            </div>
          </div>
          <div className={`score-paper${hovered ? ' previewing' : ''}`}>
            <div className="score-pedals">
              <PedalDiagram pedals={displayPedals} variant="score" />
            </div>
            <HarpScoreView gliss={displayGliss} />
          </div>
          <div className="print-only print-credit" aria-label="Print credits">
            <div>{t.appTitle}</div>
            <div>App: {APP_PUBLIC_URL}</div>
            <div>GitHub: {APP_REPOSITORY_URL}</div>
            <div>Created by {CREATOR_NAME}</div>
            <div>Official: {CREATOR_WEBSITE}</div>
          </div>
        </section>

        <section className="card result-card">
          <h2>{t.result}</h2>
          <div className="result-sonority">
            <span className="result-label">{t.sonority}</span>
            <span className="result-value">
              {sonority.match
                ? sonorityName(sonority.match.root, sonority.match.template.name)
                : t.noMatch}
            </span>
          </div>
          <div className="result-pitches">
            <span className="result-label">{t.soundingNotes}</span>
            <span className="chips">
              {sonority.pitchClasses.map((pc) => (
                <span className="chip" key={pc}>
                  {pitchClassName(pc)}
                </span>
              ))}
            </span>
          </div>
          <p className="result-count">
            {gliss.summary.noteCount} notes · {midiNoteName(gliss.summary.minPitch)} –{' '}
            {midiNoteName(gliss.summary.maxPitch)}
          </p>

          <div className="transport">
            <button type="button" className="primary" onClick={togglePlay}>
              {playing ? <Pause size={16} /> : <Play size={16} />} {playing ? t.stop : t.play}
            </button>
            <label className="field volume">
              <span>{t.volume}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
              />
            </label>
            <label className="field voice-field">
              <span>{t.voice}</span>
              <select
                value={voice}
                onChange={(e) => {
                  const next = e.target.value as VoiceId;
                  setVoice(next);
                  preloadVoice(next);
                }}
              >
                <option value="standard">{t.voiceStandard}</option>
                <option value="hq">{t.voiceHq}</option>
              </select>
            </label>
            <button type="button" onClick={() => downloadMidi(gliss)}>
              <Download size={16} /> {t.exportMidi}
            </button>
            <button type="button" onClick={() => downloadMusicXml(gliss)}>
              <FileText size={16} /> {t.exportMusicXml}
            </button>
            <button type="button" onClick={() => window.print()}>
              <Printer size={16} /> {t.printPdf}
            </button>
          </div>

          <div className="field-row midi-row">
            <label className="field checkbox">
              <input
                type="checkbox"
                checked={settings.programChangeEnabled}
                onChange={(e) => update('programChangeEnabled', e.target.checked)}
              />
              <span>{t.programChange}</span>
            </label>
            <label className="field">
              <span>{t.channel}</span>
              <input
                type="number"
                min={1}
                max={16}
                value={settings.midiChannel}
                onChange={(e) => update('midiChannel', Number(e.target.value))}
              />
            </label>
            <label className="field program-field">
              <span>{t.programNumber}</span>
              <input
                type="number"
                min={1}
                max={128}
                value={settings.programNumber}
                disabled={!settings.programChangeEnabled}
                onChange={(e) => update('programNumber', Number(e.target.value))}
              />
            </label>
          </div>
        </section>
        <PedalChangePanel
          t={t}
          from={fromPedals}
          to={settings.pedals}
          analysis={pedalChange}
          onCapture={() => setFromPedals(settings.pedals)}
        />

        <PresetBar
          t={t}
          name={presetName}
          onNameChange={setPresetName}
          presets={presetList}
          copied={copied}
          error={presetError}
          onSave={handleSavePreset}
          onCopyLink={handleCopyLink}
          onLoad={(record) => applyDoc(record.doc)}
          onDelete={handleDeletePreset}
        />
      </main>

      <CreditsDialog lang={lang} open={creditsOpen} onClose={() => setCreditsOpen(false)} />

    </div>
  );
}
