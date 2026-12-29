"use client";

/**
 * Calm Web Audio API AnalyserNode bridge for Audio-Reactive Bindu Glow.
 * - Uses fftSize = 128 and exponential lerp smoothing = 0.08 (Endel-like meditative pulse).
 * - Connects source -> analyser -> ctx.destination so audio is NEVER muted or delayed.
 * - If createMediaElementSource fails for any reason, returns null so callers seamlessly
 *   fall back to the pure-CSS 4s breathing pulse without ever interrupting playback.
 */
interface AnalyserHandle {
  ctx: AudioContext;
  analyser: AnalyserNode;
  data: Uint8Array<ArrayBuffer>;
}

const handleByElement = new WeakMap<HTMLAudioElement, AnalyserHandle | "failed">();

export function getOrCreateAudioAnalyser(audioEl: HTMLAudioElement | null): AnalyserHandle | null {
  if (!audioEl || typeof window === "undefined") return null;
  const existing = handleByElement.get(audioEl);
  if (existing === "failed") return null;
  if (existing) {
    if (existing.ctx.state === "suspended") {
      existing.ctx.resume().catch(() => {});
    }
    return existing;
  }

  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      handleByElement.set(audioEl, "failed");
      return null;
    }
    const ctx = new AudioCtx();
    const source = ctx.createMediaElementSource(audioEl);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.85;
    source.connect(analyser);
    analyser.connect(ctx.destination);

    const data = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    const handle: AnalyserHandle = { ctx, analyser, data };
    handleByElement.set(audioEl, handle);
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return handle;
  } catch {
    handleByElement.set(audioEl, "failed");
    return null;
  }
}

export function sampleVocalEnergy(handle: AnalyserHandle): number {
  handle.analyser.getByteFrequencyData(handle.data);
  // Focus on warm vocal fundamental/midrange bins (2..28) for calm devotional modulation
  let sum = 0;
  const start = 2;
  const end = Math.min(28, handle.data.length);
  for (let i = start; i < end; i++) {
    sum += handle.data[i];
  }
  const avg = sum / Math.max(1, end - start);
  return Math.min(1, avg / 180);
}
