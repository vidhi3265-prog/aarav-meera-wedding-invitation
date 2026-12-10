import type { SceneStage } from '../data/weddingData';

// Pentatonic Raag Bhopali-inspired frequencies (Sa Re Ga Pa Dha Sa')
const MELODY_NOTES_HZ = [
  293.66, // D4 (Sa)
  329.63, // E4 (Re)
  369.99, // F#4 (Ga)
  440.0,  // A4 (Pa)
  493.88, // B4 (Dha)
  587.33, // D5 (Sa')
  659.25, // E5 (Re')
  739.99, // F#5 (Ga')
];

const CALM_PATTERN = [0, 2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 0];
const HALDI_PATTERN = [2, 3, 5, 4, 5, 6, 5, 3, 4, 5, 3, 2];
const GARBA_PATTERN = [0, 3, 2, 4, 5, 4, 6, 5, 3, 4, 2, 1];
const MANDAP_PATTERN = [5, 4, 3, 2, 3, 4, 5, 7, 5, 4, 3, 0];

export class WeddingAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private droneGain: GainNode | null = null;
  private isMuted = false;
  private isStarted = false;
  private stage: SceneStage = 'doors';
  private stepIndex = 0;
  private schedulerTimer: number | null = null;

  public start(muted = false): void {
    this.isMuted = muted;
    if (this.isStarted) {
      this.setMuted(muted);
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(muted ? 0.0001 : 0.28, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.36;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.34;
    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1800;

    this.delayNode.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(this.delayNode);
    delayFilter.connect(this.masterGain);

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 420;
    this.droneGain.connect(droneFilter);
    droneFilter.connect(this.masterGain);

    const saOsc = this.ctx.createOscillator();
    saOsc.type = 'sawtooth';
    saOsc.frequency.value = 146.83;
    const paOsc = this.ctx.createOscillator();
    paOsc.type = 'triangle';
    paOsc.frequency.value = 220.0;
    const lowSaOsc = this.ctx.createOscillator();
    lowSaOsc.type = 'sine';
    lowSaOsc.frequency.value = 73.42;

    saOsc.connect(this.droneGain);
    paOsc.connect(this.droneGain);
    lowSaOsc.connect(this.droneGain);

    saOsc.start();
    paOsc.start();
    lowSaOsc.start();

    this.isStarted = true;
    this.scheduleNextTick();
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!this.ctx || !this.masterGain) return;
    if (!muted && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.28, now, 0.12);
  }

  public setSceneMood(stage: SceneStage): void {
    this.stage = stage;
  }

  public playChime(): void {
    if (!this.ctx || !this.masterGain || this.isMuted) return;
    const now = this.ctx.currentTime;
    this.triggerPluck(587.33, now, 0.16, 1.4);
    this.triggerPluck(880.0, now + 0.08, 0.11, 1.6);
  }

  private scheduleNextTick(): void {
    if (this.schedulerTimer !== null) {
      window.clearTimeout(this.schedulerTimer);
    }

    const intervalMs =
      this.stage === 'garba'
        ? 295
        : this.stage === 'haldi'
        ? 430
        : this.stage === 'vivah'
        ? 520
        : 600;

    if (this.ctx && this.masterGain && !this.isMuted) {
      const now = this.ctx.currentTime;
      const pattern =
        this.stage === 'garba'
          ? GARBA_PATTERN
          : this.stage === 'haldi'
          ? HALDI_PATTERN
          : this.stage === 'vivah'
          ? MANDAP_PATTERN
          : CALM_PATTERN;

      const noteIndex = pattern[this.stepIndex % pattern.length];
      const freq = MELODY_NOTES_HZ[noteIndex];

      this.triggerPluck(freq, now, this.stage === 'garba' ? 0.17 : 0.12, 1.25);

      if (this.stage === 'garba' && this.stepIndex % 2 === 0) {
        this.triggerTablaPulse(now, this.stepIndex % 4 === 0 ? 110 : 146.83);
      } else if ((this.stage === 'mehendi' || this.stage === 'haldi') && this.stepIndex % 4 === 0) {
        this.triggerTablaPulse(now, 123.47);
      }

      if ((this.stage === 'varmala' || this.stage === 'vivah') && this.stepIndex % 6 === 0) {
        this.triggerPluck(freq * 2, now + 0.04, 0.065, 1.85);
      }

      this.stepIndex += 1;
    }

    this.schedulerTimer = window.setTimeout(() => {
      this.scheduleNextTick();
    }, intervalMs);
  }

  private triggerPluck(freq: number, startTime: number, peakGain: number, duration: number): void {
    if (!this.ctx || !this.masterGain || !this.delayNode) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2.002, startTime);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, startTime);
    filter.frequency.exponentialRampToValueAtTime(650, startTime + duration);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.28;

    osc1.connect(filter);
    osc2.connect(overtoneGain);
    overtoneGain.connect(filter);

    filter.connect(env);
    env.connect(this.masterGain);
    env.connect(this.delayNode);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  private triggerTablaPulse(startTime: number, baseFreq: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * 1.4, startTime);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.65, startTime + 0.14);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, startTime);
    env.gain.linearRampToValueAtTime(0.18, startTime + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.22);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + 0.25);
  }

  public dispose(): void {
    if (this.schedulerTimer !== null) {
      window.clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.isStarted = false;
  }
}
