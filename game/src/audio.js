// Every sound is synthesised from oscillators and noise at play time, so the entry ships no audio file
// at all. The context is built on the first real gesture, because a browser keeps one made before any
// input silent. Each voice builds its own nodes and disconnects them when it ends, so nothing leaks.
//
// The game's events are read off the world rather than pushed by every system: update() watches for a
// hop, a hit, a new knife and the endings, and plays the matching sound. corn.js calls play('pickup')
// directly, because a pickup leaves no state behind to watch.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const C = DN.CONFIG;

  function createAudio() {
    return {
      ctx: null,
      ready: false,
      muted: false,
      noise: null,
      bed: null,
      lastGobble: -1,
      seen: null,

      // Called from the first input: builds the context, the noise buffer, and the music bed.
      unlock: function () {
        if (this.ready) return;
        const Ctor = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
        if (!Ctor) return;

        try {
          this.ctx = new Ctor();
          if (this.ctx.state === 'suspended' && this.ctx.resume) this.ctx.resume();
        } catch (err) {
          this.ctx = null;
          return;
        }

        // One second of white noise, made once and replayed by every voice that needs it.
        const rate = this.ctx.sampleRate;
        this.noise = this.ctx.createBuffer(1, rate, rate);
        const data = this.noise.getChannelData(0);
        let seed = 0x9e3779b9;
        for (let i = 0; i < data.length; i += 1) {
          seed = (Math.imul(seed ^ (seed >>> 15), 0x2545f491) + 0x6d2b79f5) >>> 0;
          data[i] = ((seed >>> 8) / 8388608) - 1;
        }

        this.ready = true;
        this.startBed();
      },

      setMuted: function (muted) {
        this.muted = !!muted;
        if (this.bed) this.bed.gain.gain.value = this.muted ? 0 : 0.06;
      },

      // --- primitives -------------------------------------------------------------------------

      // A tone with an optional pitch glide and filter. Everything melodic is built on this.
      tone: function (type, from, to, dur, gain, opts) {
        const ctx = this.ctx;
        const o = opts || {};
        const now = ctx.currentTime + (o.delay || 0);
        const osc = ctx.createOscillator();
        const amp = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(from, now);
        if (to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), now + dur);

        amp.gain.setValueAtTime(0.0001, now);
        amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), now + Math.min(0.02, dur * 0.3));
        amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        let tail = osc;
        if (o.filter) {
          const f = ctx.createBiquadFilter();
          f.type = o.filter;
          f.frequency.value = o.cutoff || 900;
          if (o.q) f.Q.value = o.q;
          tail.connect(f);
          tail = f;
        }
        tail.connect(amp);
        amp.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + dur + 0.02);
        osc.onended = function () {
          try { amp.disconnect(); } catch (err) { /* already gone */ }
        };
        return { osc: osc, amp: amp };
      },

      noiseHit: function (dur, gain, type, cutoff, q, delay) {
        const ctx = this.ctx;
        const now = ctx.currentTime + (delay || 0);
        const src = ctx.createBufferSource();
        const f = ctx.createBiquadFilter();
        const amp = ctx.createGain();

        src.buffer = this.noise;
        src.loop = true;
        f.type = type || 'bandpass';
        f.frequency.value = cutoff || 1800;
        if (q) f.Q.value = q;

        amp.gain.setValueAtTime(0.0001, now);
        amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), now + 0.02);
        amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        src.connect(f);
        f.connect(amp);
        amp.connect(ctx.destination);

        src.start(now);
        src.stop(now + dur + 0.02);
        src.onended = function () {
          try { amp.disconnect(); } catch (err) { /* already gone */ }
        };
      },

      // --- voices -----------------------------------------------------------------------------

      play: function (name) {
        if (!this.ready || this.muted || !this.ctx) return;

        try {
          if (name === 'gobble') {
            // Two saws a fifth apart, wobbling at 28 Hz: a bird, not a synth pad.
            const a = this.tone('sawtooth', 180, 95, 0.18, 0.16, { filter: 'lowpass', cutoff: 900 });
            const b = this.tone('sawtooth', 187, 99, 0.18, 0.11, { filter: 'lowpass', cutoff: 900 });
            const lfo = this.ctx.createOscillator();
            const depth = this.ctx.createGain();
            lfo.frequency.value = 28;
            depth.gain.value = 22;
            lfo.connect(depth);
            depth.connect(a.osc.frequency);
            depth.connect(b.osc.frequency);
            lfo.start();
            lfo.stop(this.ctx.currentTime + 0.2);
            lfo.onended = function () { try { depth.disconnect(); } catch (err) { /* gone */ } };
          } else if (name === 'hop') {
            this.tone('sine', 320, 520, 0.09, 0.14);
          } else if (name === 'pickup' || name === 'gold') {
            const gold = name === 'gold';
            this.tone('square', 660, 990, 0.07, gold ? 0.13 : 0.10);
            this.noiseHit(0.05, 0.05, 'highpass', 2600, 0.7);
            if (gold) this.tone('triangle', 990, 1480, 0.14, 0.09, { delay: 0.05 });
          } else if (name === 'knife') {
            this.noiseHit(0.16, 0.10, 'bandpass', 1800, 1.2);
          } else if (name === 'oven') {
            this.tone('sine', 78, 62, 0.5, 0.16);
            this.noiseHit(0.5, 0.07, 'lowpass', 300, 0.8);
          } else if (name === 'hit') {
            this.tone('square', 150, 120, 0.2, 0.14);
            this.noiseHit(0.16, 0.10, 'bandpass', 900, 0.9);
          } else if (name === 'caught') {
            this.tone('sawtooth', 220, 60, 0.7, 0.16, { filter: 'lowpass', cutoff: 1200 });
            this.noiseHit(0.3, 0.05, 'lowpass', 400, 0.7, 0.25);
          } else if (name === 'escaped') {
            // C-E-G-C, each a fifth above the last: the only major thing in the whole game.
            const notes = [523.25, 659.25, 783.99, 1046.5];
            for (let i = 0; i < notes.length; i += 1) {
              this.tone('triangle', notes[i], notes[i], 0.22, 0.13, { delay: i * 0.16 });
              this.tone('sine', notes[i] * 2, notes[i] * 2, 0.18, 0.05, { delay: i * 0.16 });
            }
          }
        } catch (err) {
          // A voice that fails must not take the frame down with it.
        }
      },

      // --- the music bed ----------------------------------------------------------------------

      // Four bars of a slow plucked figure at 92 BPM: a bass sine on the beat and a triangle arpeggio
      // over it. Queued about a bar and a half ahead, so a slow frame cannot make the loop stumble.
      startBed: function () {
        const ctx = this.ctx;
        const master = ctx.createGain();
        master.gain.value = this.muted ? 0 : 0.06;
        master.connect(ctx.destination);
        this.bed = { gain: master };

        const beat = 60 / 92;
        const bar = beat * 4;
        const bassLine = [130.81, 130.81, 174.61, 146.83];
        const arp = [523.25, 659.25, 783.99, 659.25];
        const self = this;
        let nextBar = ctx.currentTime + 0.1;
        let barIndex = 0;

        function scheduleBar(at, index) {
          const root = bassLine[index % bassLine.length];

          const bass = ctx.createOscillator();
          const bassGain = ctx.createGain();
          bass.type = 'sine';
          bass.frequency.value = root / 2;
          bassGain.gain.setValueAtTime(0.0001, at);
          bassGain.gain.exponentialRampToValueAtTime(0.9, at + 0.04);
          bassGain.gain.exponentialRampToValueAtTime(0.0001, at + beat * 1.6);
          bass.connect(bassGain);
          bassGain.connect(master);
          bass.start(at);
          bass.stop(at + beat * 1.8);
          bass.onended = function () { try { bassGain.disconnect(); } catch (err) { /* gone */ } };

          for (let step = 0; step < 4; step += 1) {
            const t = at + step * beat;
            const pluck = ctx.createOscillator();
            const pluckGain = ctx.createGain();
            pluck.type = 'triangle';
            pluck.frequency.value = arp[(step + index) % arp.length] * (step === 3 ? 2 : 1);
            pluckGain.gain.setValueAtTime(0.0001, t);
            pluckGain.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
            pluckGain.gain.exponentialRampToValueAtTime(0.0001, t + beat * 0.7);
            pluck.connect(pluckGain);
            pluckGain.connect(master);
            pluck.start(t);
            pluck.stop(t + beat * 0.8);
            pluck.onended = function () { try { pluckGain.disconnect(); } catch (err) { /* gone */ } };
          }
        }

        const timer = setInterval(function () {
          if (!self.ready || !self.ctx) return;
          while (nextBar < self.ctx.currentTime + bar * 1.5) {
            scheduleBar(nextBar, barIndex);
            nextBar += bar;
            barIndex += 1;
          }
        }, 250);
        this.bed.timer = timer;
      },

      // --- event watching ---------------------------------------------------------------------

      // The world's own state is the score: a hop is a state, a hit is a life, a knife is a counter.
      update: function (dt, world) {
        if (!this.ready) return;

        const turkey = world.turkey;
        const hazards = world.hazards;

        if (!this.seen) {
          this.seen = { state: turkey.state, lives: turkey.lives, knives: 0, ovens: 0, gobbling: false };
        }

        const seen = this.seen;

        if (turkey.state !== seen.state) {
          if (turkey.state === DN.TURKEY_STATE.HOP) this.play('hop');
          if (turkey.state === DN.TURKEY_STATE.CAUGHT) this.play('caught');
          if (turkey.state === DN.TURKEY_STATE.ESCAPED) this.play('escaped');
          seen.state = turkey.state;
        }

        if (turkey.lives < seen.lives) this.play('hit');
        seen.lives = turkey.lives;

        // A gobble is continuous, so it is retriggered on the same slow pulse the farmer's rage uses.
        if (turkey.gobbling && !seen.gobbling) this.play('gobble');
        if (turkey.gobbling && this.ctx.currentTime - this.lastGobble > C.GOBBLE_TICK_SECONDS) {
          this.lastGobble = this.ctx.currentTime;
          this.play('gobble');
        }
        seen.gobbling = turkey.gobbling;

        if (hazards) {
          if (hazards.knives < seen.knives) seen.knives = 0;
          if (hazards.knives > seen.knives) {
            seen.knives = hazards.knives;
            this.play('knife');
          }
          let ovens = 0;
          for (let i = 0; i < hazards.items.length; i += 1) {
            if (hazards.items[i].kind === DN.HAZARD_KIND.OVEN) ovens += 1;
          }
          if (ovens > seen.ovens) this.play('oven');
          seen.ovens = ovens;
        }
      },
    };
  }

  DN.createAudio = createAudio;
})(window.DN);
