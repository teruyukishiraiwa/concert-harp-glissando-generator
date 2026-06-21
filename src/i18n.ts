export type Lang = 'en' | 'ja';

export interface Strings {
  appTitle: string;
  tagline: string;
  modeForward: string;
  modeReverse: string;
  modeForwardHint: string;
  modeReverseHint: string;
  pedalBoard: string;
  leftFoot: string;
  rightFoot: string;
  flat: string;
  natural: string;
  sharp: string;
  sweep: string;
  lowNote: string;
  highNote: string;
  direction: string;
  ascending: string;
  descending: string;
  upDown: string;
  downUp: string;
  tempo: string;
  duration: string;
  beats: string;
  gate: string;
  dynamics: string;
  contour: string;
  contourNatural: string;
  contourInverted: string;
  velocityMin: string;
  velocityMax: string;
  curve: string;
  curveLinear: string;
  curveEaseIn: string;
  curveEaseOut: string;
  curveSCurve: string;
  score: string;
  result: string;
  sonority: string;
  soundingNotes: string;
  noMatch: string;
  reverseTarget: string;
  root: string;
  quality: string;
  solve: string;
  solutions: string;
  noSolution: string;
  apply: string;
  preview: string;
  accidentals: string;
  moves: string;
  transport: string;
  play: string;
  stop: string;
  volume: string;
  exportMidi: string;
  exportMusicXml: string;
  printPdf: string;
  voice: string;
  voiceStandard: string;
  voiceHq: string;
  programChange: string;
  programNumber: string;
  channel: string;
  presets: string;
  presetName: string;
  save: string;
  load: string;
  remove: string;
  noPresets: string;
  shareLink: string;
  copyLink: string;
  copied: string;
  presetError: string;
  credits: string;
  resetDefaults: string;
  closeCredits: string;
  creditsEyebrow: string;
  creditsDescription: string;
  officialWebsite: string;
  githubRepository: string;
  showAllSolutions: string;
  showFewerSolutions: string;
  solutionCount: string;
  playable: string;
  notPlayable: string;
  playableRootCount: string;
  pedalSettingsCount: string;
  strictGlissUnavailable: string;
  blockedLetters: string;
  playableAlternatives: string;
  addNotes: string;
  useThisTarget: string;
  pedalChangeTitle: string;
  pedalChangeHint: string;
  captureFrom: string;
  fromLabel: string;
  toLabel: string;
  noChange: string;
  simultaneousOk: string;
  movesNeeded: string;
  changesLabel: string;
  language: string;
  createdBy: string;
}

const en: Strings = {
  appTitle: 'Concert Harp Glissando Generator',
  tagline: 'Design pedal-harp glissandi — and find the pedals for any sonority.',
  modeForward: 'Pedals → Sound',
  modeReverse: 'Sound → Pedals',
  modeForwardHint: 'Set the seven pedals and see the glissando they produce.',
  modeReverseHint: 'Pick a chord or scale and get the pedal settings that play it as one sweep.',
  pedalBoard: 'Pedal board',
  leftFoot: 'Left foot',
  rightFoot: 'Right foot',
  flat: 'Flat',
  natural: 'Natural',
  sharp: 'Sharp',
  sweep: 'Sweep',
  lowNote: 'Lowest string',
  highNote: 'Highest string',
  direction: 'Direction',
  ascending: 'Ascending',
  descending: 'Descending',
  upDown: 'Up then down',
  downUp: 'Down then up',
  tempo: 'Tempo (BPM)',
  duration: 'Duration',
  beats: 'beats',
  gate: 'Gate %',
  dynamics: 'Dynamics',
  contour: 'Contour',
  contourNatural: 'Natural',
  contourInverted: 'Inverted',
  velocityMin: 'Velocity min',
  velocityMax: 'Velocity max',
  curve: 'Curve',
  curveLinear: 'Linear',
  curveEaseIn: 'Ease in',
  curveEaseOut: 'Ease out',
  curveSCurve: 'S-curve',
  score: 'Score',
  result: 'Result',
  sonority: 'Sonority',
  soundingNotes: 'Sounding pitches',
  noMatch: 'No library match — raw pitch classes',
  reverseTarget: 'Target sonority',
  root: 'Root',
  quality: 'Quality',
  solve: 'Find pedals',
  solutions: 'Pedal solutions',
  noSolution: 'This sonority cannot be played as a single uninterrupted glissando.',
  apply: 'Apply',
  preview: 'Preview',
  accidentals: 'accidentals',
  moves: 'moves from home',
  transport: 'Preview & export',
  play: 'Play',
  stop: 'Stop',
  volume: 'Volume',
  exportMidi: 'Export MIDI',
  exportMusicXml: 'MusicXML',
  printPdf: 'Print / PDF',
  voice: 'Voice',
  voiceStandard: 'Standard',
  voiceHq: 'High quality',
  programChange: 'Program Change',
  programNumber: 'Program',
  channel: 'MIDI channel',
  presets: 'Presets & sharing',
  presetName: 'Preset name',
  save: 'Save',
  load: 'Load',
  remove: 'Delete',
  noPresets: 'No saved presets yet.',
  shareLink: 'Share link',
  copyLink: 'Copy link',
  copied: 'Copied!',
  presetError: 'Preset storage is unavailable. Check browser storage settings.',
  credits: 'Credits',
  resetDefaults: 'Reset',
  closeCredits: 'Close credits',
  creditsEyebrow: 'Concert Harp Glissando Generator',
  creditsDescription: 'Creative direction and authorship credit for this browser-based MIDI production tool.',
  officialWebsite: 'Official website',
  githubRepository: 'GitHub repository',
  showAllSolutions: 'Show all',
  showFewerSolutions: 'Show fewer',
  solutionCount: 'Showing {shown} of {total}',
  playable: 'Playable',
  notPlayable: 'Not playable',
  playableRootCount: '{count}/12 playable',
  pedalSettingsCount: '{count} pedal settings',
  strictGlissUnavailable: 'This exact pitch set cannot keep all seven harp letters inside the target.',
  blockedLetters: 'Blocked letters: {letters}',
  playableAlternatives: 'Playable alternatives',
  addNotes: 'Add {notes}',
  useThisTarget: 'Use this target',
  pedalChangeTitle: 'Pedal change',
  pedalChangeHint:
    'Capture one glissando’s pedals, then change to the next — see whether the move is physically playable.',
  captureFrom: 'Set current as “from”',
  fromLabel: 'From',
  toLabel: 'To (current)',
  noChange: 'No pedal change.',
  simultaneousOk: 'Playable in a single motion (≤ 1 pedal per foot).',
  movesNeeded: '{n} successive pedal motions needed — leave time to prepare.',
  changesLabel: 'Changes',
  language: 'Language',
  createdBy: 'Created by Teruyuki Shiraiwa',
};

const ja: Strings = {
  appTitle: 'コンサートハープ グリッサンド ジェネレーター',
  tagline: 'ペダルハープのグリッサンドを設計し、任意の響きに必要なペダルを逆算します。',
  modeForward: 'ペダル → 音',
  modeReverse: '音 → ペダル',
  modeForwardHint: '7本のペダルを設定し、生成されるグリッサンドを確認します。',
  modeReverseHint: 'コードやスケールを選ぶと、それを一掃きで鳴らすペダル設定を提示します。',
  pedalBoard: 'ペダルボード',
  leftFoot: '左足',
  rightFoot: '右足',
  flat: 'フラット',
  natural: 'ナチュラル',
  sharp: 'シャープ',
  sweep: 'スイープ範囲',
  lowNote: '最低弦',
  highNote: '最高弦',
  direction: '方向',
  ascending: '上行',
  descending: '下行',
  upDown: '上行→下行',
  downUp: '下行→上行',
  tempo: 'テンポ (BPM)',
  duration: '長さ',
  beats: '拍',
  gate: 'ゲート %',
  dynamics: '強弱（ダイナミクス）',
  contour: 'コンター',
  contourNatural: 'ナチュラル',
  contourInverted: '反転',
  velocityMin: 'ベロシティ 最小',
  velocityMax: 'ベロシティ 最大',
  curve: 'カーブ',
  curveLinear: 'リニア',
  curveEaseIn: 'イーズイン',
  curveEaseOut: 'イーズアウト',
  curveSCurve: 'Sカーブ',
  score: '楽譜',
  result: '結果',
  sonority: '響き',
  soundingNotes: '鳴る音',
  noMatch: 'ライブラリ該当なし — 構成音',
  reverseTarget: '目的の響き',
  root: 'ルート',
  quality: '種類',
  solve: 'ペダルを求める',
  solutions: 'ペダル候補',
  noSolution: 'この響きは途切れのない一回のグリッサンドでは演奏できません。',
  apply: '適用',
  preview: '試聴',
  accidentals: '臨時記号',
  moves: 'ホームからの変更数',
  transport: 'プレビューと書き出し',
  play: '再生',
  stop: '停止',
  volume: '音量',
  exportMidi: 'MIDI書き出し',
  exportMusicXml: 'MusicXML',
  printPdf: '印刷 / PDF',
  voice: '音源',
  voiceStandard: '標準',
  voiceHq: '高品質',
  programChange: 'プログラムチェンジ',
  programNumber: 'プログラム',
  channel: 'MIDIチャンネル',
  presets: 'プリセットと共有',
  presetName: 'プリセット名',
  save: '保存',
  load: '読込',
  remove: '削除',
  noPresets: '保存されたプリセットはありません。',
  shareLink: '共有リンク',
  copyLink: 'リンクをコピー',
  copied: 'コピーしました',
  presetError: 'プリセット保存にアクセスできません。ブラウザ設定を確認してください。',
  credits: 'クレジット',
  resetDefaults: '初期化',
  closeCredits: 'クレジットを閉じる',
  creditsEyebrow: 'Concert Harp Glissando Generator',
  creditsDescription: 'このブラウザベースMIDI制作ツールの制作クレジットです。',
  officialWebsite: '公式サイト',
  githubRepository: 'GitHubリポジトリ',
  showAllSolutions: 'すべて表示',
  showFewerSolutions: '少なく表示',
  solutionCount: '{shown} / {total} 件を表示',
  playable: '演奏可',
  notPlayable: '演奏不可',
  playableRootCount: '{count}/12 演奏可',
  pedalSettingsCount: '{count} 件のペダル設定',
  strictGlissUnavailable: 'この音集合だけでは、7つの弦名すべてを目標音内に収められません。',
  blockedLetters: '収まらない弦名: {letters}',
  playableAlternatives: '演奏可能な代替案',
  addNotes: '{notes} を追加',
  useThisTarget: 'この響きを使う',
  pedalChangeTitle: 'ペダルチェンジ',
  pedalChangeHint:
    'あるグリッサンドのペダルを起点に取り込み、次の設定へ変更すると、物理的に踏み替え可能かを判定します。',
  captureFrom: '現在を起点に設定',
  fromLabel: '起点',
  toLabel: '現在',
  noChange: 'ペダル変更なし。',
  simultaneousOk: '一動作で踏み替え可能（各足1ペダル以内）。',
  movesNeeded: '{n}回の連続した踏み替えが必要 — 準備の間を確保してください。',
  changesLabel: '変更',
  language: '言語',
  createdBy: 'Created by Teruyuki Shiraiwa',
};

export const DICTIONARIES: Record<Lang, Strings> = { en, ja };

export function useStrings(lang: Lang): Strings {
  return DICTIONARIES[lang];
}
