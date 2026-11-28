// Corn: the only thing that refills breath, so a pickup is fuel as much as score. Cobs come in runs of
// three on one lane so the bird has to commit to a line to refuel, and the rare gold cob pays a full
// meter. Every pickup throws a few kernels, which is the visual receipt that the meter just moved.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const P = DN.PALETTE;
  const C = DN.CONFIG;

  const COB_W = 26;
  const COB_H = 34;
  const SPACING_MIN = 92;
  const SPACING_MAX = 150;
  // Runs are spaced by distance travelled, not by seconds, so the field looks the same whether the
  // bird is walking or gobbling — and a gobbling bird meets runs 2.4x as often, which is what makes
  // the bell sustainable for a player willing to weave for it.
  const RUN_GAP_MIN = 820;
  const RUN_GAP_MAX = 1080;

  function createCorn() {
    return {
      items: [],
      kernels: [],
      picked: 0,
      goldPicked: 0,
      bonus: 0,
      sinceRun: 0,
      nextRun: 700,
      run: 0,
      runLane: 0,

      reset: function () {
        this.items.length = 0;
        this.kernels.length = 0;
        this.picked = 0;
        this.goldPicked = 0;
        this.bonus = 0;
        this.sinceRun = 0;
        this.nextRun = 700;
        this.run = 0;
        this.runLane = 0;
      },

      // Cobs arrive in a short run on one lane, with a gap before the next run: a route, not confetti.
      spawnRun: function (world) {
        const rng = world.rng;
        const lane = Math.floor(rng.next() * C.LANE_COUNT);
        const count = 3;
        let x = C.FIELD.width + 80;

        for (let i = 0; i < count; i += 1) {
          const gold = i === 1 && rng.chance(C.GOLD_CORN_CHANCE);
          this.items.push({
            lane: lane,
            x: x,
            y: DN.laneY(lane) - 54,
            gold: gold,
            bob: rng.range(0, Math.PI * 2),
            taken: false,
          });
          x += rng.range(SPACING_MIN, SPACING_MAX);
        }
        this.runLane = lane;
        this.run += 1;
      },

      update: function (dt, world) {
        const turkey = world.turkey;
        const scroll = turkey.speedPx * dt;

        // Spawn by distance, not by clock: a run every ~950 px of travel means the same number of
        // cobs per metre at any speed. Gobbling therefore meets runs 2.4x as often, so the meter pays
        // for itself if the bird is willing to leave its lane for the cobs.
        this.sinceRun += scroll;
        if (this.sinceRun >= this.nextRun) {
          this.sinceRun = 0;
          this.nextRun = world.rng.range(RUN_GAP_MIN, RUN_GAP_MAX);
          this.spawnRun(world);
        }

        for (let i = this.items.length - 1; i >= 0; i -= 1) {
          const cob = this.items[i];
          cob.x -= scroll;
          cob.bob += dt * 3.2;

          if (cob.x < -60) {
            this.items.splice(i, 1);
            continue;
          }

          if (!cob.taken && this.touches(turkey, cob)) {
            cob.taken = true;
            this.picked += 1;
            if (cob.gold) {
              this.goldPicked += 1;
              this.bonus += C.GOLD_CORN_SCORE;
              turkey.addBreath(1);
            } else {
              turkey.addBreath(C.BREATH_PER_CORN);
            }
            this.burst(cob.x, cob.y, cob.gold, world);
            if (world.audio) world.audio.play(cob.gold ? 'gold' : 'pickup');
            this.items.splice(i, 1);
          }
        }

        // Kernels: a short arc, then they are gone.
        for (let k = this.kernels.length - 1; k >= 0; k -= 1) {
          const p = this.kernels[k];
          p.t += dt;
          p.x += p.vx * dt - scroll * 0.6;
          p.y += p.vy * dt;
          p.vy += 620 * dt;
          if (p.t > p.life) this.kernels.splice(k, 1);
        }
      },

      touches: function (turkey, cob) {
        const dx = Math.abs(cob.x - turkey.x);
        const dy = Math.abs(cob.y - (turkey.y - 44 - turkey.hopLift));
        return dx < 44 && dy < 52;
      },

      burst: function (x, y, gold, world) {
        const rng = world.rng;
        const n = gold ? 9 : 5;
        for (let i = 0; i < n; i += 1) {
          this.kernels.push({
            x: x,
            y: y,
            vx: rng.range(-150, 110),
            vy: rng.range(-260, -90),
            t: 0,
            life: 0.45 + rng.next() * 0.25,
            gold: gold,
          });
        }
      },

      // --- drawing -----------------------------------------------------------------------------

      draw: function (ctx) {
        for (let i = 0; i < this.items.length; i += 1) this.drawCob(ctx, this.items[i]);
        for (let k = 0; k < this.kernels.length; k += 1) this.drawKernel(ctx, this.kernels[k]);
      },

      drawCob: function (ctx, cob) {
        const bob = Math.sin(cob.bob) * 4;
        const y = cob.y + bob;
        const husk = cob.gold ? DN.shade(P.mustard, 0.25) : P.mustard;

        ctx.save();
        ctx.translate(cob.x, y);

        // A soft glow behind the gold cob so it reads as rare even at a glance.
        if (cob.gold) {
          const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 44);
          g.addColorStop(0, DN.alpha(P.cream, 0.45));
          g.addColorStop(1, DN.alpha(P.cream, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, 44, 0, Math.PI * 2);
          ctx.fill();
        }

        // Husks: two leaves peeling away from the cob.
        ctx.fillStyle = DN.shade(P.sage, cob.gold ? 0.10 : -0.10);
        ctx.beginPath();
        ctx.moveTo(-4, 14);
        ctx.bezierCurveTo(-22, 20, -20, -8, -8, -18);
        ctx.bezierCurveTo(-12, -2, -10, 8, -2, 12);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(4, 14);
        ctx.bezierCurveTo(22, 20, 20, -8, 8, -18);
        ctx.bezierCurveTo(12, -2, 10, 8, 2, 12);
        ctx.closePath();
        ctx.fill();

        // The cob itself, with a kernel grid drawn as a diamond lattice.
        ctx.fillStyle = husk;
        ctx.beginPath();
        ctx.ellipse(0, 0, COB_W * 0.46, COB_H * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = DN.alpha(cob.gold ? P.cream : DN.shade(P.mustard, -0.42), 0.55);
        for (let r = -2; r <= 2; r += 1) {
          for (let c = -1; c <= 1; c += 1) {
            ctx.beginPath();
            ctx.arc(c * 6.4 + (r % 2 === 0 ? 0 : 3.2), r * 6.6, 2.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.strokeStyle = DN.alpha(cob.gold ? P.cream : P.maroon, 0.35);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, COB_W * 0.46, COB_H * 0.52, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
      },

      drawKernel: function (ctx, p) {
        const fade = 1 - p.t / p.life;
        ctx.fillStyle = DN.alpha(p.gold ? P.cream : P.mustard, fade);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.4, 0, Math.PI * 2);
        ctx.fill();
      },
    };
  }

  DN.createCorn = createCorn;
})(window.DN);
