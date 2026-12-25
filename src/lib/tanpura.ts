/**
 * Gentle harmonic Tanpura drone synthesizer powered by the Web Audio API.
 * Requires zero external MP3 downloads and works completely offline.
 * Tuned softly to C# / D# style warm Sa–Pa–Sa drone with slow amplitude breathing.
 */
class TanpuraEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscs: OscillatorNode[] = [];
  private lfos: OscillatorNode[] = [];
  private isPlaying = false;

  start(volume = 0.08): void {
    if (typeof window === "undefined" || this.isPlaying) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = this.ctx ?? new AudioCtx();
    this.ctx = ctx;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), ctx.currentTime + 2.2);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(640, ctx.currentTime);
    lowpass.Q.setValueAtTime(1.4, ctx.currentTime);

    master.connect(lowpass);
    lowpass.connect(ctx.destination);
    this.masterGain = master;

    // Sa (C#3 = 138.59 Hz), Pa (G#3 = 207.65 Hz), Sa (C#4 = 277.18 Hz), low Sa (C#2 = 69.30 Hz)
    const freqs = [
      { hz: 69.3, gain: 0.22, type: "sine" as OscillatorType, lfoHz: 0.08 },
      { hz: 138.59, gain: 0.34, type: "triangle" as OscillatorType, lfoHz: 0.14 },
      { hz: 207.65, gain: 0.22, type: "sine" as OscillatorType, lfoHz: 0.11 },
      { hz: 277.18, gain: 0.16, type: "triangle" as OscillatorType, lfoHz: 0.17 },
      { hz: 139.02, gain: 0.08, type: "sine" as OscillatorType, lfoHz: 0.09 },
    ];

    this.oscs = [];
    this.lfos = [];

    for (const f of freqs) {
      const osc = ctx.createOscillator();
      osc.type = f.type;
      osc.frequency.setValueAtTime(f.hz, ctx.currentTime);

      const g = ctx.createGain();
      g.gain.setValueAtTime(f.gain, ctx.currentTime);

      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(f.lfoHz, ctx.currentTime);

      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(f.gain * 0.32, ctx.currentTime);

      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);

      osc.connect(g);
      g.connect(master);

      osc.start();
      lfo.start();
      this.oscs.push(osc);
      this.lfos.push(lfo);
    }

    this.isPlaying = true;
  }

  stop(): void {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const oscsToStop = this.oscs;
    const lfosToStop = this.lfos;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    this.isPlaying = false;
    this.oscs = [];
    this.lfos = [];

    window.setTimeout(() => {
      oscsToStop.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {}
      });
      lfosToStop.forEach((l) => {
        try {
          l.stop();
          l.disconnect();
        } catch {}
      });
    }, 980);
  }

  setVolume(volume: number): void {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    this.masterGain.gain.setTargetAtTime(Math.max(0.001, volume), this.ctx.currentTime, 0.2);
  }
}

export const tanpura = new TanpuraEngine();
