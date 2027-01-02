// A compost heap cut open. Microbes make heat, the more the warmer it is up to about 55 °C, and it leaves through the outside: the larger the heap, the longer its way.
// They also use up the air inside. A model with chosen rates: dT/dt = heat · air · food − (T − 15) / way², in steps of a twentieth of a day.
visual('things-garden-heap', (stage) => {
  const OUT = 15, DAYS = 40, STEP = 0.05, MIDDLE = 180, GROUND = 142, M = 104;
  let high = 0.7, day = 0, turned = [];
  const makes = (T) => (T >= 72 ? 0 : 40 * Math.exp(-(((T - 54) / 27) ** 2)) * Math.min(1, (72 - T) / 12));
  let known = '', line = [];
  const course = () => {
    const key = `${high} ${turned}`; if (key === known) return line;
    known = key; line = [OUT]; let T = OUT, air = 1, food = 1;
    for (let i = 1; i <= DAYS / STEP; i++) {
      const t = i * STEP, heat = makes(T) * air * food;
      T += STEP * (heat - (T - OUT) * 0.128 / high ** 2); air += STEP * (-0.025 * heat * air + 0.008 * (1 - air) / high ** 2); food -= STEP * 0.0016 * heat * food;
      if (turned.some((d) => Math.abs(d - t) < STEP / 2)) { T = OUT + (T - OUT) * 0.4; air = 1; }
      line.push(T);
    }
    return line;
  };
  const at = (d = day) => course()[Math.round(d / STEP)];
  const svg = stage.svg(360, 322, 'A heap of garden waste cut open, warm inside, and below it a curve of the temperature in its middle over 40 days');
  const hot = (T) => `color-mix(in srgb, var(--bad) ${round(limit((T - 15) / 50, 0, 1) * 100)}%, #7d6a4a)`, RINGS = 14;
  const rings = Array.from({ length: RINGS }, () => svg.add('path', { style: 'stroke:none' })), skin = svg.add('path', { style: 'fill:none;stroke:#6b8f4a;stroke-width:5' });
  svg.add('path', { d: `M6 ${GROUND}H354`, class: 'axis' });
  const size = svg.add('text', { x: 346, y: 20, class: 'end a strong' }), deg = svg.add('text', { x: MIDDLE, y: GROUND - 10, class: 'middle', style: 'font-size:17px;font-weight:600;stroke:none;fill:#fff' });
  const grips = [svg.add('circle', { cx: MIDDLE, r: 15, class: 'a halo' }), svg.add('circle', { cx: MIDDLE, r: 9, class: 'a grip' })];
  const plot = stage.plot({ svg, x: [0, DAYS], y: [0, 80], box: [44, 176, 346, 294], xStep: 10, yStep: 20, xName: 'days', yName: '°C', numbers: false });
  // The numbers stand a little farther left than usual, so that the point at day 0 leaves them free.
  for (const v of [20, 40, 60, 80]) svg.add('text', { x: 30, y: plot.Y(v) + 4, class: 'end' }, String(v)); for (const v of [0, 10, 20, 30, 40]) svg.add('text', { x: plot.X(v), y: 310, class: 'middle' }, String(v));
  const curve = plot.curve((d) => at(d), 'c bold'), marks = svg.group();
  const dots = [svg.add('circle', { r: 15, class: 'c halo' }), svg.add('circle', { r: 9, class: 'c grip' })], half = (r) => `M${round(MIDDLE - r, 1)} ${GROUND}A${round(r, 1)} ${round(r, 1)} 0 0 1 ${round(MIDDLE + r, 1)} ${GROUND}Z`;
  stage.drawn(() => {
    const R = high * M, T = at();
    rings.forEach((e, i) => { const k = 1 - i / RINGS, t = OUT + (T - OUT) * (1 - k * k); svg.set(e, { d: half(R * k), style: `fill:${hot(t)};stroke:none` }); });
    svg.set(skin, { d: half(R).replace('Z', '') }); svg.set(size, {}, `${round(high, 1)} m high`); svg.set(deg, {}, `${Math.round(T)} °C`);
    for (const g of grips) svg.set(g, { cy: GROUND - R });
    curve.redo((d) => at(d)); marks.clear(); for (const d of turned) marks.add('path', { d: `M${plot.X(d)} 180V294`, class: 'd dashed' });
    for (const g of dots) svg.set(g, { cx: plot.X(day), cy: plot.Y(T) });
  });
  stage.numbers(() => `Day **${day}** | Middle of the heap: [c:${Math.round(at())} °C] | Turned: **${turned.length}**`);
  const setHigh = (v) => { const h = limit(snap(v, 0.1), 0.4, 1.2); if (h !== high) { high = h; turned = []; } }, setDay = (v) => { day = limit(Math.round(v), 0, DAYS); };
  stage.handle({ at: () => [MIDDLE, GROUND - high * M], way: 'upright', to: (x, y) => setHigh((GROUND - y) / M), axes: [{ label: 'Height of the heap', min: 0.4, max: 1.2, step: 0.1, get: () => high, set: setHigh, say: (v) => `${round(v, 1)} m` }] });
  stage.handle({ at: () => [plot.X(day), plot.Y(at())], way: 'sideways', to: (x) => setDay(plot.xAt(x)), axes: [{ label: 'Day', min: 0, max: DAYS, step: 1, get: () => day, set: setDay, say: (v) => `day ${v}, ${Math.round(at(v))} °C` }] });
  stage.buttons([['Turn the heap today', () => { if (day > 0) { turned = [...turned.filter((d) => d < day), day].slice(-3); } }], ['New heap', () => { turned = []; day = 0; }]]);
  const go = (h, d, t) => () => { high = h; turned = t; day = d; stage.update(); }, last = () => turned.at(-1);
  return {
    checks: { small: () => !stage.held && high <= 0.4 && day >= 8, large: () => !stage.held && high >= 1 && at() >= 55, turn: () => !stage.held && high >= 1 && turned.length > 0 && day > last() && at(last() - 1) < 50 && at() >= at(last() - 1) + 4 },
    solve: { small: go(0.4, 10, []), large: go(1, 9, []), turn: go(1, 31, [25]) },
    film: { turn: async (f) => { if (high < 1) await f.set(0, 1); await f.set(1, 25); await f.press('Turn the heap today'); await f.wait(0.3); await f.set(1, 31); await f.wait(0.5); } },
  };
});
