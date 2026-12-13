// Pure WebAudio synthesized sound effects, generative looping music and ambience. No files.
// Design rules: every audible envelope starts and ends at 0 with short ramps (no clicks),
// sine/triangle tones through gentle lowpass filters, rate-limited rapid sounds, master headroom.
const PENTA = [0, 2, 4, 7, 9]; // major pentatonic degrees
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

// Chord roots (midi) per bar for three 8-bar sections (C major area)
const SECTIONS = [
  { chords: [48, 53, 45, 55, 48, 53, 55, 48], mel: [0, 2, 4, 2, 7, 4, 2, 0] },   // A: I IV vi V
  { chords: [53, 48, 53, 55, 45, 53, 50, 55], mel: [4, 7, 9, 7, 4, 2, 4, 7] },   // B: lifts
  { chords: [45, 52, 53, 48, 45, 50, 55, 55], mel: [9, 7, 4, 7, 2, 4, 2, 0] },   // C: minor-ish color
];
const ORDER = [0, 1, 0, 2];
// Sparse rhythm templates (16 steps per bar): 1 = note
const RHY = [
  [1,0,0,0, 0,0,1,0, 1,0,0,0, 0,0,0,0],
  [1,0,0,0, 1,0,0,0, 0,0,1,0, 0,0,0,0],
  [1,0,0,0, 0,0,1,0, 0,0,0,0, 1,0,0,0],
  [0,0,1,0, 0,0,0,0, 1,0,0,0, 0,0,0,0],
];
const THEMES = {
  normal: { bpm: 88, tr: 0, lp: 2600, bells: false },
  winter: { bpm: 80, tr: 0, lp: 3000, bells: true },
  autumn: { bpm: 84, tr: -2, lp: 1700, bells: false },
};
const SFX_VOL = 0.55, MUS_VOL = 0.13, AMB_VOL = 0.6;
// minimum seconds between repeats of the same sound
const GAPS = { pop: 1 / 14, coin: 1 / 12, step: 0.25, tap: 0.05, tick: 0.045, tip: 0.07, cash: 0.12, drop: 0.06,
  buzz: 0.5, thunder: 2, whoosh_cam: 0.4, reward: 0.5, levelup: 0.5, unlock: 0.4, moo: 0.4, baa: 0.4, cluck: 0.3 };

export class Audio {
  constructor() {
    this.ctx = null; this.soundOn = true; this.musicOn = true;
    this._last = {}; this._voices = 0; this._timer = null; this._noise = null; this._stopT = null;
    this._step = 0; this._next = 0; this._seed = 1;
    this.theme = 'normal'; this._amb = { rain: 0, night: 0 }; this._ambTimer = null;
    this._nextBird = 0; this._nextCricket = 0;
  }

  init() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const c = this.ctx = new AC();
        this.comp = c.createDynamicsCompressor();
        this.comp.threshold.value = -20; this.comp.knee.value = 14; this.comp.ratio.value = 4;
        this.comp.attack.value = 0.005; this.comp.release.value = 0.25;
        // final soft lowpass removes any remaining harshness
        this.tone = c.createBiquadFilter(); this.tone.type = 'lowpass'; this.tone.frequency.value = 9000; this.tone.Q.value = 0.5;
        this.master = c.createGain(); this.master.gain.value = 0.7;
        this.comp.connect(this.tone); this.tone.connect(this.master); this.master.connect(c.destination);
        this.sfx = c.createGain(); this.sfx.gain.value = this.soundOn ? SFX_VOL : 0; this.sfx.connect(this.comp);
        this.mus = c.createGain(); this.mus.gain.value = 0;
        this.musLP = c.createBiquadFilter(); this.musLP.type = 'lowpass'; this.musLP.frequency.value = THEMES[this.theme].lp;
        this.mus.connect(this.musLP); this.musLP.connect(this.comp);
        this.amb = c.createGain(); this.amb.gain.value = this.soundOn ? AMB_VOL : 0; this.amb.connect(this.comp);
        const len = c.sampleRate * 2, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this._noise = b;
        this._buildAmbience();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      if (this.musicOn) this._startMusic();
    } catch (e) { /* audio unavailable */ }
  }

  setSound(on) {
    this.soundOn = !!on;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.sfx.gain.cancelScheduledValues(t); this.sfx.gain.setTargetAtTime(on ? SFX_VOL : 0, t, 0.05);
    this.amb.gain.cancelScheduledValues(t); this.amb.gain.setTargetAtTime(on ? AMB_VOL : 0, t, 0.4);
  }

  setMusic(on) {
    this.musicOn = !!on;
    if (!this.ctx) return;
    if (on) this._startMusic(); else this._stopMusic();
  }

  setMusicTheme(name) {
    if (!THEMES[name]) name = 'normal';
    this.theme = name;
    if (this.ctx) this.musLP.frequency.setTargetAtTime(THEMES[name].lp, this.ctx.currentTime, 1);
  }

  setAmbience({ rain, night, wind } = {}) {
    const cl = v => Math.max(0, Math.min(1, +v || 0));
    if (rain !== undefined) this._amb.rain = cl(rain);
    if (night !== undefined) this._amb.night = cl(night);
    if (wind !== undefined) this._amb.wind = cl(wind);
    if (this.ctx && this._windG) this._windG.gain.setTargetAtTime((this._amb.wind || 0) * 0.3, this.ctx.currentTime, 1.2);
    if (this.ctx && this._rainG) this._rainG.gain.setTargetAtTime(this._amb.rain * 0.22, this.ctx.currentTime, 0.8);
  }

  // ---------- primitives ----------
  // Click-free envelope: 0 -> linear attack -> exponential decay -> linear to exactly 0.
  _env(g, t, vol, a, dur) {
    const p = g.gain;
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(vol, t + a);
    p.exponentialRampToValueAtTime(Math.max(vol * 0.003, 0.00005), t + dur);
    p.linearRampToValueAtTime(0, t + dur + 0.02);
  }

  _tone(f, t, dur, { type = 'sine', vol = 0.2, a = 0.006, to = 0, out = this.sfx, lp = 4000 } = {}) {
    const c = this.ctx, o = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    fl.type = 'lowpass'; fl.frequency.value = lp; fl.Q.value = 0.4;
    this._env(g, t, vol, a, dur);
    o.connect(fl); fl.connect(g); g.connect(out);
    o.start(t); o.stop(t + dur + 0.05);
    this._voices++; o.onended = () => { this._voices--; g.disconnect(); };
  }

  _noiseHit(t, dur, { vol = 0.1, type = 'bandpass', f = 2000, f2 = 0, Q = 1, out = this.sfx, a = 0.008 } = {}) {
    const c = this.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this._noise; fl.type = type; fl.Q.value = Q; fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    this._env(g, t, vol, a, dur);
    s.connect(fl); fl.connect(g); g.connect(out);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
    this._voices++; s.onended = () => { this._voices--; g.disconnect(); };
  }

  // Soft animal voice: triangle with vibrato through a warm lowpass, sustain shaped by ramps only.
  _voice(t, f0, f1, dur, { type = 'triangle', vol = 0.15, lp = 1200, vib = 0, vibRate = 0 } = {}) {
    const c = this.ctx, o = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = vibRate; lg.gain.value = vib;
      l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05); }
    fl.type = 'lowpass'; fl.frequency.value = lp; fl.Q.value = 1.2;
    const p = g.gain;
    p.setValueAtTime(0, t); p.linearRampToValueAtTime(vol, t + 0.05);
    p.linearRampToValueAtTime(vol * 0.8, t + dur * 0.7); p.linearRampToValueAtTime(0, t + dur);
    o.connect(fl); fl.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + dur + 0.05);
    this._voices++; o.onended = () => { this._voices--; g.disconnect(); };
  }

  // ---------- public ----------
  play(name, opts = {}) {
    if (!this.ctx || !this.soundOn || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const gap = GAPS[name] ?? 0.06;
    if (this._last[name] !== undefined && now - this._last[name] < gap) return;
    if (this._voices > 40) return; // polyphony cap
    this._last[name] = now;
    const t = now + 0.01, T = (f, ...r) => this._tone(f, ...r), N = (...r) => this._noiseHit(...r);
    const n = opts.n || 0;
    switch (name) {
      case 'pop': { const f = 560 * Math.pow(2, Math.min(n, 24) / 24);
        T(f, t, 0.09, { vol: 0.13, a: 0.004, to: f * 1.4, lp: 3000 }); break; }
      case 'drop': T(320, t, 0.12, { vol: 0.16, to: 170, lp: 1500 });
        N(t, 0.06, { vol: 0.025, f: 800, Q: 0.7 }); break;
      case 'coin': { const f = 1568 * Math.pow(2, Math.min(n, 10) / 40);
        T(f, t, 0.08, { type: 'triangle', vol: 0.06, a: 0.003, lp: 5000 });
        T(f * 1.335, t + 0.05, 0.18, { vol: 0.06, a: 0.003, lp: 5000 }); break; }
      case 'tip': T(2093, t, 0.06, { vol: 0.05, a: 0.003 }); T(2637, t + 0.04, 0.12, { vol: 0.045, a: 0.003, lp: 6000 }); break;
      case 'cash': [1319, 1568, 2093, 2637].forEach((f, i) => T(f, t + i * 0.05, 0.25, { type: 'triangle', vol: 0.08, lp: 5000 }));
        N(t, 0.25, { vol: 0.02, type: 'highpass', f: 6000 }); break;
      case 'harvest': N(t, 0.16, { vol: 0.05, f: 2500, f2: 1200, Q: 0.7, a: 0.02 });
        T(660, t + 0.05, 0.18, { type: 'triangle', vol: 0.12, to: 880, lp: 3000 }); break;
      case 'unlock': [0, 4, 7, 12, 16].forEach((s, i) => T(mtof(72 + s), t + i * 0.07, 0.35, { type: 'triangle', vol: 0.1, lp: 3500 }));
        for (let i = 0; i < 5; i++) T(mtof(91 + PENTA[i]), t + 0.38 + i * 0.05, 0.2, { vol: 0.035 }); break;
      case 'levelup': [[60, 0], [64, 0.12], [67, 0.24], [72, 0.36]].forEach(([m, d]) => {
          const L = d === 0.36 ? 0.7 : 0.18;
          T(mtof(m), t + d, L, { type: 'triangle', vol: 0.09, lp: 2500 });
          T(mtof(m + 12), t + d, L, { vol: 0.06 }); });
        T(mtof(48), t + 0.36, 0.7, { type: 'triangle', vol: 0.12, lp: 900 }); break;
      case 'reward': [0, 4, 7, 12].forEach((s, i) => T(mtof(76 + s), t + i * 0.08, 0.3, { type: 'triangle', vol: 0.09, lp: 3500 }));
        T(mtof(64), t + 0.32, 0.6, { type: 'triangle', vol: 0.08, lp: 1500 });
        for (let i = 0; i < 6; i++) T(mtof(96 + PENTA[(i * 2) % 5]), t + 0.34 + i * 0.06, 0.18, { vol: 0.03, lp: 7000 }); break;
      case 'buy': T(784, t, 0.09, { type: 'triangle', vol: 0.11 }); T(1175, t + 0.07, 0.2, { type: 'triangle', vol: 0.11 }); break;
      case 'error': T(330, t, 0.12, { type: 'triangle', vol: 0.12, lp: 1200 }); T(262, t + 0.13, 0.2, { type: 'triangle', vol: 0.12, lp: 1200 }); break;
      case 'sad': T(523, t, 0.18, { vol: 0.1, to: 494, lp: 1800 }); T(440, t + 0.17, 0.18, { vol: 0.1, to: 415, lp: 1800 });
        T(349, t + 0.34, 0.45, { type: 'triangle', vol: 0.09, to: 311, lp: 1200 }); break;
      case 'step': N(t, 0.05, { vol: 0.012, type: 'lowpass', f: 450, Q: 0.5 }); break;
      case 'tap': T(900, t, 0.05, { vol: 0.08, a: 0.003, to: 700 }); break;
      case 'tick': T(1800, t, 0.025, { type: 'triangle', vol: 0.04, a: 0.002, lp: 3500 }); break;
      case 'whoosh': N(t, 0.35, { vol: 0.06, f: 400, f2: 2200, Q: 1.2, a: 0.12 }); break;
      case 'whoosh_cam': N(t, 0.6, { vol: 0.035, type: 'bandpass', f: 300, f2: 1200, Q: 0.8, a: 0.25 }); break;
      case 'happy': T(880, t, 0.1, { vol: 0.1, to: 1320 }); T(1175, t + 0.1, 0.15, { vol: 0.1, to: 1760 }); break;
      case 'truck': [0, 0.2].forEach(d => { T(370, t + d, 0.15, { type: 'triangle', vol: 0.08, lp: 1400 });
          T(466, t + d, 0.15, { type: 'triangle', vol: 0.07, lp: 1400 }); }); break;
      case 'splash': N(t, 0.35, { vol: 0.09, f: 1800, f2: 500, Q: 0.6, a: 0.01 });
        N(t + 0.05, 0.25, { vol: 0.03, type: 'highpass', f: 4000 });
        for (let i = 0; i < 3; i++) T(900 + i * 350, t + 0.08 + i * 0.07, 0.07, { vol: 0.035, to: 1500 + i * 400 }); break;
      case 'buzz': this._voice(t, 210, 200, 0.45, { type: 'sawtooth', vol: 0.035, lp: 600, vib: 12, vibRate: 22 }); break;
      case 'thunder': N(t, 2.2, { vol: 0.1, type: 'lowpass', f: 180, f2: 70, Q: 0.4, a: 0.35 });
        N(t + 0.3, 1.4, { vol: 0.05, type: 'lowpass', f: 260, f2: 90, Q: 0.4, a: 0.2 }); break;
      case 'moo': this._voice(t, 150, 120, 0.6, { vol: 0.14, lp: 700, vib: 4, vibRate: 5 }); break;
      case 'cluck': for (let i = 0; i < 3; i++) this._voice(t + i * 0.09, 850, 600, 0.07, { vol: 0.06, lp: 2000 }); break;
      case 'baa': this._voice(t, 420, 380, 0.45, { vol: 0.1, lp: 1500, vib: 22, vibRate: 12 }); break;
    }
  }

  // ---------- ambience ----------
  _buildAmbience() {
    const c = this.ctx;
    const s = c.createBufferSource(); s.buffer = this._noise; s.loop = true;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 400;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    this._rainG = c.createGain(); this._rainG.gain.value = 0;
    s.connect(hp); hp.connect(lp); lp.connect(this._rainG); this._rainG.connect(this.amb);
    // wind: the same noise through a low filter that slowly sways
    const wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 320; wf.Q.value = 1.2;
    const sway = c.createOscillator(), depth = c.createGain(); sway.frequency.value = 0.17; depth.gain.value = 140; sway.connect(depth); depth.connect(wf.frequency); sway.start();
    this._windG = c.createGain(); this._windG.gain.value = 0; s.connect(wf); wf.connect(this._windG); this._windG.connect(this.amb); s.start();
    this.setAmbience({});
    this._ambTimer = setInterval(() => this._ambTick(), 200);
  }

  _ambTick() {
    const c = this.ctx;
    if (!c || c.state !== 'running' || !this.soundOn) return;
    const t = c.currentTime, { night, rain } = this._amb;
    if (night > 0.05 && t >= this._nextCricket) { // gentle cricket trill: a few soft pulses
      const v = 0.012 * night * (1 - rain * 0.6), f = 4200 + Math.random() * 300;
      for (let i = 0; i < 3; i++) this._tone(f, t + 0.05 + i * 0.06, 0.035, { vol: v, a: 0.008, out: this.amb, lp: 6000 });
      this._nextCricket = t + 0.6 + Math.random() * 1.4;
    }
    if (night < 0.5 && rain < 0.5 && t >= this._nextBird) { // occasional very quiet bird chirp
      if (this._nextBird) {
        const f = 2400 + Math.random() * 1200, k = 2 + Math.floor(Math.random() * 3), v = 0.018 * (1 - night * 2);
        for (let i = 0; i < k; i++) this._tone(f, t + 0.05 + i * 0.11, 0.08, { vol: v, a: 0.01, to: f * (1.2 + Math.random() * 0.3), out: this.amb, lp: 7000 });
      }
      this._nextBird = t + 4 + Math.random() * 8;
    }
  }

  // ---------- music ----------
  _startMusic() {
    if (!this.ctx) return;
    const c = this.ctx;
    if (this._stopT) { clearTimeout(this._stopT); this._stopT = null; }
    this.mus.gain.cancelScheduledValues(c.currentTime);
    this.mus.gain.setTargetAtTime(MUS_VOL, c.currentTime, 0.6);
    if (this._timer) return;
    this._next = c.currentTime + 0.1;
    this._timer = setInterval(() => this._schedule(), 25);
  }

  _stopMusic() {
    if (!this.ctx) return;
    const c = this.ctx;
    this.mus.gain.cancelScheduledValues(c.currentTime);
    this.mus.gain.setTargetAtTime(0, c.currentTime, 0.35); // fade out, keep notes running until silent
    if (this._stopT) clearTimeout(this._stopT);
    this._stopT = setTimeout(() => { this._stopT = null;
      if (!this.musicOn && this._timer) { clearInterval(this._timer); this._timer = null; } }, 2000);
  }

  _rand() { this._seed = (this._seed * 16807) % 2147483647; return this._seed / 2147483647; }

  _schedule() {
    const c = this.ctx, s16 = 60 / THEMES[this.theme].bpm / 4;
    if (this._next < c.currentTime - 0.5) this._next = c.currentTime + 0.05; // tab was asleep
    while (this._next < c.currentTime + 0.15) {
      this._playStep(this._step, this._next, s16);
      this._next += s16; this._step = (this._step + 1) % (16 * 8 * ORDER.length);
    }
  }

  _playStep(step, t, s16) {
    const th = THEMES[this.theme], tr = th.tr;
    const bar = Math.floor(step / 16), st = step % 16, secIdx = ORDER[Math.floor(bar / 8) % ORDER.length];
    const sec = SECTIONS[secIdx], b8 = bar % 8, root = sec.chords[b8] + tr, out = this.mus;
    if (st === 0 && b8 === 0) this._seed = 7 + secIdx * 31 + Math.floor(bar / 8); // varied but repeatable
    const T = (f, d, o, dt = 0) => this._tone(f, t + dt, d, { ...o, out });
    // pad: soft triad, once per bar, slow attack
    if (st === 0) {
      const minor = [45, 52, 50].includes(root - tr) ? 3 : 4;
      [0, minor, 7].forEach(iv => T(mtof(root + 12 + iv), s16 * 16, { type: 'triangle', vol: 0.035, a: 0.6, lp: 900 }));
    }
    // soft bass on beats 1 and 3
    if (st === 0 || st === 8) T(mtof(root - 12 + (st === 8 ? 7 : 0)), s16 * 6, { vol: 0.16, a: 0.02, lp: 500 });
    // very light shaker on off-beats in section B only
    if (secIdx === 1 && st % 8 === 4) this._noiseHit(t, 0.05, { vol: 0.012, type: 'highpass', f: 6000, out });
    // marimba/pluck lead
    const rhy = RHY[(b8 + secIdx) % 4];
    if (rhy[st]) {
      let deg = sec.mel[b8] + (st > 0 ? Math.floor(this._rand() * 3) - 1 : 0);
      if (b8 === 7 && st >= 8) deg = 0; // cadence home
      const oct = Math.floor(deg / 5), m = 72 + tr + oct * 12 + PENTA[((deg % 5) + 5) % 5], f = mtof(m);
      T(f, 0.5, { vol: 0.1, a: 0.004, lp: 2500 });
      T(f * 4, 0.06, { vol: 0.012, a: 0.002, lp: 6000 }); // soft mallet tick
    }
    // winter: sleigh-bell sparkle layer
    if (th.bells && st % 4 === 2 && this._rand() < 0.6) {
      this._noiseHit(t, 0.08, { vol: 0.012, type: 'bandpass', f: 7500, Q: 3, out });
      if (st === 2 && b8 % 2 === 0) T(mtof(96 + tr + PENTA[Math.floor(this._rand() * 5)]), 0.4, { vol: 0.02, lp: 8000 });
    }
  }
}

export const audio = new Audio();
