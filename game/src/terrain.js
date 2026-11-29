// The place the run happens: three parallax layers that morph from the farmyard through the barn and
// into the kitchen as the distance grows. Everything is canvas primitives — no image file, no library
// — and every element sits at a slot chosen by a deterministic hash of its index, so the same distance
// always draws the same scene and a staged screenshot is a real render of this code.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const P = DN.PALETTE;
  const F = DN.CONFIG.FIELD;
  const LANES = DN.CONFIG.LANES;

  // 0 at a, 1 at b, smooth between: a zone change never snaps.
  function smoothstep(a, b, x) {
    if (x <= a) return 0;
    if (x >= b) return 1;
    const t = (x - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  // A stable 0..1 from an integer, so a tile's bale or chicken never jumps between frames.
  function hash(n) {
    let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
    x ^= x >>> 13;
    x = Math.imul(x, 0xc2b2ae35);
    x ^= x >>> 16;
    return (x >>> 0) / 4294967296;
  }

  // Every slot whose element can touch the field, with the screen x it lands on.
  function eachTile(offset, spacing, margin, fn) {
    const first = Math.floor((offset - margin) / spacing);
    const last = Math.ceil((offset + F.width + margin) / spacing);
    for (let i = first; i <= last; i += 1) fn(i, i * spacing - offset);
  }

  function createTerrain() {
    // Steam over the kitchen's stove: a handful of wisps, enough to move without costing a frame.
    const steam = [];
    for (let i = 0; i < 12; i += 1) {
      steam.push({ x: 120 + i * 96, y: 300 + (i % 4) * 46, r: 14 + (i % 3) * 7, t: i / 12 });
    }

    function weights(distanceM) {
      const toBarn = smoothstep(392, 512, distanceM);
      const toKitchen = smoothstep(842, 962, distanceM);
      return { farm: 1 - toBarn, barn: toBarn * (1 - toKitchen), kitchen: toKitchen };
    }

    function drawSky(ctx, w) {
      const sky = ctx.createLinearGradient(0, 0, 0, 470);
      sky.addColorStop(0, P.duskSky);
      sky.addColorStop(0.58, DN.shade(P.duskGlow, -0.34));
      sky.addColorStop(1, P.duskGlow);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, F.width, F.height);

      // A low sun sitting on the horizon: the single light source the whole palette is graded
      // against. Additive, with widening haloes, so the sky has a brightest point instead of being
      // one flat band — the thing a contact sheet reads first.
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const sunX = 962;
      const sunY = 392;

      const wide = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 520);
      wide.addColorStop(0, DN.alpha(P.mustard, 0.28));
      wide.addColorStop(0.35, DN.alpha(P.burntOrange, 0.15));
      wide.addColorStop(1, DN.alpha(P.maroon, 0));
      ctx.fillStyle = wide;
      ctx.beginPath();
      ctx.ellipse(sunX, sunY, 520, 250, 0, 0, Math.PI * 2);
      ctx.fill();

      const mid = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
      mid.addColorStop(0, DN.alpha(P.cream, 0.70));
      mid.addColorStop(0.25, DN.alpha(P.mustard, 0.40));
      mid.addColorStop(1, DN.alpha(P.burntOrange, 0));
      ctx.fillStyle = mid;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 190, 0, Math.PI * 2);
      ctx.fill();

      // The disc itself, flattened by the haze.
      ctx.fillStyle = DN.alpha(P.cream, 0.92);
      ctx.beginPath();
      ctx.ellipse(sunX, sunY, 46, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // A few birds crossing the light, small enough to be texture rather than characters.
      ctx.strokeStyle = DN.alpha(P.woodDark, 0.30);
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 5; i += 1) {
        const bx = 180 + i * 133 + Math.sin(i * 2.1) * 26;
        const by = 150 + (i % 3) * 44 + Math.cos(i * 1.7) * 12;
        const s = 4 + (i % 2) * 2;
        ctx.beginPath();
        ctx.moveTo(bx - s, by);
        ctx.quadraticCurveTo(bx - s * 0.4, by - s * 0.9, bx, by - s * 0.15);
        ctx.quadraticCurveTo(bx + s * 0.4, by - s * 0.9, bx + s, by);
        ctx.stroke();
      }

      // The last light on the horizon, warming as the run reaches the kitchen.
      ctx.fillStyle = DN.alpha(P.mustard, 0.12 + 0.16 * w.kitchen);
      ctx.beginPath();
      ctx.ellipse(940, 418, 300, 118, 0, 0, Math.PI * 2);
      ctx.fill();

      if (w.barn > 0.01) {
        ctx.fillStyle = DN.alpha(P.maroon, 0.30 * w.barn);
        ctx.fillRect(0, 0, F.width, 470);
      }
      if (w.kitchen > 0.01) {
        // Indoors, but not a black box: the kitchen is lit by its own oven, so the wall runs from a
        // dark ceiling down to a warm amber floor. A flat dark wash here is what made the cover
        // frame read as "murky" in the contact sheet.
        const room = ctx.createLinearGradient(0, 0, 0, 470);
        room.addColorStop(0, DN.alpha(P.woodDark, 0.62 * w.kitchen));
        room.addColorStop(0.55, DN.alpha(P.woodDark, 0.46 * w.kitchen));
        room.addColorStop(1, DN.alpha(P.burntOrange, 0.30 * w.kitchen));
        ctx.fillStyle = room;
        ctx.fillRect(0, 0, F.width, 470);
      }
    }

    function farFarmyard(ctx, scroll, a) {
      ctx.globalAlpha = a;

      ctx.fillStyle = DN.shade(P.sage, -0.80);
      eachTile(scroll * 0.25, 560, 340, (i, x) => {
        ctx.beginPath();
        ctx.ellipse(x, 466, 300, 88, 0, Math.PI, 0);
        ctx.fill();
      });

      // The silo, one per long stretch of field.
      ctx.fillStyle = DN.shade(P.cream, -0.60);
      eachTile(scroll * 0.25 + 210, 900, 140, (i, x) => {
        const h = 116 + hash(i) * 44;
        ctx.fillRect(x, 470 - h, 46, h);
        ctx.beginPath();
        ctx.ellipse(x + 23, 470 - h, 23, 20, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = DN.shade(P.cream, -0.72);
        ctx.fillRect(x + 8, 470 - h + 26, 30, 5);
        ctx.fillStyle = DN.shade(P.cream, -0.60);
      });

      // A tree line, small and dark, so the horizon is never bare.
      ctx.fillStyle = DN.shade(P.sage, -0.90);
      eachTile(scroll * 0.25 + 90, 150, 80, (i, x) => {
        const r = 20 + hash(i) * 13;
        ctx.beginPath();
        ctx.arc(x, 452, r, Math.PI, 0);
        ctx.fill();
      });
    }

    function farBarn(ctx, scroll, a) {
      ctx.globalAlpha = a;

      // Gambrel roofs, shoulder to shoulder, in the dark.
      ctx.fillStyle = DN.shade(P.maroon, -0.42);
      eachTile(scroll * 0.25, 820, 420, (i, x) => {
        const peak = 336 + hash(i) * 22;
        ctx.beginPath();
        ctx.moveTo(x - 306, 470);
        ctx.lineTo(x - 232, 396);
        ctx.lineTo(x - 152, peak);
        ctx.lineTo(x + 152, peak);
        ctx.lineTo(x + 232, 396);
        ctx.lineTo(x + 306, 470);
        ctx.closePath();
        ctx.fill();
      });

      // A lamp left burning inside, one per barn.
      eachTile(scroll * 0.25 + 120, 820, 120, (i, x) => {
        ctx.fillStyle = DN.alpha(P.mustard, 0.20);
        ctx.beginPath();
        ctx.ellipse(x, 440, 120, 44, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = DN.alpha(P.mustard, 0.85);
        ctx.fillRect(x - 4, 420, 8, 12);
      });

      // Beams across the opening.
      ctx.fillStyle = DN.shade(P.woodDark, -0.25);
      ctx.fillRect(0, 356, F.width, 7);
      eachTile(scroll * 0.25, 820, 200, (i, x) => {
        ctx.fillRect(x - 170, 356, 9, 114);
        ctx.fillRect(x + 161, 356, 9, 114);
      });
    }

    function farKitchen(ctx, scroll, a) {
      ctx.globalAlpha = a;

      // A tiled wall, cream gone warm in the firelight.
      ctx.fillStyle = DN.shade(P.cream, -0.66);
      ctx.fillRect(0, 96, F.width, 374);
      ctx.fillStyle = DN.alpha(P.woodDark, 0.30);
      ctx.fillRect(0, 96, F.width, 10);

      ctx.strokeStyle = DN.alpha(P.woodDark, 0.22);
      ctx.lineWidth = 1;
      eachTile(scroll * 0.25, 96, 96, (i, x) => {
        ctx.beginPath();
        ctx.moveTo(x, 106);
        ctx.lineTo(x, 470);
        ctx.stroke();
      });
      for (let y = 106; y < 470; y += 84) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(F.width, y);
        ctx.stroke();
      }

      // Pots hung on a rail, and the big range behind them.
      ctx.fillStyle = DN.shade(P.steel, -0.35);
      ctx.fillRect(0, 300, F.width, 6);
      eachTile(scroll * 0.25 + 40, 190, 80, (i, x) => {
        const w = 22 + hash(i) * 12;
        ctx.fillStyle = DN.shade(P.steel, -0.30);
        ctx.beginPath();
        ctx.ellipse(x, 322, w, w * 0.62, 0, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = DN.shade(P.steel, -0.55);
        ctx.fillRect(x - 2, 300, 4, 12);
      });
    }

    function midFarmyard(ctx, scroll, a) {
      ctx.globalAlpha = a;
      const off = scroll * 0.5;

      // Fence: posts, then two rails running the whole field.
      ctx.fillStyle = DN.shade(P.woodDark, 0.10);
      eachTile(off, 132, 60, (i, x) => {
        ctx.fillRect(x, 498, 13, 108);
      });
      ctx.fillStyle = P.woodDark;
      ctx.fillRect(0, 518, F.width, 8);
      ctx.fillRect(0, 552, F.width, 8);

      // Hay bales stacked against the fence.
      eachTile(off + 60, 344, 120, (i, x) => {
        const s = 0.9 + hash(i) * 0.3;
        ctx.fillStyle = DN.shade(P.mustard, -0.30);
        ctx.fillRect(x, 560 - 44 * s, 84 * s, 44 * s);
        ctx.fillStyle = DN.shade(P.mustard, -0.10);
        ctx.fillRect(x + 6, 560 - 44 * s + 6, 84 * s - 12, 4);
        ctx.fillStyle = DN.shade(P.mustard, -0.48);
        ctx.fillRect(x + 18, 560 - 44 * s, 4, 44 * s);
        ctx.fillRect(x + 62 * s, 560 - 44 * s, 4, 44 * s);
      });

      // Chickens pecking in the dirt: two arcs and a beak, enough to read at a glance.
      eachTile(off + 190, 268, 60, (i, x) => {
        const bob = 2 + hash(i) * 3;
        const y = 588 - bob;
        ctx.fillStyle = DN.shade(P.cream, -0.18);
        ctx.beginPath();
        ctx.ellipse(x, y, 13, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 11, y - 8, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = P.danger;
        ctx.beginPath();
        ctx.arc(x + 14, y - 12, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = P.mustard;
        ctx.beginPath();
        ctx.moveTo(x + 16, y - 8);
        ctx.lineTo(x + 21, y - 7);
        ctx.lineTo(x + 16, y - 5);
        ctx.closePath();
        ctx.fill();
      });
    }

    function midBarn(ctx, scroll, a) {
      ctx.globalAlpha = a;
      const off = scroll * 0.5;

      // The barn's frame: posts and a beam, close enough to feel the roof overhead.
      ctx.fillStyle = DN.shade(P.woodDark, 0.06);
      eachTile(off, 176, 80, (i, x) => {
        ctx.fillRect(x, 392, 16, 214);
      });
      ctx.fillStyle = DN.shade(P.woodDark, -0.12);
      ctx.fillRect(0, 392, F.width, 12);

      // Hay bales, taller here, stacked against the posts.
      eachTile(off + 88, 352, 120, (i, x) => {
        const s = 1 + hash(i) * 0.25;
        ctx.fillStyle = DN.shade(P.mustard, -0.36);
        ctx.fillRect(x, 606 - 62 * s, 96 * s, 62 * s);
        ctx.fillStyle = DN.shade(P.mustard, -0.16);
        ctx.fillRect(x + 7, 606 - 62 * s + 8, 96 * s - 14, 5);
        ctx.fillStyle = DN.shade(P.mustard, -0.52);
        ctx.fillRect(x + 22, 606 - 62 * s, 5, 62 * s);
        ctx.fillRect(x + 70 * s, 606 - 62 * s, 5, 62 * s);
      });

      // Lanterns hanging from the beam, each with its pool of warm light.
      eachTile(off + 40, 300, 80, (i, x) => {
        const swing = Math.sin((scroll * 0.004) + i) * 3;
        const lx = x + swing;
        ctx.fillStyle = DN.alpha(P.mustard, 0.14);
        ctx.beginPath();
        ctx.ellipse(lx, 470, 78, 62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = DN.shade(P.woodDark, -0.3);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lx, 404);
        ctx.lineTo(lx, 430);
        ctx.stroke();
        ctx.fillStyle = DN.shade(P.steel, -0.2);
        ctx.fillRect(lx - 9, 430, 18, 24);
        ctx.fillStyle = DN.alpha(P.mustard, 0.9);
        ctx.fillRect(lx - 6, 434, 12, 16);
      });
    }

    function midKitchen(ctx, scroll, a) {
      ctx.globalAlpha = a;
      const off = scroll * 0.5;

      // A dresser of plates, then the range with its pots.
      eachTile(off, 210, 90, (i, x) => {
        ctx.fillStyle = DN.shade(P.woodDark, 0.14);
        ctx.fillRect(x, 392, 168, 96);
        ctx.fillStyle = DN.alpha(P.cream, 0.10);
        ctx.fillRect(x, 392, 168, 4);
        for (let r = 0; r < 2; r += 1) {
          for (let c = 0; c < 4; c += 1) {
            ctx.fillStyle = DN.shade(P.cream, -0.10 - r * 0.12);
            ctx.beginPath();
            ctx.ellipse(x + 26 + c * 40, 420 + r * 44, 15, 15, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = DN.alpha(P.maroon, 0.30);
            ctx.beginPath();
            ctx.ellipse(x + 26 + c * 40, 420 + r * 44, 8, 8, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });

      eachTile(off + 120, 420, 160, (i, x) => {
        // The stove body, its hob, and two pots steaming.
        ctx.fillStyle = DN.shade(P.steel, -0.48);
        ctx.fillRect(x, 500, 230, 106);
        ctx.fillStyle = DN.shade(P.steel, -0.28);
        ctx.fillRect(x, 494, 230, 10);
        ctx.fillStyle = DN.alpha(P.danger, 0.55);
        ctx.fillRect(x + 30, 512, 170, 6);
        ctx.fillStyle = DN.shade(P.steel, -0.15);
        ctx.beginPath();
        ctx.ellipse(x + 76, 470, 26, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x + 156, 478, 20, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // The two upper lanes need something to stand on in every zone, or the lane change reads as
    // floating. On the farm they are a bale ledge and a fence rail; in the kitchen, a counter and a
    // plate shelf.
    function drawLanes(ctx, w, scroll) {
      const midY = LANES[1].y;
      const topY = LANES[2].y;

      if (w.farm + w.barn > 0.01) {
        ctx.globalAlpha = w.farm + w.barn;
        ctx.fillStyle = DN.shade(P.mustard, -0.44);
        ctx.fillRect(0, midY, F.width, 44);
        ctx.fillStyle = DN.shade(P.mustard, -0.22);
        eachTile(scroll, 168, 60, (i, x) => {
          ctx.fillRect(x, midY + 5, 150, 3);
          ctx.fillRect(x + 20, midY + 22, 110, 2);
        });
        ctx.fillStyle = DN.shade(P.mustard, -0.62);
        eachTile(scroll + 60, 168, 60, (i, x) => {
          ctx.fillRect(x, midY, 5, 44);
        });

        ctx.fillStyle = DN.shade(P.woodDark, 0.12);
        ctx.fillRect(0, topY, F.width, 9);
        ctx.fillRect(0, topY + 26, F.width, 6);
        eachTile(scroll, 186, 60, (i, x) => {
          ctx.fillRect(x, topY, 12, 52);
        });
      }

      if (w.kitchen > 0.01) {
        ctx.globalAlpha = w.kitchen;
        ctx.fillStyle = DN.shade(P.woodDark, 0.22);
        ctx.fillRect(0, midY, F.width, 46);
        ctx.fillStyle = DN.alpha(P.cream, 0.14);
        ctx.fillRect(0, midY, F.width, 5);
        ctx.fillStyle = DN.shade(P.woodDark, 0.02);
        eachTile(scroll, 148, 60, (i, x) => {
          ctx.fillRect(x + 12, midY + 10, 120, 3);
        });

        ctx.fillStyle = DN.shade(P.woodDark, 0.26);
        ctx.fillRect(0, topY, F.width, 14);
        ctx.fillStyle = DN.alpha(P.cream, 0.16);
        ctx.fillRect(0, topY, F.width, 3);
        eachTile(scroll + 30, 132, 60, (i, x) => {
          ctx.fillStyle = DN.shade(P.cream, -0.14);
          ctx.beginPath();
          ctx.ellipse(x, topY + 34, 14, 14, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = DN.alpha(P.maroon, 0.28);
          ctx.beginPath();
          ctx.ellipse(x, topY + 34, 7, 7, 0, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      ctx.globalAlpha = 1;
    }

    function drawGround(ctx, w, scroll) {
      const y = LANES[0].y;

      ctx.fillStyle = DN.shade(P.sage, -0.62);
      ctx.fillRect(0, y - 4, F.width, F.height - y + 4);

      if (w.farm + w.barn > 0.01) {
        ctx.globalAlpha = w.farm + w.barn;
        ctx.fillStyle = DN.shade(P.sage, -0.48);
        ctx.fillRect(0, y, F.width, F.height - y);
        ctx.fillStyle = DN.shade(P.woodDark, 0.18);
        ctx.fillRect(0, y, F.width, 6);

        // Grass tufts and scattered straw, dense enough that the floor is never a flat band.
        ctx.fillStyle = DN.shade(P.sage, -0.20);
        eachTile(scroll, 54, 40, (i, x) => {
          const h = 6 + hash(i) * 9;
          ctx.fillRect(x, y - h, 2, h);
          ctx.fillRect(x + 4, y - h * 0.7, 2, h * 0.7);
        });
        ctx.fillStyle = DN.alpha(P.mustard, 0.30);
        eachTile(scroll + 22, 96, 40, (i, x) => {
          ctx.fillRect(x, y + 12 + hash(i) * 60, 9, 2);
        });
      }

      if (w.kitchen > 0.01) {
        ctx.globalAlpha = w.kitchen;
        ctx.fillStyle = DN.shade(P.woodDark, 0.30);
        ctx.fillRect(0, y, F.width, F.height - y);
        ctx.fillStyle = DN.alpha(P.cream, 0.10);
        ctx.fillRect(0, y, F.width, 5);
        ctx.strokeStyle = DN.alpha(P.cream, 0.12);
        ctx.lineWidth = 1;
        eachTile(scroll, 92, 92, (i, x) => {
          ctx.beginPath();
          ctx.moveTo(x, y + 5);
          ctx.lineTo(x, F.height);
          ctx.stroke();
        });
        for (let gy = y + 46; gy < F.height; gy += 46) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(F.width, gy);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
    }

    function drawSteam(ctx, w) {
      if (w.kitchen < 0.02) return;
      ctx.globalAlpha = w.kitchen;
      for (let i = 0; i < steam.length; i += 1) {
        const s = steam[i];
        ctx.fillStyle = DN.alpha(P.cream, 0.13 * (1 - s.t) + 0.03);        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.r * (1 + s.t), s.r * (1 + s.t) * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // The kitchen's own light: two warm pools thrown by the range and the ovens, laid additively over
    // the finished room so the walls and floor pick up the fire instead of sitting in a flat wash.
    function drawUpperLight(ctx, w) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // The band above the HUD used to be dead brown. A soft amber wash gives it depth, and a small
      // hanging lamp at a fixed screen x gives the eye a source for the warm light below.
      const wash = ctx.createLinearGradient(0, 0, 0, 250);
      wash.addColorStop(0, DN.alpha(P.mustard, 0.10 + 0.06 * w.kitchen));
      wash.addColorStop(1, DN.alpha(P.burntOrange, 0));
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, F.width, 250);

      const lx = 1080;
      const glow = ctx.createRadialGradient(lx, 92, 6, lx, 92, 190);
      glow.addColorStop(0, DN.alpha(P.mustard, 0.30));
      glow.addColorStop(0.45, DN.alpha(P.burntOrange, 0.10));
      glow.addColorStop(1, DN.alpha(P.burntOrange, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, 92, 190, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = DN.alpha(P.woodDark, 0.72);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, 62);
      ctx.stroke();
      ctx.fillStyle = DN.shade(P.steel, -0.30);
      ctx.beginPath();
      ctx.moveTo(lx - 22, 80);
      ctx.lineTo(lx + 22, 80);
      ctx.lineTo(lx + 14, 62);
      ctx.lineTo(lx - 14, 62);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = DN.alpha(P.mustard, 0.92);
      ctx.beginPath();
      ctx.ellipse(lx, 82, 13, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawHaze(ctx, w) {
      // One precomputed gradient, two stops: a warm veil that makes the far wall recede without a
      // per-pixel operation or a second copy of the scene.
      const haze = ctx.createLinearGradient(0, 96, 0, 560);
      haze.addColorStop(0, DN.alpha(P.burntOrange, 0.10 + 0.07 * w.kitchen));
      haze.addColorStop(0.62, DN.alpha(P.mustard, 0.025));
      haze.addColorStop(1, DN.alpha(P.burntOrange, 0));
      ctx.fillStyle = haze;
      ctx.fillRect(0, 96, F.width, 464);

      const vignette = ctx.createRadialGradient(640, 380, 320, 640, 380, 830);
      vignette.addColorStop(0, DN.alpha('#120a08', 0));
      vignette.addColorStop(1, DN.alpha('#120a08', 0.24));
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, F.width, F.height);
    }

    function drawRoomLight(ctx, w) {
      if (w.kitchen < 0.02) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = w.kitchen;

      const a = ctx.createRadialGradient(300, 470, 20, 300, 470, 420);
      a.addColorStop(0, DN.alpha(P.mustard, 0.26));
      a.addColorStop(0.45, DN.alpha(P.burntOrange, 0.12));
      a.addColorStop(1, DN.alpha(P.maroon, 0));
      ctx.fillStyle = a;
      ctx.beginPath();
      ctx.ellipse(300, 470, 420, 300, 0, 0, Math.PI * 2);
      ctx.fill();

      const b = ctx.createRadialGradient(1010, 430, 10, 1010, 430, 360);
      b.addColorStop(0, DN.alpha(P.mustard, 0.22));
      b.addColorStop(0.4, DN.alpha(P.burntOrange, 0.10));
      b.addColorStop(1, DN.alpha(P.maroon, 0));
      ctx.fillStyle = b;
      ctx.beginPath();
      ctx.ellipse(1010, 430, 360, 280, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    return {
      update: function (dt, distanceM) {
        const w = weights(distanceM);
        if (w.kitchen < 0.02) return;
        for (let i = 0; i < steam.length; i += 1) {
          const s = steam[i];
          s.t += dt * 0.30;
          if (s.t >= 1) {
            s.t = 0;
            s.x = 120 + ((i * 137) % 1040);
            s.y = 300 + (i % 4) * 46;
          }
          s.y -= dt * 26;
        }
      },

      draw: function (ctx, distanceM) {
        const w = weights(distanceM);
        const scroll = distanceM * DN.CONFIG.PX_PER_M;

        drawSky(ctx, w);

        if (w.farm > 0.01) farFarmyard(ctx, scroll, w.farm);
        if (w.barn > 0.01) farBarn(ctx, scroll, w.barn);
        if (w.kitchen > 0.01) farKitchen(ctx, scroll, w.kitchen);
        ctx.globalAlpha = 1;

        if (w.farm > 0.01) midFarmyard(ctx, scroll, w.farm);
        if (w.barn > 0.01) midBarn(ctx, scroll, w.barn);
        if (w.kitchen > 0.01) midKitchen(ctx, scroll, w.kitchen);
        ctx.globalAlpha = 1;

        drawLanes(ctx, w, scroll);
        drawGround(ctx, w, scroll);
        drawRoomLight(ctx, w);
        drawSteam(ctx, w);
        drawUpperLight(ctx, w);
        drawHaze(ctx, w);
      },
    };
  }

  DN.zoneWeights = function (distanceM) {
    const toBarn = smoothstep(392, 512, distanceM);
    const toKitchen = smoothstep(842, 962, distanceM);
    return { farm: 1 - toBarn, barn: toBarn * (1 - toKitchen), kitchen: toKitchen };
  };
  DN.createTerrain = createTerrain;
})(window.DN);
