# Concert Harp Glissando Generator — v1.0 Specification

This document describes the v1.0 build of **Concert Harp Glissando Generator**, a browser-based
production helper for designing pedal-harp glissandi. It is a working foundation that is open to
ongoing engine, notation, and UI refinement after the stable v1.0 release.

The application provides a dedicated pedal-harp engine, practical export formats (Standard MIDI File,
MusicXML, and a Print / Save-as-PDF sheet), staff and pedal-diagram notation, sampled audio preview,
self-contained share links and local presets, pedal-change analysis, and a refined web UI.

## 1. Purpose and Non-Purpose

### Purpose

v1.0 helps harpists, composers, orchestrators, and arrangers work with **pedal-harp glissandi**:

- **Forward**: given a pedal setting, show the strings that will sound, identify the resulting
  chord/scale (including enharmonic collapses), and render/preview/export the glissando.
- **Reverse** (the headline feature): given a target chord or scale, compute the pedal setting(s)
  that make a single sweep across the strings sound that sonority, with correct enharmonic spelling.
  When the exact target cannot be a pure glissando, report why and offer playable alternatives.

It exports practical Standard MIDI File material for DAWs (Logic Pro, etc.), MusicXML for notation
editors (MuseScore, Sibelius, Dorico), and a printable pedal-diagram + grand-staff sheet.

### Non-Purpose

v1.0 is not a full sequencer, notation editor, orchestration assistant, or a physically modelled harp
synthesizer. It does not choreograph full pedal-change sequences across a piece, but it does report
the per-foot motion load between two captured settings. It does not reproduce studio-quality harp
audio in the browser; preview is for confirming pitch, sweep, and approximate dynamics.

## 2. The Concert (Pedal) Harp Model

- **Strings**: 47 strings, one per diatonic letter across the range. The natural-reference range is
  **C1 (MIDI 24) to G7 (MIDI 103)**: octave 1 has C–B (7 strings), octaves 2–6 are full (35),
  octave 7 has C–G (5). Total = 47.
- **Pedals**: 7 pedals, one per letter name. Physical layout:
  - Left foot: **D, C, B**
  - Right foot: **E, F, G, A**
- **Positions**: each pedal has 3 detents:
  - **Flat (♭)** — top position — offset **−1** semitone.
  - **Natural (♮)** — middle position — offset **0**.
  - **Sharp (♯)** — bottom position — offset **+1** semitone.
- **Home tuning**: with all pedals in the top position the harp sounds **C♭ major** (all flats). This
  all-flat position is the physical reference the reverse solver measures pedal moves against; the
  app's editing default is a different, friendlier starting point (all naturals — see §3).
- A pedal sets the pitch of **every string of that letter** across the whole range simultaneously.
- A **glissando** is a sweep across the strings; the sounding pitches are therefore fully determined
  by the pedal setting. Because there are only 7 letters but 12 pitch classes, pedals can be set so
  that two different letters sound the **same pitch (enharmonic doubling)**, collapsing the 7 strings
  into fewer distinct pitch classes — this is how a sweep can sound like a 4-note 7th chord, a
  whole-tone scale, a pentatonic, etc.

### Sounding pitch formula

```
naturalPc = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 }
offset    = { flat:-1, natural:0, sharp:+1 }
soundingMidi(string)   = string.naturalMidi + offset[pedal[string.letter]]
soundingPitchClass(L)  = (naturalPc[L] + offset[pedal[L]] + 12) % 12
```

## 3. UI Parameters

The UI must expose at least:

- **Mode**: Forward (pedal → sound) / Reverse (sound → pedal).
- **Pedal board**: each of the 7 pedals (D C B | E F G A) settable to ♭ / ♮ / ♯, presented as the
  standard pedal diagram and as interactive controls.
- **Reverse target**:
  - Root pitch class (C..B).
  - Quality/sonority from the chord & scale library (see §6), each labelled with how many of the 12
    roots are playable.
  - Playable / Not playable status for the strict uninterrupted-glissando target, with the blocked
    letters named when not playable.
  - Playable alternatives that keep the same root and add the minimum practical color tones.
  - Solution list with one-click apply to the pedal board, per-solution preview, hover-to-preview on
    the score, and a show-all / show-fewer toggle when there are many solutions.
- **Glissando range**: lowest and highest string of the sweep, set with a two-handle slider bounded by the 47-string range.
- **Direction**: ascending, descending, up-then-down, down-then-up.
- **Tempo (BPM)** and **glissando duration** (in beats).
- **Gate %** (note length relative to the per-note step).
- **MIDI channel** (UI 1..16 → 0..15) and optional **Program Change** (default GM 47 = Orchestral
  Harp; UI 1..128 → byte 0..127), default disabled.
- **Velocity** min/max and curve, plus a direction-aware **dynamic contour** (natural / inverted):
  natural rises on an ascending sweep, falls on a descending one, and peaks at the turn for up-down /
  down-up; inverted mirrors it.
- **Preview volume**, **voice** (Standard / High quality), **Play / Stop**.
- **Export MIDI**, **Export MusicXML**, **Print / Save-as-PDF**.
- **Share link**: copy a self-contained URL that encodes the full state (see §12).
- **Presets**: save the current state under a name, list saved presets, load and delete them (local,
  see §12).
- **Pedal-change**: capture the current pedals as a "from" setting and read the motion load to the
  current "to" setting (see §13).
- **UI language**: English / Japanese (labels only; never changes generated data).
- **Reset**: header control that restores the musical state to defaults without clearing language, audio voice, volume, or saved presets.
- **Credits** panel and printed attribution, including app URL, GitHub repository, creator name, and official website.

**Defaults** (what Reset restores): all pedals natural (C major), sweep C3–C6, ascending, 120 BPM,
2 beats, gate 90%, velocity 72–108 linear, natural contour, channel 1, Program Change off, program 47.

## 4. Internal Data Structures

- `PedalPosition`: `'flat' | 'natural' | 'sharp'`.
- `Letter`: `'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B'`.
- `PedalState`: `Record<Letter, PedalPosition>` (7 entries).
- `HarpString`: `{ index, letter, octave, naturalMidi }` for all 47 strings.
- `GlissSettings`: pedal state, sweep range, direction, tempo, duration, gate, velocity, channel,
  program-change settings.
- `Sonority`: distinct sounding pitch classes + best chord/scale match (root, quality, name).
- `PedalSolution`: a `PedalState` plus quality scores (pitch classes, accidental count, pedal moves
  from home).
- `ReverseTargetAnalysis`: target pitch classes, ranked solutions, playable flag and reason
  (`playable` / `blocked-letter` / `coverage-mismatch`), blocked letters, and `PlayableAlternative`s.
- `NoteEvent`: `{ pitch, startTick, durationTicks, velocity, stringIndex }`.
- `GeneratedGlissando`: settings snapshot, PPQ, total ticks, ordered sounding string list, notes,
  and summary metadata.
- `HarpDoc`: a versioned, shareable snapshot of the whole musical state
  (`{ v, mode, reverseRoot, reverseQuality, settings }`), used for share links and presets.
- `PresetRecord`: `{ id, name, createdAt, doc }` for a locally stored preset.
- `PedalChangeAnalysis`: per-foot change counts, the list of changes, whether the move is playable in
  a single motion, and the fewest successive motions otherwise.

MIDI-safe clamps: notes 0..127, velocity 1..127, channel 0..15, program byte 0..127. All decoded or
loaded `GlissSettings` are normalized and clamped before use, so a malformed share link or preset
can never drive the engine out of range.

## 5. Pitch & Glissando Generation (Forward)

1. From `PedalState`, compute the sounding MIDI of every string in the sweep range.
2. Order the strings by the chosen direction (ascending / descending / up-down / down-up; turn note
   not repeated).
3. Distribute the ordered notes evenly across the total ticks derived from tempo and duration
   (`evenTickBoundaries`, cumulative rounding, final boundary equals total ticks exactly).
4. Note duration = step × Gate%, clamped to a positive length.
5. Compute the `Sonority`: the distinct sounding pitch classes and the best library match.

Generation is deterministic: identical settings produce identical notes.

## 6. Chord & Scale Library and Recognition

Each entry is `{ id, name, intervals }` with semitone intervals from a root. Minimum set for v1.0:

- Triads: major `{0,4,7}`, minor `{0,3,7}`, diminished `{0,3,6}`, augmented `{0,4,8}`.
- Sevenths: dominant 7 `{0,4,7,10}`, major 7 `{0,4,7,11}`, minor 7 `{0,3,7,10}`,
  half-diminished 7 `{0,3,6,10}`, diminished 7 `{0,3,6,9}`.
- Extended: dominant 9 `{0,2,4,7,10}`.
- Pentatonics: major `{0,2,4,7,9}`, minor `{0,3,5,7,10}`.
- Symmetric: whole-tone `{0,2,4,6,8,10}`.
- Scales: major `{0,2,4,5,7,9,11}`, natural minor `{0,2,3,5,7,8,10}`, harmonic minor
  `{0,2,3,5,7,8,11}`.

The library is ordered roughly most-specific/idiomatic first, so when two templates share the same
pitch-class set (e.g. a symmetric chord) the earlier, more meaningful name wins.

**Recognition (forward)**: reduce the 7 sounding pitch classes to a distinct set, then match against
every library entry at all 12 roots. Prefer the match whose pitch-class set equals the sounding set,
choosing a root that is a member of the set; otherwise report the distinct pitch classes only.

## 7. Reverse Solver (Sound → Pedals)

Given a target pitch-class set `T` (from root + library quality, or a scale):

1. For each of the 7 letters, find the positions whose sounding pitch class is in `T`.
2. Enumerate the Cartesian product of those per-letter choices (≤ 3⁷ = 2187, brute force is fine).
   Discard any combination where a letter has no in-target position (that letter would inject a
   non-chord tone into the sweep — not a *pure* glissando).
3. Keep combinations whose union of sounding pitch classes covers **all** of `T`.
4. Rank solutions by: full coverage first, then fewest accidentals (naturals preferred), then fewest
   pedal departures from the C♭-major (all-flat) home, then a stable letter order.
5. Return the ranked list. If no pure solution exists, report that the sonority is not achievable as a
   single uninterrupted glissando.

**Not-playable analysis.** When step 5 returns nothing, classify why:

- `blocked-letter`: at least one letter has no position landing inside `T`, so that string can never
  stay in the target. The blocked letters are named in the UI.
- `coverage-mismatch`: every letter can land in `T`, but no combination covers the whole target.

**Playable alternatives.** For a not-playable target, search the library for sonorities at the same
root whose pitch-class set is a strict superset of `T` and *is* solvable. Rank them tidiest-first
(preferred expansions per source quality, then fewest added notes, then smallest set), and present the
top few with the added pitch classes and a solution count, so the user can broaden the target with the
minimum practical color tones.

## 8. MIDI Output Specification

Standard MIDI File **Type 1**, PPQ **960**.

- Header: format 1, 2 tracks, PPQ 960.
- Track 0: track name, tempo (Set Tempo meta), time signature (4/4 reference grid), end of track.
- Track 1: instrument name (`Orchestral Harp`), optional Program Change (default off, GM program 47),
  Note On / explicit Note Off events on the selected channel, end of track at or beyond the last
  note-off.
- Output notes are real (sounding) MIDI pitch numbers.
- MIDI metadata and the default download filename (`concert-harp-glissando.mid`) are stable English
  regardless of UI language.

## 9. MusicXML and Print Export

- **MusicXML**: `score-partwise` 4.0. Notes are spelled by their **harp string letter plus the pedal
  accidental** (`<step>` + `<alter>`), so the enharmonic spelling matches the pedal diagram (e.g.
  F-flat, not E). Eighth notes, `divisions` 2, eight notes per 4/4 measure; the clef (treble/bass) is
  chosen from the note range, and the first measure carries a `Pedals: …` text direction. Download
  filename `concert-harp-glissando.musicxml`.
- **Print / Save-as-PDF**: a print-only sheet rendered via the browser print dialog, containing the
  pedal diagram, the grand-staff glissando, the recognised sonority, the pedal setting and range, and
  app / GitHub / creator credits.
- Both exports derive from the same generated `NoteEvent` data as the score and never change the MIDI
  output. Export metadata is stable English regardless of UI language.

## 10. Tone.js Preview Specification

- Audio starts only in response to the user's Play action (`Tone.start()`).
- Preview uses a **Tone.Sampler** with a switchable voice loaded on demand:
  - **Standard** (default): `/samples/harp/`, 12 notes, mono, 22.05 kHz.
  - **High quality**: `/samples/harp-hq/`, 22 notes, mono, 44.1 kHz (finer pitch coverage).
  - Samples are bundled CC0 concert-harp recordings (FreePats / Versilian VCSL). Each set is probed
    with a HEAD request and, if unavailable, the voice falls back to a plucked synth so the app always
    previews. The voice affects preview audio only — never the generated MIDI, MusicXML, or notation.
- A dense glissando piles many ringing strings together, so each note is triggered with a long natural
  ring and scaled down by note density, feeding a master gain into a limiter to stay clear of clipping.
- Stop cancels scheduled playback and releases active notes.
- Preview reflects approximate velocity/volume; it does not emulate a specific recorded harp.

## 11. Notation Specification

- **Pedal diagram**: the standard 7-position diagram is the primary harp-notation artifact — left group (D C B) and right group (E F G A) separated by a vertical divider, each mark drawn high
  (♭), middle (♮), or low (♯) relative to the centre line.
- **Staff view** (VexFlow): a grand staff that renders the glissando the way harpists write it — the
  anchor notes (start, the turn note for up-down / down-up sweeps, and the end) connected by a slanted
  *gliss.* line. Notes are spelled by harp string letter plus pedal accidental, and split between
  treble and bass clef at middle C.
- Notation reflects generated `NoteEvent` / ordered-string data as the source of truth and never
  changes MIDI output. (Per-grace-note spelling of the full sweep remains a later-phase refinement.)

## 12. Share Links and Local Presets

- **HarpDoc**: a versioned snapshot of the entire musical state (mode, reverse root/quality, and full
  `GlissSettings`). It is the unit shared and stored.
- **Share link**: the doc is JSON-encoded, base64url-packed, and placed in the URL hash (`#d=…`); the
  app reads it on load. Decoding always runs through the same sanitizer/clamps as normal settings, so
  a tampered or stale link cannot produce invalid state. No backend is involved.
- **Presets**: named docs stored locally in **IndexedDB** (database `concert-harp-glissando`, store
  `presets`), listed newest-first, with save / load / delete. Each loaded doc is re-sanitized.
  Storage errors are surfaced to the user and never break the rest of the app.

## 13. Pedal-Change Analysis

- Capture one glissando's pedals as a "from" setting and compare it with the current "to" setting.
- Report the per-letter changes grouped by foot (left D C B, right E F G A) and the per-foot counts.
- A change is **playable in a single simultaneous motion** only when neither foot moves more than one
  pedal. Otherwise it must be staggered, needing `max(leftChanges, rightChanges)` successive motions — flagged so the player leaves time to prepare them.

## 14. Test Strategy

Vitest covers the engine (56 tests across 11 files):

- Pedal → sounding pitch class for all positions and the C♭-major home tuning.
- The 47-string layout has the correct count and endpoints (C1=24, G7=103).
- Forward recognition: a dominant-7th pedal setting is recognised as a dominant 7th; whole-tone,
  diminished 7th, and pentatonic likewise.
- Reverse solver: every returned solution actually produces a superset-free cover of the target; a
  known impossible target returns no pure solution; dominant 7th yields the expected enharmonic
  collapse.
- Glissando timing: ordered notes, no repeated turn note, boundaries end exactly at total ticks,
  gate never produces zero/negative durations.
- Dynamic contour: direction-aware loudness shape and curve mapping.
- MIDI: output starts with `MThd`, is Type 1 with two tracks and PPQ 960; values clamped to MIDI
  ranges.
- MusicXML: well-formed `score-partwise` spelled by string letter + pedal accidental.
- Notation anchors: correct start / turn / end anchors per direction.
- Settings normalization and share-link round-trip: encode → decode reproduces a clamped, valid doc.
- Pedal-change: per-foot counts and single-motion vs successive-motion classification.

The implementation must pass `npm run build` and `npm test`.

## 15. Deployment

Intended for GitHub + Cloudflare Pages, identical to the base project:

- Build command: `npm run build`; output directory: `dist`.
- Cloudflare Pages framework preset: Vite; Node.js 20.19+ or 22.12+.
- Security headers via `public/_headers` (copied to `dist/_headers`). Audio samples are served from
  `'self'`, so the existing CSP needs no relaxation.

## 16. Excluded from v1.0

- Drag-based per-note editing and full notation editing.
- Web MIDI API output.
- Physically modelled harp audio.
- Cloud/project sync storage beyond local browser presets.
