// Juice: the short-lived effects that make a frame read as motion — feathers, dust, sparks, embers,
// speed streaks, screen shake, hit-stop and the red edge flash. One capped pool of flat shapes, so a
// busy frame still holds 60 fps, and every effect is deterministic: the same frame is drawn the same
// way twice, which keeps a staged screenshot an honest render of the game.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const P = DN.PALETTE;
  const C = DN.CONFIG;
  const MAX_PARTICLES = 150;

  // Effect jitter has its own generator on purpose: spending the world's rng on a feather would
  // change which knife spawns next, so a cosmetic pass could retune the game by accident.
  function next(state) {
    state.seed = (state.seed * 1664525 + 1013904223) >>> 0;
    return state.seed / 4294967296;
  }

  const KINDS = {
    FEATHER: 'feather',
    DUST: 'dust',
    SPARK: 'spark',
    EMBER: 'ember',
    CRUMB: 'crumb',
  };

  function createFx() {
    const rnd = { seed: 0x9e3779b9 };

    return {
      particles: [],
      t: 0,
      shakeT: 0,
      shakeDur: C.SHAKE_SECONDS,
      shakeMag: 0,
      hitstop: 0,
      flash: 0,

      reset: function () {
        this.particles.length = 0;
        this.t = 0;
        this.shakeT = 0;
        this.shakeMag = 0;
        this.hitstop = 0;
        this.flash = 0;
      },

      // A short, sharp camera kick. Decays on its own clock, so several hits in a row do not stack
      // into a nauseating wobble: only the strongest of them survives.
      kick: function (mag, seconds) {
        this.shakeMag = Math.max(this.shakeMag * 0.6, mag);
        this.shakeDur = seconds || C.SHAKE_SECONDS;
        this.shakeT = this.shakeDur;
      },

      // Hit-stop: the world holds still for a few frames on impact. The loop reads this, not the
      // effects, so gameplay freezes while the flash and the shake keep moving.
      freeze: function (seconds) {
        this.hitstop = Math.max(this.hitstop, seconds);
      },

      edgeFlash: function (k) {
        this.flash = Math.max(this.flash, k);
      },

      // Where the camera is this frame. A sum of two incommensurate sines rather than a random walk,
      // so the shake is reproducible and never settles into a visible rhythm.
      offset: function () {
        if (this.shakeT <= 0) return { x: 0, y: 0 };
        const k = this.shakeT / this.shakeDur;
        const a = this.shakeMag * k * k;
        return { x: Math.sin(this.t * 141.7) * a, y: Math.cos(this.t * 197.3) * a * 0.72 };
      },

      burst: function (x, y, kind, count, opts) {
        const o = opts || {};
        const spread = o.spread === undefined ? 150 : o.spread;
        for (let i = 0; i < count; i += 1) {
          if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
          const ang = o.dir === undefined
            ? next(rnd) * Math.PI * 2
            : o.dir + (next(rnd) - 0.5) * (o.arc === undefined ? 1.2 : o.arc);
          const spd = spread * (0.35 + next(rnd) * 0.9);
          this.particles.push({
            kind: kind,
            x: x + (next(rnd) - 0.5) * (o.jitter || 8),
            y: y + (next(rnd) - 0.5) * (o.jitter || 8),
            vx: Math.cos(ang) * spd + (o.drift || 0),
            vy: Math.sin(ang) * spd - (o.lift || 0),
            rot: next(rnd) * Math.PI * 2,
            vr: (next(rnd) - 0.5) * 9,
            size: (o.size || 1) * (0.6 + next(rnd) * 0.8),
            life: (o.life || 0.55) * (0.7 + next(rnd) * 0.6),
            t: 0,
          });
        }
      },

      update: function (dt, world) {
        this.t += dt;
        if (this.shakeT > 0) this.shakeT = Math.max(0, this.shakeT - dt);
        if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 4.2);

        for (let i = this.particles.length - 1; i >= 0; i -= 1) {
          const p = this.particles[i];
          p.t += dt;
          if (p.t >= p.life) {
            this.particles.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;

          if (p.kind === KINDS.FEATHER) {
            // Feathers are light: they fall slowly and swing side to side instead of dropping.
            p.vy += 190 * dt;
            p.vx += Math.sin((p.t + p.rot) * 9) * 42 * dt;
            p.vx *= 0.985;
          } else if (p.kind === KINDS.DUST) {
            p.vy += 40 * dt;
            p.vx *= 0.94;
            p.vy *= 0.94;
          } else if (p.kind === KINDS.EMBER) {
            p.vy -= 130 * dt;
            p.vx += Math.sin(p.t * 7 + p.rot) * 60 * dt;
          } else {
            p.vy += 900 * dt;
          }

          // Everything drifts back with the world, so an effect belongs to the place it happened.
          if (world && world.turkey) p.x -= world.turkey.speedPx * dt * 0.85;
        }
      },

      // Streaks behind the runner. Only the gobble, which is the fast state, draws them: they are
      // the visual difference between running and sprinting.
      drawStreaks: function (ctx, world) {
        const bird = world.turkey;
        if (!bird || !bird.gobbling) return;
        const scroll = bird.travelledPx;
        const alpha = 0.10 + 0.16 * Math.min(1, bird.breath + 0.2);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (let i = 0; i < 14; i += 1) {
          const h = Math.sin(i * 12.9898) * 43758.5453;
          const f = h - Math.floor(h);
          const y = 120 + f * 480;
          const len = 90 + ((i * 37) % 130);
          const x = ((i * 211 - scroll * 1.6) % (C.FIELD.width + 300) + C.FIELD.width + 300)
            % (C.FIELD.width + 300) - 150;
          ctx.strokeStyle = DN.alpha(P.cream, alpha * (0.4 + f * 0.6));
          ctx.lineWidth = 1.2 + f * 1.6;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + len, y);
          ctx.stroke();
        }
        ctx.restore();
      },

      draw: function (ctx) {
        ctx.save();
        for (let i = 0; i < this.particles.length; i += 1) {
          const p = this.particles[i];
          const fade = 1 - p.t / p.life;

          if (p.kind === KINDS.FEATHER) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = DN.alpha(p.t / p.life < 0.5 ? P.burntOrange : P.cream, 0.85 * fade);
            ctx.beginPath();
            ctx.ellipse(0, 0, 7 * p.size, 2.6 * p.size, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (p.kind === KINDS.DUST) {
            ctx.fillStyle = DN.alpha(P.cream, 0.26 * fade);
            ctx.beginPath();
            ctx.arc(p.x, p.y, (6 + (1 - fade) * 10) * p.size, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === KINDS.CRUMB) {
            ctx.fillStyle = DN.alpha(P.mustard, 0.95 * fade);
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.6 * p.size, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === KINDS.SPARK) {
            // Additive so a spark reads as light rather than as a small orange dot.
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = DN.alpha(P.cream, 0.95 * fade);
            ctx.lineWidth = 2 * p.size;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * 0.018, p.y - p.vy * 0.018);
            ctx.stroke();
            ctx.globalCompositeOperation = 'source-over';
          } else if (p.kind === KINDS.EMBER) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = DN.alpha(p.t / p.life < 0.4 ? P.mustard : P.danger, 0.8 * fade);
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3.2 * p.size * (0.5 + fade), 0, Math.PI * 2);
            ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        ctx.restore();
      },

      // The red edge of a hit: a vignette that never covers the middle, so the action stays readable
      // while the frame still says "that hurt".
      drawFlash: function (ctx) {
        if (this.flash <= 0.01) return;
        const g = ctx.createRadialGradient(
          C.FIELD.width / 2, C.FIELD.height / 2, 240,
          C.FIELD.width / 2, C.FIELD.height / 2, 820,
        );
        g.addColorStop(0, DN.alpha(P.danger, 0));
        g.addColorStop(1, DN.alpha(P.danger, 0.55 * this.flash));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, C.FIELD.width, C.FIELD.height);
      },
    };
  }

  DN.FX_KIND = KINDS;
  DN.createFx = createFx;
})(window.DN);
