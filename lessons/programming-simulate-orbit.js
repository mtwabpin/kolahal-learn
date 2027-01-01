// A planet calculated step by step, with two lines of a program. A finger pulls the first step longer. In one order of the lines the planet drifts away, in the other it stays.
visual('programming-simulate-orbit', (stage) => {
  const W = 360, H = 300, SX = 180, SY = 150, R = 82, YEARS = 3, MIN = 0.06, MAX = 0.6;
  // Units: the first distance is 1, and the pull at it is 1. So one year, once around the true circle, takes 2 pi.
  let h = 0.2, order = 0;
  /** All places of the planet for [years] years in steps of h. order 0: the place moves with the old speed. 1: with the new one. */
  function path(step = h, way = order, years = YEARS) {
    let x = 1, y = 0, u = 0, v = 1;
    const out = [[x, y]], n = Math.round(years * TAU / step);
    for (let i = 0; i < n; i++) {
      const r3 = Math.hypot(x, y) ** 3, a = -x / r3, b = -y / r3;
      if (!way) { x += step * u; y += step * v; }
      u += step * a; v += step * b;
      if (way) { x += step * u; y += step * v; }
      out.push([x, y]);
    }
    return out;
  }
  const svg = stage.svg(W, H, 'A planet around a sun. Its places after each step are dots, joined by lines');
  const id = `orbit${Math.random().toString(36).slice(2)}`, clip = svg.add('clipPath', { id });
  clip.append(Object.assign(document.createElementNS('http://www.w3.org/2000/svg', 'rect')));
  for (const [k, v] of Object.entries({ x: 0, y: 0, width: W, height: H, rx: 12 })) clip.firstChild.setAttribute(k, v);
  const sky = svg.group({ 'clip-path': `url(#${id})` });
  sky.add('circle', { cx: SX, cy: SY, r: R, class: 'd dashed bold' });
  const way = sky.add('path', { class: 'a', style: 'fill:none;stroke-opacity:.75' }), dots = sky.add('path', { class: 'a', style: 'fill:none;stroke-width:5' });
  sky.add('circle', { cx: SX, cy: SY, r: 17, class: 'b solid plain' });
  sky.add('circle', { cx: SX, cy: SY, r: 23, class: 'b area plain', style: 'fill-opacity:.25' });
  const planet = sky.add('circle', { r: 9, class: 'a solid', style: 'stroke:var(--card);stroke-width:2' });
  const first = svg.arrow('e heavy'), grip = [svg.add('circle', { r: 14, class: 'e halo', style: 'fill:none' }), svg.add('circle', { r: 8, class: 'e grip' })];
  svg.add('circle', { cx: SX + R, cy: SY, r: 5, class: 'dot' });
  const name = svg.add('text', { class: 'e' }, 'first step');
  let list = path(), k = list.length - 1, before = '';
  const X = (p) => SX + R * p[0], Y = (p) => SY - R * p[1], put = (p) => `${round(limit(X(p), -2000, 2000), 1)} ${round(limit(Y(p), -2000, 2000), 1)}`;
  const run = stage.motion((s) => { k = Math.min(list.length - 1, k + s * list.length / 7); draw(); if (k >= list.length - 1) run.rest(); }, { go: false });
  function draw() {
    const now = `${h} ${order}`;
    if (now !== before) { list = path(); k = list.length - 1; before = now; run.rest(); }
    const upTo = Math.floor(k), some = list.slice(0, upTo + 1), a = list[upTo], b = list[Math.min(upTo + 1, list.length - 1)], f = k - upTo;
    svg.set(way, { d: `M${some.map(put).join('L')}` });
    svg.set(dots, { d: h >= 0.14 ? some.map((p) => `M${put(p)}h.01`).join('') : 'M0 0' });
    svg.set(planet, { cx: limit(X([a[0] + (b[0] - a[0]) * f]), -99, 999), cy: limit(Y([0, a[1] + (b[1] - a[1]) * f]), -99, 999) });
    const [x, y] = [X(list[1]), Y(list[1])];
    first.to(SX + R, SY, x, y);
    for (const e of grip) svg.set(e, { cx: x, cy: y });
    svg.set(name, { x: x + 16, y: y + 4 });
    svg.show(name, h >= 0.14);
  }
  stage.drawn(draw);
  const stepsPerYear = (v = h) => Math.round(TAU / v), set = (v) => { h = limit(snap(v, 0.02), MIN, MAX); };
  stage.handle({ at: () => [X(list[1]), Y(list[1])], way: 'upright', to: (_, y) => set((SY - y) / R), axes: [{ label: 'Length of a step', min: MIN, max: MAX, step: 0.02, get: () => h, set, say: (v) => `${stepsPerYear(v)} steps in a year` }] });
  const end = () => Math.hypot(...list.at(-1)), most = () => Math.max(...list.map((p) => Math.hypot(...p)));
  stage.numbers(() => `${stepsPerYear()} steps in a year | within ${YEARS} years up to **${say(most(), 1)}** times as far out`);
  stage.choice({ label: 'The order of the two lines', options: ['Place first', 'Speed first'], get: () => order, set: (v) => { order = v; } });
  stage.buttons([['Let it go around', () => { if (!stage.calm) { k = 0; run.go(); } }]]);
  const go = (v, o) => () => { h = v; order = o; stage.update(); };
  return {
    checks: { leave: () => !stage.held && !order && stepsPerYear() <= 20, short: () => !stage.held && !order && h <= 0.085, stay: () => !stage.held && order === 1 && stepsPerYear() <= 20 },
    solve: { leave: go(0.4, 0), short: go(MIN, 0), stay: go(0.4, 1) },
    test: { path, most, end, set: (v, o) => { h = v; order = o; draw(); } },
  };
});
