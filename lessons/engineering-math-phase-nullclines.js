// Two kinds that compete for the same food. On the blue line x stands still, on the red one y does. The finger pulls each line at one end, and with them go the
// places where nothing changes, and where all the paths end.
visual('engineering-math-phase-nullclines', (stage) => {
  const W = 360, H = 320, L = 44, R = 346, T = 12, B = 284, MX = 5, MY = 3.6;
  // x' = x (3 - x - a y) and y' = y (2 - b x - y). The blue line meets the axes at 3 and q = 3 / a, the red one at p = 2 / b and 2.
  let q = 2.8, p = 2.1;

  // ---- The numbers ----
  const rate = (x, y) => [x * (3 - x - 3 * y / q), y * (2 - 2 * x / p - y)];
  function step([x, y], h) {
    const a = rate(x, y), b = rate(x + h / 2 * a[0], y + h / 2 * a[1]), c = rate(x + h / 2 * b[0], y + h / 2 * b[1]), d = rate(x + h * c[0], y + h * c[1]);
    return [x + h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]), y + h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1])];
  }
  /** Where both lines cross with both kinds alive, or null. */
  function cross() {
    const a = 3 / q, b = 2 / p, det = 1 - a * b;
    if (Math.abs(det) < 1e-9) return null;
    const x = (3 - 2 * a) / det, y = (2 - 3 * b) / det;
    return x > 0 && y > 0 ? [x, y] : null;
  }
  const xStays = () => p < 3, yStays = () => q < 2; // whether the other kind, if only a few come, dies out again
  const kind = () => (xStays() ? (yStays() ? 'start' : 'x') : yStays() ? 'y' : 'both');
  const STARTS = [[0.12, 0.22], [0.3, 0.12], [0.1, 0.6], [0.9, 0.1], [0.5, 3.5], [1.6, 3.5], [3, 3.5], [4.9, 3.3], [4.9, 2.2], [4.9, 1.2], [4.9, 0.4]];
  /** A path until it is at a stable place of rest. It may wait long beside a saddle before that. Steps of half the length give the same path. */
  function way(from) {
    const list = [from], ends = kind() === 'both' ? [cross()] : [[3, 0, xStays()], [0, 2, yStays()]].filter((r) => r[2]);
    for (let i = 0; i < 3500; i++) { const [x, y] = step(list.at(-1), 0.04); list.push([x, y]); if (ends.some((r) => Math.hypot(r[0] - x, r[1] - y) < 0.02)) break; }
    return list;
  }

  // ---- The drawing ----
  const X = (v) => L + v / MX * (R - L), Y = (v) => B - v / MY * (B - T);
  const svg = stage.svg(W, H, 'A plane of two kinds x and y with two straight lines, on which x or y stands still, and paths that run to the places of rest');
  svg.add('path', { d: [1, 2, 3, 4, 5].map((v) => `M${X(v)} ${T}V${B}`).join('') + [1, 2, 3].map((v) => `M${L} ${Y(v)}H${R}`).join(''), class: 'grid' });
  svg.add('path', { d: `M${L} ${T}V${B}H${R}`, class: 'axis' });
  const ways = STARTS.map(() => svg.add('path', { class: 'f' })), heads = STARTS.map(() => svg.add('path', { class: 'f solid plain' }));
  const lineX = svg.add('path', { class: 'a heavy' }), lineY = svg.add('path', { class: 'c heavy' });
  const ticks = [svg.add('path', { class: 'a bold' }), svg.add('path', { class: 'c bold' })];
  for (const v of [1, 4, 5]) svg.add('text', { x: X(v), y: B + 29, class: 'middle' }, v);
  svg.add('text', { x: X(3), y: B + 29, class: 'middle a strong' }, '3');
  svg.add('text', { x: R, y: B - 8, class: 'end a strong' }, 'x');
  svg.add('text', { x: L + 9, y: T + 9, class: 'c strong' }, 'y');
  for (const v of [1, 3]) svg.add('text', { x: L - 18, y: Y(v) + 5, class: 'end' }, v);
  svg.add('text', { x: L - 18, y: Y(2) + 5, class: 'end c strong' }, '2');
  const rests = [0, 1, 2, 3].map(() => svg.add('circle', { r: 6.5 }));
  const grips = [['a', 0], ['c', 1]].map(([c]) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const to = (x, y) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`;
  function arrow(px, py, ux, uy, k) { const tx = px + ux * k, ty = py + uy * k; return `M${px - ux * k} ${py - uy * k}L${tx} ${ty}M${tx - ux * 5 - uy * 4} ${ty - uy * 5 + ux * 4}L${tx} ${ty}L${tx - ux * 5 + uy * 4} ${ty - uy * 5 - ux * 4}`; }
  let before = '';
  stage.drawn(() => {
    const now = [q, p].join();
    if (now === before) return;
    before = now;
    svg.set(lineX, { d: `M${to(3, 0)}L${to(0, q)}` });
    svg.set(lineY, { d: `M${to(0, 2)}L${to(p, 0)}` });
    const c = cross();
    STARTS.forEach((s, i) => {
      const list = way(s), [ex, ey] = list.at(-1), color = ex < 0.1 ? 'c' : ey < 0.1 ? 'a' : 'd';
      svg.set(ways[i], { class: color, style: 'stroke-opacity:.75;stroke-width:1.5', d: list.filter((_, k) => k % 3 === 0 || k === list.length - 1).map((v, k) => (k ? 'L' : 'M') + to(...v)).join('') });
      let far = 0, k = 1;
      while (k < list.length - 1 && far < 46) { far += Math.hypot(X(list[k][0]) - X(list[k - 1][0]), Y(list[k][1]) - Y(list[k - 1][1])); k++; }
      const [hx, hy] = [X(list[k][0]), Y(list[k][1])], [u, v] = [hx - X(list[k - 1][0]), hy - Y(list[k - 1][1])], l = Math.hypot(u, v) || 1, ux = u / l, uy = v / l;
      svg.set(heads[i], { class: `${color} solid plain`, d: `M${hx + ux * 6} ${hy + uy * 6}L${hx - ux * 3 - uy * 5} ${hy - uy * 3 + ux * 5}L${hx - ux * 3 + uy * 5} ${hy - uy * 3 - ux * 5}Z` });
    });
    // On the blue line only y changes, so the arrows are upright. On the red one they lie flat.
    let d = ['', ''];
    for (const s of [0.2, 0.4, 0.6, 0.8]) {
      const ax = 3 * s, ay = q * (1 - s), bx = p * (1 - s), by = 2 * s;
      if (!c || Math.hypot(X(ax) - X(c[0]), Y(ay) - Y(c[1])) > 20) d[0] += arrow(X(ax), Y(ay), 0, rate(ax, ay)[1] > 0 ? -1 : 1, 9);
      if (!c || Math.hypot(X(bx) - X(c[0]), Y(by) - Y(c[1])) > 20) d[1] += arrow(X(bx), Y(by), rate(bx, by)[0] > 0 ? 1 : -1, 0, 9);
    }
    ticks.forEach((t, i) => svg.set(t, { d: d[i] }));
    [[0, 0, false], [3, 0, xStays()], [0, 2, yStays()], c ? [...c, kind() === 'both'] : null].forEach((r, i) => {
      svg.show(rests[i], !!r);
      if (r) svg.set(rests[i], { cx: X(r[0]), cy: Y(r[1]), class: '', style: `stroke:var(--text);stroke-width:2.5;fill:var(--${r[2] ? 'text' : 'card'})` });
    });
    [[0, q], [p, 0]].forEach((v, i) => grips[i].forEach((e) => svg.set(e, { cx: X(v[0]), cy: Y(v[1]) })));
  });
  const WORDS = { x: 'x is left, y dies out', y: 'y is left, x dies out', both: 'both stay', start: 'the start decides who is left' };
  stage.numbers(() => { const c = cross(); return `${c ? `lines cross at (${say(c[0], 1)}, ${say(c[1], 1)})` : 'the lines don\'t cross'} | **${WORDS[kind()]}**`; });
  // Exactly at 2 and at 3 two places of rest fall together, so the ends step over these.
  const setQ = (v) => { v = limit(round(v, 1), 1, 3.5); q = v === 2 ? (q > 2 ? 1.9 : 2.1) : v; }, setP = (v) => { v = limit(round(v, 1), 1, 5); p = v === 3 ? (p > 3 ? 2.9 : 3.1) : v; };
  stage.handle({ at: () => [X(0), Y(q)], way: 'upright', to: (x, y) => setQ((B - y) / (B - T) * MY), axes: [{ label: 'The end of the blue line on the y axis', min: 1, max: 3.5, step: 0.1, get: () => q, set: setQ, say: (v) => `${say(v)}, ${WORDS[kind()]}` }] });
  stage.handle({ at: () => [X(p), Y(0)], way: 'sideways', to: (x) => setP((x - L) / (R - L) * MX), axes: [{ label: 'The end of the red line on the x axis', min: 1, max: 5, step: 0.1, get: () => p, set: setP, say: (v) => `${say(v)}, ${WORDS[kind()]}` }] });
  const go = (a, b) => () => { [q, p] = [a, b]; stage.update(); }, is = (k) => () => !stage.held && kind() === k;
  return { checks: { both: is('both'), start: is('start'), y: is('y') }, solve: { both: go(2.8, 4), start: go(1.5, 2), y: go(1.5, 4) } };
});
