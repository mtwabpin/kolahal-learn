// A ball in a land with two valleys, and under it the map of place and momentum. Each point of the map is a state of the ball, and it moves along a line of equal energy.
visual('physics-action-map', (stage) => {
  const W = 360, H = 326, CX = 180, KX = 102, FLOOR = 84, KV = 88, PY = 222, KP = 78, MX = 1.68, MP = 1.18, LONG = 12;
  // ---- The numbers: 1 kg, energy of the place x⁴/4 − x²/2, so the hilltop has 0 and the valleys −1/4 ----
  const V = (x) => x ** 4 / 4 - x * x / 2, force = (x) => x - x ** 3, E = (x, p) => p * p / 2 + V(x);
  const step = ([x, p], h) => { const a = [p, force(x)], b = [p + h / 2 * a[1], force(x + h / 2 * a[0])], c = [p + h / 2 * b[1], force(x + h / 2 * b[0])], d = [p + h * c[1], force(x + h * c[0])]; return [0, 1].map((i) => [x, p][i] + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); };
  let x0 = -1.2, p0 = 0, now = [x0, p0], period = 0;
  /** How long until it is back at its start, in s. 99: it doesn't come back in 40 s, or it stays. */
  function around() {
    if (Math.hypot(p0, force(x0)) < 1e-6) return 0;
    let s = [x0, p0], was = 0; const h = 0.01, a = [p0, force(x0)];
    // It is back when it crosses the line through its start, close to it and in the same direction.
    for (let t = h; t < 40; t += h) { s = step(s, h); const along = (s[0] - x0) * a[0] + (s[1] - p0) * a[1]; if (was < 0 && along >= 0 && s[1] * a[0] + force(s[0]) * a[1] > 0 && Math.hypot(s[0] - x0, s[1] - p0) < 0.1) return t; was = along; }
    return 99;
  }
  const put = (x, p) => { x0 = round(limit(x, -1.6, 1.6), 2); p0 = round(limit(p, -1.1, 1.1), 2); if (Math.abs(p0) < 0.035) p0 = 0; now = [x0, p0]; period = around(); };
  put(x0, p0);
  /** The line of one energy as a path: its upper and lower half. */
  function contour(e, side = 0) {
    let d = '';
    const n = 340, rows = [];
    for (let k = 0; k <= n; k++) { const x = -MX + 2 * MX * k / n, q = 2 * (e - V(x)); if (q >= 0 && (!side || x * side >= 0)) { if (!rows.length || rows.at(-1).end < k - 1) rows.push({ list: [], end: k }); rows.at(-1).list.push([x, Math.sqrt(q)]); rows.at(-1).end = k; } }
    for (const r of rows) {
      const edge = (i) => Math.abs(r.list.at(i)[0]) < MX - 0.001, l = r.list.map(([x, p]) => `${X(x).toFixed(1)} ${Y(p).toFixed(1)}`), m = r.list.map(([x, p]) => `${X(x).toFixed(1)} ${Y(-p).toFixed(1)}`).reverse();
      d += `M${l.join('L')}${edge(-1) ? 'L' : 'M'}${m.join('L')}${edge(0) ? 'Z' : ''}`;
    }
    return d;
  }
  const X = (x) => CX + x * KX, Y = (p) => PY - p * KP, land = (x) => FLOOR - 18 - V(x) * KV * 0.9;
  const svg = stage.svg(W, H, 'Above, a ball in a land with two valleys. Below, a map with the place to the right and the momentum upward, with lines of equal energy');
  svg.add('path', { class: 'f area plain', d: `M${X(-MX)} 100L${Array.from({ length: 81 }, (_, k) => { const x = -MX + MX * k / 40; return `${X(x).toFixed(1)} ${land(x).toFixed(1)}`; }).join('L')}L${X(MX)} 100Z` });
  svg.add('path', { class: 'f bold', d: `M${Array.from({ length: 81 }, (_, k) => { const x = -MX + MX * k / 40; return `${X(x).toFixed(1)} ${land(x).toFixed(1)}`; }).join('L')}` });
  svg.add('text', { x: CX, y: 18, class: 'middle' }, 'the ball in its land');
  svg.add('clipPath', { id: 'action-map' }).append(svg.add('rect', { x: X(-MX), y: Y(MP), width: 2 * MX * KX, height: 2 * MP * KP, rx: 12 }));
  const map = svg.group({ 'clip-path': 'url(#action-map)' });
  map.add('rect', { x: X(-MX), y: Y(MP), width: 2 * MX * KX, height: 2 * MP * KP, class: 'f area plain', style: 'fill-opacity:.1' });
  map.add('path', { class: 'axis', d: `M${X(-MX)} ${PY}H${X(MX)}M${CX} ${Y(MP)}V${Y(-MP)}` });
  for (const e of [-0.2, -0.12, 0.12, 0.3, 0.5]) map.add('path', { class: 'f', style: 'stroke-opacity:.55;stroke-width:1', d: contour(e) });
  map.add('path', { class: 'c bold', d: contour(0) });
  svg.add('text', { x: X(-MX) + 4, y: 121 }, 'momentum ↑'); svg.add('text', { x: X(MX) - 4, y: 121, class: 'end' }, 'place →');
  const own = map.add('path', { class: 'a heavy' }), runner = map.add('circle', { r: 6, class: 'a dot' }), ball = svg.add('circle', { r: 9, class: 'a dot' });
  const up = svg.arrow('b bold'), on = svg.arrow('a heavy'), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const e = E(x0, p0), [gx, gy] = [X(x0), Y(p0)];
    svg.set(own, { d: contour(e, e < 0 ? Math.sign(x0) : 0) });
    svg.set(runner, { cx: X(now[0]), cy: Y(now[1]) }); svg.show(runner, Math.hypot(now[0] - x0, now[1] - p0) > 0.08);
    svg.set(ball, { cx: X(now[0]), cy: land(now[0]) - 10 });
    for (const c of [halo, grip]) svg.set(c, { cx: gx, cy: gy });
    // The slope of the energy, as it is seen on the map (which has another scale for each direction), and the same turned by a quarter: that one lies along the line.
    const s = [-force(x0) * KP, -p0 * KX], l = Math.hypot(...s), k = l < 1 ? 0 : (22 + 20 * Math.min(1, l / 100)) / l, [a, b] = [s[0] * k, s[1] * k];
    up.to(gx, gy, gx + a, gy + b, 9); on.to(gx, gy, gx - b * 1, gy + a * 1, 10);
  });
  stage.numbers(() => `energy ${say(round(E(x0, p0), 2), 2)} J | ${period === 0 ? 'at rest' : period > 40 ? 'not back in 40 s' : `once around: **${say(period, 1)} s**`}`);
  stage.handle({ at: () => [X(x0), Y(p0)], to: (x, y) => put((x - CX) / KX, (PY - y) / KP), axes: [
    { label: 'Place, in meters', min: -1.6, max: 1.6, step: 0.05, get: () => x0, set: (x) => put(x, p0) }, { label: 'Momentum, in kilogram meters per second', min: -1.1, max: 1.1, step: 0.05, get: () => p0, set: (p) => put(x0, p) }] });
  stage.motion((s) => { if (!period) return; for (let k = 0; k < 4; k++) now = step(now, s / 4); stage.draw(); });
  const go = (x, p) => () => { put(x, p); stage.update(); };
  return {
    checks: { both: () => !stage.held && E(x0, p0) > 1e-6, right: () => !stage.held && E(x0, p0) < -1e-6 && x0 > 0, long: () => !stage.held && period >= LONG },
    solve: { both: go(-1.2, 0.8), right: go(1.3, 0), long: go(0.02, 0.05) },
  };
});
