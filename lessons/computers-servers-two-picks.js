// A hundred servers with their lines. Each request asks some of them, picked at random, and joins the shortest line. A finger sets how many are asked.
visual('computers-servers-two-picks', (stage) => {
  const N = 100, LOAD = 0.9, STOPS = [1, 2, 3, 4, 5, N]; // requests for each one that a server can do
  const W = 360, H = 300, LEFT = 14, RIGHT = 346, BASE = 284, ONE = 3.6, TRACK = 42, X = (i) => 34 + 58 * i;
  let seed = 7;
  const chance = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const lines = new Array(N).fill(0);
  let pick = 0, left = 0, pace = 50, asked = []; // the place in STOPS, how much time is still to be made up, and the servers the last request asked
  /** Requests come and are done at random moments: one step is the next of the two. */
  function step() {
    if (chance() < LOAD / (1 + LOAD)) {
      const d = STOPS[pick];
      let best = Math.floor(chance() * N);
      asked = [best];
      for (let k = 1; k < d && d < N; k++) { const s = Math.floor(chance() * N); asked.push(s); if (lines[s] < lines[best]) best = s; }
      if (d === N) for (let s = 0, from = best; s < N; s++) { const o = (from + s) % N; if (lines[o] < lines[best]) best = o; }
      lines[best]++;
    } else {
      const s = Math.floor(chance() * N);
      if (lines[s]) lines[s]--;
    }
  }
  const run = (time) => { for (let k = Math.round(time * N * (1 + LOAD)); k > 0; k--) step(); };
  const settle = () => { run(left); left = 0; };
  run(1200);
  const longest = () => Math.max(...lines), mean = () => lines.reduce((a, b) => a + b, 0) / N;

  const svg = stage.svg(W, H, 'A hundred servers side by side, each with a column as high as its line is long. Above, how many of them each request asks');
  svg.add('path', { d: `M${X(0)} ${TRACK}H${X(5)}`, class: 'grid', style: 'stroke-width:6' });
  const way = svg.add('path', { class: 'e', style: 'stroke-width:6' });
  for (const [i, n] of STOPS.entries()) {
    svg.add('circle', { cx: X(i), cy: TRACK, r: 4, class: 'f solid plain' });
    svg.add('text', { x: X(i), y: TRACK - 20, class: 'middle strong' }, n === N ? 'all' : n);
  }
  svg.add('circle', { r: 14, class: 'e halo' });
  const halo = svg.root.lastChild, grip = svg.add('circle', { r: 8, class: 'e grip' });
  for (const v of [20, 40]) { svg.add('path', { d: `M${LEFT} ${BASE - v * ONE}H${RIGHT}`, class: 'grid' }); svg.add('text', { x: RIGHT, y: BASE - v * ONE - 4, class: 'end' }, v === 40 ? '40 in line' : v); }
  const bars = svg.add('path', { class: 'a solid plain' }), rays = svg.add('path', { class: 'b' });
  svg.add('path', { d: `M${LEFT} ${BASE}H${RIGHT}`, class: 'axis' });
  const wide = (RIGHT - LEFT) / N, at = (s) => LEFT + (s + 0.5) * wide, top = (s) => BASE - Math.min(lines[s], 58) * ONE;
  function draw() {
    svg.set(bars, { d: lines.map((n, s) => (n ? `M${round(LEFT + s * wide + 0.4)} ${BASE}V${round(top(s), 1)}h${round(wide - 0.8)}V${BASE}Z` : '')).join('') });
    const five = STOPS[pick] === N ? [] : asked;
    svg.set(rays, { d: five.map((s) => `M${X(pick)} ${TRACK + 16}L${round(at(s), 1)} ${round(top(s) - 4, 1)}`).join('') });
    svg.set(way, { d: `M${X(0)} ${TRACK}H${X(pick)}` });
    for (const e of [halo, grip]) svg.set(e, { cx: X(pick), cy: TRACK });
  }
  stage.drawn(draw);
  const set = (i) => {
    i = limit(Math.round(i), 0, 5);
    if (i === pick) return;
    pick = i;
    // Long lines go away sooner than they come. In times of one request, and all of it in about two and a half seconds.
    left = i ? 120 : 400; pace = left / 2.4; if (stage.calm) settle();
  };
  stage.handle({
    at: () => [X(pick), TRACK], way: 'sideways', to: (x) => set((x - X(0)) / 58),
    axes: [{ label: 'Servers that each request asks', min: 0, max: 5, step: 1, get: () => pick, set, say: (i) => (i === 5 ? 'all' : String(STOPS[i])) }],
  });
  // What changed is made up for quickly, and then it goes on at a pace that can be watched.
  let since = 0;
  stage.motion((s) => {
    const fast = left > 0 ? Math.min(left, s * pace) : s * 0.6;
    run(fast);
    left = Math.max(0, left - fast);
    draw();
    since += s;
    if (since > 0.2) { since = 0; stage.update(); }
  }, { held: false });
  stage.numbers(() => `longest line: **${longest()}** | on average **${say(mean(), 1)}**`);
  const go = (i) => () => { set(i); settle(); stage.update(); };
  return {
    checks: { two: () => pick === 1 && !left && longest() <= 9, all: () => pick === 5 && !left && longest() <= 5, one: () => pick === 0 && !left && longest() >= 20 },
    solve: { two: go(1), all: go(5), one: go(0) },
    film: { two: async (film) => { await film.set(0, 1); await film.wait(2.8); }, all: async (film) => { await film.set(0, 5); await film.wait(2.8); }, one: async (film) => { await film.set(0, 0); await film.wait(3.2); } },
  };
});
