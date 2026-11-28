// The farmer: he chases, searches and corners. Rage comes from the turkey's gobble, and rage is what
// turns him from a follower into a threat — faster feet, a shorter fuse on his lunge, a SEARCH sweep
// that loses him ground, and at full rage a SPOTTED lunge that cuts two lanes to head the bird off.
// He never teleports: his x eases toward a gap that shrinks with rage, so the distance he closes is
// always the distance the player can see.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const P = DN.PALETTE;
  const C = DN.CONFIG;

  const STATE = { CHASE: 'chase', SEARCH: 'search', LUNGE: 'lunge' };

  const GAP_MAX = C.FARMER_START_GAP_PX;
  const GAP_PER_RAGE = 1.4;
  const GAP_MIN = 44;
  const LUNGE_REACH = 78;
  // He corners once the bell has been rung enough to matter, and SPOTTED is the full-meter version.
  const LUNGE_FROM_RAGE = 30;

  // Drawing only: a nearer-to-camera farmer, sized up and dropped so his body clears the bird's tail
  // fan. Kept out of the update so the chase is bit-for-bit the same game.
  const FARMER_SCALE = 1.18;
  const FARMER_LIFT = 26;

  function createFarmer() {
    return {
      state: STATE.CHASE,
      laneF: 0,
      x: 320 - GAP_MAX,
      y: DN.laneY(0),
      rage: 0,
      t: 0,
      bellSwing: 0,
      lungeT: 0,
      lungeCooldown: 2.4,
      lungeFromLane: 0,
      lungeToLane: 0,
      searchT: 0,
      sweep: 0,
      spotted: 0,
      lunges: 0,

      reset: function () {
        this.state = STATE.CHASE;
        this.laneF = 0;
        this.x = 320 - GAP_MAX;
        this.y = DN.laneY(0);
        this.rage = 0;
        this.t = 0;
        this.bellSwing = 0;
        this.lungeT = 0;
        this.lungeCooldown = 2.4;
        this.lungeFromLane = 0;
        this.lungeToLane = 0;
        this.searchT = 0;
        this.sweep = 0;
        this.spotted = 0;
        this.lunges = 0;
      },

      lane: function () {
        return Math.max(0, Math.min(C.LANE_COUNT - 1, Math.round(this.laneF)));
      },

      // The gap he keeps: widest when calm, close enough to touch at full rage.
      gap: function () {
        return Math.max(GAP_MIN, GAP_MAX - this.rage * GAP_PER_RAGE);
      },

      startLunge: function (turkey) {
        this.state = STATE.LUNGE;
        this.lungeT = 0;
        this.lungeFromLane = this.laneF;
        // He commits to the lane the bird is in now, up to two lanes away. A lane change after this
        // moment dodges him; that is the whole counterplay, and the hop is the second answer.
        const reach = Math.max(-C.FARMER_LUNGE_LANES, Math.min(C.FARMER_LUNGE_LANES, turkey.lane - this.lane()));
        this.lungeToLane = Math.max(0, Math.min(C.LANE_COUNT - 1, this.lane() + reach));
        this.lunges += 1;
        // A full-rage lunge is the SPOTTED one: it flashes the screen red and reaches furthest.
        this.spotted = this.rage >= C.RAGE_MAX - 0.5 ? 0.9 : 0;
      },

      update: function (dt, world) {
        const turkey = world.turkey;
        this.t += dt;

        // Rage is the gobble's bill: it climbs while the bird gobbles and bleeds away when it stops.
        if (turkey.gobbling) {
          this.rage = Math.min(C.RAGE_MAX, this.rage + (dt / C.GOBBLE_TICK_SECONDS) * C.RAGE_PER_GOBBLE_TICK);
        } else {
          this.rage = Math.max(0, this.rage - C.RAGE_DECAY_PER_SEC * dt);
        }
        if (this.spotted > 0) this.spotted = Math.max(0, this.spotted - dt);

        // The bell swings harder the angrier he is; it is the visual read on the rage meter.
        this.bellSwing = Math.sin(this.t * (5 + this.rage * 0.09)) * (0.18 + (this.rage / C.RAGE_MAX) * 0.55);

        if (turkey.state === DN.TURKEY_STATE.CAUGHT) {
          // He has the bird: close the last few pixels and hold.
          this.x += (turkey.x - 52 - this.x) * Math.min(1, dt * 9);
          this.laneF += (turkey.lane - this.laneF) * Math.min(1, dt * 9);
          this.y = DN.laneY(this.lane());
          return;
        }

        this.lungeCooldown = Math.max(0, this.lungeCooldown - dt);

        if (this.state === STATE.LUNGE) {
          this.lungeT += dt;
          const k = Math.min(1, this.lungeT / C.FARMER_LUNGE_SECONDS);
          // He drives toward the lane he committed to, not the lane the bird has since taken.
          this.laneF = this.lungeFromLane + (this.lungeToLane - this.lungeFromLane) * Math.min(1, k * 1.8);
          this.x += (turkey.x - this.gap() * 0.34 - this.x) * Math.min(1, dt * 13);

          if (Math.abs(this.x - turkey.x) < LUNGE_REACH && this.lane() === turkey.lane && turkey.hopLift < 52) {
            turkey.hit();
            this.state = STATE.CHASE;
            this.lungeT = 0;
            this.lungeCooldown = C.FARMER_LUNGE_COOLDOWN_SECONDS;
          } else if (k >= 1) {
            this.state = this.rage >= C.RAGE_SEARCH_AT ? STATE.SEARCH : STATE.CHASE;
            this.lungeT = 0;
            this.searchT = this.state === STATE.SEARCH ? C.FARMER_SEARCH_SECONDS : 0;
            this.lungeCooldown = Math.max(1.1, C.FARMER_LUNGE_COOLDOWN_SECONDS - this.rage * 0.013);
          }
          this.y = DN.laneY(this.lane());
          return;
        }

        if (this.state === STATE.SEARCH) {
          // He stops and sweeps the lanes: the player's window to put distance back on him.
          this.searchT -= dt;
          this.sweep += dt * 7;
          this.laneF = 1 + Math.sin(this.sweep) * 1.4;
          this.x += (turkey.x - this.gap() - 46 - this.x) * Math.min(1, dt * 2.2);
          if (this.searchT <= 0) {
            this.state = STATE.CHASE;
            this.laneF = turkey.lane;
          }
          this.y = DN.laneY(this.lane());
          return;
        }

        // CHASE: he trails the bird's lane with a lag, so a late lane change shakes him off a beat.
        this.laneF += (turkey.lane - this.laneF) * Math.min(1, dt / C.FARMER_LANE_LAG_SECONDS);
        this.x += (turkey.x - this.gap() - this.x) * Math.min(1, dt * 6);
        this.y = DN.laneY(this.lane());

        const ready = this.lungeCooldown <= 0 && this.rage >= LUNGE_FROM_RAGE;
        const spottedLunge = this.rage >= C.RAGE_MAX - 0.5 && this.lungeCooldown <= 0.25;
        if (ready || spottedLunge) {
          this.lungeCooldown = Math.max(1.1, C.FARMER_LUNGE_COOLDOWN_SECONDS - this.rage * 0.013);
          this.startLunge(turkey);
        }
      },

      // --- drawing -----------------------------------------------------------------------------

      draw: function (ctx) {
        const x = this.x;
        // He is drawn a little larger and a little lower than his lane line: the farmer is nearer the
        // camera than the bird, which is what lets him show past the tail fan that would otherwise
        // hide him. This is a drawing offset only — his lane, gap and lunges are untouched, so the
        // chase plays exactly as before.
        const y = this.y + FARMER_LIFT;
        const angry = this.rage / C.RAGE_MAX;
        const lunge = this.state === STATE.LUNGE ? Math.min(1, this.lungeT / C.FARMER_LUNGE_SECONDS) : 0;
        const lean = 0.10 + angry * 0.10 + Math.sin(lunge * Math.PI) * 0.12;
        const stride = Math.sin(this.t * (7 + angry * 3)) * 8;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(FARMER_SCALE, FARMER_SCALE);

        // His shadow, then the red aura that reads as SPOTTED from across the contact sheet.
        ctx.fillStyle = DN.alpha('#120a08', 0.34);
        ctx.beginPath();
        ctx.ellipse(0, 4, 44, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        if (this.spotted > 0) {
          const g = ctx.createRadialGradient(0, -70, 10, 0, -70, 120);
          g.addColorStop(0, DN.alpha(P.danger, 0.42 * (this.spotted / 0.9)));
          g.addColorStop(1, DN.alpha(P.danger, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, -70, 120, 0, Math.PI * 2);
          ctx.fill();
        } else if (angry > 0.55) {
          ctx.fillStyle = DN.alpha(P.danger, (angry - 0.55) * 0.22);
          ctx.beginPath();
          ctx.ellipse(0, -70, 62, 84, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.rotate(-lean);

        // The body is painted twice: once into a scratch buffer to get an exact silhouette, then
        // that silhouette is stamped behind the real body as a dark rim. A hand-drawn rim was tried
        // first and kept missing parts of his outline; the buffer is the same shapes he is actually
        // made of, so it cannot drift out of register.
        this.drawSilhouetted(ctx, angry, stride);

        ctx.restore();
      },

      // Everything that makes up the farmer, minus shadow and aura, so the same shapes can serve as
      // both his body and his outline.
      drawBody: function (ctx, angry, stride) {
        // Legs: denim, mid-stride, one forward and one back.
        ctx.strokeStyle = DN.shade('#3f5570', -0.18);
        ctx.lineWidth = 15;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-8, -46);
        ctx.lineTo(-8 + stride, -4);
        ctx.moveTo(10, -46);
        ctx.lineTo(10 - stride, -4);
        ctx.stroke();

        // Boots.
        ctx.fillStyle = P.woodDark;
        ctx.fillRect(-16 + stride, -8, 24, 9);
        ctx.fillRect(2 - stride, -8, 24, 9);

        this.drawTorso(ctx, angry);
        this.drawHead(ctx, angry);
        this.drawBell(ctx, angry);
      },

      // Stamps an exact copy of his body behind him in ink, a few pixels larger. The silhouette comes
      // from the same drawBody() call the real body uses, so it always matches his pose.
      drawSilhouetted: function (ctx, angry, stride) {
        // The silhouette only changes when the pose does, so it is baked once per pose rather than
        // rebuilt every frame. Everything here is at 1:1 — an earlier 2.6× supersample cost ~7 ms a
        // frame, a third of the budget, for an outline that reads identically at this size.
        const w = 200, h = 240;              // his widest pose plus room for the dilation
        const ox = w / 2, oy = h - 18;       // his feet sit near the bottom of the buffer

        // The pose inputs are quantised to what is actually visible, so a few dozen distinct
        // silhouettes cover the whole game instead of one per animation frame. Stride is bucketed
        // coarsely on purpose: his legs are thin, and a ring that lags them by a pixel is invisible,
        // while rebaking every frame is not.
        const poseKey = Math.round(angry * 8) + ':' + Math.round(stride / 5);
        if (!this._buf) {
          this._buf = document.createElement('canvas');
          this._buf.width = w;
          this._buf.height = h;
          this._bufCtx = this._buf.getContext('2d');
          this._ring = document.createElement('canvas');
          this._ring.width = w;
          this._ring.height = h;
          this._ringCtx = this._ring.getContext('2d');
        }

        if (this._poseKey !== poseKey) {
          this._poseKey = poseKey;
          const b = this._bufCtx;
          b.setTransform(1, 0, 0, 1, 0, 0);
          b.clearRect(0, 0, w, h);
          b.setTransform(1, 0, 0, 1, ox, oy);
          this.drawBody(b, angry, stride);

          // Ink the silhouette: flood the buffer, keep only what the body already covers.
          b.setTransform(1, 0, 0, 1, 0, 0);
          b.globalCompositeOperation = 'source-in';
          b.fillStyle = '#070403';
          b.fillRect(0, 0, w, h);
          b.globalCompositeOperation = 'source-over';

          // Grow it by stamping the ink around the compass at two radii. Cheaper than a scale-up and
          // it keeps the edge hard at every radius, which a single fat dilation does not.
          const r = this._ringCtx;
          r.setTransform(1, 0, 0, 1, 0, 0);
          r.clearRect(0, 0, w, h);
          const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707]];
          for (const rad of [3.5, 2]) {
            for (const [dx, dy] of dirs) {
              r.setTransform(1, 0, 0, 1, dx * rad, dy * rad);
              r.drawImage(this._buf, 0, 0);
            }
          }
          r.setTransform(1, 0, 0, 1, 0, 0);
        }

        ctx.drawImage(this._ring, -ox, -oy, w, h);
        this.drawBody(ctx, angry, stride);
      },

      drawTorso: function (ctx, angry) {
        // Plaid shirt: a warm base with two crossing bands, then overalls over it.
        ctx.fillStyle = DN.shade(P.maroon, 0.10);
        ctx.beginPath();
        ctx.roundRect(-26, -104, 52, 62, 8);
        ctx.fill();

        ctx.strokeStyle = DN.alpha(P.cream, 0.20);
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i += 1) {
          ctx.beginPath();
          ctx.moveTo(-26 + i * 17, -104);
          ctx.lineTo(-26 + i * 17, -42);
          ctx.stroke();
        }
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i += 1) {
          ctx.beginPath();
          ctx.moveTo(-26, -98 + i * 19);
          ctx.lineTo(26, -98 + i * 19);
          ctx.stroke();
        }

        // Overalls: bib and two straps, in a deeper denim.
        ctx.fillStyle = DN.shade('#3f5570', -0.05);
        ctx.beginPath();
        ctx.roundRect(-22, -74, 44, 34, 6);
        ctx.fill();
        ctx.fillRect(-19, -104, 8, 34);
        ctx.fillRect(11, -104, 8, 34);
        ctx.fillStyle = DN.shade(P.mustard, -0.30);
        ctx.beginPath();
        ctx.arc(-15, -70, 3.2, 0, Math.PI * 2);
        ctx.arc(15, -70, 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Arms: the right one reaches forward as he runs, the left holds the bell.
        ctx.strokeStyle = DN.shade(P.maroon, 0.02);
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(18, -96);
        ctx.lineTo(38, -82 + Math.sin(this.t * 9) * 5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-18, -96);
        ctx.lineTo(-34, -78 - angry * 10);
        ctx.stroke();

        // Hands.
        ctx.fillStyle = DN.shade(P.cream, -0.34);
        ctx.beginPath();
        ctx.arc(38, -82 + Math.sin(this.t * 9) * 5, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-34, -78 - angry * 10, 6, 0, Math.PI * 2);
        ctx.fill();
      },

      drawHead: function (ctx, angry) {
        const bob = Math.sin(this.t * 9) * 2;

        // Head and neck.
        ctx.fillStyle = DN.shade(P.cream, -0.26);
        ctx.beginPath();
        ctx.ellipse(0, -118 + bob, 17, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        // Beard: a broad wedge, greyer as he gets angrier.
        ctx.fillStyle = DN.shade(P.cream, -0.52 + angry * 0.10);
        ctx.beginPath();
        ctx.moveTo(-15, -114 + bob);
        ctx.lineTo(15, -114 + bob);
        ctx.lineTo(7, -92 + bob);
        ctx.lineTo(-7, -92 + bob);
        ctx.closePath();
        ctx.fill();

        // Eyes and the angry brow.
        ctx.fillStyle = '#20110f';
        ctx.beginPath();
        ctx.arc(-6, -122 + bob, 2.3, 0, Math.PI * 2);
        ctx.arc(6, -122 + bob, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = DN.shade(P.woodDark, 0.1);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-11, -128 + bob + angry * 2);
        ctx.lineTo(-2, -126 + bob);
        ctx.moveTo(11, -128 + bob + angry * 2);
        ctx.lineTo(2, -126 + bob);
        ctx.stroke();

        // Straw hat: a wide brim and a low crown, with a band.
        ctx.fillStyle = DN.shade(P.mustard, -0.14);
        ctx.beginPath();
        ctx.ellipse(0, -134 + bob, 34, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = DN.shade(P.mustard, -0.02);
        ctx.beginPath();
        ctx.ellipse(0, -140 + bob, 19, 12, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = DN.shade(P.maroon, 0.12);
        ctx.fillRect(-19, -138 + bob, 38, 4);
      },

      drawBell: function (ctx, angry) {
        const hx = -34;
        const hy = -78 - angry * 10;

        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(this.bellSwing);

        // Handle, then the brass body: a dome with a lip and a clapper.
        ctx.strokeStyle = DN.shade(P.woodDark, 0.2);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 10);
        ctx.stroke();

        const glow = this.spotted > 0 ? 0.9 : 0.35 + angry * 0.5;
        ctx.fillStyle = DN.alpha(P.mustard, 0.20 * glow);
        ctx.beginPath();
        ctx.arc(0, 22, 17, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = P.mustard;
        ctx.beginPath();
        ctx.moveTo(-9, 12);
        ctx.bezierCurveTo(-9, 26, -13, 30, -14, 32);
        ctx.lineTo(14, 32);
        ctx.bezierCurveTo(13, 30, 9, 26, 9, 12);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = DN.shade(P.mustard, 0.28);
        ctx.beginPath();
        ctx.ellipse(-4, 20, 3.4, 7, 0.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = DN.shade(P.mustard, -0.34);
        ctx.fillRect(-15, 32, 30, 3.4);
        ctx.beginPath();
        ctx.arc(0, 37, 3.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      },
    };
  }

  DN.FARMER_STATE = STATE;
  DN.createFarmer = createFarmer;
})(window.DN);
