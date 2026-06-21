# Concert Harp Glissando Generator — v1.0 Specification

This document describes the v1.0 build of **Concert Harp Glissando Generator**, a browser-based
production helper for designing pedal-harp glissandi. It is a working foundation that is open to
ongoing engine, notation, and UI refinement after the stable v1.0 release.

The application provides a dedicated pedal-harp engine, practical export formats, staff and pedal-diagram notation, sampled audio preview, and a refined web UI.

## 1. Purpose and Non-Purpose

### Purpose

v1.0 helps harpists, composers, orchestrators, and arrangers work with **pedal-harp glissandi**:

- **Forward**: given a pedal setting, show the strings that will sound, identify the resulting
  chord/scale (including enharmonic collapses), and render/preview/export the glissando.
- **Reverse** (the headline feature): given a target chord or scale, compute the pedal setting(s)
  that make a single sweep across the strings sound that sonority, with correct enharmonic spelling.

It exports practical Standard MIDI File material for DAWs (Logic Pro, etc.).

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
- **Home tuning**: with all pedals in the top position the harp sounds **C♭ major** (all flats).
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
  - Quality/sonority from the chord & scale library (see §6).
  - Playable / Not playable status for the strict uninterrupted-glissando target.
  - Playable alternatives that keep the same root and add the minimum practical color tones.
  - Solution list with one-click apply to the pedal board.
- **Glissando range**: lowest and highest string of the sweep, set with a two-handle slider bounded by the 47-string range.
- **Direction**: ascending, descending, up-then-down, down-then-up.
- **Tempo (BPM)** and **glissando duration** (in beats).
- **Gate %** (note length relative to the per-note step).
- **MIDI channel** (UI 1..16 → 0..15) and optional **Program Change** (default GM 47 = Orchestral
  Harp; UI 1..128 → byte 0..127), default disabled.
- **Velocity** min/max and curve, plus a direction-aware **dynamic contour** (natural / inverted):
  natural rises on an ascending sweep, falls on a descending one, and peaks at the turn for up-down /
  down-up; inverted mirrors it.
- **Preview volume**, **Play / Stop**.
- **Export MIDI**.
- **UI language**: English / Japanese (labels only; never changes generated data).
- **Reset**: header control that restores the musical state to defaults without clearing language, audio voice, volume, or saved presets.
- **Credits** panel and printed attribution, including app URL, GitHub repository, creator name, and official website.

## 4. Internal Data Structures

- `PedalPosition`: `'flat' | 'natural' | 'sharp'`.
- `Letter`: `'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B'`.
- `PedalState`: `Record<Letter, PedalPosition>` (7 entries).
- `HarpString`: `{ index, letter, octave, naturalMidi }` for all 47 strings.
- `GlissSettings`: pedal state, sweep range, direction, tempo, duration, gate, velocity, channel,
  program-change settings.
- `Sonority`: distinct sounding pitch classes + best chord/scale match (root, quality, name).
- `PedalSolution`: a `PedalState` plus a quality score (pure coverage, accidental count).
- `NoteEvent`: `{ pitch, startTick, durationTicks, velocity, stringIndex }`.
- `GeneratedGlissando`: settings snapshot, PPQ, total ticks, ordered sounding string list, notes,
  and summary metadata.

MIDI-safe clamps: notes 0..127, velocity 1..127, channel 0..15, program byte 0..127.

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

**Recognition (forward)**: reduce the 7 sounding pitch classes to a distinct set, then match against
every library entry at all 12 roots. Prefer the match whose pitch-class set equals the sounding set;
otherwise report the distinct pitch classes only.

## 7. Reverse Solver (Sound → Pedals)

Given a target pitch-class set `T` (from root + library quality, or a scale):

1. For each of the 7 letters, find the positions whose sounding pitch class is in `T`.
2. Enumerate the Cartesian product of those per-letter choices (≤ 3⁷ = 2187, brute force is fine).
   Discard any combination where a letter has no in-target position (that letter would inject a
   non-chord tone into the sweep — not a *pure* glissando).
3. Keep combinations whose union of sounding pitch classes covers **all** of `T`.
4. Rank solutions by: full coverage first, then fewest accidentals (naturals preferred), then fewest
   pedal departures from the natural home, then a stable letter order.
5. Return the ranked list. If no pure solution exists, report that the sonority is not achievable as a
   single uninterrupted glissando.

## 8. MIDI Output Specification

Standard MIDI File **Type 1**, PPQ **960**.

- Header: format 1, 2 tracks, PPQ 960.
- Track 0: track name, tempo (Set Tempo meta), time signature, end of track.
- Track 1: instrument name (`Orchestral Harp`), optional Program Change (default off, GM program 47),
  Note On / explicit Note Off events on the selected channel, end of track.
- Output notes are real (sounding) MIDI pitch numbers.
- MIDI metadata and the default download filename are stable English regardless of UI language.

## 9. Tone.js Preview Specification

- Audio starts only in response to the user's Play action.
- Preview uses a **Tone.Sampler** with a switchable voice: Standard (`/samples/harp/`, default) or
  High quality (`/samples/harp-hq/`). Each set loads on demand; if samples are unavailable it falls
  back to a plucked synth so the app always previews. The voice affects preview audio only — never the
  generated MIDI, MusicXML, or notation.
- Stop cancels scheduled playback and silences active notes.
- Preview reflects approximate velocity/volume; it does not emulate a specific recorded harp.

## 10. Notation Specification

- **Pedal diagram**: the standard 7-position diagram is the primary harp-notation artifact —
  left group (D C B) and right group (E F G A) separated by a vertical divider, each mark drawn high
  (♭), middle (♮), or low (♯) relative to the centre line.
- **Staff view** (VexFlow): renders the resulting glissando notes for visual confirmation (later
  phase may add the slanted gliss line and grace spelling).
- Notation reflects generated `NoteEvent` timing as the source of truth and never changes MIDI output.

## 11. Test Strategy

Vitest covers the engine:

- Pedal → sounding pitch class for all positions and the C♭-major home tuning.
- The 47-string layout has the correct count and endpoints (C1=24, G7=103).
- Forward recognition: a dominant-7th pedal setting is recognised as a dominant 7th; whole-tone,
  diminished 7th, and pentatonic likewise.
- Reverse solver: every returned solution actually produces a superset-free cover of the target; a
  known impossible target returns no pure solution; dominant 7th yields the expected enharmonic
  collapse.
- Glissando timing: ordered notes, no repeated turn note, boundaries end exactly at total ticks,
  gate never produces zero/negative durations.
- MIDI: output starts with `MThd`, is Type 1 with two tracks and PPQ 960; values clamped to MIDI
  ranges.

The implementation must pass `npm run build` and `npm test`.

## 12. Deployment

Intended for GitHub + Cloudflare Pages, identical to the base project:

- Build command: `npm run build`; output directory: `dist`.
- Cloudflare Pages framework preset: Vite; Node.js 20+.
- Security headers via `public/_headers` (copied to `dist/_headers`). Audio samples are served from
  `'self'` so the existing CSP needs no relaxation.

## 13. Excluded from v1.0

- Drag-based per-note editing and full notation editing.
- Web MIDI API output.
- Physically modelled harp audio.
- Cloud/project sync storage beyond local browser presets.
