// The map of copper and nickel. A point in it is a mixture at a temperature, and the atoms beside it show what is there: crystals, liquid or both.
visual('engineering-phase-stable', (stage) => {
  // Temperature, then the nickel in % by weight on the two lines: where freezing begins and where it ends. Calculated with a mixing model for both
  // (as much interaction in each that 1250 °C gives 32 and 43). Compared with the diagram of ASM in textbooks: within 6 °C from 20 to 55%.
  const LINES = [[1085, 0, 0], [1100, 2.6, 3.8], [1125, 6.9, 10.2], [1150, 11.3, 16.6], [1175, 16, 23.2], [1200, 21, 29.8], [1225, 26.3, 36.4], [1250, 32, 43], [1275, 38.2, 49.5], [1300, 45.1, 55.9], [1325, 52.5, 62.4], [1350, 60.6, 69], [1375, 69.2, 75.7], [1400, 78.3, 82.8], [1425, 87.9, 90.3], [1440, 93.9, 95.1], [1455, 100, 100]];
  const at = (t, k) => { const n = limit(LINES.findIndex((p) => p[0] >= t), 1, LINES.length - 1), [p, q] = [LINES[n - 1], LINES[n]]; return p[k] + (t - p[0]) / (q[0] - p[0]) * (q[k] - p[k]); };
  let ni = 60, t = 1200;
  const seen = new Map(); // for each temperature, the mixtures with both phases that were visited
  /** What is there: the share of crystals by weight, and the nickel in the liquid and in them. */
  function state() {
    const liquid = t <= 1085 ? -1 : t >= 1455 ? 101 : at(t, 1), solid = t <= 1085 ? -1 : t >= 1455 ? 101 : at(t, 2);
    if (ni <= liquid) return { share: 0, liquid: ni };
    if (ni >= solid) return { share: 1, solid: ni };
    return { share: (ni - liquid) / (solid - liquid), liquid, solid };
  }
  const svg = stage.svg(360, 328, 'A map of copper and nickel: how much nickel, and how warm. Below it the atoms of the mixture');
  const plot = stage.plot({ svg, x: [0, 100], y: [1050, 1500], box: [44, 20, 346, 188], xStep: 20, yStep: 100, numbers: false });
  for (const v of [1100, 1200, 1300, 1400, 1500]) svg.add('text', { x: 38, y: plot.Y(v) + 4, class: 'end' }, v);
  for (const v of [0, 20, 40, 60, 80, 100]) svg.add('text', { x: plot.X(v), y: 204, class: 'middle' }, v === 100 ? '100%' : v);
  svg.add('text', { x: 14, y: 13 }, '°C');
  svg.add('text', { x: 346, y: 13, class: 'end' }, 'nickel, the rest is copper');
  const d = (k) => LINES.map((p) => `${round(plot.X(p[k]), 1)} ${round(plot.Y(p[0]), 1)}`);
  plot.inside.add('path', { d: `M${d(1).join('L')}L${d(2).reverse().join('L')}Z`, class: 'e area plain' });
  plot.inside.add('path', { d: `M${d(1).join('L')}`, class: 'c bold' });
  plot.inside.add('path', { d: `M${d(2).join('L')}`, class: 'd bold' });
  svg.add('text', { x: 62, y: 48, class: 'c strong' }, 'liquid');
  svg.add('text', { x: 336, y: 176, class: 'd strong end' }, 'solid');
  const tie = svg.add('path', { class: 'bold', style: 'stroke:var(--text)' }), ends = ['c', 'd'].map((c) => svg.add('circle', { r: 5, class: `${c} dot` }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const COLS = 24, ROWS = 6, GAP = 13.2, BOX = [20, 228], atoms = Array.from({ length: COLS * ROWS }, (_, n) => ({ e: svg.add('circle', { r: 5 }), col: Math.floor(n / ROWS), row: n % ROWS, dx: Math.sin(n * 12.9) * 3.4, dy: Math.cos(n * 7.3) * 3.4 }));
  // Chance decides which atoms are nickel, as in a real solid solution, the same each time: those with the lowest lots.
  let seed = 11;
  for (const a of atoms) { seed = (seed * 16807) % 2147483647; a.lot = seed; }
  const names = ['d', 'c'].map((c) => svg.add('text', { y: 220, class: `${c} middle` }));
  /** From % of the weight to the share of the atoms. */
  const count = (w) => w / 58.69 / (w / 58.69 + (100 - w) / 63.55);
  function draw() {
    const s = state(), two = s.share > 0 && s.share < 1, cut = s.share === 0 ? 0 : s.share === 1 ? COLS : limit(Math.round(s.share * COLS), 1, COLS - 1);
    svg.show(tie, two);
    ends.forEach((e, k) => { svg.show(e, two); if (two) svg.set(e, { cx: plot.X(k ? s.solid : s.liquid), cy: plot.Y(t) }); });
    if (two) svg.set(tie, { d: `M${plot.X(s.liquid)} ${plot.Y(t)}H${plot.X(s.solid)}` });
    for (const e of [halo, grip]) svg.set(e, { cx: plot.X(ni), cy: plot.Y(t) });
    // In each phase exactly as many of them are nickel as there should be.
    const nickel = new Set([true, false].flatMap((solid) => { const own = atoms.filter((a) => a.col < cut === solid); return own.sort((p, q) => p.lot - q.lot).slice(0, Math.round(count(solid ? s.solid : s.liquid) * own.length)); }));
    for (const a of atoms) {
      const solid = a.col < cut;
      svg.set(a.e, { cx: BOX[0] + 8 + a.col * GAP + (solid ? 0 : 3 + a.dx), cy: BOX[1] + 6 + a.row * GAP + (solid ? 0 : a.dy), class: `${nickel.has(a) ? 'a' : 'b'} solid plain` });
    }
    const middle = BOX[0] + cut * GAP / 2, right = BOX[0] + (cut + COLS) * GAP / 2;
    svg.show(names[0], cut > 0);
    svg.show(names[1], cut < COLS);
    svg.set(names[0], { x: limit(middle, 62, 298) }, two ? `crystals ${say(s.solid, 0)}% Ni` : 'crystals');
    svg.set(names[1], { x: limit(right, 62, 298) }, two ? `liquid ${say(s.liquid, 0)}% Ni` : 'liquid');
    // Both in the middle would lie on each other.
    if (two) { const gap = right - middle, p = limit((middle + right) / 2, 130, 230); if (gap < 400) { svg.set(names[0], { x: Math.min(limit(middle, 62, 298), p - 66) }); svg.set(names[1], { x: Math.max(limit(right, 62, 298), p + 66) }); } }
  }
  stage.drawn(draw);
  stage.numbers(() => { const s = state(); return `[e:${say(ni, 0)}% nickel], ${say(t, 0)} °C | ${s.share === 0 ? 'all liquid' : s.share === 1 ? 'all solid' : `liquid and crystals`}`; });
  svg.add('circle', { cx: 120, cy: 319, r: 5, class: 'a solid plain' });
  svg.add('text', { x: 130, y: 323 }, 'nickel');
  svg.add('circle', { cx: 200, cy: 319, r: 5, class: 'b solid plain' });
  svg.add('text', { x: 210, y: 323 }, 'copper');
  const put = (x, y) => {
    ni = limit(Math.round(x), 0, 100);
    t = limit(snap(y, 10), 1060, 1490);
    const s = state();
    if (s.share > 0 && s.share < 1) seen.set(t, [...(seen.get(t) ?? []), ni]);
  };
  stage.handle({
    at: () => [plot.X(ni), plot.Y(t)], to: (x, y) => put(plot.xAt(x), plot.yAt(y)),
    axes: [{ label: 'Nickel', min: 0, max: 100, step: 1, get: () => ni, set: (v) => put(v, t), say: (v) => `${v}%` }, { label: 'Temperature', min: 1060, max: 1490, step: 10, get: () => t, set: (v) => put(ni, v), say: (v) => `${v} °C` }],
  });
  const go = (...list) => () => { for (const [x, y] of list) put(x, y); stage.update(); };
  const both = () => { const s = state(); return s.share > 0 && s.share < 1; };
  return {
    checks: { melt: () => !stage.held && ni === 60 && state().share === 0, both: () => !stage.held && both(), same: () => !stage.held && both() && t === 1250 && Math.max(...seen.get(t)) - Math.min(...seen.get(t)) >= 6 },
    solve: { melt: go([60, 1400]), both: go([60, 1330]), same: go([34, 1250], [41, 1250]) },
    film: { same: async (film) => { await film.set(0, 34, 1250); await film.wait(0.4); await film.set(0, 41, 1250); } },
  };
});
