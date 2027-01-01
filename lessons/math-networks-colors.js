// Coloring a map: six regions, each the part of the map that is nearest to its point, so a pulled point changes who borders on whom. A tap changes a
// region's color. The map can be shown as a net: a dot for each region, a line for each border.
visual('math-networks-colors', (stage) => {
  const W = 360, H = 276, IN = 4, GAP = 62, EDGE = 30, SHORT = 9, N = 6; // a border is at least SHORT long once the finger is off
  const COLORS = ['a', 'b', 'c', 'd'], VARS = ['info', 'warn', 'bad', 'good'];
  const START = [[70, 55], [167, 36], [286, 96], [71, 194], [213, 174], [315, 196]];
  let points = START.map((p) => [...p]), paint = [1, 1, 2, 0, 0, 0], asNet = false, moved = null; // paint: 0 is none, then 1 to 4

  /** The region of each point: corners in order, each with the neighbor behind the side that starts there (-1 is the edge of the map). */
  function regions(list = points) {
    return list.map((p, i) => {
      let shape = [[IN, IN], [W - IN, IN], [W - IN, H - IN], [IN, H - IN]].map((c) => ({ c, by: -1 }));
      list.forEach((q, j) => {
        if (i === j) return;
        const [u, v] = [q[0] - p[0], q[1] - p[1]], m = (q[0] ** 2 + q[1] ** 2 - p[0] ** 2 - p[1] ** 2) / 2, side = ([x, y]) => x * u + y * v - m; // up to 0 is nearer to p
        const next = [];
        shape.forEach((s, k) => {
          const e = shape[(k + 1) % shape.length], [a, b] = [side(s.c), side(e.c)], t = a / (a - b), cut = [s.c[0] + (e.c[0] - s.c[0]) * t, s.c[1] + (e.c[1] - s.c[1]) * t];
          if (a <= 0) next.push(s);
          if (a <= 0 && b > 0) next.push({ c: cut, by: j });
          if (a > 0 && b <= 0) next.push({ c: cut, by: s.by });
        });
        shape = next;
      });
      return shape;
    });
  }
  /** The borders between regions, [i, j, one end, other end, length]. */
  function borders(list = points) {
    const out = [];
    regions(list).forEach((shape, i) => shape.forEach((s, k) => {
      if (s.by > i) { const e = shape[(k + 1) % shape.length], l = Math.hypot(e.c[0] - s.c[0], e.c[1] - s.c[1]); if (l > 0.5) out.push([i, s.by, s.c, e.c, l]); }
    }));
    return out;
  }
  const clear = (list) => borders(list).every((b) => b[4] >= SHORT);
  /** The fewest colors for a net: every way is tried, with the first region in the first color. */
  function fewest(lines) {
    const can = (k, got = []) => got.length === N || Array.from({ length: Math.min(k, Math.max(0, ...got) + 1) }, (_, c) => c + 1).some((c) => !lines.some(([i, j]) => j === got.length && got[i] === c) && can(k, [...got, c]));
    return [1, 2, 3, 4].find((k) => can(k));
  }
  const alike = (lines) => lines.filter(([i, j]) => paint[i] && paint[i] === paint[j]), used = () => new Set(paint.filter(Boolean)).size;
  /** In a map that needs four: a region and the ring of 3 or 5 neighbors around it, as lines. */
  function wheel(lines) {
    const is2 = (i, j) => lines.some(([a, b]) => (a === i && b === j) || (a === j && b === i));
    for (const long of [3, 5]) for (let hub = 0; hub < N; hub++) {
      const grow = (ring) => {
        if (ring.length === long) return is2(ring.at(-1), ring[0]) ? ring : null;
        for (let i = 0; i < N; i++) if (i !== hub && !ring.includes(i) && is2(i, hub) && (!ring.length || is2(i, ring.at(-1)))) { const r = grow([...ring, i]); if (r) return r; }
        return null;
      };
      const ring = grow([]);
      if (ring) return { hub, ring };
    }
    return null;
  }
  const open = (p, i, list = points) => p[0] >= EDGE && p[0] <= W - EDGE && p[1] >= EDGE && p[1] <= H - EDGE && list.every((q, k) => k === i || Math.hypot(p[0] - q[0], p[1] - q[1]) >= GAP);
  function put(i, x, y) {
    let p = [limit(x, EDGE, W - EDGE), limit(y, EDGE, H - EDGE)];
    for (let n = 0; n < 6 && !open(p, i); n++) for (const [k, q] of points.entries()) {
      const l = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (k !== i && l < GAP) { const [u, v] = l > 0.01 ? [(p[0] - q[0]) / l, (p[1] - q[1]) / l] : [1, 0]; p = [limit(q[0] + u * (GAP + 0.2), EDGE, W - EDGE), limit(q[1] + v * (GAP + 0.2), EDGE, H - EDGE)]; }
    }
    if (open(p, i)) { points[i] = p; moved = i; }
  }
  /** Let go: no border stays so short that one can't see whether two regions meet. The point goes to the nearest place where that is so. */
  function settle() {
    if (moved === null) return;
    const i = moved, from = points[i], at = (p) => points.map((q, k) => (k === i ? p : q));
    moved = null;
    if (clear(points)) return;
    for (let r = 2; r < 120; r += 2) for (let k = 0; k < 24; k++) {
      const p = [from[0] + r * Math.cos(k / 24 * TAU), from[1] + r * Math.sin(k / 24 * TAU)];
      if (open(p, i) && clear(at(p))) { points[i] = p; return; }
    }
  }

  const svg = stage.svg(W, H, 'A map of six regions, each with a point that can be pulled');
  const fields = points.map(() => svg.add('path', { 'stroke-linejoin': 'round' })), marks = svg.group(), net = svg.group();
  const pins = points.map(() => { const g = svg.group(); return { g, halo: g.add('circle', { r: 17 }), disc: g.add('circle', { r: 13 }), text: g.add('text', { y: 5, class: 'middle strong' }) }; });
  stage.drawn(() => {
    if (!stage.held) settle();
    const shapes = regions(), lines = borders(), bad = alike(lines), four = fewest(lines) === 4 ? wheel(lines) : null;
    shapes.forEach((s, i) => svg.set(fields[i], {
      d: `M${s.map(({ c }) => c.map((v) => round(v, 1)).join(' ')).join('L')}Z`,
      style: `fill:${paint[i] ? `color-mix(in srgb, var(--${VARS[paint[i] - 1]}) ${asNet ? 18 : 42}%, var(--card))` : 'var(--card)'};stroke:var(--text);stroke-width:1.5;stroke-opacity:${asNet ? 0.35 : 0.8}`,
    }));
    marks.clear();
    for (const [, , a, b] of asNet ? [] : bad) {
      marks.add('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], style: 'stroke:var(--text);stroke-width:7;stroke-linecap:round' });
      marks.add('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], style: 'stroke:var(--card);stroke-width:3;stroke-dasharray:4 5' });
    }
    net.clear();
    if (asNet) for (const [i, j] of lines) {
      const hot = four && (four.hub === i || four.hub === j ? four.ring.includes(i) || four.ring.includes(j) : four.ring.includes(i) && four.ring.includes(j) && [1, four.ring.length - 1].includes(Math.abs(four.ring.indexOf(i) - four.ring.indexOf(j))));
      net.add('line', { x1: points[i][0], y1: points[i][1], x2: points[j][0], y2: points[j][1], class: hot ? 'e heavy' : 'bold', style: hot ? null : 'stroke:var(--muted)' });
      if (bad.some((b) => b[0] === i && b[1] === j)) net.add('text', { x: (points[i][0] + points[j][0]) / 2, y: (points[i][1] + points[j][1]) / 2 + 6, class: 'middle', style: 'font-size:20px;font-weight:700;stroke:var(--card);stroke-width:4;paint-order:stroke' }, '=');
    }
    points.forEach(([x, y], i) => {
      const c = paint[i] ? `var(--${VARS[paint[i] - 1]})` : 'var(--text)';
      svg.set(pins[i].g.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` });
      svg.set(pins[i].halo, { style: `stroke:${c};stroke-width:1.5;stroke-opacity:.5` });
      svg.set(pins[i].disc, { style: `fill:${paint[i] ? c : 'var(--card)'};stroke:${paint[i] ? 'var(--card)' : 'var(--text)'};stroke-width:2` });
      svg.set(pins[i].text, { style: 'stroke:none;fill:var(--card)' }, paint[i] || '');
    });
  });
  stage.numbers(() => { const lines = borders(), b = alike(lines).length; return `this map needs **${fewest(lines)} colors** | used: ${used()} | ${b ? `${b} ${b === 1 ? 'pair' : 'pairs'} alike` : paint.includes(0) ? 'no pair alike' : 'all fine'}`; });
  const next = (i) => { paint[i] = paint[i] % 4 + 1; stage.update(); }; // the first tap colors, and from then on it goes round through the four
  const at = (x, y) => points.map((p, i) => [Math.hypot(p[0] - x, p[1] - y), i]).sort((a, b) => a[0] - b[0])[0][1];
  stage.tap((x, y) => next(at(x, y)));
  points.forEach((_, i) => {
    stage.handle({
      at: () => points[i], to: (x, y) => put(i, x, y),
      axes: ['across', 'down'].map((way, k) => ({ label: `Point ${i + 1}, ${way}`, min: EDGE, max: [W, H][k] - EDGE, step: 6, get: () => points[i][k], set: (v) => put(i, ...points[i].map((w, n) => (n === k ? v : w))) })),
    });
    // A tap on the point itself is a tap on its region, and Enter is one too.
    const { box } = stage.parts.at(-1);
    let from = null;
    box.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; });
    box.addEventListener('pointerup', (e) => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 6) next(i); from = null; });
    box.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(i); } });
  });
  stage.choice({ label: 'How it is drawn', options: ['Map', 'Map as a net'], get: () => (asNet ? 1 : 0), set: (i) => { asNet = i === 1; } });
  stage.buttons([['Clear all colors', () => { paint = paint.map(() => 0); }]]);

  const fine = () => !stage.held && !paint.includes(0) && !alike(borders()).length;
  /** Colors for the map as it is, with the fewest. */
  function best() {
    const lines = borders(), k = fewest(lines);
    const grow = (got) => { if (got.length === N) return got; for (let c = 1; c <= k; c++) if (!lines.some(([i, j]) => j === got.length && got[i] === c)) { const g = grow([...got, c]); if (g) return g; } return null; };
    return grow([]);
  }
  const AROUND = [[62, 92], [180, 42], [300, 92], [104, 222], [180, 142], [256, 222]];
  const tapTo = async (film, goal) => { for (const i of points.keys()) for (let n = paint[i] ? (goal[i] - paint[i] + 4) % 4 : goal[i]; n > 0; n--) await film.tap(...points[i].map((v, k) => v + (k ? 0 : 24))); };
  return {
    checks: { fine, three: () => fine() && used() === 3 && fewest(borders()) === 3, four: () => fine() && used() === 4 && fewest(borders()) === 4 },
    solve: {
      fine: () => { paint = [1, 2, 1, 2, 3, 4]; if (alike(borders()).length) paint = best(); stage.update(); }, three: () => { paint = best(); stage.update(); },
      four: () => { points = AROUND.map((p) => [...p]); paint = best(); stage.update(); },
    },
    film: {
      fine: (film) => tapTo(film, [1, 2, 1, 2, 3, 4]), three: (film) => tapTo(film, best()),
      four: async (film) => { await film.set(4, [200, 111]); await film.wait(0.3); await tapTo(film, best()); },
    },
  };
});
