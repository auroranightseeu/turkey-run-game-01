// Hazards: the carving knife thrown from ahead, the oven door that breathes open and shut in the
// kitchen, and the lasso the farmer throws once he is angry enough. Each one is drawn from primitives
// and each one costs a life through the turkey's own hit(), so the grace window stays in one place.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const P = DN.PALETTE;
  const C = DN.CONFIG;

  const KIND = { KNIFE: 'knife', OVEN: 'oven', LASSO: 'lasso' };

  // Spawn spacing shrinks with the distance, which is the whole difficulty curve for hazards.
  const KNIFE_EVERY_START = 1.55;
  const KNIFE_EVERY_END = 0.82;

  function createHazards() {
    return {
      items: [],
      knives: 0,
      sinceKnife: 0.9,
      nextOvenAt: 1.2,
      hitFlash: 0,
      lassoTaken: false,

      reset: function () {
        this.items.length = 0;
        this.knives = 0;
        this.sinceKnife = 0.9;
        this.nextOvenAt = 1.2;
        this.hitFlash = 0;
        this.lassoTaken = false;
      },

      knifeInterval: function (distanceM) {
        const t = Math.min(1, distanceM / C.ESCAPE_DISTANCE_M);
        return KNIFE_EVERY_START + (KNIFE_EVERY_END - KNIFE_EVERY_START) * t;
      },

      spawnKnife: function (world) {
        const rng = world.rng;
        // A knife aimed at the bird's own lane most of the time, and at another lane otherwise. Aiming
        // only away from the bird would let a player stand still and win: the dodge has to be forced,
        // while the hop stays the second answer to a knife already in the bird's lane.
        const aimed = rng.next() < 0.6;
        const lane = aimed
          ? world.turkey.lane
          : (world.turkey.lane + 1 + Math.floor(rng.next() * (C.LANE_COUNT - 1))) % C.LANE_COUNT;
        const speed = rng.pick(C.KNIFE_SPEEDS) * (1 + Math.min(0.35, world.distanceM / 4200));
        this.items.push({
          kind: KIND.KNIFE,
          lane: lane,
          x: C.FIELD.width + 60,
          y: DN.laneY(lane) - 46,
          vx: -speed,
          spin: rng.range(0, Math.PI * 2),
          spinRate: -6 - rng.next() * 5,
          size: 1,
          dead: false,
        });
        this.knives += 1;
        this.sinceKnife = 0;
      },

      spawnOven: function (world) {
        const rng = world.rng;
        const lane = Math.floor(rng.next() * C.LANE_COUNT);
        this.items.push({
          kind: KIND.OVEN,
          lane: lane,
          x: C.FIELD.width + 120,
          y: DN.laneY(lane),
          vx: -C.BASE_SPEED_PX * 0.98,
          phase: rng.range(0, 1),
          period: C.OVEN_PERIOD_SECONDS,
          open: 0,
          dead: false,
        });
      },

      spawnLasso: function (world, farmer) {
        this.items.push({
          kind: KIND.LASSO,
          lane: farmer.lane(),
          x: farmer.x + 30,
          y: farmer.y - 70,
          t: 0,
          span: 0.62,
          caught: false,
          dead: false,
        });
      },

      update: function (dt, world) {
        const turkey = world.turkey;
        const farmer = world.farmer;

        if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);

        // Knives come from ahead on a timer that tightens with distance.
        if (turkey.state === DN.TURKEY_STATE.RUN || turkey.state === DN.TURKEY_STATE.GOBBLE || turkey.state === DN.TURKEY_STATE.HOP) {
          this.sinceKnife += dt;
          const interval = this.knifeInterval(world.distanceM);
          if (this.sinceKnife >= interval) this.spawnKnife(world);
        }

        // Ovens only exist in the kitchen, and they arrive on their own slow clock.
        if (world.distanceM > 900) {
          this.nextOvenAt -= dt;
          if (this.nextOvenAt <= 0) {
            this.spawnOven(world);
            this.nextOvenAt = 2.2 + world.rng.next() * 1.8;
          }
        }

        // The lasso: thrown by a farmer at high rage, once per lunge, and only if he is close.
        if (farmer.rage >= C.RAGE_SEARCH_AT && farmer.state === DN.FARMER_STATE.LUNGE && !this.lassoTaken) {
          this.lassoTaken = true;
          this.spawnLasso(world, farmer);
        }
        if (farmer.state !== DN.FARMER_STATE.LUNGE) this.lassoTaken = false;

        for (let i = this.items.length - 1; i >= 0; i -= 1) {
          const item = this.items[i];

          if (item.kind === KIND.KNIFE) {
            item.x += item.vx * dt;
            item.spin += item.spinRate * dt;
            // It drops to the ground and slides, so a late dodge still reads as a near miss.
            item.y += dt * 34;
            if (item.x < -120) item.dead = true;
            if (!item.dead && this.hitsTurkey(item, turkey, 40)) {
              if (turkey.hit()) this.hitFlash = 0.3;
              item.dead = true;
            }
          } else if (item.kind === KIND.OVEN) {
            item.x += item.vx * dt;
            item.phase += dt / item.period;
            const openCycle = (item.phase % 1) * item.period;
            item.open = openCycle < C.OVEN_OPEN_SECONDS
              ? Math.sin((openCycle / C.OVEN_OPEN_SECONDS) * Math.PI)
              : 0;
            if (item.x < -180) item.dead = true;
            // Only an open door burns: a shut one is scenery the bird can pass.
            if (!item.dead && item.open > 0.45 && this.hitsTurkey(item, turkey, 52)) {
              if (turkey.hit()) this.hitFlash = 0.3;
            }
          } else if (item.kind === KIND.LASSO) {
            item.t += dt;
            item.x += (turkey.x - item.x) * Math.min(1, dt * 7);
            item.y += (turkey.y - 70 - item.y) * Math.min(1, dt * 7);
            if (item.t >= item.span) {
              if (!item.caught && item.lane === turkey.lane && turkey.hopLift < 40) {
                item.caught = true;
                if (turkey.hit()) this.hitFlash = 0.3;
              }
              item.dead = true;
            }
          }

          if (item.dead) this.items.splice(i, 1);
        }
      },

      // A box test on the bird's own footprint, shrunk a little so a near miss stays a miss. A
      // hazard only reaches the lane it is in: the three lanes are the dodge, so a knife thrown down
      // the middle must not clip a bird running on the ground. The hop clears it by lifting the
      // footprint above the box.
      hitsTurkey: function (item, turkey, halfW) {
        if (item.lane !== turkey.lane) return false;
        const dx = Math.abs(item.x - turkey.x);
        const dy = Math.abs(item.y - (turkey.y - 44 - turkey.hopLift));
        return dx < halfW + 22 && dy < 46;
      },

      // --- drawing -----------------------------------------------------------------------------

      draw: function (ctx) {
        for (let i = 0; i < this.items.length; i += 1) {
          const item = this.items[i];
          if (item.kind === KIND.KNIFE) this.drawKnife(ctx, item);
          else if (item.kind === KIND.OVEN) this.drawOven(ctx, item);
          else if (item.kind === KIND.LASSO) this.drawLasso(ctx, item);
        }
      },

      drawKnife: function (ctx, item) {
        const s = 1.15 * item.size;

        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(item.spin);
        ctx.scale(s, s);

        // The blade: a curve from tip to heel, filled, with a spine highlight and three glints.
        ctx.beginPath();
        ctx.moveTo(-4, 30);
        ctx.bezierCurveTo(14, 18, 18, -2, 12, -30);
        ctx.bezierCurveTo(8, -12, -6, 4, -12, 26);
        ctx.closePath();
        ctx.fillStyle = P.steel;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(-4, 30);
        ctx.bezierCurveTo(14, 18, 18, -2, 12, -30);
        ctx.strokeStyle = DN.shade(P.steel, 0.45);
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.fillStyle = DN.alpha(P.cream, 0.75);
        ctx.beginPath();
        ctx.arc(9, -14, 2.4, 0, Math.PI * 2);
        ctx.arc(7, -2, 1.8, 0, Math.PI * 2);
        ctx.arc(3, 10, 1.4, 0, Math.PI * 2);
        ctx.fill();

        // The wooden handle and its brass rivet.
        ctx.fillStyle = DN.shade(P.woodDark, 0.26);
        ctx.beginPath();
        ctx.roundRect(-8, 28, 12, 26, 4);
        ctx.fill();
        ctx.fillStyle = DN.shade(P.mustard, -0.12);
        ctx.beginPath();
        ctx.arc(-2, 36, 2, 0, Math.PI * 2);
        ctx.arc(-2, 46, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      },

      drawOven: function (ctx, item) {
        const open = item.open;
        const x = item.x;
        const y = item.y;

        // The stove body behind the door, so the hazard reads as an oven and not a floating panel.
        ctx.fillStyle = DN.shade(P.steel, -0.55);
        ctx.fillRect(x - 62, y - 108, 124, 108);
        ctx.fillStyle = DN.shade(P.steel, -0.38);
        ctx.fillRect(x - 68, y - 116, 136, 12);

        // The mouth: hot inside, brighter as the door swings.
        if (open > 0.02) {
          const glow = ctx.createRadialGradient(x, y - 56, 6, x, y - 56, 96);
          glow.addColorStop(0, DN.alpha(P.mustard, 0.85 * open));
          glow.addColorStop(0.45, DN.alpha(P.burntOrange, 0.55 * open));
          glow.addColorStop(1, DN.alpha(P.danger, 0));
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(x, y - 56, 96, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = DN.alpha(P.danger, 0.55 * open);
          ctx.fillRect(x - 48, y - 96, 96, 80);

          // Racks inside, and steam lifting out of the mouth.
          ctx.strokeStyle = DN.alpha(P.woodDark, 0.45);
          ctx.lineWidth = 3;
          for (let r = 0; r < 3; r += 1) {
            ctx.beginPath();
            ctx.moveTo(x - 44, y - 82 + r * 24);
            ctx.lineTo(x + 44, y - 82 + r * 24);
            ctx.stroke();
          }
          for (let s = 0; s < 3; s += 1) {
            const t = (item.phase * 1.7 + s * 0.33) % 1;
            ctx.fillStyle = DN.alpha(P.cream, 0.20 * open * (1 - t));
            ctx.beginPath();
            ctx.ellipse(x - 26 + s * 26, y - 104 - t * 54, 10 + t * 12, 7 + t * 9, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // The door itself, hinged at the bottom and falling open toward the player.
        ctx.save();
        ctx.translate(x, y - 16);
        ctx.rotate(-open * 1.15);
        ctx.fillStyle = DN.shade(P.steel, -0.20);
        ctx.beginPath();
        ctx.roundRect(-50, -78, 100, 78, 5);
        ctx.fill();
        ctx.strokeStyle = DN.shade(P.steel, -0.45);
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = DN.shade(P.mustard, -0.20);
        ctx.fillRect(-30, -58, 60, 5);
        ctx.fillStyle = DN.shade(P.steel, 0.20);
        ctx.beginPath();
        ctx.arc(0, -22, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // A heat shimmer under it, so an open oven reads even in a still frame.
        if (open > 0.4) {
          ctx.fillStyle = DN.alpha(P.danger, 0.16 * open);
          ctx.beginPath();
          ctx.ellipse(x, y - 4, 74, 16, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      },

      drawLasso: function (ctx, item) {
        const k = Math.min(1, item.t / item.span);
        const r = 16 + k * 30;

        ctx.strokeStyle = DN.alpha(P.mustard, 0.85);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(item.x, item.y, r, r * 0.72, 0.2, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = DN.alpha(P.cream, 0.35);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(item.x, item.y, r - 4, (r - 4) * 0.72, 0.2, 0, Math.PI * 2);
        ctx.stroke();
      },
    };
  }

  DN.HAZARD_KIND = KIND;
  DN.createHazards = createHazards;
})(window.DN);
