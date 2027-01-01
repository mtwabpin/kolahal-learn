// The work of a force along a path from A to B. A finger bends the path at two points. In the first field the work stays the same on every path,
// in the second it is as large as the area between the path and the straight line.
visual('engineering-math-many-path', (stage) => {
  const W = 360, H = 276, U = 64, CX = 180, CY = 138, A = [-2, 0], B = [2, 0], MX = 2.5, MY = 1.75, N = 96;
  // Forces in newtons, places in meters.
  const FIELDS = [(x, y) => [1.5 + 0.5 * y, 0.5 * x], (x, y) => [-0.5 * y, 0.5 * x]];
  let which = 0, bends = [[-0.8, 0.5], [1.1, -1]];

  // ---- The numbers ----
  /** The path: a smooth curve through A, both bends and B (Catmull-Rom). */
  function points() {
    const p = [A, ...bends, B], all = [[2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1]], ...p, [2 * p[3][0] - p[2][0], 2 * p[3][1] - p[2][1]]], out = [];
    for (let k = 0; k <= N; k++) {
      const i = Math.min(2, Math.floor(k / N * 3)), t = k / N * 3 - i, q = all.slice(i, i + 4);
      out.push([0, 1].map((c) => 0.5 * (2 * q[1][c] + (q[2][c] - q[0][c]) * t + (2 * q[0][c] - 5 * q[1][c] + 4 * q[2][c] - q[3][c]) * t * t + (3 * q[1][c] - q[0][c] - 3 * q[2][c] + q[3][c]) * t ** 3)));
    }
    return out;
  }
  /** For each small step the force along it times its length. Both fields grow evenly, so the force in its middle is exact. */
  const shares = (list) => list.slice(1).map((p, k) => { const o = list[k], [fx, fy] = FIELDS[which]((p[0] + o[0]) / 2, (p[1] + o[1]) / 2); return fx * (p[0] - o[0]) + fy * (p[1] - o[1]); });
  const work = () => round(shares(points()).reduce((a, b) => a + b, 0), 6);
  const length = () => points().reduce((sum, p, k, all) => (k ? sum + Math.hypot(p[0] - all[k - 1][0], p[1] - all[k - 1][1]) : 0), 0);
  const put = (i, x, y) => {
    const v = [limit(x, -MX, MX), limit(y, -MY, MY)], other = bends[1 - i];
    if ([other, A, B].every((o) => Math.hypot(v[0] - o[0], v[1] - o[1]) > (o === other ? 0.8 : 0.3))) bends = bends.map((b, k) => (k === i ? v : b));
  };

  // ---- The drawing ----
  const at = ([x, y]) => [CX + x * U, CY - y * U];
  const svg = stage.svg(W, H, 'A field of force arrows, and a path through it from A to B that can be bent');
  svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 12, class: 'f area plain', style: 'fill-opacity:.08' });
  const field = svg.add('path', { class: 'a', style: 'stroke-opacity:.75' });
  const straight = svg.add('path', { d: `M${at(A).join(' ')}L${at(B).join(' ')}`, class: 'f dashed' });
  const between = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.22' });
  const helps = svg.add('path', { class: 'd', style: 'stroke-width:6' }), hinders = svg.add('path', { class: 'c', style: 'stroke-width:6' }), head = svg.add('path', { class: 'f solid' });
  for (const [p, t, dx] of [[A, 'A', -17], [B, 'B', 17]]) {
    const [x, y] = at(p);
    svg.add('circle', { cx: x, cy: y, r: 6, class: 'dot' });
    svg.add('text', { x: x + dx, y: y + 5, class: 'strong middle' }, t);
  }
  const grips = bends.map(() => [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })]);
  let shown = -1;
  function draw() {
    if (shown !== which) {
      shown = which;
      let d = '';
      for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) {
        const x = i * 0.82, y = j * 0.82, [fx, fy] = FIELDS[which](x, y), v = Math.hypot(fx, fy);
        if (v < 0.05) continue;
        const l = Math.min(44, v * (which ? 24 : 16)), [ux, uy] = [fx / v, -fy / v], [mx, my] = at([x, y]), [tx, ty] = [mx + ux * l / 2, my + uy * l / 2];
        d += `M${(mx - ux * l / 2).toFixed(1)} ${(my - uy * l / 2).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}M${(tx - ux * 6 - uy * 4).toFixed(1)} ${(ty - uy * 6 + ux * 4).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}L${(tx - ux * 6 + uy * 4).toFixed(1)} ${(ty - uy * 6 - ux * 4).toFixed(1)}`;
      }
      svg.set(field, { d });
    }
    const list = points(), w = shares(list), say_ = (p) => at(p).map((n) => n.toFixed(1)).join(' '), two = ['', ''];
    w.forEach((v, k) => { two[v >= 0 ? 0 : 1] += `M${say_(list[k])}L${say_(list[k + 1])}`; });
    svg.set(helps, { d: two[0] });
    svg.set(hinders, { d: two[1] });
    svg.show(between, which);
    svg.show(straight, which);
    svg.set(between, { d: `M${list.map(say_).join('L')}Z` });
    // Which way the path goes: a head in its middle.
    const [hx, hy] = at(list[N / 2]), [ox, oy] = at(list[N / 2 - 1]), l = Math.hypot(hx - ox, hy - oy) || 1, ux = (hx - ox) / l, uy = (hy - oy) / l;
    svg.set(head, { d: `M${hx + ux * 11} ${hy + uy * 11}L${hx - ux * 6 - uy * 9} ${hy - uy * 6 + ux * 9}L${hx - ux * 6 + uy * 9} ${hy - uy * 6 - ux * 9}Z`, style: 'fill:var(--text);stroke:var(--card)' });
    bends.forEach((b, i) => { const [x, y] = at(b); for (const e of grips[i]) svg.set(e, { cx: x, cy: y }); });
  }
  stage.drawn(draw);
  stage.numbers(() => `Path ≈ ${say(length(), 1)} m | **Work** ${is(work(), 1)} J`);
  bends.forEach((_, i) => stage.handle({
    at: () => at(bends[i]), to: (x, y) => put(i, (x - CX) / U, (CY - y) / U),
    axes: ['x', 'y'].map((name, c) => ({ label: `Bend ${i + 1}, ${name}`, min: c ? -MY : -MX, max: c ? MY : MX, step: 0.05, get: () => bends[i][c], set: (v) => { const p = [...bends[i]]; p[c] = v; put(i, ...p); }, say: () => `work ${say(work(), 1)} joules` })),
  }));
  stage.choice({ label: 'The field', options: ['First field', 'Whirl'], get: () => which, set: (k) => { which = k; } });
  const go = (k, p, q) => () => { which = k; bends = [p, q]; stage.update(); };
  return {
    checks: { long: () => !stage.held && !which && length() >= 6, gain: () => !stage.held && which === 1 && work() >= 4, lose: () => !stage.held && which === 1 && work() <= -4 },
    solve: { long: go(0, [-1.35, 1.65], [1.1, -1]), gain: go(1, [-1.35, -1.65], [1.1, -1]), lose: go(1, [-1.35, 1.65], [1.2, 1.4]) },
  };
});
