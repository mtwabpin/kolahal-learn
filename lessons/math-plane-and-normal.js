// A plane cut out of a cube, and a point beside it. The plane is pulled along its normal toward the point. The number d of
// its equation goes along, and so does the distance. Seen at a slant, without perspective.
visual('math-plane-and-normal', (stage) => {
  const CUBE = 5, U = 36, FLAT = 0.45, TALL = 0.89, CX = 180, CY = 166, P = [4, 4, 3];
  const LIST = [{ n: [1, 2, 2], name: 'x + 2y + 2z' }, { n: [2, -1, 2], name: '2x - y + 2z' }, { n: [0, 0, 1], name: 'z' }];
  let which = 0, d = 6, view = 35;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const n = () => LIST[which].n, long = () => Math.hypot(...n()), at = () => dot(n(), P);
  const away = () => Math.abs(at() - d) / long();
  /** The point of the plane that is nearest to P. */
  const foot = (k = d) => P.map((v, i) => v + n()[i] * (k - at()) / long() ** 2);
  /** The whole numbers d for which that point is still in the cube. */
  const range = () => { const all = []; for (let k = -30; k <= 30; k++) if (foot(k).every((v) => v > -1e-9 && v < CUBE + 1e-9)) all.push(k); return [all[0], all.at(-1)]; };
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [k & 1, k >> 1 & 1, k >> 2].map((v) => v * CUBE));
  const edges = corners.flatMap((p, k) => [1, 2, 4].filter((bit) => !(k & bit)).map((bit) => [p, corners[k | bit]]));
  /** Where the plane cuts the edges of the cube. */
  const cut = () => {
    const found = [];
    for (const [p, q] of edges) {
      const a = dot(n(), p) - d, b = dot(n(), q) - d;
      if (a === b || a * b > 0) continue;
      const c = p.map((v, i) => v + (q[i] - v) * a / (a - b));
      if (!found.some((f) => Math.hypot(...f.map((v, i) => v - c[i])) < 1e-6)) found.push(c);
    }
    return found;
  };

  const turn = () => [Math.cos(view * TAU / 360), Math.sin(view * TAU / 360)];
  const slant = ([x, y, z]) => { const [c, s] = turn(); return [(y * c - x * s) * U, ((x * c + y * s) * FLAT - z * TALL) * U]; };
  const see = (p) => { const [x, y] = slant(p.map((v) => v - CUBE / 2)); return [CX + x, CY + y]; };
  const path = (points) => `M${points.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}`;

  const svg = stage.svg(360, 316, 'A plane in a cube with its normal, and the shortest way from it to a point P');
  const g = svg.group();
  function arrow([x1, y1], [x2, y2], name) {
    const l = Math.hypot(x2 - x1, y2 - y1) || 1, [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l], h = Math.min(12, l), [bx, by] = [x2 - ux * h, y2 - uy * h];
    g.add('line', { x1, y1, x2: bx, y2: by, class: `${name} bold` });
    g.add('path', { d: `M${x2} ${y2}L${bx - uy * 6} ${by + ux * 6}L${bx + uy * 6} ${by - ux * 6}Z`, class: `${name} solid plain` });
  }
  function draw() {
    g.clear();
    for (const [p, q] of edges) g.add('path', { d: path([see(p), see(q)]), class: 'grid', style: 'stroke-width:1.5' });
    ['x', 'y', 'z'].forEach((name, i) => {
      const e = [0, 0, 0], f = [0, 0, 0];
      [e[i], f[i]] = [CUBE + 0.25, CUBE + 0.62];
      g.add('path', { d: path([see([0, 0, 0]), see(e)]), class: 'axis' });
      const [x, y] = see(f);
      g.add('text', { x, y: y + 4, class: 'middle' }, name);
    });
    const [c, s] = turn(), front = (at() - d) * dot(n(), [c * TALL, s * TALL, FLAT]) > 0, p = see(P), f = see(foot());
    const point = () => {
      g.add('path', { d: path([p, see([P[0], P[1], 0])]), class: 'f dashed' });
      if (away()) g.add('path', { d: path([p, f]), class: 'b heavy' });
      g.add('circle', { cx: p[0], cy: p[1], r: 6, class: 'dot' });
    };
    if (!front) point();
    const all = cut(), mid = [0, 1, 2].map((i) => all.reduce((t, q) => t + q[i], 0) / all.length), m = see(mid);
    const around = all.map(see).sort((a, b) => Math.atan2(a[1] - m[1], a[0] - m[0]) - Math.atan2(b[1] - m[1], b[0] - m[0]));
    g.add('path', { d: `${path(around)}Z`, class: 'd area bold' });
    const tip = see(mid.map((v, i) => v + n()[i] / long() * 1.5));
    arrow(m, tip, 'a');
    const l = Math.hypot(tip[0] - m[0], tip[1] - m[1]) || 1;
    // Beside the arrow, on the side away from the way to P, or on the other one when another name is there.
    const beside = (k) => [tip[0] + (tip[1] - m[1]) / l * 13 * k, tip[1] - (tip[0] - m[0]) / l * 13 * k + 5], ends = [0, 1, 2].map((i) => see([0, 1, 2].map((k) => (k === i ? CUBE + 0.62 : 0))));
    const free = ([x, y]) => [[p[0] + 17, p[1] - 8], ...ends.map(([u, v]) => [u, v + 4])].every(([u, v]) => Math.abs(x - u) > 13 || Math.abs(y - v) > 16);
    const side = (tip[0] - m[0]) * (f[1] - m[1]) - (tip[1] - m[1]) * (f[0] - m[0]) > 0 ? 1 : -1, [nx, ny] = beside(free(beside(side)) ? side : -side);
    g.add('text', { x: nx, y: ny, class: 'a strong middle' }, 'n');
    if (front) point();
    g.add('text', { x: p[0] + 12, y: p[1] - 8, class: 'strong' }, 'P');
    g.add('circle', { cx: f[0], cy: f[1], r: 14, class: 'd halo' });
    g.add('circle', { cx: f[0], cy: f[1], r: 8, class: 'd grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => `$${LIST[which].name} = \\d{${d}}$ | [b:Distance] $= \\frac{|${at()} - ${d < 0 ? `(${d})` : d}|}{${long()}}$ ${is(away())}`);
  const setD = (v) => { d = limit(Math.round(v), ...range()); };
  stage.handle({
    at: () => see(foot()),
    // Only the part of the finger's way along the normal counts.
    to: (x, y) => { const w = slant(n()), p = see(P), l = w[0] ** 2 + w[1] ** 2; if (l > 60) setD(at() + ((x - p[0]) * w[0] + (y - p[1]) * w[1]) / l * long() ** 2); },
    axes: [{ label: 'The number d of the plane', min: -30, max: 30, step: 1, get: () => d, set: setD }],
  });
  stage.slider({ label: 'Walk around it', min: -145, max: 215, step: 5, get: () => view, set: (v) => { view = v; }, say: (v) => `${say(v - 35)}°` });
  // Another plane starts 1 away from P.
  stage.choice({ label: 'The plane', options: LIST.map((p) => `$${p.name}$`), get: () => which, set: (i) => { if (i !== which) { which = i; setD(at() - long()); } } });
  const go = (i, k) => () => { [which, d] = [i, k]; stage.update(); };
  return {
    checks: { through: () => which === 0 && d === at(), two: () => which === 0 && away() === 2, level: () => which === 2 && d === at() },
    solve: { through: go(0, 18), two: go(0, 12), level: go(2, 3) },
  };
});
