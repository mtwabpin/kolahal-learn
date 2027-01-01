// A curve from four points: two ends and two handles to pull. The lines between them are divided again and again, until one point is left: that is on the curve.
visual('programming-curve-four', (stage) => {
  const W = 360, H = 262, APART = 62;
  const P = [[100, 164], [64, 58], [246, 40], [260, 164]];
  let t = 0.25;
  const mix = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k);
  /** Each row has one point less than the one before: 4, 3, 2, 1. The last is on the curve. */
  const rows = (k) => { const all = [P]; while (all.at(-1).length > 1) { const a = all.at(-1); all.push(a.slice(1).map((q, i) => mix(a[i], q, k))); } return all; };
  /** Which side of the line from end to end a handle is on, in units from it. */
  const over = (p) => ((P[3][0] - P[0][0]) * (p[1] - P[0][1]) - (P[3][1] - P[0][1]) * (p[0] - P[0][0])) / Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1]);
  /** Whether the curve crosses itself: two different t in 0 to 1 with the same place. With u = s + t and w = s² + st + t² that is two equations of the first degree. */
  const loop = () => {
    const [a, b, c] = [0, 1, 2].map((k) => [0, 1].map((i) => [P[3][i] - 3 * P[2][i] + 3 * P[1][i] - P[0][i], 3 * (P[2][i] - 2 * P[1][i] + P[0][i]), 3 * (P[1][i] - P[0][i])][k]));
    const det = a[0] * b[1] - a[1] * b[0];
    if (Math.abs(det) < 1e-6) return false;
    const w = (-c[0] * b[1] + c[1] * b[0]) / det, u = (-a[0] * c[1] + a[1] * c[0]) / det, root = u * u - 4 * (u * u - w);
    if (root < 0.01) return false;
    const [one, two] = [(u - Math.sqrt(root)) / 2, (u + Math.sqrt(root)) / 2];
    return one > 0 && two < 1;
  };

  const svg = stage.svg(W, H, 'A curve between two ends, with two handles that pull at it, and the lines from which one point of it is made');
  const COLORS = ['f', 'a', 'd'], lines = COLORS.map((k, i) => svg.add('path', { class: `${k}${i ? ' bold' : ''}` }));
  const curve = svg.add('path', { class: 'c' }), done = svg.add('path', { class: 'c heavy' });
  const dots = [3, 2].flatMap((n, i) => Array.from({ length: n }, () => svg.add('circle', { r: 5, class: `${COLORS[i + 1]} dot` })));
  const point = svg.add('circle', { r: 7.5, class: 'c dot' });
  for (const k of [0, 3]) svg.add('circle', { cx: P[k][0], cy: P[k][1], r: 6, class: 'dot' });
  svg.add('text', { x: P[0][0] - 22, y: P[0][1] + 5, class: 'strong middle' }, 'P₀');
  svg.add('text', { x: P[3][0] + 22, y: P[3][1] + 5, class: 'strong middle' }, 'P₃');
  const grips = [1, 2].map((k) => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' }), svg.add('text', { class: 'strong middle' }, k === 1 ? 'P₁' : 'P₂')]);

  function draw() {
    const all = rows(t), path = (p) => `M${p[0]}C${p[1]} ${p[2]} ${p[3]}`;
    lines.forEach((e, i) => svg.set(e, { d: `M${all[i].join('L')}` }));
    all.slice(1, 3).flat().forEach(([cx, cy], i) => svg.set(dots[i], { cx, cy }));
    svg.set(point, { cx: all[3][0][0], cy: all[3][0][1] });
    svg.set(curve, { d: path(P) });
    // The first point of each row: these four are the handles of the part up to here.
    svg.set(done, { d: path(all.map((r) => r[0])) });
    grips.forEach(([halo, grip, name], i) => {
      const [x, y] = P[i + 1];
      for (const g of [halo, grip]) svg.set(g, { cx: x, cy: y });
      // The name is on the side away from the other handle, or where there is room.
      const [a, b] = P[2 - i], l = Math.hypot(x - a, y - b) || 1, [u, v] = [(x - a) / l * 27, (y - b) / l * 27];
      const [nx, ny] = [[x + u, y + v], [x - v, y + u], [x + v, y - u], [x - u, y - v]].find((p) => p[0] > 18 && p[0] < W - 18 && p[1] > 16 && p[1] < H - 22) ?? [x - u, y - v];
      svg.set(name, { x: nx, y: ny + 5 });
    });
  }
  stage.drawn(draw);
  [1, 2].forEach((k) => {
    const other = () => P[3 - k];
    /** Near the other handle it stops, so that each can still be held. */
    const put = (x, y) => {
      const to = [limit(snap(x, 2), 18, W - 18), limit(snap(y, 2), 18, H - 18)];
      if (Math.hypot(to[0] - other()[0], to[1] - other()[1]) >= APART) P[k] = to;
    };
    stage.handle({ at: () => P[k], to: put, axes: ['from left to right', 'from top to bottom'].map((way, i) => ({ label: `Handle P${k}, ${way}`, min: 18, max: (i ? H : W) - 18, step: 2, get: () => P[k][i], set: (v) => { P[k] = i ? [P[k][0], v] : [v, P[k][1]]; } })) });
  });
  stage.slider({ label: 'How far along each line', letter: 't', color: 'c', min: 0, max: 1, step: 0.05, get: () => t, set: (v) => { t = v; }, say: (v) => say(v, 2) });
  const go = (one, two) => () => { P[1] = one; P[2] = two; stage.update(); };
  return {
    checks: {
      half: () => !stage.held && Math.abs(t - 0.5) < 0.001,
      wave: () => !stage.held && over(P[1]) * over(P[2]) < 0 && Math.min(Math.abs(over(P[1])), Math.abs(over(P[2]))) >= 20 && !loop(),
      loop: () => !stage.held && loop(),
    },
    solve: { half: () => { t = 0.5; stage.update(); }, wave: go([130, 50], [226, 244]), loop: go([330, 36], [30, 36]) },
  };
});
