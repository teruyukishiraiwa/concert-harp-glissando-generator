import * as Tone from 'tone';
import { normalizeGlissSettings } from './settings';
import { PPQ } from './types';
import type { GeneratedGlissando } from './types';

export type VoiceId = 'standard' | 'hq';

interface PreviewOptions {
  volume?: number;
  voice?: VoiceId;
}

interface Voice {
  triggerAttackRelease: (frequency: number, duration: number, time: number, velocity: number) => void;
  releaseAll: () => void;
}

interface VoiceConfig {
  baseUrl: string;
  /** A file known to exist in the set, used to probe availability. */
  probe: string;
  urls: Record<string, string>;
}

const wavSet = (notes: string[]): Record<string, string> =>
  Object.fromEntries(notes.map((n) => [n, `${n}.wav`]));

const VOICE_CONFIG: Record<VoiceId, VoiceConfig> = {
  // CC0 Concert Harp, FreePats / Versilian VCSL.
  standard: {
    baseUrl: 'samples/harp/',
    probe: 'C3.wav',
    urls: wavSet(['E1', 'B1', 'F2', 'A2', 'C3', 'G3', 'D4', 'C5', 'G5', 'D6', 'A6', 'D7']),
  },
  hq: {
    baseUrl: 'samples/harp-hq/',
    probe: 'C3.wav',
    urls: wavSet([
      'E1', 'G1', 'B1', 'D2', 'F2', 'A2', 'C3', 'E3', 'G3', 'B3', 'D4', 'F4',
      'C5', 'E5', 'G5', 'B5', 'D6', 'F6', 'A6', 'B6', 'D7', 'F7',
    ]),
  },
};

const voiceCache = new Map<VoiceId, Promise<Voice>>();

/** A harp glissando piles many ringing strings on top of each other — let them
 * decay naturally rather than damping each note at the end of its short step. */
const RING_SECONDS = 3.6;

let masterIn: Tone.Gain | null = null;
function getMaster(): Tone.Gain {
  if (!masterIn) {
    // voices -> headroom gain -> limiter -> output, so the overlapping ring-out
    // of a dense glissando never drives the output into clipping.
    masterIn = new Tone.Gain(0.55);
    const limiter = new Tone.Limiter(-1.5);
    masterIn.connect(limiter);
    limiter.toDestination();
  }
  return masterIn;
}

/** Plucked polyphonic synth — the offline fallback when samples are unavailable. */
function buildSynthVoice(): Voice {
  const synth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.004, decay: 2.6, sustain: 0, release: 0.9 },
  }).connect(getMaster());
  synth.volume.value = -7;
  return {
    triggerAttackRelease: (frequency, duration, time, velocity) =>
      synth.triggerAttackRelease(frequency, duration, time, velocity),
    releaseAll: () => synth.releaseAll(),
  };
}

async function samplesAvailable(config: VoiceConfig): Promise<boolean> {
  try {
    const res = await fetch(`${config.baseUrl}${config.probe}`, { method: 'HEAD' });
    return res.ok;
  } catch {
    return false;
  }
}

function buildSamplerVoice(config: VoiceConfig): Promise<Voice> {
  return new Promise((resolve) => {
    const sampler = new Tone.Sampler({
      urls: config.urls,
      baseUrl: config.baseUrl,
      release: 1.4,
      onload: () =>
        resolve({
          triggerAttackRelease: (frequency, duration, time, velocity) =>
            sampler.triggerAttackRelease(frequency, duration, time, velocity),
          releaseAll: () => sampler.releaseAll(),
        }),
      onerror: () => resolve(buildSynthVoice()),
    }).connect(getMaster());
  });
}

async function ensureVoice(id: VoiceId): Promise<Voice> {
  if (!voiceCache.has(id)) {
    const config = VOICE_CONFIG[id];
    voiceCache.set(
      id,
      (async () => ((await samplesAvailable(config)) ? buildSamplerVoice(config) : buildSynthVoice()))(),
    );
  }
  return voiceCache.get(id)!;
}

/** Warm up a voice (load its samples) ahead of playback. */
export function preloadVoice(id: VoiceId): void {
  void ensureVoice(id);
}

export async function playGlissando(
  gliss: GeneratedGlissando,
  options: PreviewOptions = {},
): Promise<void> {
  await Tone.start();
  const voice = await ensureVoice(options.voice ?? 'standard');
  const previewVolume = Math.min(1, Math.max(0, options.volume ?? 0.8));
  const settings = normalizeGlissSettings(gliss.settings);

  stopPreview();
  Tone.Transport.bpm.value = settings.tempo;
  const secondsPerTick = 60 / settings.tempo / PPQ;

  // Many strings ring at once; scale each note down so the sum stays near unity
  // (constant-power-ish), with the master limiter as a final safety net.
  const densityScale = Math.min(1, 6 / Math.max(1, gliss.notes.length));

  for (const note of gliss.notes) {
    const startSeconds = note.startTick * secondsPerTick;
    // Each plucked string rings out naturally; notes overlap into a wash.
    const ringSeconds = Math.max(note.durationTicks * secondsPerTick, RING_SECONDS);
    const velocity = Math.min(
      1,
      Math.max(0.001, (note.velocity / 127) * previewVolume * densityScale),
    );
    const frequency = Tone.Frequency(note.pitch, 'midi').toFrequency();

    Tone.Transport.scheduleOnce((time) => {
      voice.triggerAttackRelease(frequency, ringSeconds, time, velocity);
    }, startSeconds);
  }

  const endSeconds = gliss.totalTicks * secondsPerTick + RING_SECONDS + 0.5;
  Tone.Transport.scheduleOnce(() => stopPreview(), endSeconds);
  Tone.Transport.start();
}

export function stopPreview(): void {
  Tone.Transport.stop();
  Tone.Transport.cancel(0);
  for (const pending of voiceCache.values()) {
    pending.then((voice) => voice.releaseAll()).catch(() => undefined);
  }
}
