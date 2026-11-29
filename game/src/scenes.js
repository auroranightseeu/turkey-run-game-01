// The five screens — title, play, paused, caught and escaped — and the panels that say what happened.
// Every screen is drawn over the terrain the loop has already painted, so the field is continuous
// behind the menus and the title looks like the place the run happens.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const P = DN.PALETTE;
  const C = DN.CONFIG;
  const SCREEN = { TITLE: 'title', PLAY: 'play', PAUSED: 'paused', CAUGHT: 'caught', ESCAPED: 'escaped' };

  const UI = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const SERIF = 'Georgia, "Times New Roman", serif';

  function panel(ctx, x, y, w, h) {
    ctx.fillStyle = DN.alpha(P.woodDark, 0.90);
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = DN.alpha(P.mustard, 0.55);
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // A warm lift over the whole stage so the two endings are legible at contact-sheet size. The edges
  // keep their depth; only the middle opens up where the action and the banner meet.
  function endLight(ctx, tone) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(560, 420, 60, 560, 420, 760);
    g.addColorStop(0, DN.alpha(P.mustard, 0.26));
    g.addColorStop(0.55, DN.alpha(tone, 0.11));
    g.addColorStop(1, DN.alpha(tone, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, C.FIELD.width, C.FIELD.height);
    ctx.restore();
  }

  // The ending is a band at the foot of the frame, not a card over the action. The catch and the
  // escape are the picture; the band only names what happened and how to play again.
  function endBanner(ctx, world, title, subtitle, tone, detail) {
    const y = 600;
    const h = 112;
    ctx.fillStyle = DN.alpha('#120a08', 0.86);
    ctx.fillRect(0, y, C.FIELD.width, h);
    ctx.fillStyle = DN.alpha(tone, 0.65);
    ctx.fillRect(0, y, C.FIELD.width, 4);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const light = ctx.createRadialGradient(C.FIELD.width / 2, y + 12, 20, C.FIELD.width / 2, y + 12, 720);
    light.addColorStop(0, DN.alpha(tone, 0.16));
    light.addColorStop(1, DN.alpha(tone, 0));
    ctx.fillStyle = light;
    ctx.fillRect(0, y, C.FIELD.width, h);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = tone;
    ctx.font = '700 45px ' + SERIF;
    ctx.fillText(title, 42, y + 47);
    ctx.fillStyle = DN.alpha(P.cream, 0.85);
    ctx.font = 'italic 17px ' + SERIF;
    ctx.fillText(subtitle, 44, y + 72);
    if (detail) {
      ctx.fillStyle = DN.alpha(P.cream, 0.68);
      ctx.font = '13px ' + UI;
      ctx.fillText(detail, 44, y + 94);
    }

    const numbers = [
      ['DISTANCE', Math.floor(world.distanceM) + ' m'],
      ['SCORE', String(Math.floor(world.score))],
      ['BEST', String(Math.floor(world.best)) + ' m'],
    ];
    let x = 360;
    for (let i = 0; i < numbers.length; i += 1) {
      ctx.fillStyle = DN.alpha(P.cream, 0.64);
      ctx.font = '600 12px ' + UI;
      ctx.fillText(numbers[i][0], x, y + 34);
      ctx.fillStyle = P.cream;
      ctx.font = '700 24px "Courier New", ui-monospace, monospace';
      ctx.fillText(numbers[i][1], x, y + 62);
      x += 218;
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = P.mustard;
    ctx.font = '700 17px ' + UI;
    ctx.fillText('Press Space to run again', 1238, y + 46);
    ctx.fillStyle = DN.alpha(P.cream, 0.68);
    ctx.font = '14px ' + UI;
    ctx.fillText('Esc — back to title', 1238, y + 72);
  }

  // The farmer as the title sees him: a shape on the horizon, hat and shoulders, no detail. He is
  // drawn from the same silhouette the chase uses, so the two read as the same man.
  function silhouette(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = DN.alpha('#120a08', 0.72);
    ctx.strokeStyle = DN.alpha(P.mustard, 0.42);
    ctx.lineWidth = 3;

    function stamp(path) {
      path();
      ctx.stroke();
      ctx.fill();
    }

    stamp(() => {
      ctx.beginPath();
      ctx.ellipse(0, 4, 40, 9, 0, 0, Math.PI * 2);
    });
    stamp(() => {
      ctx.beginPath();
      ctx.rect(-20, -84, 40, 62);
    });
    stamp(() => {
      ctx.beginPath();
      ctx.ellipse(0, -96, 15, 16, 0, 0, Math.PI * 2);
    });
    stamp(() => {
      ctx.beginPath();
      ctx.rect(-8, -46, 6, 46);
    });
    stamp(() => {
      ctx.beginPath();
      ctx.rect(4, -46, 6, 46);
    });
    stamp(() => {
      ctx.beginPath();
      ctx.ellipse(0, -112, 34, 8, 0, 0, Math.PI * 2);
    });
    stamp(() => {
      ctx.beginPath();
      ctx.ellipse(0, -118, 18, 11, 0, Math.PI, 0);
    });

    // The bell, still in his hand even at this distance: the one detail that matters.
    stamp(() => {
      ctx.beginPath();
      ctx.arc(26, -74, 7, 0, Math.PI * 2);
    });

    ctx.restore();
  }

  // A medal: a disc on a ribbon, dim until the distance that earns it is beaten.
  function medal(ctx, x, y, metres, earned) {
    const fill = earned ? P.mustard : DN.alpha(P.cream, 0.16);
    const ink = earned ? P.woodDark : DN.alpha(P.cream, 0.34);

    ctx.fillStyle = earned ? DN.alpha(P.danger, 0.9) : DN.alpha(P.cream, 0.10);
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 26);
    ctx.lineTo(x + 7, y - 26);
    ctx.lineTo(x, y - 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = DN.alpha(P.cream, earned ? 0.55 : 0.18);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.font = '700 9px ' + UI;
    ctx.textAlign = 'center';
    ctx.fillText(String(metres), x, y + 3);
  }

  function control(ctx, x, y, key, text) {
    ctx.textAlign = 'left';
    ctx.fillStyle = DN.alpha(P.mustard, 0.9);
    ctx.font = '700 13px ' + UI;
    ctx.fillText(key, x, y);
    ctx.fillStyle = DN.alpha(P.cream, 0.78);
    ctx.font = '14px ' + UI;
    ctx.fillText(text, x + 92, y);
  }

  function prompt(ctx, text, y, world, colour, centre) {
    const pulse = 0.78 + 0.10 * Math.sin(world.time * 3.4);
    ctx.textAlign = 'center';
    ctx.font = '700 22px ' + UI;
    const cx = centre === undefined ? C.FIELD.width / 2 : centre;
    const w = ctx.measureText(text).width + 44;
    ctx.fillStyle = DN.alpha('#120a08', 0.82);
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, y - 24, w, 34, 17);
    ctx.fill();
    ctx.strokeStyle = DN.alpha(colour || P.cream, 0.55);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = DN.alpha(P.cream, pulse);
    ctx.fillText(text, cx, y);
  }

  function stat(ctx, x, y, label, value) {
    ctx.textAlign = 'left';
    ctx.fillStyle = DN.alpha(P.cream, 0.66);
    ctx.font = '600 14px ' + UI;
    ctx.fillText(label, x, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = P.cream;
    ctx.font = '700 26px "Courier New", ui-monospace, monospace';
    ctx.fillText(value, x + 440, y + 1);
  }

  function createScenes() {
    return {
      drawTitle: function (ctx, world) {
        const W = C.FIELD.width;
        const best = Math.floor(world.best || 0);

        ctx.save();
        ctx.textAlign = 'center';

        panel(ctx, 340, 78, 600, 336);

        ctx.fillStyle = P.mustard;
        ctx.font = '700 68px ' + SERIF;
        ctx.fillText('DINNER BELL', W / 2, 172);

        ctx.fillStyle = DN.alpha(P.cream, 0.82);
        ctx.font = 'italic 21px ' + SERIF;
        ctx.fillText('a turkey escape', W / 2, 206);

        // The rule, in one line: what the bell buys and what it costs.
        ctx.fillStyle = DN.alpha(P.cream, 0.62);
        ctx.font = '15px ' + UI;
        ctx.fillText('Gobble to sprint. The gobble is the farmer\'s dinner bell.', W / 2, 238);

        control(ctx, 372, 278, 'SPACE', 'hop — hold to gobble');
        control(ctx, 372, 302, 'UP / DOWN', 'change lane (W / S)');
        control(ctx, 372, 326, 'P', 'pause · ESC quit');

        ctx.fillStyle = DN.alpha(P.cream, 0.66);
        ctx.font = '600 14px ' + UI;
        ctx.textAlign = 'right';
        ctx.fillText('BEST', 700, 366);
        ctx.textAlign = 'left';
        ctx.fillStyle = P.cream;
        ctx.font = '700 30px "Courier New", ui-monospace, monospace';
        ctx.fillText(String(best).padStart(4, '0') + ' m', 712, 368);

        for (let i = 0; i < C.MEDALS_M.length; i += 1) {
          medal(ctx, 856 + i * 44, 358, C.MEDALS_M[i], best >= C.MEDALS_M[i]);
        }

        // The two of them, standing where the run will start: the bird on the ground, the farmer far
        // enough back that the whole chase still fits between them.
        silhouette(ctx, 1010, 604, 1.15);
        world.turkey.drawIdle(ctx, 330, 604, world.time);

        prompt(ctx, 'Press Space to run', 668, world, P.mustard);

        ctx.restore();
      },

      drawPaused: function (ctx, world) {
        ctx.save();
        ctx.fillStyle = DN.alpha('#120a08', 0.55);
        ctx.fillRect(0, 0, C.FIELD.width, C.FIELD.height);

        panel(ctx, 420, 214, 440, 268);

        ctx.textAlign = 'center';
        ctx.fillStyle = P.mustard;
        ctx.font = '700 40px ' + SERIF;
        ctx.fillText('The oven waits.', C.FIELD.width / 2, 288);

        ctx.fillStyle = DN.alpha(P.cream, 0.72);
        ctx.font = '16px ' + UI;
        ctx.fillText('Paused at ' + Math.floor(world.distanceM) + ' m', C.FIELD.width / 2, 322);

        prompt(ctx, 'P or Space — resume', 388, world);
        ctx.fillStyle = DN.alpha(P.cream, 0.62);
        ctx.font = '15px ' + UI;
        ctx.fillText('Esc — quit to title', C.FIELD.width / 2, 434);

        ctx.restore();
      },

      drawCaught: function (ctx, world) {
        // No dim: the farmer holding the bird is the whole point of the frame. Warm oven light lifts
        // the action instead of burying it under an end panel.
        endLight(ctx, P.burntOrange);
        endBanner(ctx, world, 'CAUGHT', 'dinner is served', P.danger);
      },

      drawEscaped: function (ctx, world) {
        endLight(ctx, P.mustard);
        const lives = world.turkey.lives;
        const detail = lives > 0
          ? lives + ' live' + (lives === 1 ? '' : 's') + ' to spare — ' + C.LIVES_BONUS + ' points each'
          : 'by the skin of your feathers';
        endBanner(ctx, world, 'ESCAPED', 'not on the menu', P.mustard, detail);
      },
    };
  }

  DN.SCREEN = SCREEN;
  DN.createScenes = createScenes;
})(window.DN);
