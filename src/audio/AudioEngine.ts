import { PORTFOLIO_CONFIG } from '../config/portfolioConfig';

export interface AudioState {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  initialized: boolean;
  trackTitle: string;
}

type Listener = (state: AudioState) => void;

class AnimeAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private customAudioEl: HTMLAudioElement | null = null;
  private customSource: MediaElementAudioSourceNode | null = null;
  private localObjectUrl: string | null = null;

  private schedulerTimer: number | null = null;
  private stepIndex = 0;
  private listeners = new Set<Listener>();

  private state: AudioState = {
    isPlaying: false,
    isMuted: false,
    volume: 0.55,
    initialized: false,
    trackTitle: PORTFOLIO_CONFIG.music.trackTitle,
  };

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener({ ...this.state });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    const snapshot = { ...this.state };
    this.listeners.forEach((fn) => fn(snapshot));
  }

  public getState(): AudioState {
    return { ...this.state };
  }

  private ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.analyser.smoothingTimeConstant = 0.82;

    this.masterGain.gain.value = this.state.isMuted ? 0 : this.state.volume;
    this.musicGain.gain.value = PORTFOLIO_CONFIG.music.customAudioUrl ? 0.85 : 0.42;
    this.sfxGain.gain.value = 0.55;

    this.musicGain.connect(this.analyser);
    this.analyser.connect(this.masterGain);
    this.sfxGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.state.initialized = true;
    this.emit();
  }

  public async startWithSound() {
    this.ensureContext();
    this.state.isMuted = false;
    this.updateMasterGain();
    await this.playMusic();
  }

  public async loadLocalFile(file: File) {
    this.ensureContext();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }

    if (this.localObjectUrl) {
      URL.revokeObjectURL(this.localObjectUrl);
    }
    this.localObjectUrl = URL.createObjectURL(file);

    if (!this.customAudioEl) {
      this.customAudioEl = new Audio(this.localObjectUrl);
      this.customAudioEl.loop = true;
      if (this.musicGain) {
        this.customSource = this.ctx.createMediaElementSource(this.customAudioEl);
        this.customSource.connect(this.musicGain);
      }
    } else {
      this.customAudioEl.pause();
      this.customAudioEl.src = this.localObjectUrl;
    }

    this.state.isMuted = false;
    this.updateMasterGain();
    await this.customAudioEl.play();
    this.state.isPlaying = true;
    this.state.trackTitle = file.name.replace(/\.[^/.]+$/, '');
    this.emit();
  }

  public startSilently() {
    this.ensureContext();
    this.state.isMuted = true;
    this.state.isPlaying = false;
    this.updateMasterGain();
    this.emit();
  }

  public async playMusic() {
    this.ensureContext();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    if (this.localObjectUrl || PORTFOLIO_CONFIG.music.customAudioUrl) {
      const targetSrc = this.localObjectUrl || PORTFOLIO_CONFIG.music.customAudioUrl;
      try {
        if (!this.customAudioEl) {
          this.customAudioEl = new Audio(targetSrc);
          this.customAudioEl.loop = true;
          this.customAudioEl.crossOrigin = 'anonymous';
          if (this.musicGain) {
            this.customSource = this.ctx.createMediaElementSource(this.customAudioEl);
            this.customSource.connect(this.musicGain);
          }
        }
        await this.customAudioEl.play();
        this.state.isPlaying = true;
        this.emit();
        return;
      } catch {
        // Fallback smoothly to built-in WebAudio anime synth OST
      }
    }

    if (this.schedulerTimer === null) {
      this.stepIndex = 0;
      this.playSynthStep();
      this.schedulerTimer = window.setInterval(() => {
        this.playSynthStep();
      }, 480);
    }

    this.state.isPlaying = true;
    this.emit();
  }

  public pauseMusic() {
    if (this.customAudioEl && !this.customAudioEl.paused) {
      this.customAudioEl.pause();
    }
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.state.isPlaying = false;
    this.emit();
  }

  public async togglePlay() {
    if (this.state.isPlaying) {
      this.pauseMusic();
    } else {
      if (this.state.isMuted) {
        this.state.isMuted = false;
        this.updateMasterGain();
      }
      await this.playMusic();
    }
  }

  public toggleMute() {
    this.ensureContext();
    this.state.isMuted = !this.state.isMuted;
    this.updateMasterGain();
    this.emit();
  }

  public setVolume(vol: number) {
    this.state.volume = Math.max(0, Math.min(1, vol));
    if (this.state.volume > 0 && this.state.isMuted) {
      this.state.isMuted = false;
    }
    this.updateMasterGain();
    this.emit();
  }

  private updateMasterGain() {
    if (!this.masterGain || !this.ctx) return;
    const target = this.state.isMuted ? 0 : this.state.volume;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
  }

  public getFrequencyData(out: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.state.isPlaying || this.state.isMuted) {
      return false;
    }
    this.analyser.getByteFrequencyData(out);
    return true;
  }

  /**
   * Dreamy nostalgic anime/electronic synth progression:
   * Fmaj7 -> G6 -> Em7 -> Am9
   */
  private playSynthStep() {
    if (!this.ctx || !this.musicGain || !this.state.isPlaying) return;

    const now = this.ctx.currentTime;
    const chords = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 329.63], // G6
      [164.81, 196.0, 246.94, 293.66], // Em7
      [220.0, 261.63, 329.63, 493.88], // Am9
    ];
    const melody = [
      659.25, 783.99, 880.0, 0,
      783.99, 659.25, 587.33, 659.25,
      523.25, 659.25, 783.99, 0,
      880.0, 987.77, 783.99, 659.25,
    ];

    const stepInBar = this.stepIndex % 4;
    const bar = Math.floor(this.stepIndex / 4) % chords.length;

    // Warm dreamy pad on beat 0 of every bar
    if (stepInBar === 0) {
      const chord = chords[bar];
      chord.forEach((freq, idx) => {
        if (!this.ctx || !this.musicGain) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const env = this.ctx.createGain();

        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1100, now);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.08, now + 0.32);
        env.gain.exponentialRampToValueAtTime(0.001, now + 1.9);

        osc.connect(filter);
        filter.connect(env);
        env.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 1.95);
      });
    }

    // Soft music-box / anime bell plucks
    const note = melody[this.stepIndex % melody.length];
    if (note > 0) {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.07, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);

      osc.connect(env);
      env.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.7);
    }

    this.stepIndex += 1;
  }

  // --- Subtle Interaction SFX ---

  public playClick() {
    if (this.state.isMuted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(1140, now + 0.07);
    env.gain.setValueAtTime(0.08, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playPopup() {
    if (this.state.isMuted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [523.25, 783.99].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      env.gain.setValueAtTime(0.07, now + i * 0.055);
      env.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.14);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.16);
    });
  }

  public playDoorSlide() {
    if (this.state.isMuted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    // Gentle filtered noise swoosh + futuristic chime
    const bufferSize = this.ctx.sampleRate * 0.65;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.35;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.45);
    filter.Q.value = 2.4;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.14, now + 0.15);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    noise.connect(filter);
    filter.connect(env);
    env.connect(this.sfxGain);
    noise.start(now);

    // Chime harmonic
    const chime = this.ctx.createOscillator();
    const chimeEnv = this.ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(880, now + 0.08);
    chime.frequency.exponentialRampToValueAtTime(1318.5, now + 0.32);
    chimeEnv.gain.setValueAtTime(0.08, now + 0.08);
    chimeEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    chime.connect(chimeEnv);
    chimeEnv.connect(this.sfxGain);
    chime.start(now + 0.08);
    chime.stop(now + 0.58);
  }

  public playCopySuccess() {
    if (this.state.isMuted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = [659.25, 783.99, 987.77, 1318.51];
    notes.forEach((f, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      env.gain.setValueAtTime(0.09, now + idx * 0.06);
      env.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.25);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.28);
    });
  }
}

export const audioEngine = new AnimeAudioEngine();
