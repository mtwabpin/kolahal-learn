// Any triangle, pulled at its corners: three ratios that are always equal, or what is missing from Pythagoras.
visual('math-trig-any-triangle', (stage) => {
  const W = 360, H = 276, UNIT = 30, BOX = [58, 34, 302, 180], ROW = 222, LEFT = 74, WIDE = 270;
  const COLORS = ['a', 'b', 'c'], SIDES = ['a', 'b', 'c'], ANGLES = ['α', 'β', 'γ'];
  let mode = 0, corners = [[62, 172], [286, 172], [190, 46]];
  const gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  /** The three sides, each across from its corner, and the three angles in degrees. */
  function measure(three) {
    const s = [0, 1, 2].map((i) => gap(three[(i + 1) % 3], three[(i + 2) % 3]) / UNIT);
    const g = [0, 1, 2].map((i) => { const [p, q] = [s[(i + 1) % 3], s[(i + 2) % 3]]; return Math.acos(limit((p * p + q * q - s[i] ** 2) / (2 * p * q), -1, 1)); });
    return { s, g, deg: g.map((v) => v * 180 / Math.PI) };
  }
  /** Moves a corner, unless the triangle would be too flat, or two corners too near each other to grab. It catches at a right angle at γ, [near] units from it. */
  function pull(i, x, y, near = 5) {
    let p = [limit(x, BOX[0], BOX[2]), limit(y, BOX[1], BOX[3])];
    if (i === 2) {
      // The right angle at γ is on the circle over the side c: it catches there.
      const [a, b] = corners, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r = gap(a, b) / 2, d = gap(p, m);
      const q = [m[0] + (p[0] - m[0]) * r / (d || 1), m[1] + (p[1] - m[1]) * r / (d || 1)];
      if (Math.abs(d - r) < near && q[0] >= BOX[0] && q[0] <= BOX[2] && q[1] >= BOX[1] && q[1] <= BOX[3]) p = q;
    }
    if (i < 2) {
      // For the other two corners it is on the line through γ at a right angle to the third corner. They catch there.
      const c = corners[2], o = corners[1 - i], n = [c[1] - o[1], o[0] - c[0]], t = ((p[0] - c[0]) * n[0] + (p[1] - c[1]) * n[1]) / (n[0] ** 2 + n[1] ** 2);
      const q = [c[0] + n[0] * t, c[1] + n[1] * t];
      if (gap(p, q) < near && q[0] >= BOX[0] && q[0] <= BOX[2] && q[1] >= BOX[1] && q[1] <= BOX[3]) p = q;
    }
    const next = corners.map((c, k) => (k === i ? p : c)), { s, deg } = measure(next);
    if (Math.min(...s) * UNIT >= 54 && Math.min(...deg) >= 13) corners = next;
  }

  const svg = stage.svg(W, H, 'A triangle with its three angles and sides, and bars that compare them');
  const cut = svg.add('clipPath', { id: 'trig-any-triangle-cut' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: 206 }));
  const ring = svg.group({ 'clip-path': 'url(#trig-any-triangle-cut)' }), circle = ring.add('circle', { class: 'f dashed' });
  const inner = svg.add('path', { class: 'e area plain' });
  const arcs = COLORS.map((c) => svg.add('path', { class: `${c} bold` })), lines = COLORS.map((c) => svg.add('line', { class: `${c} heavy` }));
  const letters = COLORS.map((c, i) => svg.add('text', { class: `${c} strong middle` }, SIDES[i])), angles = COLORS.map((c) => svg.add('text', { class: `${c} strong middle` }));
  const dots = COLORS.map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const bars = svg.group();

  /** Whole degrees that add up to 180. */
  const whole = (deg) => { const g = Math.round(deg[2]), a = Math.round(deg[0]); return [a, 180 - a - g, g]; };
  function draw() {
    const { s, g, deg } = measure(corners), mid = [0, 1].map((k) => (corners[0][k] + corners[1][k] + corners[2][k]) / 3), shown = whole(deg);
    svg.set(inner, { d: `M${corners.map((c) => c.join(' ')).join('L')}Z` });
    corners.forEach((p, i) => {
      const [q, r] = [corners[(i + 1) % 3], corners[(i + 2) % 3]], along = (t, k) => { const d = gap(p, t); return [p[0] + (t[0] - p[0]) * k / d, p[1] + (t[1] - p[1]) * k / d]; };
      const [u, v] = [along(q, 26), along(r, 26)], turn = (u[0] - p[0]) * (v[1] - p[1]) - (u[1] - p[1]) * (v[0] - p[0]) > 0 ? 1 : 0;
      svg.set(arcs[i], { d: `M${u.join(' ')}A26 26 0 0 ${turn} ${v.join(' ')}` });
      svg.set(lines[i], { x1: q[0], y1: q[1], x2: r[0], y2: r[1] });
      // The side's letter goes away from the corner across from it.
      const m = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2], n = [r[1] - q[1], q[0] - r[0]], long = Math.hypot(...n), way = n[0] * (m[0] - p[0]) + n[1] * (m[1] - p[1]) > 0 ? 1 : -1;
      svg.set(letters[i], { x: m[0] + way * n[0] / long * 15, y: m[1] + way * n[1] / long * 15 + 5 });
      const out = gap(p, mid) || 1;
      svg.set(angles[i], { x: limit(p[0] + (p[0] - mid[0]) / out * 38, 20, W - 20), y: p[1] + (p[1] - mid[1]) / out * 25 + 5 }, `${ANGLES[i]} ${shown[i]}°`);
      for (const c of dots[i]) svg.set(c, { cx: p[0], cy: p[1] });
    });
    svg.show(ring, mode === 0);
    if (mode === 0) {
      const [[ax, ay], [bx, by], [cx, cy]] = corners, d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), sq = [ax * ax + ay * ay, bx * bx + by * by, cx * cx + cy * cy];
      svg.set(circle, { cx: (sq[0] * (by - cy) + sq[1] * (cy - ay) + sq[2] * (ay - by)) / d, cy: (sq[0] * (cx - bx) + sq[1] * (ax - cx) + sq[2] * (bx - ax)) / d, r: s[2] / Math.sin(g[2]) * UNIT / 2 });
    }
    bars.clear();
    if (mode === 0) {
      const all = s.map((v, i) => v / Math.sin(g[i])), scale = WIDE / Math.max(11, ...all);
      all.forEach((v, i) => {
        bars.add('text', { x: LEFT - 10, y: ROW + i * 20 + 5, class: `${COLORS[i]} strong end` }, `${SIDES[i]} / sin ${ANGLES[i]}`);
        bars.add('rect', { x: LEFT, y: ROW + i * 20 - 6, width: v * scale, height: 12, rx: 2, class: `${COLORS[i]} area` });
      });
      return;
    }
    const [a, b, c] = s.map((v) => v * v), scale = WIDE / Math.max(75, a + b, c), missing = a + b - c;
    const bar = (x, row, value, className, text) => {
      bars.add('rect', { x, y: ROW + row * 30 - 10, width: Math.max(value * scale, 0), height: 20, class: className });
      if (value * scale > 24) bars.add('text', { x: x + value * scale / 2, y: ROW + row * 30 + 5, class: `${className[0]} strong middle` }, text);
    };
    bars.add('text', { x: LEFT - 10, y: ROW + 5, class: 'strong end' }, 'a² + b²');
    bars.add('text', { x: LEFT - 10, y: ROW + 35, class: 'c strong end' }, 'c²');
    bar(LEFT, 0, a, 'a area', 'a²');
    bar(LEFT + a * scale, 0, b, 'b area', 'b²');
    bar(LEFT, 1, c, 'c area', 'c²');
    // What is between the two, on the shorter one.
    if (Math.abs(missing) > 0.05) bar(LEFT + Math.min(a + b, c) * scale, missing > 0 ? 1 : 0, Math.abs(missing), 'd bold dashed', Math.abs(missing) * scale > 74 ? '2ab cos γ' : '');
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const { s, g } = measure(corners), [a, b, c] = s.map((v) => v * v), more = round(2 * s[0] * s[1] * Math.cos(g[2]), 6);
    if (mode === 0) return s.map((v, i) => `[${COLORS[i]}:${say(v, 1)} / ${say(Math.sin(g[i]))}] ≈ ${say(v / Math.sin(g[i]), 1)}`).join(' | ');
    return `a² + b² ≈ ${say(a + b, 1)} | [c:c² ≈ ${say(c, 1)}] | [d:2ab cos γ ${is(more, 1)}]`;
  });
  stage.choice({ label: 'What to compare', options: ['Sines', 'Squares'], get: () => mode, set: (i) => { mode = i; } });
  corners.forEach((_, i) => stage.handle({
    at: () => corners[i], to: (x, y) => pull(i, x, y),
    axes: [['sideways', 0], ['up and down', 1]].map(([way, k]) => ({
      label: `The corner of ${ANGLES[i]}, ${way}`, min: BOX[k], max: BOX[k + 2], step: 2, get: () => corners[i][k],
      set: (v) => pull(i, k ? corners[i][0] : v, k ? v : corners[i][1], 1), say: () => `${ANGLES[i]} is ${whole(measure(corners).deg)[i]}°`,
    })),
  }));
  const gamma = () => measure(corners).deg[2];
  const set = (m, ...three) => () => { mode = m; corners = three; stage.update(); };
  return {
    checks: {
      blunt: () => mode === 0 && Math.max(...measure(corners).deg) >= 110,
      right: () => mode === 1 && Math.abs(gamma() - 90) < 0.1,
      wide: () => mode === 1 && gamma() >= 120,
    },
    solve: { blunt: set(0, [140, 172], [290, 172], [60, 60]), right: set(1, [58, 172], [298, 172], [106, 76]), wide: set(1, [58, 172], [298, 172], [164, 116]) },
  };
});
