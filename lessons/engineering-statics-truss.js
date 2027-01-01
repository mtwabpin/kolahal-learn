// A bridge of bars. The load hangs from one of its joints, and a ring looks at one joint: its forces, one after the other, come back to the start.
visual('engineering-statics-truss', (stage) => {
  // Panels of 4 m and a height of 3 m, so the slanted bars are 5 m long. The load is in kilonewtons. Each bar: + pulls at its ends, − pushes.
  const LOAD = 24, JOINTS = [[0, 0], [4, 0], [8, 0], [12, 0], [16, 0], [4, 3], [8, 3], [12, 3]], NAMES = 'ABCDEFGH';
  const BARS = [[0, 1], [1, 2], [2, 3], [3, 4], [5, 6], [6, 7], [0, 5], [7, 4], [1, 5], [2, 6], [3, 7], [5, 2], [7, 2]];
  let load = 3, ring = 0;

  /** Two equations for each joint, with the bars and the three forces of the supports as unknowns, solved by elimination. */
  function solveTruss(at) {
    const n = JOINTS.length * 2, m = Array.from({ length: n }, () => Array(n + 1).fill(0));
    BARS.forEach(([a, b], k) => {
      const [dx, dy] = [0, 1].map((i) => JOINTS[b][i] - JOINTS[a][i]), l = Math.hypot(dx, dy);
      m[a * 2][k] += dx / l; m[a * 2 + 1][k] += dy / l; m[b * 2][k] -= dx / l; m[b * 2 + 1][k] -= dy / l;
    });
    m[0][13] = 1; m[1][14] = 1; m[9][15] = 1; // A is a hinge, E a roller
    m[at * 2 + 1][n] = LOAD;
    for (let i = 0; i < n; i++) {
      let p = i;
      for (let k = i; k < n; k++) if (Math.abs(m[k][i]) > Math.abs(m[p][i])) p = k;
      [m[i], m[p]] = [m[p], m[i]];
      for (let k = 0; k < n; k++) if (k !== i && m[k][i]) { const q = m[k][i] / m[i][i]; for (let j = i; j <= n; j++) m[k][j] -= q * m[i][j]; }
    }
    return m.map((r, i) => round(r[n] / r[i], 6));
  }
  const answers = [1, 2, 3].map(solveTruss), now = () => answers[load - 1];
  /** The forces on joint j: what each is, and its parts sideways and up. */
  function around(j) {
    const s = now(), out = [];
    if (j === load) out.push({ c: 'a', size: LOAD, v: [0, -LOAD] });
    if (j === 0) out.push({ c: 'd', size: s[14], v: [0, s[14]] });
    if (j === 4) out.push({ c: 'd', size: s[15], v: [0, s[15]] });
    BARS.forEach(([a, b], k) => {
      if (a !== j && b !== j) return;
      const o = a === j ? b : a, [dx, dy] = [0, 1].map((i) => JOINTS[o][i] - JOINTS[j][i]), l = Math.hypot(dx, dy);
      out.push({ c: 'b', size: s[k], to: [dx / l, dy / l], v: [s[k] * dx / l, s[k] * dy / l] });
    });
    return out;
  }

  const W = 360, H = 330, M = 18, X = 36, Y = 98, P = JOINTS.map(([x, y]) => [X + x * M, Y - y * M]);
  const svg = stage.svg(W, H, 'A bridge made of thirteen bars with a load, and below it the forces at one of its joints');
  const bars = BARS.map(([a, b]) => { const d = `M${P[a].join(' ')}L${P[b].join(' ')}`; return [svg.add('path', { d }), svg.add('path', { d, style: 'stroke:var(--card)' })]; });
  for (const [x, roll] of [[P[0][0], 0], [P[4][0], 1]]) {
    svg.add('path', { d: `M${x} ${Y + 4}l-10 15h20Z`, class: 'f' });
    if (roll) for (const k of [-5, 5]) svg.add('circle', { cx: x + k, cy: Y + 23, r: 3, class: 'f' });
    svg.add('path', { d: `M${x - 15} ${Y + (roll ? 27 : 19)}h30`, class: 'f bold' });
  }
  const joints = P.map(([x, y]) => svg.add('circle', { cx: x, cy: y, r: 4.5, class: 'f dot' }));
  P.forEach(([x, y], i) => svg.add('text', { x: x + (i > 4 ? 0 : i === 4 ? 23 : i === 0 ? -23 : -18), y: i > 4 ? y - 16 : i % 4 ? y + 20 : y + 4, class: 'middle' }, NAMES[i]));
  // Where the value of each bar is written.
  const spots = [[72, 115], [144, 115], [216, 115], [288, 115], [144, 38], [216, 38], [60, 66, 'end'], [300, 66], [104, 84, 'end'], [185, 75], [257, 84], [146, 66], [214, 66, 'end']];
  const values = spots.map(([x, y, c = x % 72 ? '' : 'middle']) => svg.add('text', { x, y, class: `b ${c}` }));
  const reactions = [0, 4].map((j) => ({ arrow: svg.arrow('d bold'), text: svg.add('text', { x: P[j][0] + (j ? 9 : -9), y: Y + 52, class: `d strong ${j ? '' : 'end'}` }), x: P[j][0], j }));
  const hang = svg.arrow('a heavy'), hangText = svg.add('text', { class: 'a strong' });
  const grip = ['a', 'e'].map((c) => [svg.add('circle', { r: 8, class: `${c} grip` }), svg.add('circle', { r: 14, class: `${c} halo` })]);
  svg.add('path', { d: 'M8 182H352', class: 'grid' });
  const title = svg.add('text', { x: 10, y: 202, class: 'e strong' }), sum = svg.add('text', { x: 350, y: 202, class: 'end' }, 'one after the other');
  const below = svg.group();

  function draw() {
    const s = now();
    BARS.forEach((_, k) => {
      const v = s[k], zero = Math.abs(v) < 1e-6, wide = 2 + Math.abs(v) / 8;
      svg.set(bars[k][0], { class: zero ? 'f dashed' : 'b', style: zero ? null : `stroke-width:${round(v < 0 ? wide + 4 : wide)}` });
      svg.show(bars[k][1], !zero && v < 0);
      svg.set(bars[k][1], { style: `stroke:var(--card);stroke-width:${round(wide)}` });
      svg.set(values[k], {}, zero ? '0' : `${v > 0 ? '+' : ''}${say(v, 1)}`);
    });
    for (const r of reactions) { const f = s[r.j ? 15 : 14]; r.arrow.to(r.x, Y + 32 + f * 1.5, r.x, Y + 32); svg.set(r.text, {}, `${say(f, 1)}`); }
    const [x] = P[load], foot = Y + 56;
    hang.to(x, Y + 6, x, foot - 11, 13);
    svg.set(hangText, { x: x + 18, y: foot + 5 }, `${LOAD} kN`);
    for (const e of grip[0]) svg.set(e, { cx: x, cy: foot });
    for (const e of grip[1]) svg.set(e, { cx: P[ring][0], cy: P[ring][1] });
    joints.forEach((e, i) => svg.show(e, i !== ring));
    // The joint alone, and its forces put one after the other.
    below.clear();
    svg.set(title, {}, `Joint ${NAMES[ring]}, cut free`);
    const f = around(ring).filter((v) => Math.abs(v.size) > 1e-6), c = [92, 262], K = 42 / Math.max(...f.map((v) => Math.abs(v.size)));
    below.add('circle', { cx: c[0], cy: c[1], r: 6, class: 'f dot' });
    for (const v of around(ring)) {
      const l = Math.abs(v.size) * K, [ux, uy] = v.to ?? [v.v[0] / v.size, v.v[1] / v.size], far = 10 + l, side = v.c === 'd' ? -1 : 1;
      if (l < 0.01) { below.add('path', { d: `M${c[0] + 8 * ux} ${c[1] - 8 * uy}L${c[0] + 34 * ux} ${c[1] - 34 * uy}`, class: 'f dashed' }); below.add('text', { x: c[0] + 44 * ux, y: c[1] - 44 * uy + 5, class: 'middle' }, '0'); continue; }
      // What pushes ends at the joint, what pulls begins there. The reaction stands under it and pushes.
      const a = below.arrow(`${v.c} bold`), push = v.size < 0 || side < 0, dir = side < 0 ? [0, -1] : [ux, uy];
      const p = (r) => [c[0] + dir[0] * r, c[1] - dir[1] * r];
      if (push) a.to(...p(far), ...p(9)); else a.to(...p(9), ...p(far));
      const flat = Math.abs(dir[1]) < 0.1, t = p(flat ? 10 + l / 2 : far + 4);
      below.add('text', { x: t[0] + (flat ? 0 : side < 0 ? (ring ? 8 : -8) : Math.abs(dir[0]) < 0.1 ? 8 : 6 * Math.sign(dir[0])), y: t[1] + (flat ? 19 : dir[1] > 0 ? 8 : -2), class: `${v.c} ${flat ? 'middle' : dir[0] < -0.1 || (side < 0 && !ring) ? 'end' : ''}` }, say(Math.abs(v.size), 1));
    }
    // In the order of their directions, so that the way around never crosses itself.
    const list = f.sort((a, b) => Math.atan2(a.v[1], a.v[0]) - Math.atan2(b.v[1], b.v[0])), line = list.every((v) => Math.abs(v.v[0] * list[0].v[1] - v.v[1] * list[0].v[0]) < 1e-6);
    let at = [0, 0];
    const points = [at, ...list.map((v) => (at = [at[0] + v.v[0], at[1] + v.v[1]]))], low = [0, 1].map((i) => Math.min(...points.map((p) => p[i]))), high = [0, 1].map((i) => Math.max(...points.map((p) => p[i])));
    const k = Math.min(10, 88 / Math.max(1, high[1] - low[1]), 128 / Math.max(1, high[0] - low[0])), mid = [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2];
    const Q = ([x0, y0]) => [265 + (x0 - mid[0]) * k, 264 - (y0 - mid[1]) * k];
    list.forEach((v, i) => {
      // Forces on one line would hide each other: they are drawn side by side.
      const off = line ? (i - (list.length - 1) / 2) * 16 : 0, up = Math.abs(v.v[1]) > Math.abs(v.v[0]), move = ([x0, y0]) => (up ? [x0 + off, y0] : [x0, y0 + off]);
      below.arrow(`${v.c} bold`).to(...move(Q(points[i])), ...move(Q(points[i + 1])));
    });
  }
  stage.drawn(draw);
  stage.numbers(() => '[b:Line] pulls (+) | [b:Tube] is pressed (−), in kN');
  const nearest = (x, y) => P.map(([a, b], i) => [Math.hypot(a - x, b - y), i]).sort((a, b) => a[0] - b[0])[0][1];
  stage.handle({ at: () => [P[load][0], Y + 56], way: 'sideways', to: (x) => { load = limit(Math.round((x - X) / (4 * M)), 1, 3); }, axes: [{ label: 'Joint with the load', min: 1, max: 3, step: 1, get: () => load, set: (v) => { load = v; }, say: (v) => NAMES[v] }] });
  stage.handle({ at: () => P[ring], to: (x, y) => { ring = nearest(x, y); }, axes: [{ label: 'Joint that the ring looks at', min: 0, max: 7, step: 1, get: () => ring, set: (v) => { ring = Math.round(v); }, say: (v) => NAMES[v] }] });
  const solve = (l, r) => () => { [load, ring] = [l, r]; stage.update(); };
  return {
    checks: { middle: () => load === 2, why: () => load === 2 && ring === 1, works: () => load === 1 && ring === 1 },
    solve: { middle: solve(2, 0), why: solve(2, 1), works: solve(1, 1) },
  };
});
