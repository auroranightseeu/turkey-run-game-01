// Screenshot staging: ?shot=run|title|caught|escaped with &seed=N. Every capture is painted by the
// loop's own draw() from a world built by the game's own constructors — the stager only decides
// *where* the world is, never what it looks like.
//
// The plan asks for exactly this ("shots.js memaksa staging: 1-run menempatkan petani 40 px di
// belakang dan oven di depan pada jarak tetap, bukan hasil kebetulan"): a run is too random to
// promise that a knife, an oven and a full rage meter all appear in the same 1/60 s frame, so the
// frame is composed by placing real game entities at real game coordinates and letting the game draw
// them. Nothing is drawn by hand, nothing is retouched after the fact.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const C = DN.CONFIG;
  const SHOTS = ['run', 'title', 'caught', 'escaped'];

  const KNIFE = DN.HAZARD_KIND.KNIFE;
  const OVEN = DN.HAZARD_KIND.OVEN;

  // One coherent story across the four frames: this player's best is 912 m, they died at 880 m
  // without beating it, then escaped at 1400 m and set a new one. Every panel agrees with every
  // other panel, and with the distance the HUD shows.
  const BEST_BEFORE = 912;
  const CAUGHT_AT = 880;
  const COVER_AT = 985;

  function createShots() {
    return {
      // null when the page is being played rather than staged.
      requested: function () {
        const params = new URLSearchParams(window.location.search);
        const shot = params.get('shot');
        return SHOTS.indexOf(shot) === -1 ? null : shot;
      },

      stage: function (world, name, seed) {
        world.startRun();

        if (name === 'title') {
          world.screen = DN.SCREEN.TITLE;
          // The "Press Space" prompt pulses on world.time; 2.31 s is a crest of that pulse, so the
          // prompt is at full strength in the still frame instead of faded to a third.
          world.time = 2.31;
          world.best = BEST_BEFORE;
          world.draw();
          return;
        }

        if (name === 'run') {
          dressCover(world);
          world.draw();
          return;
        }

        if (name === 'caught') {
          dressCaught(world);
          world.draw();
          return;
        }

        dressEscaped(world);
        world.draw();
      },
    };
  }

  // --- shared dressing -------------------------------------------------------------------------

  // Move the world to a distance and re-read everything that is a function of it. Terrain, zone
  // weights and the HUD all derive from distanceM, so this is a teleport, not a redraw.
  function place(world, distanceM) {
    world.distanceM = distanceM;
    world.terrain.update(0, distanceM);
    world.hud.update(0, world);
  }

  // The score is the loop's own formula, so a staged frame's score is arithmetic the game agrees with.
  function score(world) {
    return Math.floor(world.distanceM) * C.SCORE_PER_M
      + (world.corn.picked - world.corn.goldPicked) * C.CORN_SCORE
      + world.corn.bonus;
  }

  function settle(world) {
    world.score = score(world);
    world.hud.update(0, world);
  }

  function setBird(world, lane, state, hopLift) {
    const bird = world.turkey;
    bird.lane = lane;
    bird.laneFrom = lane;
    bird.laneT = 1;
    bird.y = DN.laneY(lane);
    bird.state = state || DN.TURKEY_STATE.RUN;
    bird.hopT = state === DN.TURKEY_STATE.HOP ? C.HOP_SECONDS * 0.5 : 0;
    bird.hopLift = hopLift || 0;
    bird.stumbleT = 0;
    bird.invulnerable = 0;
    bird.runPhase = 0.35;
  }

  function addKnife(world, lane, gap) {
    world.hazards.items.push({
      kind: KNIFE,
      lane: lane,
      x: world.turkey.x + gap,
      y: DN.laneY(lane) - 46,
      vx: -C.KNIFE_SPEEDS[1],
      spin: 0.7,
      spinRate: -7,
      size: 1,
      dead: false,
    });
    world.hazards.knives += 1;
  }

  function addOven(world, lane, gap, open) {
    world.hazards.items.push({
      kind: OVEN,
      lane: lane,
      x: world.turkey.x + gap,
      y: DN.laneY(lane),
      vx: 0,
      phase: 0.26,
      period: C.OVEN_PERIOD_SECONDS,
      open: open,
      dead: false,
    });
  }

  function addCorn(world, lane, gaps, goldIndex) {
    for (let i = 0; i < gaps.length; i += 1) {
      world.corn.items.push({
        lane: lane,
        x: world.turkey.x + gaps[i],
        y: DN.laneY(lane) - 54,
        gold: i === goldIndex,
        bob: i * 1.7,
        taken: false,
      });
    }
  }

  // --- the cover -------------------------------------------------------------------------------

  function dressCover(world) {
    const top = C.LANE_COUNT - 1;

    place(world, COVER_AT);
    world.hazards.items.length = 0;
    world.corn.items.length = 0;

    // The bird, in the top lane, at the top of a hop over the oven door.
    setBird(world, top, DN.TURKEY_STATE.HOP, 66);
    world.turkey.breath = 0.52;
    world.turkey.gobbling = false;

    // The oven, in the bird's own lane and just behind it, door wide open: the thing being cleared.
    addOven(world, top, 6, 1);

    // Two knives in the air ahead, in the two lanes the bird is not in, both readable at a glance.
    addKnife(world, 0, 210);
    addKnife(world, 1, 350);

    // A trail of corn on the ground lane, with the rare gold cob in the middle of it.
    addCorn(world, 0, [190, 308, 426], 1);

    // The farmer, 40 px off the bird's tail in its own lane, at full rage with the bell up.
    const farmer = world.farmer;
    farmer.state = DN.FARMER_STATE.CHASE;
    farmer.laneF = top;
    farmer.x = world.turkey.x - 40;
    farmer.y = DN.laneY(top);
    farmer.rage = C.RAGE_MAX;
    farmer.spotted = 0.9;
    farmer.bellSwing = 0.55;

    // A plausible corn tally for 985 m, then the loop's own scoring formula: a staged frame's score is
    // arithmetic the game agrees with, not a number typed in for the picture.
    world.corn.picked = 19;
    world.corn.goldPicked = 1;
    world.corn.bonus = C.GOLD_CORN_SCORE;
    world.best = BEST_BEFORE;
    world.screen = DN.SCREEN.PLAY;
    settle(world);
  }

  // --- caught ----------------------------------------------------------------------------------

  function dressCaught(world) {
    place(world, CAUGHT_AT);
    world.hazards.items.length = 0;
    world.corn.items.length = 0;

    // The bird, stopped in the middle lane with the farmer right on top of it.
    setBird(world, 1, DN.TURKEY_STATE.CAUGHT, 0);
    world.turkey.lives = 0;
    world.turkey.breath = 0.1;

    const farmer = world.farmer;
    farmer.state = DN.FARMER_STATE.CHASE;
    farmer.laneF = 1;
    farmer.x = world.turkey.x - 34;
    farmer.y = DN.laneY(1);
    farmer.rage = C.RAGE_MAX;
    farmer.spotted = 0;

    // An oven burning in the background, so the kitchen is present behind the panel.
    addOven(world, 2, 240, 0.92);
    addKnife(world, 0, 430);
    addCorn(world, 0, [150, 268], -1);

    world.corn.picked = 22;
    world.best = BEST_BEFORE;
    world.screen = DN.SCREEN.CAUGHT;
    settle(world);
  }

  // --- escaped ---------------------------------------------------------------------------------

  function dressEscaped(world) {
    place(world, C.ESCAPE_DISTANCE_M);
    world.hazards.items.length = 0;
    world.corn.items.length = 0;

    // The bird through the back door of the kitchen, at the threshold.
    setBird(world, 0, DN.TURKEY_STATE.ESCAPED, 0);
    world.turkey.lives = 2;
    world.turkey.breath = 0.78;

    const farmer = world.farmer;
    farmer.state = DN.FARMER_STATE.SEARCH;
    farmer.laneF = 1;
    farmer.x = world.turkey.x - 190;
    farmer.y = DN.laneY(1);
    farmer.rage = 0;
    farmer.spotted = 0;

    addOven(world, 1, 300, 0.7);
    addCorn(world, 0, [120, 238], -1);

    world.corn.picked = 58;
    world.corn.goldPicked = 2;
    world.corn.bonus = 2 * C.GOLD_CORN_SCORE;
    // The escape bonus is part of the score the loop would have added.
    world.score = score(world) + world.turkey.lives * C.LIVES_BONUS;
    world.best = Math.floor(world.distanceM);
    world.screen = DN.SCREEN.ESCAPED;
    world.hud.update(0, world);
  }

  DN.SHOT_NAMES = SHOTS;
  DN.createShots = createShots;
})(window.DN);
