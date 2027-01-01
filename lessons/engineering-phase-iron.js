// Iron with carbon as it cools slowly: on the left the map, on the right what a microscope would see, in the right shares.
visual('engineering-phase-iron', (stage) => {
  const A1 = 727, EUT = 0.76, FERRITE = 0.022, CEMENTITE = 6.7;
  /** The carbon in the austenite on its two edges: beside ferrite, and beside cementite. A3 as T = 912 − 203√C − 10.6·C, so that it meets 727 °C at 0.76%. */
  const a3 = (c) => 912 - 203 * Math.sqrt(c) - 10.6 * c, acm = (c) => A1 + (c - EUT) * 304.3;
  const beside = (t) => { const r = (-203 + Math.sqrt(203 ** 2 + 4 * 10.6 * (912 - t))) / (2 * 10.6); return r * r; }, other = (t) => EUT + (t - A1) / 304.3;
  const ferrite = (t) => FERRITE * (912 - t) / (912 - A1);
  let c = 0.4, t = 940;
  /** What there is: the share of the grains that are still austenite, or have become pearlite, and the carbon in them. */
  function state() {
    const q = Math.max(t, A1), low = c < EUT;
    if (q >= 912 || (low ? q >= a3(c) : q >= acm(c))) return { share: 1, carbon: c, rest: '' };
    return low ? { share: (c - ferrite(q)) / (beside(q) - ferrite(q)), carbon: beside(q), rest: 'ferrite' } : { share: (CEMENTITE - c) / (CEMENTITE - other(q)), carbon: other(q), rest: 'cementite' };
  }
  const svg = stage.svg(360, 268, 'A map of iron with carbon, and beside it the grains of the steel as in a microscope');
  const plot = stage.plot({ svg, x: [0, 1.4], y: [620, 980], box: [36, 22, 180, 220], xStep: 0.4, yStep: 100, numbers: false });
  for (const v of [700, 800, 900]) svg.add('text', { x: 31, y: plot.Y(v) + 4, class: 'end' }, v);
  for (const v of [0, 0.4, 0.8, 1.2]) svg.add('text', { x: plot.X(v), y: 236, class: 'middle' }, v);
  svg.add('text', { x: 14, y: 14 }, '°C');
  svg.add('text', { x: 108, y: 254, class: 'middle' }, '% carbon');
  const pts = (f, from, to) => Array.from({ length: 25 }, (_, k) => { const v = from + (to - from) * k / 24; return [v, f(v)]; });
  plot.points(pts(a3, 0, EUT), 'b bold');
  plot.points(pts(acm, EUT, 1.4), 'b bold');
  plot.points([[0, A1], [1.4, A1]], 'bold f');
  plot.points([[0, 912], [FERRITE, A1]], 'd');
  svg.add('text', { x: 180, y: 14, class: 'b end' }, 'austenite');
  const tie = plot.inside.add('path', { class: 'bold', style: 'stroke:var(--text)' }), rest = plot.inside.add('circle', { r: 5, class: 'b dot' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // The picture of a microscope: grains that fill a square, each the part of it that is nearest to its own point.
  const L = 196, T = 22, SIZE = 152, HIGH = 198, SEEDS = [[18, 20], [66, 12], [118, 26], [146, 62], [38, 62], [88, 58], [14, 102], [62, 104], [112, 98], [148, 126], [36, 146], [86, 148], [128, 166], [12, 186], [60, 188], [100, 194]];
  const cells = SEEDS.map(([x, y]) => {
    let shape = [[0, 0], [SIZE, 0], [SIZE, HIGH], [0, HIGH]];
    for (const [u, v] of SEEDS) {
      if (u === x && v === y) continue;
      const side = ([p, q]) => (p - (x + u) / 2) * (u - x) + (q - (y + v) / 2) * (v - y), next = [];
      shape.forEach((p, k) => { const q = shape[(k + 1) % shape.length], f = side(p), g = side(q); if (f <= 0) next.push(p); if (f * g < 0) next.push([p[0] + (q[0] - p[0]) * f / (f - g), p[1] + (q[1] - p[1]) * f / (f - g)]); });
      shape = next;
    }
    let area = 0, mx = 0, my = 0;
    shape.forEach((p, k) => { const q = shape[(k + 1) % shape.length], w = p[0] * q[1] - q[0] * p[1]; area += w; mx += (p[0] + q[0]) * w; my += (p[1] + q[1]) * w; });
    return { shape, center: [mx / 3 / area, my / 3 / area] };
  });
  const back = svg.add('rect', { x: L, y: T, width: SIZE, height: HIGH, class: 'd area plain' });
  const grains = cells.map(() => ({ fill: svg.add('path', { style: 'fill:var(--card)', class: 'plain' }), tint: svg.add('path', { class: 'b area' }), bands: svg.add('path', { class: 'c' }) }));
  const edges = svg.add('path', { class: 'f', style: 'stroke-opacity:.6' });
  svg.set(edges, { d: cells.map(({ shape }) => `M${shape.map(([x, y]) => `${round(L + x, 1)} ${round(T + y, 1)}`).join('L')}Z`).join('') });
  svg.add('rect', { x: L, y: T, width: SIZE, height: HIGH, class: 'f bold' });
  const texts = [svg.add('text', { x: L, y: 238 }), svg.add('text', { x: L, y: 256 })];
  /** The stripes of pearlite in a grain: lines across it, cut at its sides. */
  function stripes(shape, angle) {
    const [u, v] = [Math.cos(angle), Math.sin(angle)], across = shape.map(([x, y]) => x * -v + y * u);
    let d = '';
    for (let h = Math.ceil(Math.min(...across) / 4) * 4; h < Math.max(...across); h += 4) {
      const hits = [];
      shape.forEach((p, k) => { const q = shape[(k + 1) % shape.length], f = p[0] * -v + p[1] * u - h, g = q[0] * -v + q[1] * u - h; if (f * g < 0) hits.push([p[0] + (q[0] - p[0]) * f / (f - g), p[1] + (q[1] - p[1]) * f / (f - g)]); });
      if (hits.length === 2) d += `M${hits.map(([x, y]) => `${round(L + x, 1)} ${round(T + y, 1)}`).join('L')}`;
    }
    return d;
  }
  function draw() {
    const s = state(), pearlite = t < A1, k = Math.sqrt(s.share);
    grains.forEach((g, n) => {
      const { shape, center } = cells[n], small = shape.map(([x, y]) => [center[0] + (x - center[0]) * k, center[1] + (y - center[1]) * k]), d = `M${small.map(([x, y]) => `${round(L + x, 1)} ${round(T + y, 1)}`).join('L')}Z`;
      svg.set(g.fill, { d });
      // The more carbon in the austenite, the deeper its color.
      svg.set(g.tint, { d, class: pearlite ? 'c area plain' : 'b area plain', style: `fill-opacity:${pearlite ? 0.12 : 0.12 + 0.6 * s.carbon}` });
      svg.set(g.bands, { d: pearlite ? stripes(small, n * 2.4) : '' });
    });
    svg.show(edges, s.share === 1);
    svg.set(back, { class: s.rest === 'cementite' ? 'plain' : 'd area plain', style: s.rest === 'cementite' ? 'fill:var(--text)' : '' });
    for (const e of [halo, grip]) svg.set(e, { cx: plot.X(c), cy: plot.Y(t) });
    const two = s.share < 1 && !pearlite;
    svg.show(tie, two);
    svg.show(rest, two);
    if (two) { svg.set(tie, { d: `M${plot.X(c)} ${plot.Y(t)}H${plot.X(s.carbon)}` }); svg.set(rest, { cx: plot.X(s.carbon), cy: plot.Y(t) }); }
    const part = s.share * 100, digits = s.rest === 'cementite' ? 1 : 0;
    svg.set(texts[0], { class: pearlite ? 'c' : 'b' }, `${say(part, digits)}% ${pearlite ? 'pearlite' : 'austenite'}`);
    svg.set(texts[1], { class: s.rest === 'ferrite' ? 'd' : '', style: s.rest === 'cementite' ? 'fill:var(--text)' : '' }, s.rest ? `${say(100 - part, digits)}% ${s.rest}` : '');
  }
  stage.drawn(draw);
  stage.numbers(() => { const s = state(); return `[e:${say(c)}% carbon], ${say(t, 0)} °C | ${t < A1 ? 'cooled slowly' : `[b:austenite] holds ${say(s.carbon)}%`}`; });
  const put = (x, y) => { c = limit(snap(x, 0.02), 0.06, 1.36); t = limit(snap(y, 5), 640, 960); };
  stage.handle({
    at: () => [plot.X(c), plot.Y(t)], to: (x, y) => put(plot.xAt(x), plot.yAt(y)),
    axes: [{ label: 'Carbon', min: 0.06, max: 1.36, step: 0.02, get: () => c, set: (v) => put(v, t), say: (v) => `${say(v)}%` }, { label: 'Temperature', min: 640, max: 960, step: 5, get: () => t, set: (v) => put(c, v), say: (v) => `${v} °C` }],
  });
  const go = (x, y) => () => { put(x, y); stage.update(); }, near = (v, w) => Math.abs(v - w) < 0.011;
  return {
    checks: { just: () => !stage.held && near(c, 0.4) && t >= A1 && t <= 745, half: () => !stage.held && near(c, 0.4) && t < A1, full: () => !stage.held && near(c, 0.76) && t < A1, more: () => !stage.held && c >= 1.15 && t < A1 },
    solve: { just: go(0.4, 735), half: go(0.4, 690), full: go(0.76, 690), more: go(1.2, 690) },
  };
});
