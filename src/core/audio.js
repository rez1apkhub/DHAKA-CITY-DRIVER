import {MUSIC_TRACKS,ORIGINAL_TRACK,NORMAL_TRACKS236,nextMusicIndex,musicGain} from './music47.js';
import {sirenLevel} from './urban46.js';
import {bengaliVoice69} from './driveAudio.js';
import { hornProfile } from './streetLife.js';
// Layered Dhaka street soundscape using Web Audio.
// Attempt music immediately; user gesture retries when browser autoplay is blocked.
export class AudioSys {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.volume = 0.7;
    this.cityVolume = 0.72;
    this.motorVolume = 0.22;
    this.engineOn = false;
    this.musicEnabled=true; this.musicVolume=.35; this.musicOn=true; this.musicIndex=0;this.normalIndex236=0; this.musicMode='original';this.musicFailures=0;this.radioReturn='original';this.radioIndex=0;this.turboMusic=false;this.normalPosition=0;this.turboPosition=0;
    this.ambOn = false;
    this.eventTimer = null;
    this.nextEvent = 0;
  }

  init() {
    if (this.ctx) { this.ctx.resume?.().catch(()=>{}); this.applyBuses(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.apply();

      const len = Math.floor(this.ctx.sampleRate * 3);
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      // Brown-ish noise: softer low-frequency city/road texture, not a constant hiss.
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.035 * white) / 1.035;
        data[i] = last * 3.5;
      }

      // Quiet, low electric motor note. The previous brighter "shoooo" quality is removed.
      this.eng = this.ctx.createOscillator();
      this.eng.type = 'sine';
      this.engLP = this.ctx.createBiquadFilter();
      this.engLP.type = 'lowpass';
      this.engLP.frequency.value = 95;
      this.engGain = this.ctx.createGain();
      this.engGain.gain.value = 0;
      this.eng.connect(this.engLP).connect(this.engGain).connect(this.master);
      this.eng.start();

      // Separate city ambience bus.
      this.cityBus = this.ctx.createGain();
      this.cityBus.gain.value = 0;
      this.cityBus.connect(this.master);

      // Very soft low road bed, with no continuous mid/high-frequency hiss.
      const bed = this.ctx.createBufferSource();
      bed.buffer = this.noise;
      bed.loop = true;
      const bedLP = this.ctx.createBiquadFilter();
      bedLP.type = 'lowpass';
      bedLP.frequency.value = 190;
      const bedGain = this.ctx.createGain();
      bedGain.gain.value = 0.12;
      bed.connect(bedLP).connect(bedGain).connect(this.cityBus);
      bed.start();
      this.roadBed = bedGain;

      this.eventTimer = setInterval(() => {
        if (!this.ambOn || !this.ctx || this.ctx.state !== 'running') return;
        this.cityEvent();
      }, 550);

      this.musicBus=this.ctx.createGain(); this.musicBus.gain.value=0; this.musicBus.connect(this.master);
      this.musicTrack=new Audio();
      this.musicTrack.preload='auto';this.musicTrack.addEventListener('ended',()=>{if(this.musicMode!=='local')this.nextMusic();});
      this.musicTrack.addEventListener('loadedmetadata',()=>{if(this.pendingMusicSeek!=null){try{this.musicTrack.currentTime=this.pendingMusicSeek;}catch(_){}this.pendingMusicSeek=null;}});
      this.musicTrack.addEventListener('playing',()=>{this.musicFailures=0;this.updateMusicLabel();});
      this.musicTrack.addEventListener('error',()=>{if(this.musicMode!=='local'&&++this.musicFailures<(this.musicMode==='playlist'?MUSIC_TRACKS.length:NORMAL_TRACKS236.length))this.nextMusic(false);else if(this.musicMode!=='original')this.setMusicMode('original');else this.musicOn=false;});
      this.musicSource=this.ctx.createMediaElementSource(this.musicTrack);this.musicSource.connect(this.musicBus);this.loadMusic();

      this.ambience(this.ambOn); this.applyBuses();
    } catch (e) {
      console.warn('Audio initialization failed', e);
      this.ctx = null;
    }
  }

  apply() {
    if (this.master) this.master.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.08);
    this.applyBuses();
  }

  applyBuses() {
    if (!this.ctx) return;
    if(this.musicTrack){if(this.musicOn&&(this.musicEnabled)&&this.enabled){if(this.musicTrack.paused)this.musicTrack.play().catch(()=>{});}else this.musicTrack.pause();}
    if(this.musicBus)this.musicBus.gain.setTargetAtTime(musicGain(this.musicVolume,{enabled:this.enabled&&(this.musicEnabled),on:this.musicOn,call:this.callActive,siren:this.ctx.currentTime<(this.musicDuckUntil||0)}),this.ctx.currentTime,.08);
    if (this.cityBus) this.cityBus.gain.setTargetAtTime(this.ambOn ? this.cityVolume : 0, this.ctx.currentTime, 0.2);
    if (this.engGain && !this.engineOn) this.engGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12);
  }

  setTurboMusic(active){
    active=!!active;if(active===this.turboMusic)return;
    this.turboMusic=active;
    if(active){
      this.normalPosition=this.musicTrack?.currentTime||0;
      this.radioReturn=this.musicMode;
      this.musicMode='playlist';this.musicIndex=this.radioIndex%MUSIC_TRACKS.length;this.musicFailures=0;
      if(this.musicTrack){this.loadMusic(this.turboPosition||0);}
    }else{
      this.radioIndex=this.musicIndex;this.turboPosition=this.musicTrack?.currentTime||0;
      this.musicMode=this.radioReturn==='local'&&this.localMusicURL?'local':'original';
      if(this.musicTrack){this.loadMusic(this.normalPosition||0);}
    }
  }
  isRadioOn(){return this.musicMode==='playlist';}
  toggleRadio(){return this.turboMusic;}
  stopRadio(){if(this.isRadioOn())this.toggleRadio();}
  currentMusic(){return this.musicMode==='local'?{title:this.localMusicName||'Local audio'}:this.musicMode==='original'?NORMAL_TRACKS236[this.normalIndex236%NORMAL_TRACKS236.length]:MUSIC_TRACKS[this.musicIndex%MUSIC_TRACKS.length];}
  updateMusicLabel(){const e=typeof document!=='undefined'?document.querySelector?.('#now-playing47'):null;if(e)e.textContent=this.currentMusic().title;}
  loadMusic(position=0){if(!this.musicTrack)return;this.pendingMusicSeek=position;this.musicTrack.pause();this.musicTrack.loop=this.musicMode==='local'||this.musicMode==='playlist'&&this.turboMusic;this.musicTrack.volume=this.musicMode==='original'&&this.normalIndex236===0?.62:1;this.musicTrack.src=this.musicMode==='local'?this.localMusicURL:new URL(this.currentMusic().file,document.baseURI).href;try{this.musicTrack.currentTime=position;}catch(_){}this.updateMusicLabel();this.applyBuses();}
  setMusicMode(mode){if(this.localMusicURL){URL.revokeObjectURL(this.localMusicURL);this.localMusicURL=null;}this.musicMode=mode==='playlist'&&this.turboMusic?'playlist':'original';this.musicIndex=0;this.normalIndex236=0;this.musicFailures=0;if(!this.musicTrack)this.init();else this.loadMusic();}
  stageMusic243(seed){if(this.musicMode!=='original'||this.turboMusic)return;const slot=Math.abs(Math.floor(seed||0))%NORMAL_TRACKS236.length;if(slot===this.normalIndex236)return;this.normalIndex236=slot;this.normalPosition=0;this.loadMusic();}
  nextMusic(reset=true){if(this.musicMode==='local')return;if(reset)this.musicFailures=0;if(this.musicMode==='playlist'){this.turboPosition=0;this.musicIndex=nextMusicIndex(this.musicIndex);}else{this.normalPosition=0;this.normalIndex236=nextMusicIndex(this.normalIndex236,NORMAL_TRACKS236);}this.loadMusic();}
  setLocalMusic(file){if(!file){this.setMusicMode('original');return;}if(!this.musicTrack)this.init();if(!this.musicTrack)return;if(this.localMusicURL)URL.revokeObjectURL(this.localMusicURL);this.localMusicURL=URL.createObjectURL(file);this.localMusicName=file.name;this.musicMode='local';this.loadMusic();}
  duckForSiren(){if(!this.ctx)return;this.musicDuckUntil=this.ctx.currentTime+.65;this.applyBuses();clearTimeout(this.musicDuckTimer);this.musicDuckTimer=setTimeout(()=>{this.musicDuckUntil=0;this.applyBuses();},720);}

  music(on){this.musicOn=!!on;this.applyBuses();}
  setMusicEnabled(v){this.musicEnabled=!!v;this.applyBuses();}
  setMusicVolume(v){this.musicVolume=Math.max(0,Math.min(1,Number(v)||0));this.applyBuses();}
  stopCall(){this.callToken69=(this.callToken69||0)+1;clearTimeout(this.callTimer69);if(this.callActive)window.speechSynthesis?.cancel();this.callActive=false;this.applyBuses();}
  setEnabled(v) { this.enabled = !!v; if(!v)this.stopCall(); this.apply(); }
  setVolume(v) { this.volume = Math.max(0, Math.min(1, Number(v) || 0)); this.apply(); }
  setCityVolume(v) { this.cityVolume = Math.max(0, Math.min(1, Number(v) || 0)); this.applyBuses(); }
  setMotorVolume(v) { this.motorVolume = Math.max(0, Math.min(1, Number(v) || 0)); }

  ambience(on) {
    this.ambOn = !!on;
    if (this.cityBus && this.ctx) this.cityBus.gain.setTargetAtTime(on ? this.cityVolume : 0, this.ctx.currentTime, 0.25);
  }

  engine(on) {
    this.engineOn = !!on;
    if (!on && this.engGain && this.ctx) this.engGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12);
  }

  setEngine(ratio, load) {
    if (!this.ctx || !this.engineOn) return;
    const t = this.ctx.currentTime;
    const r = Math.max(0, Math.min(1, ratio || 0));
    this.eng.frequency.setTargetAtTime(25 + r * 17, t, 0.35);
    this.engLP.frequency.setTargetAtTime(70 + r * 45, t, 0.35);
    const target = (0.00045 + 0.00085 * Math.min(1, r + (load || 0) * 0.12)) * this.motorVolume;
    this.engGain.gain.setTargetAtTime(target, t, 0.4);
  }

  // One-shot sound with a gentle envelope and optional stereo position.
  tone(f, dur, type = 'sine', vol = 0.08, slide = 0, destination = null, pan = 0) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const p = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.linearRampToValueAtTime(Math.max(30, f + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0001, vol), t + Math.min(0.035, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    if (p) { p.pan.value = pan; g.connect(p).connect(destination || this.master); }
    else g.connect(destination || this.master);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  emergencySiren(distance=Infinity,pan=0){
    const level=sirenLevel(distance);
    if(!this.ctx||!this.enabled||!this.ambOn||level<=0)return;
    const t=this.ctx.currentTime;if(t<(this.nextSiren??0))return;
    this.nextSiren=t+.43;this.duckForSiren();this.sirenHigh=!this.sirenHigh;
    this.tone(this.sirenHigh?720:1350,.46,'triangle',level,this.sirenHigh?630:-630,this.master,pan);
  }

  noiseBurst(duration, volume, filterType, frequency, q = 0.7, pan = 0, destination = null) {
    if (!this.ctx || !this.noise) return;
    const t = this.ctx.currentTime;
    const s = this.ctx.createBufferSource();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    s.buffer = this.noise;
    f.type = filterType;
    f.frequency.setValueAtTime(frequency, t);
    f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(volume, t + Math.min(0.18, duration * 0.3));
    g.gain.setTargetAtTime(0.0001, t + duration * 0.55, Math.max(0.04, duration * 0.12));
    s.connect(f).connect(g);
    if (this.ctx.createStereoPanner) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = pan;
      g.connect(p).connect(destination || this.cityBus);
    } else g.connect(destination || this.cityBus);
    s.start(t);
    s.stop(t + duration + 0.15);
  }

  passengerCall(profile,distance,index=0) {
    const synth=window.speechSynthesis;
    if(!this.enabled || !this.ambOn || !synth || !window.SpeechSynthesisUtterance || this.callActive || synth.speaking || synth.pending) return false;
    const voice=bengaliVoice69(synth.getVoices(),index);
    if(!voice)return false; // text call remains visible when Bengali TTS is unavailable
    const u=new window.SpeechSynthesisUtterance(profile.line);u.lang=voice.lang;u.voice=voice;
    u.volume=Math.min(1,this.volume*1.65)*profile.volume;u.rate=profile.rate;u.pitch=profile.pitch;
    const token=this.callToken69=(this.callToken69||0)+1;
    const finish=()=>{if(token!==this.callToken69)return;clearTimeout(this.callTimer69);this.callActive=false;this.applyBuses();};
    u.onend=u.onerror=finish;
    this.callActive=true;this.applyBuses();
    // A failed synthesis callback must never leave the soundtrack ducked indefinitely.
    this.callTimer69=setTimeout(()=>{if(token===this.callToken69)this.stopCall();},4200);
    try{synth.speak(u);return true;}catch(_){finish();return false;}
  }
  vehicleHorn(kind,distance,pan) {
    if(!this.ambOn || !this.enabled)return;
    const h=hornProfile(kind,distance);if(h.volume<=0)return;
    this.tone(h.f,h.duration,'triangle',h.volume,0,this.cityBus,pan);
    this.tone(h.f*1.25,h.duration*.9,'sine',h.volume*.65,0,this.cityBus,pan);
  }
  distantHorn() {
    const pan = Math.random() * 1.6 - 0.8;
    const base = [285, 330, 390, 440][Math.floor(Math.random() * 4)];
    const dur = 0.16 + Math.random() * 0.34;
    const vol = 0.018 + Math.random() * 0.018;
    this.tone(base, dur, 'triangle', vol, Math.random() > 0.5 ? 12 : -8, this.cityBus, pan);
    if (Math.random() > 0.55) this.tone(base * 1.22, dur * 0.8, 'sine', vol * 0.55, 0, this.cityBus, pan);
  }

  passingTraffic() {
    const pan = Math.random() * 1.8 - 0.9;
    const duration = 1.8 + Math.random() * 2.6;
    const t = this.ctx.currentTime;
    const s = this.ctx.createBufferSource();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    const p = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    s.buffer = this.noise;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(150, t);
    f.frequency.linearRampToValueAtTime(520, t + duration * 0.45);
    f.frequency.linearRampToValueAtTime(130, t + duration);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.028 + Math.random() * 0.012, t + duration * 0.45);
    g.gain.setTargetAtTime(0.0001, t + duration * 0.55, duration * 0.12);
    s.connect(f).connect(g);
    if (p) { p.pan.value = pan; g.connect(p).connect(this.cityBus); }
    else g.connect(this.cityBus);
    s.start(t);
    s.stop(t + duration + 0.2);
  }

  crowdMurmur() {
    // Short, distant human-crowd texture: soft formant-like vowel tones + breathy noise.
    const pan = Math.random() * 1.8 - 0.9;
    const dur = 0.45 + Math.random() * 0.85;
    const fundamental = 115 + Math.random() * 75;
    const vol = 0.032 + Math.random() * 0.018;
    this.tone(fundamental, dur, 'triangle', vol, Math.random() * 12 - 6, this.cityBus, pan);
    this.tone(fundamental * (2.7 + Math.random() * 0.5), dur * 0.8, 'sine', vol * 0.45, 0, this.cityBus, pan);
    this.noiseBurst(dur, 0.004, 'bandpass', 850 + Math.random() * 700, 0.45, pan, this.cityBus);
  }

  rickshawBell() {
    const pan = Math.random() * 1.8 - 0.9;
    this.tone(1480, 0.16, 'sine', 0.025, 0, this.cityBus, pan);
    this.tone(1960, 0.22, 'sine', 0.018, 0, this.cityBus, pan);
  }

  cityEvent() {
    if (!this.ctx || !this.ambOn || Math.random() > 0.86) return;
    const r = Math.random();
    if (r < 0.25) this.passingTraffic();
    else if (r < 0.58) { this.crowdMurmur(); this.crowdMurmur(); }
    else if (r < 0.82) this.distantHorn();
    else if (r < 0.93) this.rickshawBell();
    else this.noiseBurst(0.7 + Math.random() * 0.5, 0.007, 'bandpass', 1250, 0.55, Math.random() * 1.8 - 0.9);
  }

  setHorn(on,tier="rickshaw") {
    if (!on) {
      if(this.heldHorn){const h=this.heldHorn;this.heldHorn=null;const t=this.ctx.currentTime;h.gain.gain.setTargetAtTime(0,t,.025);h.oscs.forEach(o=>o.stop(t+.15));} return;
    }
    if(this.heldHorn || !this.ctx || !this.master) return;
    if(this.ctx.state==='suspended') this.ctx.resume().catch(()=>{});
    const t=this.ctx.currentTime, gain=this.ctx.createGain(), filter=this.ctx.createBiquadFilter();
    const small=tier!=="car";filter.type='bandpass';filter.frequency.value=small?1750:850;filter.Q.value=small?.8:.65;gain.gain.value=0;filter.connect(gain).connect(this.master);
    const oscs=(small?[680,940]:[385,465]).map((f,i)=>{const o=this.ctx.createOscillator();o.type=small&&i===0?'square':'sawtooth';o.frequency.value=f;o.connect(filter);o.start();return o;});
    gain.gain.setTargetAtTime(small?.18:.24,t,.018);this.heldHorn={gain,oscs};
    oscs[0].onended=()=>{filter.disconnect();gain.disconnect();};
  }

  horn(vol = 1, dur = 0.28) {
    // Clear, layered two-tone road horn; resume a suspended context on the user's press.
    if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
    this.tone(410, dur, 'sawtooth', 0.19 * vol);
    this.tone(500, dur, 'square', 0.12 * vol);
    this.tone(615, dur * 0.72, 'triangle', 0.045 * vol);
  }

  crash() {
    if (!this.ctx) return;
    this.noiseBurst(0.32, 0.12, 'lowpass', 520, 0.8, 0, this.master);
    this.tone(90, 0.25, 'sine', 0.12, -40);
  }

  coin() {
    this.tone(880, 0.12, 'triangle', 0.12);
    setTimeout(() => this.tone(1320, 0.18, 'triangle', 0.12), 90);
  }
  click() { this.tone(660, 0.05, 'triangle', 0.07); }
  warn() { this.tone(300, 0.15, 'sawtooth', 0.08); }
  whistle() { this.tone(2200, 0.18, 'sine', 0.1, 300); }
}
export const audio = new AudioSys();
