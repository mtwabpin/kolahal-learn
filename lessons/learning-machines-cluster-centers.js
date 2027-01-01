// k-means on a cloud of points: three starts that a finger moves, and the way their middle points go from there. In each round every point joins the nearest middle, and then every middle
// moves to the average of its points.
visual('learning-machines-cluster-centers', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 272, APART = 56, MOST = 14, COLORS = ['a', 'b', 'd'], NAMES = ['A', 'B', 'C'];
  // Three heaps, drawn by chance around [x, y], that wide and that high, and that many points.
  const random = draws(2), bell = () => (random() + random() + random() - 1.5) * 1.15;
  const POINTS = [[76, 82, 62, 50, 14], [268, 92, 68, 56, 14], [176, 226, 78, 44, 14]].flatMap(([x, y, w, h, n]) => Array.from({ length: n }, () => [x + bell() * w, y + bell() * h]));
  let starts = [[60, 170], [180, 130], [310, 200]], rounds = 0;
  const gap = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
  const nearest = (p, middles) => middles.reduce((best, m, i) => (gap(p, m) < gap(p, middles[best]) - 1e-9 ? i : best), 0);
  /** Each round: where the middles are, which one every point belongs to, and the sum of the squared distances, in squares of 10 units. */
  function run(from) {
    const list = [];
    for (let middles = from, n = 0; n <= MOST; n++) {
      const of = POINTS.map((p) => nearest(p, middles)), sum = POINTS.reduce((s, p, i) => s + gap(p, middles[of[i]]), 0) / 100;
      list.push({ middles, of, sum });
      middles = middles.map((m, k) => { const own = POINTS.filter((_, i) => of[i] === k); return own.length ? [0, 1].map((c) => own.reduce((s, p) => s + p[c], 0) / own.length) : m; });
    }
    return list;
  }
  let way = run(starts);
  const still = (n) => n > 0 && way[n].middles.every((m, k) => gap(m, way[n - 1].middles[k]) < 1e-6);
  const BEST = Math.min(...POINTS.map((_, i) => run([POINTS[i], POINTS[(i + 14) % 42], POINTS[(i + 28) % 42]])[MOST].sum)); // from a point of each heap

  const svg = stage.svg(W, H, 'A cloud of points in three heaps, and three middle points that move to the middle of the points nearest to them');
  const links = COLORS.map((c) => svg.add('path', { class: c, style: 'stroke-opacity:.4;stroke-width:1.2' }));
  const dots = POINTS.map(([x, y]) => svg.add('circle', { cx: x, cy: y, r: 4.5, style: 'stroke:var(--card);stroke-width:1' }));
  const halos = COLORS.map((c) => svg.add('circle', { r: 15, class: `${c} halo` })), begins = COLORS.map((c) => svg.add('circle', { r: 7, class: c, style: 'fill:var(--card);stroke-width:2.500' }));
  const ways = COLORS.map((c) => svg.add('path', { class: `${c} bold dashed` }));
  const marks = COLORS.map((c, i) => { const g = svg.group(); g.add('rect', { x: -10, y: -10, width: 20, height: 20, rx: 5, class: `${c} solid`, style: 'stroke:var(--card);stroke-width:2' }); g.add('text', { y: 4.5, class: 'middle on' }, NAMES[i]); return g; });
  stage.drawn(() => {
    way = run(starts);
    const now = way[rounds];
    dots.forEach((d, i) => svg.set(d, { class: `${COLORS[now.of[i]]} solid` }));
    COLORS.forEach((_, k) => {
      const m = now.middles[k];
      svg.set(links[k], { d: POINTS.map((p, i) => (now.of[i] === k ? `M${round(p[0], 1)} ${round(p[1], 1)}L${round(m[0], 1)} ${round(m[1], 1)}` : '')).join('') || null });
      for (const c of [halos[k], begins[k]]) svg.set(c, { cx: starts[k][0], cy: starts[k][1] });
      svg.set(ways[k], { d: way.slice(0, rounds + 1).map((w, i) => `${i ? 'L' : 'M'}${round(w.middles[k][0], 1)} ${round(w.middles[k][1], 1)}`).join('') });
      svg.set(marks[k].root, { transform: `translate(${round(m[0], 1)} ${round(m[1], 1)})` });
    });
  });
  /** Puts start k near [x, y], but never so close to another one that a finger couldn't tell them apart. */
  function move(k, x, y) {
    const p = [limit(Math.round(x / 2) * 2, 16, W - 16), limit(Math.round(y / 2) * 2, 16, H - 16)];
    if (starts.every((s, i) => i === k || gap(s, p) >= APART ** 2)) starts = starts.map((s, i) => (i === k ? p : s));
  }
  NAMES.forEach((name, k) => stage.handle({
    at: () => starts[k], to: (x, y) => move(k, x, y),
    axes: [
      { label: `Start of ${name}, from left to right`, min: 16, max: W - 16, step: 2, get: () => starts[k][0], set: (v) => move(k, v, starts[k][1]) },
      { label: `Start of ${name}, from top to bottom`, min: 16, max: H - 16, step: 2, get: () => starts[k][1], set: (v) => move(k, starts[k][0], v) },
    ],
  }));
  stage.numbers(() => `${still(rounds) ? '**at rest**' : rounds ? 'still moving' : 'at the start'} | sum of squares **${say(way[rounds].sum, 0)}**`);
  stage.slider({ label: 'rounds', min: 0, max: MOST, get: () => rounds, set: (v) => { rounds = Math.round(v); } });
  const sum = () => way[rounds].sum, go = (s, n) => () => { [starts, rounds] = [s, n]; stage.update(); };
  const GOOD = [[60, 170], [180, 130], [310, 200]], BAD = [[56, 60], [110, 110], [214, 158]];
  return {
    checks: { rest: () => !stage.held && still(rounds), bad: () => !stage.held && still(rounds) && sum() > BEST * 1.3, best: () => !stage.held && still(rounds) && sum() < BEST * 1.02 },
    solve: { rest: () => { rounds = MOST; stage.update(); }, bad: go(BAD, MOST), best: go(GOOD, MOST) },
  };
});
