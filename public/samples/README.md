# Harp samples

Two switchable sampled voices for the Tone.js preview (`src/core/preview.ts`). The app loads a set on
demand the first time its voice is used; if a set is missing it falls back to a plucked synth, so
preview always works. None of this affects MIDI/MusicXML/score output — it is preview audio only.

- **`harp/` — Standard (default):** 12 notes, mono, 22.05 kHz, ~1.3 MB.
  `E1 B1 F2 A2 C3 G3 D4 C5 G5 D6 A6 D7`.
- **`harp-hq/` — High quality:** 22 notes, mono, 44.1 kHz, ~5.2 MB. Finer pitch coverage (every
  ~2–3 semitones) and full sample rate, so less pitch-shifting and a fuller tone.
  `E1 G1 B1 D2 F2 A2 C3 E3 G3 B3 D4 F4 C5 E5 G5 B5 D6 F6 A6 B6 D7 F7`.

Tone.Sampler pitch-shifts the nearest sample to cover the full range.

## Source & license

Both sets are extracted from the **FreePats Concert Harp** sound bank (2020-07-02), assembled by
roberto@zenvoid.org from the **Versilian Community Sample Library (VCSL)** by Versilian Studios LLC
(performer K. Smith). The high-quality set comes from the `ConcertHarp-small` SF2 (44.1 kHz). Released
under the **Creative Commons CC0 1.0 public domain dedication** — no attribution required; credited as
a courtesy.

- https://freepats.zenvoid.org/OrchestralStrings/ConcertHarp/
- https://vis.versilstudios.com/vcsl.html

WAVs were trimmed (Standard ~2.8 s @ 22.05 kHz; High quality ~3.2 s @ 44.1 kHz) with a short fade-out
to keep the bundle small. To regenerate from the SF2 files, see the scripts in git-ignored
`.samples-build/`.
