/**
 * Gentle Web Audio soundtrack + tactile chime feedback,
 * with optional custom MP3 track support from config.js.
 */
export class BirthdayAudio {
  constructor(customTrackUrl = "") {
    this.customTrackUrl = customTrackUrl;
    this.ctx = null;
    this.masterGain = null;
    this.delayNode = null;
    this.mediaEl = null;
    this.isMuted = false;
    this.isStarted = false;
    this.loopTimer = null;
    this.stepIndex = 0;

    // Dreamy warm progression in F major / D minor 7 (music-box + felt-piano feel)
    this.progression = [
      { bass: 174.61, notes: [349.23, 440.0, 523.25, 659.25, 523.25, 440.0] }, // Fmaj7
      { bass: 146.83, notes: [293.66, 349.23, 440.0, 523.25, 440.0, 349.23] }, // Dm7
      { bass: 116.54, notes: [233.08, 349.23, 440.0, 587.33, 440.0, 349.23] }, // Bbmaj7
      { bass: 130.81, notes: [261.63, 329.63, 392.0, 523.25, 440.0, 392.0] }, // C6/9
    ];
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : 0.42;

    // Warm soft echo for music-box intimacy
    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.34;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.28;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1800;

    this.delayNode.connect(filter);
    filter.connect(feedback);
    feedback.connect(this.delayNode);
    filter.connect(this.masterGain);

    this.masterGain.connect(this.ctx.destination);
    return this.ctx;
  }

  async start() {
    if (this.isStarted) {
      if (this.ctx && this.ctx.state === "suspended") {
        await this.ctx.resume().catch(() => {});
      }
      return;
    }
    this.isStarted = true;

    if (this.customTrackUrl) {
      this.mediaEl = new Audio(this.customTrackUrl);
      this.mediaEl.loop = true;
      this.mediaEl.volume = this.isMuted ? 0 : 0.55;
      try {
        await this.mediaEl.play();
        return;
      } catch {
        // Fall back to synthesized music box if custom URL fails or is blocked
        this.mediaEl = null;
      }
    }

    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      await ctx.resume().catch(() => {});
    }
    this.scheduleNextPhrase();
  }

  scheduleNextPhrase() {
    if (!this.ctx || this.loopTimer !== null) return;
    const playBar = () => {
      if (!this.ctx || this.isMuted) return;
      const chord = this.progression[this.stepIndex % this.progression.length];
      this.stepIndex += 1;
      const now = this.ctx.currentTime;

      // Soft warm bass pad
      this.playWarmNote(chord.bass, now, 3.3, 0.085, "sine");
      // Gentle arpeggiated music-box notes
      chord.notes.forEach((freq, idx) => {
        this.playWarmNote(freq, now + idx * 0.52, 1.35, 0.06, "triangle");
      });
    };

    playBar();
    this.loopTimer = window.setInterval(playBar, 3200);
  }

  playWarmNote(freq, startTime, duration, peakGain, type = "sine") {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    if (this.delayNode) {
      gain.connect(this.delayNode);
    }

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  playTap(digitIndex = 0) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0];
    const freq = scale[digitIndex % scale.length];
    this.playWarmNote(freq, ctx.currentTime, 0.28, 0.07, "sine");
  }

  playBloomChime() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    [349.23, 440.0, 523.25, 659.25, 783.99].forEach((freq, i) => {
      this.playWarmNote(freq, now + i * 0.09, 1.4, 0.065, "triangle");
    });
  }

  playErrorChime() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playWarmNote(246.94, now, 0.22, 0.06, "sine");
    this.playWarmNote(220.0, now + 0.12, 0.3, 0.05, "sine");
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.mediaEl) {
      this.mediaEl.volume = this.isMuted ? 0 : 0.55;
      if (!this.isMuted && this.mediaEl.paused) {
        this.mediaEl.play().catch(() => {});
      }
    }
    if (this.masterGain && this.ctx) {
      const target = this.isMuted ? 0 : 0.42;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06);
    }
    return this.isMuted;
  }
}
