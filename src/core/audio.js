// Procedural sound (Web Audio) - no audio files. Starts after the first user gesture.
// Electric rickshaw: a soft motor whine + road hum (quiet on purpose). City: crowd murmur, bells, hawkers, far horns.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
class AudioSys {
  constructor() { this.ctx = null; this.enabled = true; this.volume = 0.7; this.engineOn = false; this.ambOn = false; this.crowd = 0.3; this.rainK = 0; }
  init() {
    if (this.ctx) { this.ctx.resume && this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      const c = (this.ctx = new AC());
      this.master = c.createGain(); this.master.connect(c.destination); this.apply();
      const len = c.sampleRate * 2; this.noise = c.createBuffer(1, len, c.sampleRate);
      const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const loopNoise = () => { const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true; s.start(); return s; };
      // motor whine (soft triangle) + road/tyre hum
      this.eng = c.createOscillator(); this.eng.type = 'triangle'; this.eng.frequency.value = 120;
      this.engLP = c.createBiquadFilter(); this.engLP.type = 'lowpass'; this.engLP.frequency.value = 700;
      this.engGain = c.createGain(); this.engGain.gain.value = 0; this.eng.connect(this.engLP).connect(this.engGain).connect(this.master); this.eng.start();
      this.road = loopNoise(); const rbp = c.createBiquadFilter(); rbp.type = 'lowpass'; rbp.frequency.value = 380;
      this.roadGain = c.createGain(); this.roadGain.gain.value = 0; this.road.connect(rbp).connect(this.roadGain).connect(this.master);
      // city bed: low rumble + crowd murmur (band-passed noise, amplitude-modulated like babble)
      this.rumble = loopNoise(); const rl = c.createBiquadFilter(); rl.type = 'lowpass'; rl.frequency.value = 220;
      this.ambGain = c.createGain(); this.ambGain.gain.value = 0; this.rumble.connect(rl).connect(this.ambGain).connect(this.master);
      this.murmur = loopNoise(); const mb = c.createBiquadFilter(); mb.type = 'bandpass'; mb.frequency.value = 900; mb.Q.value = 0.9;
      this.murGain = c.createGain(); this.murGain.gain.value = 0; this.murmur.connect(mb).connect(this.murGain).connect(this.master);
      for (const [f, depth] of [[3.1, 0.5], [5.3, 0.35], [1.3, 0.4]]) { const l = c.createOscillator(); l.frequency.value = f; const g = c.createGain(); g.gain.value = depth * 0.02; l.connect(g).connect(this.murGain.gain); l.start(); }
      // rain
      this.rainN = loopNoise(); const rh = c.createBiquadFilter(); rh.type = 'highpass'; rh.frequency.value = 2200;
      this.rainGain = c.createGain(); this.rainGain.gain.value = 0; this.rainN.connect(rh).connect(this.rainGain).connect(this.master);
      this.schedule();
    } catch (e) { this.ctx = null; }
  }
  apply() { if (this.master) this.master.gain.value = this.enabled ? this.volume : 0; }
  setEnabled(v) { this.enabled = v; this.apply(); }
  setVolume(v) { this.volume = v; this.apply(); }
  ambience(on) { this.ambOn = on; this.updAmb(); }
  setCrowd(k) { this.crowd = clamp(k, 0, 1); this.updAmb(); }
  updAmb() { if (!this.ctx) return; const t = this.ctx.currentTime; this.ambGain.gain.setTargetAtTime(this.ambOn ? 0.05 : 0, t, 0.3); this.murGain.gain.setTargetAtTime(this.ambOn ? 0.03 + 0.1 * this.crowd : 0, t, 0.4); }
  rain(k) { this.rainK = k; if (this.ctx) this.rainGain.gain.setTargetAtTime(this.ambOn ? 0.1 * k : 0, this.ctx.currentTime, 0.4); }
  engine(on) { this.engineOn = on; if (!on && this.engGain) { this.engGain.gain.value = 0; this.roadGain.gain.value = 0; } }
  setEngine(ratio, load) {
    if (!this.ctx || !this.engineOn) return;
    this.eng.frequency.value = 95 + ratio * 240; this.engLP.frequency.value = 500 + ratio * 900;
    this.engGain.gain.value = ratio > 0.02 ? 0.008 + 0.022 * ratio + 0.01 * load : 0; // soft, EV-like
    this.roadGain.gain.value = 0.012 + 0.05 * ratio;
  }
  /** random city life: rickshaw bells, hawkers, distant horns. Busier when the crowd is bigger. */
  schedule() {
    const tick = () => {
      if (this.ctx && this.ambOn && this.enabled) { const r = Math.random(); if (r < 0.35) this.bell(0.5); else if (r < 0.6) this.hawker(); else if (r < 0.85) this.honkAt(30 + Math.random() * 60, Math.random() < 0.3 ? 'bus' : 'car'); }
      setTimeout(tick, (1800 + Math.random() * 3200) * (1.5 - this.crowd));
    }; setTimeout(tick, 2500);
  }
  tone(f, dur, type = 'square', vol = 0.12, slide = 0, delay = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.linearRampToValueAtTime(f + slide, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  horn(vol = 0.5, dur = 0.35) { this.tone(420, dur, 'square', 0.1 * vol); this.tone(530, dur, 'square', 0.08 * vol); }
  /** a horn heard from `dist` metres away (quieter when far). */
  honkAt(dist, kind = 'car') {
    const v = clamp(1 - dist / 90, 0, 1); if (v <= 0.02) return; const f = kind === 'bus' ? 190 : kind === 'bike' ? 700 : 400 + Math.random() * 60;
    this.tone(f, 0.28 + Math.random() * 0.2, 'sawtooth', 0.09 * v); this.tone(f * 1.26, 0.3, 'square', 0.05 * v);
  }
  bell(vol = 0.5) { for (let i = 0; i < 3; i++) { this.tone(2350, 0.18, 'sine', 0.07 * vol, 0, i * 0.17); this.tone(3120, 0.16, 'sine', 0.04 * vol, 0, i * 0.17); } }
  hawker() { // sung "ooo-aaah" call through a vowel-like band-pass
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), bp = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(150 + Math.random() * 60, t); o.frequency.linearRampToValueAtTime(210 + Math.random() * 40, t + 0.5);
    bp.type = 'bandpass'; bp.Q.value = 6; bp.frequency.setValueAtTime(500, t); bp.frequency.linearRampToValueAtTime(950, t + 0.55);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.06 * (0.4 + this.crowd), t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    o.connect(bp).connect(g).connect(this.master); o.start(t); o.stop(t + 0.75);
  }
  crash() {
    if (!this.ctx) return; const t = this.ctx.currentTime, s = this.ctx.createBufferSource(); s.buffer = this.noise; const g = this.ctx.createGain();
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
    g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    s.connect(f).connect(g).connect(this.master); s.start(t); s.stop(t + 0.4); this.tone(90, 0.25, 'sine', 0.2, -40);
  }
  thunder() { if (!this.ctx) return; const t = this.ctx.currentTime, s = this.ctx.createBufferSource(); s.buffer = this.noise; const g = this.ctx.createGain(), f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.4, t + 0.2); g.gain.exponentialRampToValueAtTime(0.001, t + 2.2); s.connect(f).connect(g).connect(this.master); s.start(t); s.stop(t + 2.3); }
  siren(n = 6) { for (let i = 0; i < n; i++) this.tone(i % 2 ? 960 : 720, 0.35, 'sine', 0.07, 0, i * 0.38); }
  radio() { this.tone(1500, 0.08, 'square', 0.05); this.tone(1100, 0.12, 'square', 0.05, 0, 0.1); }
  coin() { this.tone(880, 0.12, 'triangle', 0.12); this.tone(1320, 0.18, 'triangle', 0.12, 0, 0.09); }
  click() { this.tone(660, 0.05, 'triangle', 0.07); }
  warn() { this.tone(300, 0.15, 'sawtooth', 0.08); }
  whistle() { this.tone(2200, 0.18, 'sine', 0.1, 300); }
}
export const audio = new AudioSys();
