import type { SoundTrackId } from './types';

/**
 * Pure Web Audio API sanctuary sound engine.
 * Zero external audio files — synthesized gently on demand after user interaction.
 * Respects global mute and volume settings across both ambient loops and UI effects.
 */
class PauseAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private activeTrack: SoundTrackId = 'silence';
  private activeStoppers: Array<() => void> = [];
  private muted = false;
  private volume = 0.55;
  private noiseBuffer: AudioBuffer | null = null;
  private brownNoiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.ambientGain.gain.value = 0.72;
      this.sfxGain.gain.value = 0.5;
      this.masterGain.gain.value = this.muted ? 0 : this.volume;

      this.ambientGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
      b6 = white * 0.115926;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private getBrownNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.brownNoiseBuffer) return this.brownNoiseBuffer;
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 5;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 0.65;
    }
    this.brownNoiseBuffer = buffer;
    return buffer;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, now, 0.08);
    }
  }

  public setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.ctx && this.masterGain && !this.muted) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.volume, now, 0.08);
    }
  }

  public getActiveTrack(): SoundTrackId {
    return this.activeTrack;
  }

  public stopAmbient() {
    this.activeTrack = 'silence';
    for (const stop of this.activeStoppers) {
      try {
        stop();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.activeStoppers = [];
  }

  public playAmbient(track: SoundTrackId) {
    if (track === 'silence') {
      this.stopAmbient();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;

    // Tear down prior track cleanly
    this.stopAmbient();
    this.activeTrack = track;

    const trackGain = ctx.createGain();
    trackGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    trackGain.gain.exponentialRampToValueAtTime(0.85, ctx.currentTime + 0.65);
    trackGain.connect(this.ambientGain);

    const stopCallbacks: Array<() => void> = [];

    if (track === 'rain') {
      const src = ctx.createBufferSource();
      src.buffer = this.getPinkNoiseBuffer(ctx);
      src.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 1650;

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 260;

      src.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(trackGain);
      src.start();

      // Gentle occasional droplet plinks
      const dropletTimer = window.setInterval(() => {
        if (this.activeTrack !== 'rain' || !this.ctx || this.muted) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const freq = 900 + Math.random() * 1400;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.6, t + 0.08);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.02 + Math.random() * 0.025, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        osc.connect(g);
        g.connect(trackGain);
        osc.start(t);
        osc.stop(t + 0.12);
      }, 280);

      stopCallbacks.push(() => window.clearInterval(dropletTimer));
      stopCallbacks.push(() => src.stop());
    } else if (track === 'ocean') {
      const src = ctx.createBufferSource();
      src.buffer = this.getBrownNoiseBuffer(ctx);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;

      const swellGain = ctx.createGain();
      swellGain.gain.value = 0.52;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.11; // ~9-second slow tide wave

      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.34;
      lfo.connect(lfoGain);
      lfoGain.connect(swellGain.gain);

      const filterLfo = ctx.createGain();
      filterLfo.gain.value = 260;
      lfo.connect(filterLfo);
      filterLfo.connect(filter.frequency);

      src.connect(filter);
      filter.connect(swellGain);
      swellGain.connect(trackGain);
      src.start();
      lfo.start();

      stopCallbacks.push(() => {
        src.stop();
        lfo.stop();
      });
    } else if (track === 'night') {
      // Soft evening breeze
      const breeze = ctx.createBufferSource();
      breeze.buffer = this.getPinkNoiseBuffer(ctx);
      breeze.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 340;
      bp.Q.value = 0.9;

      const breezeGain = ctx.createGain();
      breezeGain.gain.value = 0.35;

      breeze.connect(bp);
      bp.connect(breezeGain);
      breezeGain.connect(trackGain);
      breeze.start();

      // Gentle distant crickets in peaceful intervals
      const cricketTimer = window.setInterval(() => {
        if (this.activeTrack !== 'night' || !this.ctx || this.muted) return;
        const baseFreq = 3100 + Math.random() * 550;
        const pulses = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < pulses; i++) {
          const start = this.ctx.currentTime + i * 0.13;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(baseFreq, start);
          g.gain.setValueAtTime(0.0001, start);
          g.gain.exponentialRampToValueAtTime(0.018, start + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, start + 0.085);
          osc.connect(g);
          g.connect(trackGain);
          osc.start(start);
          osc.stop(start + 0.1);
        }
      }, 2400);

      stopCallbacks.push(() => window.clearInterval(cricketTimer));
      stopCallbacks.push(() => breeze.stop());
    } else if (track === 'music') {
      // Dreamy generative pentatonic chords (C minor / Eb major twilight warmth)
      const chords = [
        [261.63, 311.13, 392.0, 466.16], // Cm7
        [207.65, 261.63, 311.13, 392.0], // Abmaj7
        [233.08, 293.66, 349.23, 466.16], // Bb
        [196.0, 261.63, 311.13, 392.0], // Eb/G
      ];
      let chordIndex = 0;

      const masterFilter = ctx.createBiquadFilter();
      masterFilter.type = 'lowpass';
      masterFilter.frequency.value = 1150;
      masterFilter.connect(trackGain);

      const playChord = () => {
        if (this.activeTrack !== 'music' || !this.ctx) return;
        const notes = chords[chordIndex % chords.length];
        chordIndex += 1;
        const t = this.ctx.currentTime;
        notes.forEach((freq, idx) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc2.type = 'triangle';
          osc.frequency.value = freq;
          osc2.frequency.value = freq * 2;

          const startAt = t + idx * 0.22;
          g.gain.setValueAtTime(0.0001, startAt);
          g.gain.exponentialRampToValueAtTime(0.065, startAt + 0.9);
          g.gain.exponentialRampToValueAtTime(0.0001, startAt + 4.4);

          const g2 = this.ctx.createGain();
          g2.gain.value = 0.14;

          osc.connect(g);
          osc2.connect(g2);
          g2.connect(g);
          g.connect(masterFilter);

          osc.start(startAt);
          osc2.start(startAt);
          osc.stop(startAt + 4.6);
          osc2.stop(startAt + 4.6);
        });
      };

      playChord();
      const musicTimer = window.setInterval(playChord, 4200);
      stopCallbacks.push(() => window.clearInterval(musicTimer));
    }

    stopCallbacks.push(() => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      trackGain.gain.cancelScheduledValues(now);
      trackGain.gain.setTargetAtTime(0.0001, now, 0.18);
      window.setTimeout(() => {
        try {
          trackGain.disconnect();
        } catch {
          // ignore
        }
      }, 650);
    });

    this.activeStoppers = stopCallbacks;
  }

  public playChime(pitch = 523.25) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.01, t + 0.24);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.14, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.36);
  }

  public playBubblePop() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t = ctx.currentTime;
    const scale = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
    const base = scale[Math.floor(Math.random() * scale.length)];

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base * 0.72, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.65, t + 0.065);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.24, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  public playPaperRustle() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.getPinkNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900, t);
    bp.frequency.exponentialRampToValueAtTime(2800, t + 0.16);
    bp.Q.value = 1.6;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.3);

    // Gentle jar glass clink as the note lands
    window.setTimeout(() => {
      if (this.muted || !this.ctx || !this.sfxGain) return;
      const t2 = this.ctx.currentTime;
      const clink = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      clink.type = 'sine';
      clink.frequency.setValueAtTime(1318.5, t2);
      cg.gain.setValueAtTime(0.0001, t2);
      cg.gain.exponentialRampToValueAtTime(0.09, t2 + 0.006);
      cg.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.26);
      clink.connect(cg);
      cg.connect(this.sfxGain);
      clink.start(t2);
      clink.stop(t2 + 0.28);
    }, 880);
  }

  public playStarShimmer() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((freq, i) => {
      const start = ctx.currentTime + i * 0.12;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.14, start + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 0.95);
    });
  }
}

export const audioEngine = new PauseAudioEngine();
