// Six workers make pages, and each page asks a helper that hangs for a while. A finger pulls how long they wait for it. Too long, and all six stand there waiting.
visual('computers-failing-fuse', (stage) => {
  const WORKERS = 6, EVERY = 1 / 3, END = 20, HANG = [4, 14], OWN = 0.1, LIMIT = 3, PAUSE = 3; // pages come every third of a second. All in seconds, but LIMIT: failures in a row until the fuse opens, and PAUSE: how long it stays open
  const W = 360, H = 316, LEFT = 16, ONE = 16.4, X = (t) => LEFT + Math.min(t, END) * ONE, LANE = 25, TOP = 70, ROW = (k) => TOP + LANE * k, LOW = 244;
  let seed = 3;
  const chance = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pages = Array.from({ length: END / EVERY }, (_, i) => ({ t: (i + 0.5) * EVERY, needs: 0.3 + 0.6 * chance() }));
  let wait = 6, fuse = 0;
  /** What becomes of each page: which worker makes it, from when to when, and how: 'full', 'cut' (given up), 'fast' (the fuse was open) or 'away' (no worker free). open: the times with the fuse open. */
  function story() {
    const free = new Array(WORKERS).fill(0), calls = [], open = [];
    let row = 0, until = -1, testing = false;
    const settle = (t) => {
      // Answers and failures up to now, in the order they came.
      for (const c of calls.filter((x) => !x.seen && x.to <= t).sort((a, b) => a.to - b.to)) {
        c.seen = true;
        if (c.ok) { row = 0; if (c.test) { testing = false; until = -1; open.at(-1)[1] = c.to; } } else {
          row++;
          if (c.test) { testing = false; until = c.to + PAUSE; } else if (until < 0 && row >= LIMIT && fuse) { until = c.to + PAUSE; open.push([c.to, END]); }
        }
      }
    };
    const out = pages.map(({ t, needs }) => {
      settle(t);
      const k = free.findIndex((f) => f <= t + 1e-9);
      if (k < 0) return { t, how: 'away' };
      if (until >= 0 && (testing || t < until)) { free[k] = t + OWN; return { t, k, to: t + OWN, how: 'fast' }; }
      const test = until >= 0, hangs = t >= HANG[0] && t < HANG[1], ok = !hangs && needs <= wait, to = t + (ok ? needs : wait);
      if (test) testing = true;
      calls.push({ to, ok, test });
      free[k] = to + OWN;
      return { t, k, to, how: ok ? 'full' : 'cut', hangs, test };
    });
    return { out, open };
  }
  let now = story();
  const count = (how, f = () => true) => now.out.filter((p) => p.how === how && f(p)).length;
  const away = () => count('away'), early = () => count('cut', (p) => !p.hangs), vain = () => now.out.reduce((s, p) => s + (p.how === 'cut' ? p.to - p.t : 0), 0);
  const first = () => now.out.find((p) => p.t >= HANG[0]); // always the same page, and there is a worker free for it

  const svg = stage.svg(W, H, 'Six rows, one for each worker, with a bar for each page it makes. Above, a mark for each page: with everything, without the helper\'s part, or turned away');
  const KIND = { full: 'd', cut: 'b', fast: 'a', away: 'c' };
  svg.add('text', { x: LEFT, y: 15, class: 'strong' }, 'The pages that come');
  for (let k = 0; k < WORKERS; k++) svg.add('rect', { x: LEFT, y: ROW(k), width: END * ONE, height: LANE - 5, rx: 5, class: 'f area plain', style: 'fill-opacity:.12' });
  svg.add('text', { x: LEFT, y: TOP - 9, class: 'strong' }, 'Six workers');
  const g = svg.group(), line = svg.add('g');
  svg.add('rect', { x: LEFT, y: LOW, width: END * ONE, height: 12, rx: 4, class: 'd area plain' });
  svg.add('rect', { x: X(HANG[0]), y: LOW, width: (HANG[1] - HANG[0]) * ONE, height: 12, class: 'c solid plain' });
  svg.add('text', { x: LEFT, y: LOW - 7 }, 'The helper');
  svg.add('text', { x: X(9), y: LOW - 7, class: 'c middle' }, 'doesn\'t answer');
  const fuses = svg.group();
  for (const t of [0, 5, 10, 15, 20]) svg.add('text', { x: X(t), y: H - 4, class: t === 20 ? 'end' : t ? 'middle' : '' }, `${t} s`);
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const spot = () => { const f = first(); return [X(f.t + wait), ROW(f.k) + (LANE - 5) / 2]; };
  stage.drawn(() => {
    g.clear(); fuses.clear();
    for (const p of now.out) {
      const c = KIND[p.how];
      g.add('rect', { x: X(p.t) - 2, y: 24, width: 4, height: p.how === 'away' ? 20 : 14, rx: 1.5, class: `${c} solid plain` });
      if (p.k !== undefined) g.add('rect', { x: X(p.t) + 0.5, y: ROW(p.k) + 1, width: Math.max(2.5, X(p.to) - X(p.t) - 1), height: LANE - 7, rx: 4, class: p.how === 'cut' ? 'b area' : `${c} solid plain` });
    }
    if (fuse) {
      fuses.add('rect', { x: LEFT, y: LOW + 32, width: END * ONE, height: 12, rx: 4, class: 'd area plain' });
      for (const [a, b] of now.open) fuses.add('rect', { x: X(a), y: LOW + 32, width: X(b) - X(a), height: 12, class: 'a solid plain' });
      fuses.add('text', { x: LEFT, y: LOW + 27 }, 'The fuse');
      if (now.open.length) fuses.add('text', { x: (X(now.open[0][0]) + X(now.open[0][1])) / 2, y: LOW + 27, class: 'a middle' }, 'open: nobody asks');
    }
    const [x, y] = spot();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  });
  const set = (v) => { wait = limit(Math.round(v * 2) / 2, 0.5, 8); now = story(); };
  stage.handle({
    at: spot, way: 'sideways', to: (x) => set((x - LEFT) / ONE - first().t),
    axes: [{ label: 'How long a worker waits for the helper', min: 0.5, max: 8, step: 0.5, get: () => wait, set, say: (v) => `${say(v)} seconds` }],
  });
  stage.numbers(() => `waits **${say(wait)} s** at most | turned away: **${away()}** | waited in vain: **${Math.round(vain())} s**`);
  stage.choice({ label: 'The fuse', options: ['Without a fuse', 'With a fuse'], get: () => fuse, set: (v) => { fuse = v; now = story(); } });
  const go = (f, w) => () => { fuse = f; set(w); stage.update(); };
  const still = (f) => () => !stage.held && f();
  return {
    checks: { none: still(() => !fuse && !away() && !early()), early: still(() => !fuse && early() > 0), fuse: still(() => fuse === 1 && !away() && !early()) },
    solve: { none: go(0, 1.5), early: go(0, 0.5), fuse: go(1, 1.5) },
    film: { none: (film) => film.set(0, 1.5), early: (film) => film.set(0, 0.5), fuse: async (film) => { await film.press('With a fuse', 0.5); await film.set(0, 1.5); } },
  };
});
