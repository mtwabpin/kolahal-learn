// The clock of the film. It takes the place of the browser's before anything else is loaded, so that a drawing moves only when the film
// does: a pause stops everything, and the tool that makes a video goes from picture to picture as slowly as it needs to.
'use strict';
const clock = (() => {
  const real = {
    now: performance.now.bind(performance), frame: requestAnimationFrame.bind(window), later: setTimeout.bind(window), DateOf: Date,
  };
  // It never says 0: a drawing may take that for "not yet".
  const fresh = () => ({ now: 1000, frames: new Map(), timers: new Map() });
  const START = 1767268800000;
  let own = fresh(), ids = 0, seed = 1;
  performance.now = () => own.now;
  window.requestAnimationFrame = (act) => { own.frames.set(++ids, act); return ids; };
  window.cancelAnimationFrame = (id) => { own.frames.delete(id); };
  window.setTimeout = (act, ms = 0, ...rest) => { own.timers.set(++ids, { at: own.now + Math.max(0, Number(ms) || 0), act: () => act(...rest) }); return ids; };
  window.setInterval = (act, ms = 0, ...rest) => { const every = Math.max(4, Number(ms) || 0); own.timers.set(++ids, { at: own.now + every, every, act: () => act(...rest) }); return ids; };
  window.clearTimeout = window.clearInterval = (id) => { own.timers.delete(id); };
  window.Date = class extends real.DateOf {
    constructor(...given) { if (given.length) super(...given); else super(START + own.now); }
    static now() { return START + own.now; }
  };
  Math.random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // Whether the drawing can be seen is told late and not always at the same time, and it always can.
  window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } };

  return {
    real,
    /** Goes on by [seconds], with one picture at the end. True when a drawing had something to do. */
    advance(seconds) {
      const to = own.now + Math.max(0, seconds) * 1000;
      let ran = false;
      for (;;) {
        const due = [...own.timers].filter(([, t]) => t.at <= to).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        const [id, t] = due;
        own.now = Math.max(own.now, t.at);
        if (t.every) t.at += t.every; else own.timers.delete(id);
        t.act();
        ran = true;
      }
      own.now = to;
      const frames = [...own.frames];
      for (const [id, act] of frames) if (own.frames.delete(id)) { act(own.now); ran = true; }
      return ran;
    },
    /** Whether something waits for its turn. */
    get busy() { return own.frames.size > 0 || own.timers.size > 0; },
    /** Starts again, with nothing waiting, and with the same chance each time. */
    restart(words = '') {
      own = fresh();
      seed = [...words].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
    },
  };
})();
