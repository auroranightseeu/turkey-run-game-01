// The turkey: a three-lane runner with a hop, a gobble that trades breath for speed, and a breath
// meter fed only by corn. It owns its own movement — the lanes, the scroll it earns, the distance it
// covers — and draws its whole body from primitives, so no frame of it is an image file.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const P = DN.PALETTE;
  const C = DN.CONFIG;

  const STATE = {
    RUN: 'run',
    HOP: 'hop',
    GOBBLE: 'gobble',
    STUMBLE: 'stumble',
    CAUGHT: 'caught',
    ESCAPED: 'escaped',
  };

  const TURKEY_W = 96;
  const TURKEY_H = 84;
  const HOP_LIFT = 78;
  // How long the landing squash takes to decay: long enough to see in a still, short enough to read
  // as impact rather than a wobble.
  const LAND_SECONDS = 0.18;

  function createTurkey() {
    return {
      state: STATE.RUN,
      lane: 0,
      laneFrom: 0,
      laneT: 1,
      x: 320,
      y: DN.laneY(0),
      vy: 0,
      hopT: 0,
      hopLift: 0,

      breath: 1,
      gobbling: false,
      gobbleHold: 0,
      gobbleTime: 0,

      lives: C.LIVES,
      invulnerable: 0,
      stumbleT: 0,
      landT: 0,
      hitCount: 0,
      runPhase: 0,
      speedPx: C.BASE_SPEED_PX,
      travelledPx: 0,

      reset: function () {
        this.state = STATE.RUN;
        this.lane = 0;
        this.laneFrom = 0;
        this.laneT = 1;
        this.y = DN.laneY(0);
        this.hopT = 0;
        this.hopLift = 0;
        this.breath = 1;
        this.gobbling = false;
        this.gobbleHold = 0;
        this.gobbleTime = 0;
        this.lives = C.LIVES;
        this.invulnerable = 0;
        this.stumbleT = 0;
        this.landT = 0;
        this.hitCount = 0;
        this.runPhase = 0;
        this.speedPx = C.BASE_SPEED_PX;
        this.travelledPx = 0;
      },

      // One lane up or down. A change mid-hop is refused, so the hop always lands where it started.
      move: function (delta) {
        if (this.state === STATE.CAUGHT || this.state === STATE.ESCAPED) return;
        if (this.state === STATE.HOP) return;
        const next = this.lane + delta;
        if (next < 0 || next >= C.LANE_COUNT) return;
        this.laneFrom = this.lane;
        this.lane = next;
        this.laneT = 0;
      },

      hop: function () {
        if (this.state === STATE.HOP || this.state === STATE.CAUGHT || this.state === STATE.ESCAPED) return;
        this.state = STATE.HOP;
        this.hopT = 0;
      },

      // A hit lands only outside the grace window; it costs a life and knocks the bird back a beat.
      hit: function () {
        if (this.invulnerable > 0 || this.state === STATE.CAUGHT || this.state === STATE.ESCAPED) return false;
        this.lives -= 1;
        this.invulnerable = C.INVULNERABLE_SECONDS;
        this.stumbleT = 0.42;
        this.breath = Math.max(0, this.breath - 0.25);
        // The loop watches this counter to throw feathers, shake the camera and freeze a beat; the
        // bird itself stays free of effects code, so a hit is still one rule in one place.
        this.hitCount += 1;
        if (this.lives <= 0) {
          this.lives = 0;
          this.state = STATE.CAUGHT;
        }
        return true;
      },

      addBreath: function (share) {
        this.breath = Math.min(1, this.breath + share);
      },

      update: function (dt, world) {
        const input = world.input;

        if (this.state === STATE.CAUGHT || this.state === STATE.ESCAPED) {
          this.runPhase += dt * 2;
          return 0;
        }

        if (input) {
          if (input.take(DN.ACTION.UP)) this.move(-1);
          if (input.take(DN.ACTION.DOWN)) this.move(1);
          if (input.take(DN.ACTION.HOP)) this.hop();
        }

        // Lane slide: 0.16 s, eased, so the bird reads as leaning rather than teleporting.
        if (this.laneT < 1) {
          this.laneT = Math.min(1, this.laneT + dt / 0.16);
          const e = this.laneT * this.laneT * (3 - 2 * this.laneT);
          this.y = DN.laneY(this.laneFrom) + (DN.laneY(this.lane) - DN.laneY(this.laneFrom)) * e;
        } else {
          this.y = DN.laneY(this.lane);
        }

        if (this.state === STATE.HOP) {
          this.hopT += dt;
          const t = Math.min(1, this.hopT / C.HOP_SECONDS);
          this.hopLift = Math.sin(t * Math.PI) * HOP_LIFT;
          if (t >= 1) {
            this.hopLift = 0;
            this.state = STATE.RUN;
            // The landing beat: a short squash that decays, so a hop ends with weight instead of
            // stopping dead in the air.
            this.landT = 1;
          }
        } else {
          this.hopLift = 0;
        }
        if (this.landT > 0) this.landT = Math.max(0, this.landT - dt / LAND_SECONDS);

        // Gobble: a held Space past the hold threshold spends breath and doubles the stride. With no
        // breath left the bird falls back to a run, so the meter is a budget, never a free toggle.
        const holding = input ? !!input.held[DN.ACTION.GOBBLE] : false;
        this.gobbleHold = holding ? this.gobbleHold + dt : 0;
        const wantsGobble = this.gobbleHold > C.GOBBLE_HOLD_SECONDS && this.breath > 0 && this.stumbleT <= 0;

        if (wantsGobble) {
          this.gobbling = true;
          this.gobbleTime += dt;
          this.breath = Math.max(0, this.breath - dt / C.BREATH_SECONDS);
          if (this.breath <= 0) {
            this.breath = 0;
            this.gobbling = false;
          }
        } else {
          this.gobbling = false;
          if (!holding) this.gobbleTime = 0;
        }

        if (this.state !== STATE.HOP) this.state = this.gobbling ? STATE.GOBBLE : STATE.RUN;
        if (this.stumbleT > 0) {
          this.stumbleT = Math.max(0, this.stumbleT - dt);
          if (this.stumbleT > 0) this.state = STATE.STUMBLE;
        }
        if (this.invulnerable > 0) this.invulnerable = Math.max(0, this.invulnerable - dt);

        // Speed rises a little with the distance so the run tightens, but never outruns the read.
        const ramp = 1 + Math.min(0.35, world.distanceM / 3600);
        const mult = this.gobbling ? C.GOBBLE_MULT : 1;
        this.speedPx = C.BASE_SPEED_PX * ramp * mult;

        const metres = (this.speedPx * dt) / C.PX_PER_M;
        this.travelledPx += this.speedPx * dt;
        this.runPhase += dt * (this.gobbling ? 15 : 8.5);
        return metres;
      },

      // --- drawing -----------------------------------------------------------------------------

      // The title screen's bird: standing still, breathing, head turning slowly to look around. It
      // borrows the same body parts as the run, so the title and the game are visibly the same turkey.
      drawIdle: function (ctx, cx, cy, t) {
        const breathe = 1 + Math.sin(t * 2.1) * 0.022;
        const look = Math.sin(t * 0.7) * 0.10;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1.25, 1.25 * breathe);
        ctx.rotate(-0.04);

        ctx.fillStyle = DN.alpha('#120a08', 0.36);
        ctx.beginPath();
        ctx.ellipse(0, 6, 46, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        this.drawLegs(ctx);
        this.drawTail(ctx);
        this.drawBody(ctx);
        this.drawWing(ctx);

        ctx.save();
        ctx.rotate(look);
        this.drawHead(ctx);
        ctx.restore();

        ctx.restore();
      },

      draw: function (ctx) {
        // A hit blinks the bird out on alternate beats; the grace window is the only invulnerability.
        if (this.invulnerable > 0 && Math.floor(this.invulnerable * 14) % 2 === 0) return;

        const bob = Math.sin(this.runPhase * Math.PI * 2) * 2.6;
        const cy = this.y - this.hopLift + bob;
        const cx = this.x;
        const lean = (this.lane - this.laneFrom) * (1 - this.laneT) * -0.14 + (this.gobbling ? 0.10 : 0);
        const squash = this.bodyScale();

        ctx.save();
        ctx.translate(cx, cy);
        // Squash and stretch scale about the feet, so the bird keeps standing on its lane line: the
        // hop stretches as it leaves the ground and squashes as it lands, and a gobble lengthens it.
        ctx.scale(squash.x, squash.y);
        if (this.stumbleT > 0) {
          ctx.rotate(Math.sin(this.stumbleT * 46) * 0.16);
        } else {
          ctx.rotate(lean);
        }

        // Shadow on the ground the bird is above, not the lane it left.
        ctx.fillStyle = DN.alpha('#120a08', 0.34 * (1 - this.hopLift / HOP_LIFT * 0.6));
        ctx.beginPath();
        ctx.ellipse(0, this.hopLift + 6, 44 - this.hopLift * 0.16, 9, 0, 0, Math.PI * 2);
        ctx.fill();

        this.drawLegs(ctx);
        this.drawTail(ctx);
        this.drawBody(ctx);
        this.drawWing(ctx);
        this.drawHead(ctx);

        ctx.restore();
      },

      // Volume-preserving squash: one axis gains what the other loses, so the bird reads as a soft
      // body rather than a scaled picture. Stretch on the way up, squash on the landing beat, and a
      // small ripple with the stride at a run.
      bodyScale: function () {
        let sy = 1;
        let sx = 1;

        if (this.state === STATE.HOP) {
          const t = Math.min(1, this.hopT / C.HOP_SECONDS);
          // Fastest at the start of the rise, easing back to neutral at the apex.
          sy = 1 + 0.20 * Math.cos(t * Math.PI * 0.5) * (1 - t * 0.35);
        }
        if (this.landT > 0) {
          const k = Math.sin(this.landT * Math.PI);
          sy = 1 - 0.22 * k;
        }
        if (this.state === STATE.GOBBLE) {
          sy += 0.05;
        }
        if (this.state === STATE.RUN || this.state === STATE.STUMBLE) {
          sy += Math.sin(this.runPhase * Math.PI * 4) * 0.035;
        }

        sx = 1 / sy;
        return { x: sx, y: sy };
      },

      drawLegs: function (ctx) {
        const swing = Math.sin(this.runPhase * Math.PI * 2);
        const tuck = this.hopLift > 8 ? 1 : 0;
        ctx.strokeStyle = P.mustard;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';

        const legs = [
          { x: -12, phase: swing },
          { x: 10, phase: -swing },
        ];
        for (let i = 0; i < legs.length; i += 1) {
          const leg = legs[i];
          const step = leg.phase * 10 * (1 - tuck);
          const lift = Math.max(0, leg.phase) * 8 * (1 - tuck);
          ctx.beginPath();
          ctx.moveTo(leg.x, -18);
          ctx.lineTo(leg.x + step * 0.5, -6 - lift - tuck * 10);
          ctx.lineTo(leg.x + step, -tuck * 14);
          ctx.stroke();
          // Three toes, splayed.
          ctx.beginPath();
          ctx.moveTo(leg.x + step, -tuck * 14);
          ctx.lineTo(leg.x + step + 9, 1 - tuck * 14);
          ctx.moveTo(leg.x + step, -tuck * 14);
          ctx.lineTo(leg.x + step - 7, 1 - tuck * 14);
          ctx.stroke();
        }
      },

      drawTail: function (ctx) {
        const fan = [-1.02, -0.62, -0.24, 0.14, 0.52];
        const tones = [P.maroon, P.burntOrange, P.mustard, P.burntOrange, P.maroon];
        const flutter = Math.sin(this.runPhase * Math.PI * 2) * 0.05;

        for (let i = 0; i < fan.length; i += 1) {
          const a = Math.PI + fan[i] + flutter;
          ctx.fillStyle = tones[i];
          ctx.beginPath();
          ctx.moveTo(-16, -44);
          ctx.ellipse(-16, -44, 46, 17, a, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = DN.alpha(P.cream, 0.22);
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      },

      drawBody: function (ctx) {
        // Three layers: a dark under-shell, the warm body, and a cream breast catching the light.
        ctx.fillStyle = DN.shade(P.burntOrange, -0.45);
        ctx.beginPath();
        ctx.ellipse(-2, -34, 40, 33, -0.08, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = P.burntOrange;
        ctx.beginPath();
        ctx.ellipse(0, -36, 37, 31, -0.06, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = DN.shade(P.cream, -0.12);
        ctx.beginPath();
        ctx.ellipse(13, -30, 21, 22, 0.12, 0, Math.PI * 2);
        ctx.fill();

        // Feather rows: short arcs that read as plumage at a glance.
        ctx.strokeStyle = DN.alpha(P.maroon, 0.30);
        ctx.lineWidth = 2;
        for (let r = 0; r < 3; r += 1) {
          ctx.beginPath();
          ctx.arc(-6 + r * 3, -38 + r * 9, 22 - r * 2, 0.35, 1.9);
          ctx.stroke();
        }

        // A gobble ruffles the plumage: spiky feathers stand off the back and the breast catches a
        // warmer light, so the call changes the silhouette and not only the sound.
        if (this.gobbling) {
          const ruffle = Math.sin(this.runPhase * Math.PI * 3) * 0.5 + 0.5;
          ctx.fillStyle = DN.alpha(P.mustard, 0.55 + ruffle * 0.35);
          for (let i = 0; i < 6; i += 1) {
            const a = -2.55 + i * 0.30;
            const r0 = 30 + (i % 2) * 4;
            const r1 = r0 + 11 + ruffle * 5;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * r0, -36 + Math.sin(a) * r0);
            ctx.lineTo(Math.cos(a - 0.11) * r1, -36 + Math.sin(a - 0.11) * r1);
            ctx.lineTo(Math.cos(a + 0.11) * r1, -36 + Math.sin(a + 0.11) * r1);
            ctx.closePath();
            ctx.fill();
          }
          ctx.fillStyle = DN.alpha(P.cream, 0.22 + ruffle * 0.18);
          ctx.beginPath();
          ctx.ellipse(13, -30, 21, 22, 0.12, 0, Math.PI * 2);
          ctx.fill();
        }
      },

      drawWing: function (ctx) {
        const flap = this.gobbling ? Math.sin(this.runPhase * Math.PI * 4) * 0.32 : Math.sin(this.runPhase * Math.PI * 2) * 0.12;
        ctx.save();
        ctx.translate(2, -40);
        ctx.rotate(flap);
        ctx.fillStyle = DN.shade(P.maroon, 0.10);
        ctx.beginPath();
        ctx.ellipse(0, 0, 25, 15, 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = DN.alpha(P.cream, 0.30);
        ctx.beginPath();
        ctx.ellipse(4, -2, 15, 8, 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },

      drawHead: function (ctx) {
        const gobbleTilt = this.gobbling ? -0.30 : 0;
        const bobHead = Math.sin(this.runPhase * Math.PI * 2 + 1.2) * 1.8;
        // The head lifts and the neck cranes when the bird calls: the gobble has to read as posture,
        // not just as two rings of sound.
        const crane = this.gobbling ? -7 : 0;

        ctx.save();
        ctx.translate(30, -66 + bobHead + crane);
        ctx.rotate(gobbleTilt);

        // Neck.
        ctx.fillStyle = DN.shade(P.burntOrange, -0.18);
        ctx.beginPath();
        ctx.ellipse(-10, 10, 11, 17, -0.5, 0, Math.PI * 2);
        ctx.fill();

        // Skull.
        ctx.fillStyle = DN.shade(P.burntOrange, 0.16);
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        // Wattle under the beak, and the beak itself.
        ctx.fillStyle = P.danger;
        ctx.beginPath();
        ctx.ellipse(9, 9, 6, 9, 0.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = P.mustard;
        ctx.beginPath();
        if (this.gobbling) {
          ctx.moveTo(12, -2);
          ctx.lineTo(27, 1);
          ctx.lineTo(12, 8);
        } else {
          ctx.moveTo(12, -1);
          ctx.lineTo(26, 2);
          ctx.lineTo(12, 6);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = DN.shade(P.maroon, 0.2);
        ctx.lineWidth = 1;
        ctx.stroke();

        // The eye: white, a dark pupil, and a catch light. The pupil leans where the bird is going.
        const look = this.gobbling ? 1.4 : 0.8;
        ctx.fillStyle = P.cream;
        ctx.beginPath();
        ctx.arc(4, -4, 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#20110f';
        ctx.beginPath();
        ctx.arc(4 + look, -4, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = DN.alpha(P.cream, 0.9);
        ctx.beginPath();
        ctx.arc(3 + look, -5, 0.9, 0, Math.PI * 2);
        ctx.fill();

        // The gobble itself: two rings leaving the open beak, so the bell is visible in a still frame.
        if (this.gobbling) {
          ctx.strokeStyle = DN.alpha(P.mustard, 0.75);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(28, 3, 7, -0.5, 0.5);
          ctx.stroke();
          ctx.strokeStyle = DN.alpha(P.mustard, 0.4);
          ctx.beginPath();
          ctx.arc(28, 3, 13, -0.5, 0.5);
          ctx.stroke();
        }

        ctx.restore();
      },
    };
  }

  DN.TURKEY_STATE = STATE;
  DN.TURKEY_SIZE = { width: TURKEY_W, height: TURKEY_H };
  DN.createTurkey = createTurkey;
})(window.DN);
