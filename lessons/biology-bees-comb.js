// A piece of comb whose cells all keep the same area. A finger pulls one corner, and all corners like it go along, so that only the walls change. A slider moves
// every second row aside. The shortest walls are where three of them meet at equal angles: the cells with six sides.
visual('biology-bees-comb', (stage) => {
  const W = 360, H = 268, SIDE = 64, HEX = Math.sqrt(2 / Math.sqrt(3)), O = [148, 164];
  let aside = 0, corner = [0, 0]; // the corner, from the lattice point O, in units of the drawing

  // ---- The rule ----

  /** The two steps from cell to cell. Their parallelogram has the same area for every shift, and so has each cell. */
  function steps() { const w = SIDE * (1 + (HEX - 1) * aside * 2), h = SIDE * SIDE / w; return [[w, 0], [w * aside, -h]]; }
  const ends = () => { const [a, b] = steps(); return [[0, 0], a, b]; };
  const walls = (p = corner) => ends().map(([x, y]) => Math.hypot(p[0] - x, p[1] - y));
  /** The length of wall for each cell, as a part of what squares need. */
  const need = (p = corner) => walls(p).reduce((s, l) => s + l, 0) / (2 * SIDE);
  const angles = () => { const e = ends().map(([x, y]) => [x - corner[0], y - corner[1]]); return [[0, 1], [1, 2], [2, 0]].map(([i, j]) => { const [p, q] = [e[i], e[j]], l = Math.hypot(...p) * Math.hypot(...q); return l < 1 ? null : Math.acos(limit((p[0] * q[0] + p[1] * q[1]) / l, -1, 1)) / TAU * 360; }); };
  /** Keeps the corner inside the three corners it is joined to: outside, walls would cross. */
  function keep([x, y]) {
    const [, a, b] = ends(), v = limit(y / b[1], 0, 1), u = limit((x - b[0] * v) / a[0], 0, 1 - v);
    return [a[0] * u + b[0] * v, b[1] * v];
  }
  /** The best place for the corner, found by going downhill. */
  function best() { let p = keep([steps()[0][0] * 0.3, steps()[1][1] * 0.3]), step = 8; while (step > 0.05) { let better = false; for (let k = 0; k < 8; k++) { const q = keep([p[0] + step * Math.cos(k / 8 * TAU), p[1] + step * Math.sin(k / 8 * TAU)]); if (need(q) < need(p) - 1e-9) { p = q; better = true; break; } } if (!better) step /= 2; } return p; }

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'A piece of comb with equal cells, and a corner of its walls to pull');
  const clip = svg.add('clipPath', { id: 'bees-comb' });
  clip.append(svg.add('rect', { x: 2, y: 2, width: W - 4, height: 240, rx: 14 }));
  const piece = svg.group({ 'clip-path': 'url(#bees-comb)' });
  piece.add('rect', { x: 0, y: 0, width: W, height: H, style: 'fill:#f3d391;stroke:none' });
  const honey = piece.add('path', { style: 'fill:#d98a1f;stroke:none' }), wax = piece.add('path', { style: 'stroke:#7a4a12;stroke-width:5' }), three = piece.add('path', { style: 'stroke:#b4375c;stroke-width:6' });
  const halo = svg.add('circle', { r: 16, style: 'stroke:#7c1f3d;stroke-width:2' }), grip = svg.add('circle', { r: 9, style: 'fill:#b4375c;stroke:#fff;stroke-width:3' });
  // Below: the wall for a cell, laid out beside that of a square.
  const L = 92, LONG = 190, BY = 257;
  svg.add('text', { x: L - 8, y: BY + 5, class: 'end' }, 'wall per cell');
  const bar = svg.add('path', { class: 'c', style: 'stroke-width:8;stroke-linecap:butt' });
  svg.add('path', { d: `M${L + LONG} ${BY - 8}v16`, style: 'stroke:var(--text);stroke-width:2.5' });
  svg.add('text', { x: W - 2, y: BY + 5, class: 'end' }, 'square');

  function draw() {
    const [a, b] = steps(), p = corner, at = (i, j, v = [0, 0]) => `${(O[0] + i * a[0] + j * b[0] + v[0]).toFixed(1)} ${(O[1] + i * a[1] + j * b[1] + v[1]).toFixed(1)}`;
    let w = '', h = '';
    for (let j = -3; j <= 4; j++) for (let i = -7; i <= 6; i++) {
      w += `M${at(i, j)}L${at(i, j, p)}L${at(i + 1, j)}M${at(i, j, p)}L${at(i, j + 1)}`;
      // A cell goes around the six corners that lie between four of these crossings. Some of them are full.
      if (((i * 5 + j * 3) % 7 + 7) % 7 < 3) h += `M${at(i, j, p)}L${at(i + 1, j)}L${at(i + 1, j, p)}L${at(i + 1, j + 1)}L${at(i, j + 1, p)}L${at(i, j + 1)}Z`;
    }
    svg.set(wax, { d: w });
    svg.set(honey, { d: h });
    svg.set(three, { d: ends().map((e) => `M${at(0, 0, p)}L${at(0, 0, e)}`).join('') });
    for (const e of [halo, grip]) svg.set(e, { cx: O[0] + p[0], cy: O[1] + p[1] });
    const n = need();
    svg.set(bar, { class: n < 0.9995 ? 'd' : 'c', d: `M${L} ${BY}H${(L + LONG * n).toFixed(1)}` });
  }
  stage.drawn(draw);
  stage.numbers(() => { const g = angles(); return `Wall: **${say(need() * 100, 1)}%** of squares | ${g.includes(null) ? 'four walls or more meet at a corner' : `three walls meet at ${g.map((v) => `${Math.round(v)}°`).join(', ')}`}`; });
  const put = (x, y) => { corner = keep([x, y]); };
  const box = () => { const [a, b] = steps(); return [a[0], b[1]]; };
  stage.handle({ at: () => [O[0] + corner[0], O[1] + corner[1]], to: (x, y) => put(x - O[0], y - O[1]), axes: [
    { label: 'Corner, from left to right', min: 0, max: 70, step: 1, get: () => corner[0], set: (v) => put(v, corner[1]), say: (v) => `${Math.round(v / box()[0] * 100)}%` },
    { label: 'Corner, from bottom to top', min: 0, max: 64, step: 1, get: () => -corner[1], set: (v) => put(corner[0], -v), say: (v) => `${Math.round(v / -box()[1] * 100)}%` }] });
  stage.slider({ label: 'Rows moved aside', color: 'b', min: 0, max: 0.5, step: 0.05, get: () => aside, set: (v) => { const [u, q] = [corner[0] / box()[0], corner[1] / box()[1]]; aside = round(v, 2); put(u * box()[0], q * box()[1]); }, say: (v) => (v ? `${Math.round(v * 100)}% of a cell` : 'not at all') });
  const still = (f) => () => !stage.held && f(), go = (act) => () => { act(); stage.update(); };
  const brick = () => aside >= 0.45 && -corner[1] < 4 && Math.abs(corner[0] - box()[0] / 2) < 12;
  return {
    checks: { pull: still(() => need() < 0.972), brick: still(brick), six: still(() => aside >= 0.45 && need() < 0.935) },
    solve: {
      pull: go(() => { corner = best().map(Math.round); }), brick: go(() => { aside = 0.5; corner = [Math.round(box()[0] / 2), 0]; }),
      six: go(() => { aside = 0.5; corner = best().map(Math.round); }),
    },
  };
});
