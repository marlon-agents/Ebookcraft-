import type { SfxKind, VoiceProfile, WordToken } from "./types";

/**
 * Encode mono Float32 PCM samples into an uncompressed 16-bit RIFF/WAV Blob.
 * Self-contained and deterministic for offline preview & Studio WAV export.
 */
export function encodeWavPcm16(samples: Float32Array, sampleRate = 22050): Blob {
  const bytesPerSample = 2;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) {
      view.setUint8(offset + i, value.charCodeAt(i));
    }
  };

  writeAscii(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(8, "WAVE");
  writeAscii(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * bytesPerSample, true);
  view.setUint16(32, bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeAscii(36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: "audio/wav" });
}

/**
 * Synthesize a soft musical/cadence narration WAV aligned word-for-word with WordToken[].
 * Enables deterministic offline audio playback, timeline scrubbing, and Studio WAV export
 * without external audio files or API keys.
 */
export function synthesizeAlignedDemoWav(
  words: readonly WordToken[],
  totalDurationMs: number,
  voiceTimbreMap?: Map<string, VoiceProfile>,
  sampleRate = 22050,
): Blob {
  const durationSec = Math.max(0.5, totalDurationMs / 1000);
  const totalSamples = Math.ceil(durationSec * sampleRate);
  const samples = new Float32Array(totalSamples);

  const baseFreqByTimbre: Record<string, number> = {
    "warm-baritone": 130,
    "deep-bass": 98,
    "bright-tenor": 175,
    "crisp-alto": 220,
    neutral: 155,
  };

  for (const token of words) {
    const startSample = Math.floor((token.startMs / 1000) * sampleRate);
    const endSample = Math.min(totalSamples, Math.floor((token.endMs / 1000) * sampleRate));
    const len = Math.max(1, endSample - startSample);
    const profile = voiceTimbreMap?.get(token.segmentId);
    const timbreFreq = profile ? (baseFreqByTimbre[profile.timbre] ?? 155) : 155;

    // Gentle pitch inflection derived deterministically from word characters
    const hash = Array.from(token.text).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const wordFreq = timbreFreq * (0.9 + ((hash % 9) * 0.03));

    for (let i = 0; i < len; i += 1) {
      const t = i / sampleRate;
      const env =
        Math.sin(Math.PI * Math.min(1, i / len)) *
        Math.exp(-1.4 * (i / len));
      const fundamental = Math.sin(2 * Math.PI * wordFreq * t);
      const harmonic = 0.35 * Math.sin(2 * Math.PI * wordFreq * 2 * t);
      const breath = 0.08 * Math.sin(2 * Math.PI * wordFreq * 3.02 * t);
      samples[startSample + i] += env * 0.22 * (fundamental + harmonic + breath);
    }
  }

  return encodeWavPcm16(samples, sampleRate);
}

/**
 * Play procedural Web Audio API sound effects cleanly in the browser.
 * Fails gracefully to a no-op if AudioContext is unavailable (e.g. jsdom).
 */
export function triggerProceduralSfx(kind: SfxKind): void {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  const ctx = new AudioCtx();
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.28, now);
  master.connect(ctx.destination);

  const createNoiseBuffer = (durationSec: number) => {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 2.5;
    }
    return buf;
  };

  let stopAfterMs = 1100;

  switch (kind) {
    case "rain": {
      stopAfterMs = 1600;
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(1.5);
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.Q.setValueAtTime(0.7, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.exponentialRampToValueAtTime(0.55, now + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 1.5);
      src.connect(filter).connect(gain).connect(master);
      src.start(now);
      src.stop(now + 1.5);
      break;
    }
    case "harbor-waves": {
      stopAfterMs = 1800;
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(1.7);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.linearRampToValueAtTime(920, now + 0.7);
      filter.frequency.linearRampToValueAtTime(280, now + 1.7);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.02, now);
      gain.gain.linearRampToValueAtTime(0.75, now + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 1.7);
      src.connect(filter).connect(gain).connect(master);
      src.start(now);
      src.stop(now + 1.7);
      break;
    }
    case "footsteps": {
      stopAfterMs = 1100;
      [0, 0.3, 0.6].forEach((offset) => {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(135, now + offset);
        osc.frequency.exponentialRampToValueAtTime(42, now + offset + 0.11);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.65, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.005, now + offset + 0.13);
        osc.connect(gain).connect(master);
        osc.start(now + offset);
        osc.stop(now + offset + 0.14);
      });
      break;
    }
    case "door-creak": {
      stopAfterMs = 950;
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.linearRampToValueAtTime(145, now + 0.45);
      osc.frequency.linearRampToValueAtTime(185, now + 0.8);
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(620, now);
      filter.Q.setValueAtTime(5, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.008, now + 0.85);
      osc.connect(filter).connect(gain).connect(master);
      osc.start(now);
      osc.stop(now + 0.86);
      break;
    }
    case "page-turn": {
      stopAfterMs = 500;
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(0.32);
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(1800, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.02, now);
      gain.gain.linearRampToValueAtTime(0.45, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.3);
      src.connect(filter).connect(gain).connect(master);
      src.start(now);
      src.stop(now + 0.32);
      break;
    }
    case "chime": {
      stopAfterMs = 1200;
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.3, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.004, now + 0.9 + idx * 0.09);
        osc.connect(gain).connect(master);
        osc.start(now + idx * 0.09);
        osc.stop(now + 0.95 + idx * 0.09);
      });
      break;
    }
  }

  window.setTimeout(() => {
    void ctx.close().catch(() => {});
  }, stopAfterMs);
}
