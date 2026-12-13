// Procedural sound (Web Audio) - no audio files needed. Starts after the first user gesture.
class AudioSys {
  constructor() { this.ctx = null; this.enabled = true; this.volume = 0.7; this.engineOn = false; this.ambOn = false; }
  init() {
    if (this.ctx) { this.ctx.resume && this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination); this.apply();
      const len = this.ctx.sampleRate * 2; this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      // engine hum
      this.eng = this.ctx.createOscillator(); this.eng.type = 'sine';
      this.engLP = this.ctx.createBiquadFilter(); this.engLP.type = 'lowpass'; this.engLP.frequency.value = 150;
      this.engGain = this.ctx.createGain(); this.engGain.gain.value = 0;
      this.eng.connect(this.engLP).connect(this.engGain).connect(this.master); this.eng.start();
      // city ambience: filtered noise + random far horns
      const src = this.ctx.createBufferSource(); src.buffer = this.noise; src.loop = true;
      const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.6;
      this.ambGain = this.ctx.createGain(); this.ambGain.gain.value = 0;
      src.connect(bp).connect(this.ambGain).connect(this.master); src.start();
      this.ambTimer = setInterval(() => { if (this.ambOn && Math.random() < 0.10) this.horn(0.045 + Math.random() * 0.025, 0.14); }, 9000);
    } catch (e) { this.ctx = null; }
  }
  apply() { if (this.master) this.master.gain.value = this.enabled ? this.volume : 0; }
  setEnabled(v) { this.enabled = v; this.apply(); }
  setVolume(v) { this.volume = v; this.apply(); }
  ambience(on) { this.ambOn = on; if (this.ambGain) this.ambGain.gain.value = on ? 0.018 : 0; }
  engine(on) { this.engineOn = on; if (!on && this.engGain) this.engGain.gain.value = 0; }
  setEngine(ratio, load) {
    if (!this.ctx || !this.engineOn) return;
    this.eng.frequency.setTargetAtTime(30 + ratio * 28, this.ctx.currentTime, 0.28); this.engLP.frequency.setTargetAtTime(85 + ratio * 95, this.ctx.currentTime, 0.3);
    this.engGain.gain.setTargetAtTime(0.0015 + 0.0035 * Math.min(1, ratio + load * 0.2), this.ctx.currentTime, 0.32);
  }
  tone(f, dur, type = 'square', vol = 0.12, slide = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.linearRampToValueAtTime(f + slide, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  horn(vol = 0.5, dur = 0.28) { this.tone(360, dur, 'triangle', 0.065 * vol); this.tone(445, dur, 'sine', 0.045 * vol); }
  crash() {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    const s = this.ctx.createBufferSource(); s.buffer = this.noise; const g = this.ctx.createGain();
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
    g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    s.connect(f).connect(g).connect(this.master); s.start(t); s.stop(t + 0.4); this.tone(90, 0.25, 'sine', 0.2, -40);
  }
  coin() { this.tone(880, 0.12, 'triangle', 0.12); setTimeout(() => this.tone(1320, 0.18, 'triangle', 0.12), 90); }
  click() { this.tone(660, 0.05, 'triangle', 0.07); }
  warn() { this.tone(300, 0.15, 'sawtooth', 0.08); }
  whistle() { this.tone(2200, 0.18, 'sine', 0.1, 300); }
}
export const audio = new AudioSys();
