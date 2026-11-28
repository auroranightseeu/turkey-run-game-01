// Deterministic randomness: mulberry32 seeded from ?seed=N, so a screenshot staged with a seed draws
// the same hazards, corn and terrain every time it is opened. One stream per system keeps a change in
// one place from shifting every other system's draws.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function next() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // A stream with the helpers the game actually asks for. `count` and `pick` are inclusive/exclusive
  // in the usual way; `range` never returns its upper bound.
  function createRng(seed) {
    const next = mulberry32(seed);
    return {
      next: next,
      range: function (lo, hi) {
        return lo + (hi - lo) * next();
      },
      int: function (lo, hi) {
        return lo + Math.floor(next() * (hi - lo + 1));
      },
      chance: function (p) {
        return next() < p;
      },
      pick: function (list) {
        return list[Math.floor(next() * list.length)];
      },
    };
  }

  function seedFromParam(value) {
    const parsed = Number.parseInt(value === null ? '' : value, 10);
    return Number.isInteger(parsed) && parsed >= 0 ? parsed >>> 0 : DN.CONFIG.SEED_DEFAULT;
  }

  DN.createRng = createRng;
  DN.seedFromParam = seedFromParam;
})(window.DN);
