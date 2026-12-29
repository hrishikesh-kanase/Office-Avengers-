/* Ambient Avengers-inspired heroic audio.
 * Plays assets/avengers-theme.mp3 if provided; otherwise synthesizes an epic
 * Web Audio heroic brass & timpani fanfare inspired by superhero cinema. */
(function (global) {
  'use strict';

  const PREF = 'officeAvengers.v1.audioMuted';
  const MP3 = 'assets/avengers-theme.mp3';
  const F = {
    E2: 82.41, G2: 98, A2: 110, B2: 123.47, C3: 130.81, D3: 146.83, E3: 164.81,
    A3: 220, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392,
    A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880,
  };

  // Heroic brass motif (original A-minor anthem cadence)
  const MOTIF = [
    ['E3', 0, 1.5, 0.08], ['E4', 0, 1.5, 0.07],
    ['E4', 1.5, 0.45, 0.07],
    ['B4', 2.0, 1.3, 0.09],
    ['A4', 3.4, 0.5, 0.08], ['G4', 3.9, 0.5, 0.08], ['F4', 4.4, 0.55, 0.08], ['E4', 4.95, 1.2, 0.08],
    ['E3', 6.4, 1.4, 0.08], ['E4', 6.4, 1.4, 0.07],
    ['C5', 7.9, 1.0, 0.09], ['B4', 8.95, 0.5, 0.08], ['G4', 9.5, 1.6, 0.08],
    ['A3', 11.4, 2.2, 0.08], ['E4', 11.4, 2.2, 0.07], ['A4', 11.4, 2.2, 0.08],
  ];
  const DRUMS = [0, 0.4, 1.5, 2.0, 3.2, 3.6, 4.95, 6.4, 6.8, 7.9, 8.95, 9.5, 10.7, 11.4];
  const LOOP_LEN = 15.2;

  let muted = localStorage.getItem(PREF) === '1';
  let mode = null; // 'mp3' | 'synth'
  let el = null;
  let retryBound = false;
  let ctx = null;
  let master = null;
  let loopTimer = null;
  const listeners = [];

  function getCtx() {
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.78;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function brass(freq, t, dur = 1.0, vol = 0.07) {
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o1.type = 'sawtooth';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 1.004, t);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 2.2, t);
    filter.frequency.exponentialRampToValueAtTime(freq * 5.2, t + Math.min(0.18, dur * 0.3));
    filter.frequency.exponentialRampToValueAtTime(freq * 2.0, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.045);
    g.gain.setValueAtTime(vol * 0.85, t + Math.max(0.06, dur * 0.65));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
    o1.connect(filter);
    o2.connect(filter);
    filter.connect(g).connect(master);
    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.12);
    o2.stop(t + dur + 0.12);
  }

  function timpani(t, freq = F.E2, vol = 0.18) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * 1.7, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.5);
  }

  function playAnthemLoop() {
    loopTimer = null;
    if (muted || mode !== 'synth' || !getCtx()) return;
    const t0 = ctx.currentTime + 0.08;
    for (const [n, dt, dur, vol] of MOTIF) brass(F[n], t0 + dt, dur, vol);
    for (const dt of DRUMS) timpani(t0 + dt, dt >= 11 ? F.A2 : F.E2, dt === 0 || dt === 11.4 ? 0.22 : 0.14);
    loopTimer = setTimeout(playAnthemLoop, LOOP_LEN * 1000);
  }

  function startSynth() {
    if (mode === 'synth') return;
    mode = 'synth';
    if (el) el.pause();
    if (!muted) playAnthemLoop();
  }

  function bindMp3Retry() {
    if (retryBound) return;
    retryBound = true;
    const retry = () => {
      retryBound = false;
      removeEventListener('pointerdown', retry);
      removeEventListener('keydown', retry);
      if (!muted && mode === 'mp3' && el && el.paused) {
        el.play().catch(() => bindMp3Retry());
      }
    };
    addEventListener('pointerdown', retry, { once: true });
    addEventListener('keydown', retry, { once: true });
  }

  function playMp3() {
    if (!el || muted || mode !== 'mp3') return;
    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (!muted && mode === 'mp3') bindMp3Retry();
      });
    }
  }

  function startAmbient() {
    if (muted) return;
    if (getCtx()) master.gain.setTargetAtTime(0.78, ctx.currentTime, 0.05);
    if (mode === 'synth') {
      if (!loopTimer) playAnthemLoop();
      return;
    }
    if (mode === 'mp3' && el) {
      playMp3();
      return;
    }
    mode = 'mp3';
    el = new Audio(MP3);
    el.preload = 'auto';
    el.loop = true;
    el.volume = 0.55;
    el.addEventListener('error', startSynth, { once: true });
    playMp3();
  }

  function stopAmbient() {
    if (el) el.pause();
    clearTimeout(loopTimer);
    loopTimer = null;
    if (ctx && master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
  }

  const CHIMES = {
    assemble: () => {
      const t0 = ctx.currentTime + 0.02;
      timpani(t0, F.E2, 0.22);
      brass(F.E3, t0, 1.0, 0.08);
      brass(F.B3, t0 + 0.18, 0.9, 0.08);
      brass(F.E4, t0 + 0.36, 1.2, 0.09);
      brass(F.A4, t0 + 0.65, 1.6, 0.1);
    },
    hero: () => {
      const t0 = ctx.currentTime + 0.02;
      timpani(t0, F.A2, 0.16);
      brass(F.A4, t0, 0.35, 0.06);
      brass(F.E5, t0 + 0.06, 0.45, 0.05);
    },
    success: () => {
      const t0 = ctx.currentTime + 0.02;
      timpani(t0, F.A2, 0.18);
      brass(F.A3, t0, 0.8, 0.06);
      brass(F.C4, t0 + 0.08, 0.8, 0.06);
      brass(F.E4, t0 + 0.16, 1.0, 0.07);
      brass(F.A4, t0 + 0.24, 1.2, 0.08);
    },
    notify: () => {
      const t0 = ctx.currentTime + 0.02;
      brass(F.E4, t0, 0.4, 0.06);
      brass(F.G4, t0 + 0.12, 0.4, 0.06);
      brass(F.B4, t0 + 0.24, 0.7, 0.07);
    },
  };

  global.HolidayAudio = {
    get muted() {
      return muted;
    },
    unlock() {
      getCtx();
      if (!muted) startAmbient();
    },
    toggle() {
      muted = !muted;
      localStorage.setItem(PREF, muted ? '1' : '0');
      muted ? stopAmbient() : startAmbient();
      listeners.forEach((fn) => fn(muted));
      return muted;
    },
    onChange(fn) {
      listeners.push(fn);
      fn(muted);
    },
    chime(type = 'success') {
      if (muted || !getCtx()) return;
      if (mode === 'mp3' && el && !el.paused && (type === 'hero' || type === 'assemble')) return;
      master.gain.setTargetAtTime(0.78, ctx.currentTime, 0.02);
      const fn = CHIMES[type] || CHIMES.success;
      fn();
    },
  };
})(window);
