// Every tunable number lives here, so balancing never touches game logic. Distances are metres on
// the field's own scale (PX_PER_M pixels each) and speeds are metres per second; the loop converts
// once, in one place, so the HUD, the zones and the farmer all read the same units.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const FIELD = { width: 1280, height: 720 };
  const STEP = 1 / 60;

  // Three lanes: the ground, a bale, and the fence rail. y is the turkey's foot line in each.
  const LANES = [
    { id: 'ground', y: 604 },
    { id: 'bale', y: 512 },
    { id: 'rail', y: 420 },
  ];

  const PX_PER_M = 18;
  const BASE_SPEED_MPS = 22;
  const GOBBLE_MULT = 2.4;

  const CONFIG = {
    FIELD: FIELD,
    STEP: STEP,
    LANES: LANES,
    LANE_COUNT: LANES.length,
    PX_PER_M: PX_PER_M,

    BASE_SPEED: BASE_SPEED_MPS,
    GOBBLE_MULT: GOBBLE_MULT,
    // The run's own scroll speed in pixels, derived once from metres so nothing drifts.
    BASE_SPEED_PX: BASE_SPEED_MPS * PX_PER_M,

    BREATH_SECONDS: 2.2,
    BREATH_PER_CORN: 0.18,
    GOBBLE_HOLD_SECONDS: 0.12,

    // Rage climbs 8 points for every second of gobbling and bleeds 1 a second when the bird is
    // quiet, so leaning on the bell fills the meter in about twelve seconds of noise: SPOTTED is a
    // mid-run event, not a last-second curiosity.
    RAGE_MAX: 100,
    RAGE_PER_GOBBLE_TICK: 2,
    GOBBLE_TICK_SECONDS: 0.25,
    RAGE_DECAY_PER_SEC: 1,
    RAGE_SEARCH_AT: 80,

    LIVES: 3,
    INVULNERABLE_SECONDS: 1.4,
    HOP_SECONDS: 0.34,
    COYOTE_SECONDS: 0.08,
    HITSTOP_SECONDS: 0.06,
    SHAKE_SECONDS: 0.28,

    // The farmer trails the turkey by this much and follows its lane with a lag, so a late lane
    // change can shake him for a moment: that gap is the player's whole margin.
    FARMER_START_GAP_PX: 150,
    FARMER_SPEED_PER_RAGE: 0.06,
    FARMER_LANE_LAG_SECONDS: 0.25,
    FARMER_LUNGE_LANES: 2,
    FARMER_LUNGE_SECONDS: 0.55,
    FARMER_LUNGE_COOLDOWN_SECONDS: 2.4,
    FARMER_SEARCH_SECONDS: 0.9,

    // The run passes three places that morph into one another; the last is the kitchen.
    ZONES: [
      { id: 'farmyard', from: 0, to: 450 },
      { id: 'barn', from: 450, to: 900 },
      { id: 'kitchen', from: 900, to: 1400 },
    ],
    ESCAPE_DISTANCE_M: 1400,
    MEDALS_M: [300, 700, 1200],

    SCORE_PER_M: 1,
    CORN_SCORE: 25,
    GOLD_CORN_SCORE: 100,
    GOLD_CORN_CHANCE: 0.08,
    LIVES_BONUS: 150,

    // Hazards: knives are thrown from ahead, oven doors breathe open and shut in the kitchen.
    KNIFE_SPEEDS: [520, 660, 800],
    KNIFE_RADIUS: 26,
    OVEN_PERIOD_SECONDS: 2.4,
    OVEN_OPEN_SECONDS: 1.1,
    OVEN_RADIUS: 46,

    BEST_KEY: 'dinnerbell.best.v1',
    SEED_DEFAULT: 20261128,
  };

  DN.CONFIG = CONFIG;
  DN.laneY = function (index) {
    const i = Math.max(0, Math.min(LANES.length - 1, index | 0));
    return LANES[i].y;
  };
})(window.DN);
