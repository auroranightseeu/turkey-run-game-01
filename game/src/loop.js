// Boot and the one loop. This file wires the parts together and owns nothing else: it makes the
// systems, advances the world in fixed 1/60 s steps (several in a slow frame, none in a fast one),
// reads the two edge-triggered actions, and paints whatever screen is current. No rule of the game
// lives here — the turkey moves itself, the terrain scrolls itself, and a phase that adds a system
// only has to add its update() and draw() to the two lists below.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const CONFIG = DN.CONFIG;
  const SCREEN = DN.SCREEN;

  // The longest frame the loop catches up on: a longer stall (a hidden tab) is dropped, not replayed.
  const MAX_FRAME = 0.25;
  // A frame never runs more than this many steps, so a stall cannot spiral into a long catch-up.
  const MAX_STEPS = 8;

  function boot() {
    const canvas = document.getElementById('game');
    const status = document.getElementById('status');
    const ctx = canvas.getContext('2d', { alpha: false });

    const params = new URLSearchParams(window.location.search);
    const seed = DN.seedFromParam(params.get('seed'));

    const world = {
      screen: SCREEN.TITLE,
      time: 0,
      distanceM: 0,
      score: 0,
      seed: seed,
      best: readBest(),
      rng: DN.createRng(seed),
      input: null,
      terrain: DN.createTerrain(),
      turkey: DN.createTurkey(),
      farmer: DN.createFarmer(),
      hazards: DN.createHazards(),
      corn: DN.createCorn(),
      hud: DN.createHud(),
      fx: DN.createFx(),
      audio: DN.createAudio(),
      scenes: DN.createScenes(),
      // What the effects have already reacted to, so one hit makes one burst.
      seenHits: 0,
      seenCorn: 0,
      seenLandT: 0,
      gobbleEmit: 0,
    };

    const input = DN.createInput(canvas);
    world.input = input;

    // A read-only handle on the live world, so an automated playthrough can check that a real run
    // reaches both endings without guessing from pixels. The game itself never reads it.
    window.__world = world;

    const shots = DN.createShots();
    const staged = shots.requested();

    // The systems that run and paint during play, in order: the turkey first, because it moves the
    // distance the rest of the world reads.
    const live = [world.turkey, world.farmer, world.hazards, world.corn];

    function announce(text) {
      if (status.textContent !== text) status.textContent = text;
    }

    function startRun() {
      world.screen = SCREEN.PLAY;
      world.time = 0;
      world.distanceM = 0;
      world.score = 0;
      world.rng = DN.createRng(seed);
      world.turkey.reset();
      world.farmer.reset();
      world.hazards.reset();
      world.corn.reset();
      world.fx.reset();
      world.seenHits = 0;
      world.seenCorn = 0;
      world.seenLandT = 0;
      // The press that started the run must not also be read as a hop on its first frame.
      input.clear();
      announce('Running. Gobble to sprint, but the gobble is the farmer\'s bell.');
    }

    function endRun(kind) {
      world.screen = kind;
      if (world.distanceM > world.best) {
        world.best = Math.floor(world.distanceM);
        writeBest(world.best);
      }
      world.audio.play(kind === SCREEN.ESCAPED ? 'escaped' : 'caught');
      announce(kind === SCREEN.ESCAPED
        ? 'Escaped. Not on the menu.'
        : 'Caught. Dinner is served.');
    }

    function toTitle() {
      world.screen = SCREEN.TITLE;
      world.distanceM = 0;
      world.score = 0;
      input.clear();
      announce('DINNER BELL. Press Space to run.');
    }

    function confirm() {
      world.audio.unlock();
      if (world.screen === SCREEN.TITLE) startRun();
      else if (world.screen === SCREEN.CAUGHT || world.screen === SCREEN.ESCAPED) startRun();
      else if (world.screen === SCREEN.PAUSED) {
        world.screen = SCREEN.PLAY;
        // The Space that resumed must not carry into the run as a hop.
        input.clear();
        announce('Running.');
      }
    }

    function togglePause() {
      if (world.screen === SCREEN.PLAY) {
        world.screen = SCREEN.PAUSED;
        announce('Paused. The oven waits.');
      } else if (world.screen === SCREEN.PAUSED) {
        world.screen = SCREEN.PLAY;
        input.clear();
        announce('Running.');
      }
    }

    function step(dt) {
      world.time += dt;

      // Hit-stop: the world holds for a few frames on impact. The effects keep ticking, so the flash
      // and the shake carry through the freeze instead of stopping with it.
      if (world.fx.hitstop > 0) {
        world.fx.hitstop = Math.max(0, world.fx.hitstop - dt);
        world.fx.update(dt, world);
        return;
      }

      // Buffered presses decay on the world's clock, so a paused game cannot hold one forever.
      input.update(dt);

      advance(dt);

      // The two endings are the world's, not the loop's: a system that catches or frees the bird
      // reports it, and the loop only switches the screen.
      if (world.turkey.state === DN.TURKEY_STATE.CAUGHT && world.screen === SCREEN.PLAY) {
        endRun(SCREEN.CAUGHT);
      } else if (world.distanceM >= CONFIG.ESCAPE_DISTANCE_M && world.screen === SCREEN.PLAY) {
        world.score += world.turkey.lives * CONFIG.LIVES_BONUS;
        world.turkey.state = DN.TURKEY_STATE.ESCAPED;
        endRun(SCREEN.ESCAPED);
      }
    }

    // One fixed step of the world, with no screen switching: the scoring lives here once, so a staged
    // screenshot and a played frame are advanced by exactly the same arithmetic.
    function advance(dt) {
      let metres = 0;
      for (let i = 0; i < live.length; i += 1) {
        const moved = live[i].update(dt, world);
        if (i === 0 && typeof moved === 'number') metres = moved;
      }

      // The two moments the effects listen for, read off the state the systems already keep: a new
      // hit (the bird's own counter) and a new cob (corn's own tally). No system has to know that
      // effects exist, so a staged frame and a played frame react the same way.
      react(dt);

      world.distanceM += metres;
      // Corn's own gold bonus is added by corn.js; the score here is distance plus the plain cobs.
      world.score = Math.floor(world.distanceM) * CONFIG.SCORE_PER_M + (world.corn.picked - world.corn.goldPicked) * CONFIG.CORN_SCORE + world.corn.bonus;
      world.terrain.update(dt, world.distanceM);
      world.fx.update(dt, world);
      world.hud.update(dt, world);
      world.audio.update(dt, world);
    }

    function react(dt) {
      const bird = world.turkey;
      const fx = world.fx;

      if (bird.hitCount !== world.seenHits) {
        world.seenHits = bird.hitCount;
        fx.burst(bird.x, bird.y - 52 - bird.hopLift, DN.FX_KIND.FEATHER, 13, { spread: 260, lift: 90, life: 0.85 });
        fx.burst(bird.x, bird.y - 20, DN.FX_KIND.SPARK, 7, { spread: 320, life: 0.32, size: 0.8 });
        fx.kick(9, CONFIG.SHAKE_SECONDS);
        fx.freeze(CONFIG.HITSTOP_SECONDS);
        fx.edgeFlash(1);
      }

      if (world.corn.picked !== world.seenCorn) {
        const gained = world.corn.picked - world.seenCorn;
        world.seenCorn = world.corn.picked;
        fx.burst(bird.x + 14, bird.y - 46 - bird.hopLift, DN.FX_KIND.CRUMB, 8 + gained * 2, { spread: 190, lift: 60, life: 0.5 });
        fx.kick(2.6, 0.16);
      }

      // Landing dust: the bird's own landing timer just started, so the puff is where it touched down.
      if (bird.landT > world.seenLandT) {
        fx.burst(bird.x, bird.y - 2, DN.FX_KIND.DUST, 8, { spread: 150, lift: 10, life: 0.45, drift: -60 });
      }
      world.seenLandT = bird.landT;

      // A gobble shakes loose a feather or two on a slow beat: the call has to cost something
      // visible, or it reads as a free speed button instead of a noisy one.
      if (bird.gobbling) {
        world.gobbleEmit -= dt;
        if (world.gobbleEmit <= 0) {
          world.gobbleEmit = 0.11;
          fx.burst(bird.x - 18, bird.y - 54 - bird.hopLift, DN.FX_KIND.FEATHER, 2,
            { spread: 90, lift: 30, life: 0.9, drift: -140, size: 0.85 });
        }
      } else {
        world.gobbleEmit = 0;
      }
    }

    function draw() {
      // The shake moves the camera, never the world: everything is painted inside this offset, so a
      // knocked frame is the same frame displaced, and the HUD is drawn outside it and stays still.
      const shake = world.fx.offset();

      ctx.save();
      ctx.translate(shake.x, shake.y);
      // A shaken camera must not reveal the letterbox behind the scene, so the painted field is
      // slightly oversized while it moves.
      ctx.save();
      ctx.translate(-8, -8);
      ctx.scale(1.0125, 1.022);
      world.terrain.draw(ctx, world.distanceM);
      ctx.restore();

      if (world.screen === SCREEN.TITLE) {
        world.scenes.drawTitle(ctx, world);
      } else {
        for (let i = 1; i < live.length; i += 1) live[i].draw(ctx);
        world.fx.drawStreaks(ctx, world);
        world.turkey.draw(ctx);
        world.fx.draw(ctx);
      }
      ctx.restore();

      if (world.screen !== SCREEN.TITLE) {
        world.fx.drawFlash(ctx);
        // The end banner owns the bottom of the frame. The play HUD must stop there too, or its
        // score slab shows through as ghost text behind the ending's own numbers.
        if (world.screen === SCREEN.PLAY || world.screen === SCREEN.PAUSED) world.hud.draw(ctx, world);

        if (world.screen === SCREEN.PAUSED) world.scenes.drawPaused(ctx, world);
        if (world.screen === SCREEN.CAUGHT) world.scenes.drawCaught(ctx, world);
        if (world.screen === SCREEN.ESCAPED) world.scenes.drawEscaped(ctx, world);
      }
    }

    // A staged screenshot is the same world advanced by a fixed script and painted once, so the
    // capture is a real render of this code rather than a composed picture. The stager is handed the
    // world and this loop's own advance()/draw(), so it never keeps a second copy of the rules.
    if (staged) {
      input.attach();
      world.advance = advance;
      world.draw = draw;
      world.startRun = startRun;
      shots.stage(world, staged, seed);
      // A read-only handle for the capture tooling to check what it just photographed.
      window.__stagedWorld = world;
      window.__shotReady = true;
      return;
    }

    input.attach();

    let last = 0;
    let acc = 0;

    function frame(now) {
      const seconds = now / 1000;
      let delta = last === 0 ? 0 : seconds - last;
      last = seconds;
      if (delta > MAX_FRAME) delta = MAX_FRAME;

      // The two actions that work on every screen are read once, before the world steps.
      if (input.take(DN.ACTION.CONFIRM)) confirm();
      if (input.take(DN.ACTION.PAUSE)) togglePause();
      if (input.take(DN.ACTION.BACK) && world.screen !== SCREEN.PLAY) toTitle();

      if (world.screen === SCREEN.PLAY) {
        acc += delta;
        let steps = 0;
        while (acc >= CONFIG.STEP && steps < MAX_STEPS) {
          step(CONFIG.STEP);
          acc -= CONFIG.STEP;
          steps += 1;
          if (world.screen !== SCREEN.PLAY) break;
        }
        if (steps === MAX_STEPS) acc = 0;
      } else {
        acc = 0;
        world.time += delta;
      }

      draw();
      window.requestAnimationFrame(frame);
    }

    draw();
    window.requestAnimationFrame(frame);
  }

  function readBest() {
    try {
      const raw = window.localStorage.getItem(CONFIG.BEST_KEY);
      const value = Number.parseInt(raw === null ? '0' : raw, 10);
      return Number.isFinite(value) && value > 0 ? value : 0;
    } catch (err) {
      // A browser that refuses localStorage still plays; it just forgets the best run.
      return 0;
    }
  }

  function writeBest(metres) {
    try {
      window.localStorage.setItem(CONFIG.BEST_KEY, String(metres));
    } catch (err) {
      // Same as readBest: no storage, no saved best, no failure.
    }
  }

  DN.boot = boot;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window.DN);
