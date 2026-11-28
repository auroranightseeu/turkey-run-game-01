// The autumn palette every file draws from, and the two colour helpers that keep the art coherent:
// shade() for depth (a darker face of the same hue) and alpha() for glows, steam and shadows.
// Classic script, loaded first: it creates window.DN and everything else hangs off it.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const PALETTE = {
    duskSky: '#2b1b2e',      // sky above the farm
    duskGlow: '#7a3b2e',     // the horizon's last light
    burntOrange: '#c0562b',  // the accent: tail feathers, trim, highlights
    mustard: '#e0a33a',      // corn, lamps, the brass bell
    maroon: '#6d2230',       // shadow, panels, the deep end of the tail
    sage: '#7d8a5c',         // grass, leaves, the barn's moss
    cream: '#f2e4c9',        // text, light feathers, steam
    woodDark: '#3a2418',     // fences, floors, beams
    steel: '#c9d2dd',        // the carving knife's blade
    danger: '#e0402c',       // rage, SPOTTED, anything that hurts
  };

  function channels(hex) {
    const h = hex.charAt(0) === '#' ? hex.slice(1) : hex;
    const full = h.length === 3 ? h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2) : h;
    return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
  }

  function clamp255(n) {
    return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
  }

  // amount in -1..1: positive mixes toward cream (light), negative toward woodDark (shadow). The mix
  // target is a palette colour, not pure white or black, so a shaded face keeps the autumn cast.
  function shade(hex, amount) {
    const a = channels(hex);
    const target = amount >= 0 ? channels(PALETTE.cream) : channels('#120a08');
    const t = Math.min(1, Math.abs(amount));
    const mix = (i) => clamp255(a[i] + (target[i] - a[i]) * t);
    return 'rgb(' + mix(0) + ',' + mix(1) + ',' + mix(2) + ')';
  }

  function alpha(hex, a) {
    const c = channels(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.max(0, Math.min(1, a)) + ')';
  }

  DN.PALETTE = PALETTE;
  DN.shade = shade;
  DN.alpha = alpha;
})(window.DN);
