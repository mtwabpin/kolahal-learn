// A cluster of stars that were born together, on the chart of heat and light. The finger pulls the top end of the band down: time goes on, and the heaviest stars are gone first.
visual('earth-star-cluster', (stage) => {
  // Mass, light, surface in K and life in million years while hydrogen burns (OpenStax, Astronomy 2e, tables 18.3 and 22.1). The star of 1.3 Suns: its life is the age of M67, where such stars are leaving the band (Sandquist and others 2021), its light and heat are filled in. In between it is filled in on logarithmic scales.
  const TABLE = [[40, 7e5, 40000, 1], [16, 2.7e4, 28000, 10], [3.3, 55, 10000, 500], [1.7, 5, 7500, 2700], [1.3, 2.3, 6540, 4000], [1.1, 1.4, 6000, 9000], [0.8, 0.35, 5000, 14000], [0.4, 0.05, 3500, 200000]].map((l) => l.map(Math.log));
  /** The values of a star for which column [by] is [v]. */
  function star(v, by = 0) {
    const w = Math.log(v), up = by === 3, i = limit(TABLE.findIndex((l) => (up ? l[by] >= w : l[by] <= w)), 1, TABLE.length - 1), a = TABLE[i - 1], b = TABLE[i], f = (w - a[by]) / (b[by] - a[by]);
    return a.map((n, k) => Math.exp(n + (b[k] - n) * f));
  }
  const COLORS = [[2500, 255, 140, 50], [3500, 255, 180, 98], [4500, 255, 213, 160], [5800, 255, 240, 226], [7500, 225, 232, 255], [10000, 200, 215, 255], [20000, 170, 194, 255], [100000, 155, 180, 255]];
  function color(t) {
    const i = limit(COLORS.findIndex((c) => c[0] >= t), 1, COLORS.length - 1), a = COLORS[i - 1], b = COLORS[i], f = limit(Math.log(t / a[0]) / Math.log(b[0] / a[0]), 0, 1);
    return `rgb(${[1, 2, 3].map((n) => Math.round(a[n] + (b[n] - a[n]) * f)).join(' ')})`;
  }
  const W = 360, H = 312, LEFT = 40, RIGHT = 344, TOP = 30, BOTTOM = 256;
  const X = (t) => LEFT + Math.log(48000 / t) / Math.log(48000 / 2900) * (RIGHT - LEFT), Y = (l) => BOTTOM - (Math.log10(l) + 2) / 8 * (BOTTOM - TOP);
  // As many heavy stars as light ones, so that there is something to see. [side] spreads them a little over the band.
  const STARS = Array.from({ length: 170 }, (_, k) => ({ all: star(40 * (0.4 / 40) ** ((k + 0.5) / 170)), side: (((k * 0.618034) % 1) + ((k * 0.754878) % 1) - 1) * 15 }));
  /** Where a star is at [age], or null when it has gone out. After its life on the band it is a giant for a quarter of that time, which is more than in truth: first cooler, then brighter. */
  function place({ all: [m, l, t, life], side }, age) {
    const f = (age - life) / (life / 4);
    if (f < 0) return [X(t) + side * 0.7, Y(l) - side * 0.7, t];
    if (f > 1) return null;
    const top = Math.max(l * 1.6, 1500), cool = 4700, a = Math.min(1, f / 0.45), b = Math.max(0, (f - 0.45) / 0.55), hot = b ? cool * (3500 / cool) ** b : t * (cool / t) ** a;
    return [X(hot) + side * 0.4, Y(b ? l * 1.15 * (top / l / 1.15) ** b : l * 1.15 ** a) + side * 0.4, hot];
  }
  const FOUND = [null, 120, 4000]; // the ages of the two real clusters, in million years
  const OLD = 13000, STEPS = 200, age = () => OLD ** (step / STEPS);
  let step = 30, which = 0;

  const svg = stage.svg(W, H, 'A chart of stars: hot ones on the left, cool ones on the right, bright ones at the top. They form a band from the top left to the bottom right');
  svg.add('rect', { width: W, height: H, rx: 14, style: 'fill:#0d1024;stroke:none' });
  const PALE = 'fill:#aab0cc;stroke:none', words = (x, y, t, c = 'middle') => svg.add('text', { x, y, class: c, style: PALE }, t);
  for (const [l, n] of [[1, '1'], [100, '100'], [1e4, '10⁴'], [1e6, '10⁶'], [0.01, '0.01']]) { words(LEFT - 6, Y(l) + 4, n, 'end'); svg.add('line', { x1: LEFT, x2: RIGHT, y1: Y(l), y2: Y(l), style: 'stroke:#fff;stroke-opacity:.1' }); }
  words(LEFT + 8, 20, 'light, in Suns', '');
  for (const [t, n] of [[30000, '30 000 K'], [10000, '10 000'], [6000, '6000'], [3500, '3500']]) words(X(t), BOTTOM + 20, n);
  words(LEFT, BOTTOM + 42, 'hot', ''); words(RIGHT, BOTTOM + 42, 'cool', 'end');
  svg.add('path', { d: TABLE.map((l, k) => `${k ? 'L' : 'M'}${X(Math.exp(l[2])).toFixed(1)} ${Y(Math.exp(l[1])).toFixed(1)}`).join(''), style: 'stroke:#fff;stroke-opacity:.09;stroke-width:20;stroke-linejoin:round' });
  const rings = svg.add('path', { style: 'stroke:#8fe3c0;stroke-width:1.2;stroke-opacity:.9' });
  const dots = STARS.map(() => svg.add('circle', { style: 'stroke:none' }));
  const [sx, sy] = [X(5772), Y(1)];
  svg.add('circle', { cx: sx, cy: sy, r: 7, style: 'stroke:#ffcf4d;stroke-width:2' });
  words(sx - 12, sy + 16, 'like the Sun', 'end');
  const gone = words(0, 0, 'gone', 'end'), grip = [svg.add('circle', { r: 14, style: 'stroke:#fff;stroke-opacity:.7;stroke-width:1.5' }), svg.add('circle', { r: 8, style: 'fill:#fff;fill-opacity:.25;stroke:#fff;stroke-width:2' })];
  const tip = (s = step) => { const [, l, t] = star(OLD ** (s / STEPS), 3); return [X(t), Y(l)]; };
  function draw() {
    STARS.forEach((s, k) => {
      const p = place(s, age());
      svg.show(dots[k], !!p);
      if (p) svg.set(dots[k], { cx: p[0], cy: p[1], r: age() > s.all[3] ? 3.6 : 2.3, style: `fill:${color(p[2])};stroke:none` });
    });
    const at = FOUND[which];
    svg.set(rings, { d: at ? STARS.map((s) => place(s, at)).filter(Boolean).map(([x, y]) => `M${(x - 4).toFixed(1)} ${y.toFixed(1)}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0`).join('') : '' });
    const [x, y] = tip();
    for (const g of grip) svg.set(g, { cx: x, cy: y });
    svg.show(gone, step > 70);
    svg.set(gone, { x: x - 20, y: y - 14 });
  }
  const years = (a) => (a < 999.5 ? `${say(a < 10 ? a : Number(a.toPrecision(2)), a < 10 ? 1 : 0)} million years` : `${say(a / 1000, 1)} billion years`);
  stage.drawn(draw);
  stage.numbers(() => { const [m] = star(age(), 3); return `**after ≈ ${years(age())}** | gone from the band: above ≈ ${say(m, m < 9.95 ? 1 : 0)} Suns`; });
  stage.handle({
    at: () => tip(),
    to: (x, y) => { let least = Infinity, best = step; for (let s = 0; s <= STEPS; s++) { const [a, b] = tip(s), d = Math.hypot(a - x, b - y); if (d < least) [least, best] = [d, s]; } step = best; },
    axes: [{ label: 'The age of the cluster', min: 0, max: STEPS, step: 1, get: () => step, set: (v) => { step = Math.round(v); }, say: () => years(age()) }],
  });
  stage.choice({ label: 'The stars of a real cluster', options: ['No rings', 'Pleiades', 'M67'], get: () => which, set: (k) => { which = k; } });
  const near = (k) => which === k && Math.abs(Math.log(age() / FOUND[k])) < 0.21 && !stage.held, to = (v) => Math.round(Math.log(v) / Math.log(OLD) * STEPS);
  const solve = (k, v) => () => { which = k; step = to(v); stage.update(); };
  return {
    checks: { white: () => age() > 480 && !stage.held, pleiades: () => near(1), m67: () => near(2) },
    solve: { white: solve(0, 600), pleiades: solve(1, 120), m67: solve(2, 4000) },
  };
});
