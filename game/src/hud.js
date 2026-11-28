// The HUD: distance and score on the left, the two meters that carry the twist in the middle, lives
// on the right, and the SPOTTED flash when the farmer's rage fills. Every number is cached as a string
// and rebuilt only when its value changes, so a steady frame allocates nothing.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const P = DN.PALETTE;
  const C = DN.CONFIG;

  const UI = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const MONO = '"Courier New", ui-monospace, monospace';

  function pad(value, width) {
    let s = String(Math.max(0, Math.floor(value)));
    while (s.length < width) s = '0' + s;
    return s;
  }

  // A translucent slab behind each cluster. 0.88 over the brightest terrain still leaves cream text
  // at about 8:1, so the HUD is readable against sky, grass and kitchen tile alike.
  function slab(ctx, x, y, w, h) {
    ctx.fillStyle = DN.alpha(P.woodDark, 0.88);
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = DN.alpha(P.mustard, 0.34);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function label(ctx, text, x, y) {
    ctx.fillStyle = P.cream;
    ctx.font = '600 14px ' + UI;
    ctx.textAlign = 'left';
    ctx.fillText(text, x, y);
  }

  function bar(ctx, x, y, w, h, fill, color, hot) {
    ctx.fillStyle = DN.alpha('#120a08', 0.62);
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, h / 2);
    ctx.fill();

    const inner = Math.max(0, Math.min(1, fill));
    const width = (w - 4) * inner;
    if (width > 1) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, width, h - 4, Math.min((h - 4) / 2, width / 2));
      ctx.fill();
      if (hot) {
        ctx.fillStyle = DN.alpha(P.cream, 0.28);
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 3, width, (h - 4) * 0.36, (h - 4) * 0.18);
        ctx.fill();
      }
    }

    ctx.strokeStyle = DN.alpha(P.cream, 0.38);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, h / 2);
    ctx.stroke();
  }

  // A brass bell, drawn small: the RAGE meter's icon, and the reason the meter is a bell at all.
  function bell(ctx, x, y, s, swing) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(swing);

    ctx.fillStyle = P.mustard;
    ctx.beginPath();
    ctx.moveTo(-7 * s, 5 * s);
    ctx.bezierCurveTo(-7 * s, -1 * s, -5 * s, -3 * s, -5 * s, -7 * s);
    ctx.bezierCurveTo(-5 * s, -12 * s, 5 * s, -12 * s, 5 * s, -7 * s);
    ctx.bezierCurveTo(5 * s, -3 * s, 7 * s, -1 * s, 7 * s, 5 * s);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = DN.shade(P.mustard, -0.4);
    ctx.fillRect(-8 * s, 5 * s, 16 * s, 2 * s);
    ctx.beginPath();
    ctx.arc(0, 8.5 * s, 2 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = DN.shade(P.woodDark, 0.2);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -12 * s);
    ctx.lineTo(0, -15 * s);
    ctx.stroke();

    ctx.restore();
  }

  // One life: a bird so small it is a silhouette, but the tail fan still reads as a turkey.
  function bird(ctx, x, y, alive) {
    ctx.fillStyle = alive ? P.cream : DN.alpha(P.cream, 0.20);

    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x - 6, y - 1, 7, 2.6, Math.PI + i * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(x, y, 7.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 6, y - 7, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = alive ? P.mustard : DN.alpha(P.mustard, 0.20);
    ctx.beginPath();
    ctx.moveTo(x + 9, y - 8);
    ctx.lineTo(x + 13, y - 6.5);
    ctx.lineTo(x + 9, y - 5);
    ctx.closePath();
    ctx.fill();
  }

  function createHud() {
    return {
      strings: { distance: '0000', score: '000000' },
      last: { distance: -1, score: -1 },
      spottedPulse: 0,

      update: function (dt, world) {
        const metres = Math.floor(world.distanceM);
        if (metres !== this.last.distance) {
          this.last.distance = metres;
          this.strings.distance = pad(metres, 4);
        }
        const score = Math.floor(world.score);
        if (score !== this.last.score) {
          this.last.score = score;
          this.strings.score = pad(score, 6);
        }
        this.spottedPulse += dt * 9;
      },

      draw: function (ctx, world) {
        const turkey = world.turkey;
        const farmer = world.farmer;
        const rage = farmer ? farmer.rage : 0;
        const full = rage >= C.RAGE_MAX - 0.5;

        ctx.save();
        ctx.textBaseline = 'alphabetic';

        // --- distance, top left ---------------------------------------------------------------
        slab(ctx, 28, 20, 246, 96);
        label(ctx, 'DISTANCE', 46, 44);
        ctx.fillStyle = P.cream;
        ctx.font = '700 42px ' + MONO;
        ctx.textAlign = 'left';
        ctx.fillText(this.strings.distance, 46, 88);
        const distWidth = ctx.measureText(this.strings.distance).width;
        ctx.font = '600 18px ' + UI;
        ctx.fillStyle = DN.alpha(P.cream, 0.82);
        ctx.fillText('m', 46 + distWidth + 8, 88);

        // --- score, bottom left ---------------------------------------------------------------
        slab(ctx, 28, 612, 246, 96);
        label(ctx, 'SCORE', 46, 636);
        ctx.fillStyle = P.cream;
        ctx.font = '700 42px ' + MONO;
        ctx.textAlign = 'left';
        ctx.fillText(this.strings.score, 46, 680);

        // --- breath and rage, top centre -------------------------------------------------------
        slab(ctx, 452, 20, 376, 118);

        label(ctx, 'GOBBLE', 470, 44);
        ctx.textAlign = 'right';
        ctx.fillStyle = DN.alpha(P.cream, 0.82);
        ctx.font = '600 13px ' + UI;
        ctx.fillText(Math.round(turkey.breath * 100) + '%', 810, 44);
        ctx.textAlign = 'left';
        bar(ctx, 470, 52, 340, 16, turkey.breath, turkey.gobbling ? P.burntOrange : P.mustard, true);

        label(ctx, 'RAGE', 470, 96);
        ctx.textAlign = 'right';
        // Cream, not danger: at 13px the red would fall under the 7:1 the HUD promises. The bar and
        // the SPOTTED word carry the alarm instead, where the size earns the lower ratio.
        ctx.fillStyle = DN.alpha(P.cream, 0.82);
        ctx.font = '600 13px ' + UI;
        ctx.fillText(Math.round(rage) + '%', 810, 96);
        ctx.textAlign = 'left';
        bar(ctx, 470, 104, 340, 16, rage / C.RAGE_MAX, full ? P.danger : P.maroon, full);

        bell(ctx, 448, 92, 0.85, Math.sin(world.time * (5 + rage * 0.09)) * (0.12 + (rage / C.RAGE_MAX) * 0.5));

        // --- lives, top right ------------------------------------------------------------------
        slab(ctx, 1096, 20, 156, 96);
        label(ctx, 'LIVES', 1114, 44);
        for (let i = 0; i < C.LIVES; i += 1) {
          bird(ctx, 1128 + i * 42, 76, i < turkey.lives);
        }

        // --- SPOTTED ---------------------------------------------------------------------------
        // The red of a hit is drawn by fx, which keeps it to the edges; a full-screen wash here
        // would tint the art and flatten the very frame the alarm is meant to sharpen.
        if (full) {
          const pulse = 0.55 + 0.45 * Math.sin(this.spottedPulse);
          // Kept to the corners: a wash over the whole field would tint the art red and flatten the
          // frame, which is the opposite of what the alarm is for.
          const g = ctx.createRadialGradient(
            C.FIELD.width / 2, C.FIELD.height / 2, 470,
            C.FIELD.width / 2, C.FIELD.height / 2, 820,
          );
          g.addColorStop(0, DN.alpha(P.danger, 0));
          g.addColorStop(1, DN.alpha(P.danger, 0.20 + 0.13 * pulse));
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, C.FIELD.width, C.FIELD.height);

          ctx.textAlign = 'center';
          ctx.font = '700 44px ' + UI;
          ctx.fillStyle = DN.alpha('#120a08', 0.55);
          ctx.fillText('SPOTTED', C.FIELD.width / 2 + 3, 175);
          ctx.fillStyle = P.danger;
          ctx.fillText('SPOTTED', C.FIELD.width / 2, 172);
          ctx.strokeStyle = DN.alpha(P.cream, 0.55 * pulse);
          ctx.lineWidth = 1.5;
          ctx.strokeText('SPOTTED', C.FIELD.width / 2, 172);
        }

        ctx.restore();
      },
    };
  }

  DN.createHud = createHud;
})(window.DN);
