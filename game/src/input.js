// Input: keyboard and pointer folded into the six actions the game understands. A press is buffered
// for COYOTE_SECONDS so a key struck a hair before the bird can accept it still lands — the same
// forgiveness window the plan calls coyote time — and a window that loses focus releases everything
// so no key sticks down.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const C = DN.CONFIG;
  const ACTION = {
    UP: 'up',
    DOWN: 'down',
    HOP: 'hop',
    GOBBLE: 'gobble',
    CONFIRM: 'confirm',
    PAUSE: 'pause',
    BACK: 'back',
  };

  // Which key does what. Space is deliberately both: a tap is a hop, a hold is a gobble, and the
  // turkey decides which by how long the key has been down.
  const KEYS = {
    ArrowUp: [ACTION.UP],
    KeyW: [ACTION.UP],
    ArrowDown: [ACTION.DOWN],
    KeyS: [ACTION.DOWN],
    Space: [ACTION.HOP, ACTION.CONFIRM],
    Enter: [ACTION.CONFIRM],
    KeyP: [ACTION.PAUSE],
    Escape: [ACTION.BACK],
  };

  function createInput(target) {
    return {
      held: {},
      buffered: {},
      pointerGobble: false,

      attach: function () {
        const self = this;

        this.onKeyDown = function (event) {
          const actions = KEYS[event.code];
          if (!actions) return;
          // A held key must not re-fire: the buffer is for a fresh press, not for the OS repeat rate.
          if (event.repeat) {
            if (actions.indexOf(ACTION.GOBBLE) !== -1) self.held[ACTION.GOBBLE] = true;
            return;
          }
          event.preventDefault();
          for (let i = 0; i < actions.length; i += 1) self.press(actions[i]);
          if (event.code === 'Space') self.held[ACTION.GOBBLE] = true;
        };

        this.onKeyUp = function (event) {
          const actions = KEYS[event.code];
          if (!actions) return;
          for (let i = 0; i < actions.length; i += 1) self.release(actions[i]);
          if (event.code === 'Space') self.held[ACTION.GOBBLE] = false;
        };

        // A lost window must not leave a key logically down: alt-tab back into a gobbling bird is
        // the classic way to die to nothing.
        this.onBlur = function () {
          self.clear();
        };

        // Pointer: left half hops, right half gobbles while pressed. Any tap also confirms a menu.
        this.onPointerDown = function (event) {
          event.preventDefault();
          const rect = target.getBoundingClientRect ? target.getBoundingClientRect() : { left: 0, width: 1280 };
          const x = (event.clientX === undefined ? 0 : event.clientX) - rect.left;
          self.press(ACTION.CONFIRM);
          if (x > rect.width / 2) {
            self.pointerGobble = true;
            self.held[ACTION.GOBBLE] = true;
          } else {
            self.press(ACTION.HOP);
          }
        };

        this.onPointerUp = function () {
          self.pointerGobble = false;
          self.held[ACTION.GOBBLE] = false;
        };

        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
        window.addEventListener('blur', this.onBlur);
        target.addEventListener('pointerdown', this.onPointerDown);
        target.addEventListener('pointerup', this.onPointerUp);
        target.addEventListener('pointercancel', this.onPointerUp);
      },

      detach: function () {
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        window.removeEventListener('blur', this.onBlur);
        target.removeEventListener('pointerdown', this.onPointerDown);
        target.removeEventListener('pointerup', this.onPointerUp);
        target.removeEventListener('pointercancel', this.onPointerUp);
      },

      press: function (action) {
        this.held[action] = true;
        this.buffered[action] = C.COYOTE_SECONDS;
      },

      release: function (action) {
        this.held[action] = false;
      },

      // Buffers decay with the world's clock, so a paused game does not hold a press forever.
      update: function (dt) {
        const keys = Object.keys(this.buffered);
        for (let i = 0; i < keys.length; i += 1) {
          const left = this.buffered[keys[i]] - dt;
          if (left <= 0) delete this.buffered[keys[i]];
          else this.buffered[keys[i]] = left;
        }
      },

      // True once per press, then cleared. An expired buffer is a press the world never accepted.
      take: function (action) {
        if (this.buffered[action] > 0) {
          delete this.buffered[action];
          return true;
        }
        return false;
      },

      clear: function () {
        this.held = {};
        this.buffered = {};
        this.pointerGobble = false;
      },
    };
  }

  DN.ACTION = ACTION;
  DN.createInput = createInput;
})(window.DN);
