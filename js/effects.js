/* Cosmic starlight, New Year golden sparks, fireworks and Avengers confetti. */
(function (global) {
  'use strict';

  const reduceMotion = global.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCompact = () => innerWidth <= 640;
  const debounce = (fn, ms = 120) => {
    let t;
    return () => {
      clearTimeout(t);
      t = setTimeout(fn, ms);
    };
  };
  const STAR_COLORS = ['#ffffff', '#ffd36b', '#38bdf8', '#ff6b81', '#a78bfa'];
  const PALETTE = ['#f5b942', '#38bdf8', '#e11d48', '#2563eb', '#22c55e', '#ffffff', '#c084fc'];
  const CONFETTI = ['#e11d48', '#f5b942', '#38bdf8', '#2563eb', '#22c55e', '#a855f7', '#ffffff'];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  function fit(canvas) {
    const dpr = Math.min(global.devicePixelRatio || 1, isCompact() ? 1.5 : 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  /* ---------------- Cosmic Starlight & Golden New Year Sparks ---------------- */
  const cosmos = {
    sparks: [],
    rafId: 0,
    targetCount() {
      return reduceMotion ? 24 : isCompact() ? 38 : Math.min(105, Math.round(innerWidth / 12));
    },
    start(canvas) {
      this.canvas = canvas;
      this.ctx = fit(canvas);
      this.sparks = Array.from({ length: this.targetCount() }, () => this.make(true));
      addEventListener('resize', debounce(() => {
        this.ctx = fit(canvas);
        const want = this.targetCount();
        while (this.sparks.length < want) this.sparks.push(this.make(true));
        if (this.sparks.length > want) this.sparks.length = want;
      }, 120));
      const loop = () => {
        if (document.hidden) {
          this.rafId = 0;
          return;
        }
        this.tick();
        this.rafId = requestAnimationFrame(loop);
      };
      this._loop = loop;
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = 0;
          }
        } else if (!this.rafId) {
          this.rafId = requestAnimationFrame(loop);
        }
      });
      if (!document.hidden) this.rafId = requestAnimationFrame(loop);
    },
    make(anywhere) {
      const r = rand(0.9, 2.8);
      return {
        x: rand(0, innerWidth),
        y: anywhere ? rand(0, innerHeight) : innerHeight + rand(5, 30),
        r,
        vy: -rand(0.18, 0.55),
        sway: rand(0.15, 0.55),
        phase: rand(0, Math.PI * 2),
        color: pick(STAR_COLORS),
        o: rand(0.35, 0.85),
      };
    },
    tick() {
      const { ctx } = this;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = 0; i < this.sparks.length; i++) {
        const s = this.sparks[i];
        s.phase += 0.025;
        s.y += s.vy;
        s.x += Math.sin(s.phase) * s.sway * 0.4;
        if (s.y < -16 || s.x < -20 || s.x > innerWidth + 20) this.sparks[i] = this.make(false);
        const twinkle = 0.65 + Math.sin(s.phase * 1.8) * 0.35;
        ctx.globalAlpha = s.o * twinkle;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  };

  /* ---------------- Fireworks + Confetti ---------------- */
  const fx = {
    rockets: [],
    sparks: [],
    confetti: [],
    running: false,
    showTimer: null,
    showEnd: 0,

    init(canvas) {
      this.canvas = canvas;
      this.ctx = fit(canvas);
      addEventListener('resize', debounce(() => (this.ctx = fit(canvas)), 120));
    },

    loop() {
      if (this.running) return;
      this.running = true;
      const step = () => {
        this.tick();
        if (this.rockets.length || this.sparks.length || this.confetti.length || this.showTimer) {
          requestAnimationFrame(step);
        } else {
          this.ctx.clearRect(0, 0, innerWidth, innerHeight);
          this.running = false;
        }
      };
      requestAnimationFrame(step);
    },

    launch(n = 1) {
      for (let i = 0; i < n; i++) {
        const x = rand(innerWidth * 0.1, innerWidth * 0.9);
        this.rockets.push({
          x,
          y: innerHeight + 10,
          vx: rand(-0.8, 0.8),
          vy: rand(-11.5, -8) * Math.min(1.15, innerHeight / 800 + 0.35),
          color: pick(PALETTE),
          trail: [],
        });
      }
      this.loop();
    },

    burst(x, y, color) {
      const count = reduceMotion ? 24 : isCompact() ? (rand(34, 54) | 0) : (rand(60, 90) | 0);
      const base = color || pick(PALETTE);
      const ring = Math.random() < 0.35;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + rand(-0.05, 0.05);
        const s = ring ? 4.4 : rand(1.1, 5.8);
        this.sparks.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          life: 0,
          max: rand(55, 95),
          color: Math.random() < 0.2 ? '#ffffff' : base,
          r: rand(1.2, 2.5),
        });
      }
      this.loop();
    },

    burstConfetti(n = 160, originX, originY) {
      const ox = originX ?? innerWidth / 2;
      const oy = originY ?? innerHeight * 0.65;
      const total = reduceMotion ? 45 : isCompact() ? Math.min(n, 85) : n;
      for (let i = 0; i < total; i++) {
        const a = rand(-Math.PI * 0.92, -Math.PI * 0.08);
        const s = rand(6, 15);
        this.confetti.push({
          x: ox + rand(-30, 30),
          y: oy,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          w: rand(6, 11),
          h: rand(3, 7),
          rot: rand(0, Math.PI),
          vr: rand(-0.25, 0.25),
          color: pick(CONFETTI),
          life: 0,
          max: rand(140, 220),
          round: Math.random() < 0.25,
        });
      }
      this.loop();
    },

    startShow({ duration = Infinity, rate = 600 } = {}) {
      this.stopShow();
      this.showEnd = duration === Infinity ? Infinity : performance.now() + duration;
      this.launch(2);
      this.showTimer = setInterval(() => {
        if (performance.now() > this.showEnd) return this.stopShow();
        if (document.hidden) return;
        this.launch(Math.random() < (isCompact() ? 0.25 : 0.4) ? 2 : 1);
      }, reduceMotion ? rate * 2.5 : isCompact() ? Math.round(rate * 1.25) : rate);
      this.loop();
    },

    stopShow() {
      clearInterval(this.showTimer);
      this.showTimer = null;
    },

    tick() {
      const { ctx } = this;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.trail.push([r.x, r.y]);
        if (r.trail.length > 9) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.15;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(r.trail[0][0], r.trail[0][1]);
        for (const [tx, ty] of r.trail) ctx.lineTo(tx, ty);
        ctx.stroke();
        if (r.vy >= -0.6) {
          this.burst(r.x, r.y, r.color);
          this.rockets.splice(i, 1);
        }
      }

      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.life++;
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 0.045;
        p.x += p.vx;
        p.y += p.vy;
        const t = 1 - p.life / p.max;
        if (t <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = t;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.6 + t * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.life++;
        c.vx *= 0.985;
        c.vy = c.vy * 0.985 + 0.22;
        c.x += c.vx + Math.sin(c.life / 10) * 0.6;
        c.y += c.vy;
        c.rot += c.vr;
        const t = 1 - c.life / c.max;
        if (t <= 0 || c.y > innerHeight + 30) {
          this.confetti.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.min(1, t * 2);
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        if (c.round) {
          ctx.beginPath();
          ctx.arc(0, 0, c.h / 1.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, Math.abs(Math.cos(c.life / 8)) * c.h + 1);
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  };

  global.Effects = {
    init({ snowCanvas, fxCanvas }) {
      cosmos.start(snowCanvas);
      fx.init(fxCanvas);
    },
    startShow: (o) => fx.startShow(o),
    stopShow: () => fx.stopShow(),
    launch: (n) => fx.launch(n),
    burst: (x, y, c) => fx.burst(x, y, c),
    confetti: (n, x, y) => fx.burstConfetti(n, x, y),
    celebrate() {
      fx.burstConfetti(130, innerWidth * 0.28, innerHeight * 0.72);
      fx.burstConfetti(130, innerWidth * 0.72, innerHeight * 0.72);
      fx.launch(4);
      setTimeout(() => fx.launch(3), 480);
    },
  };
})(window);
