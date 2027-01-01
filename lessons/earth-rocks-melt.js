// A rock of two minerals, diopside and anorthite, is heated. The finger moves along its curve of heat and temperature, and the grains melt away by the lever rule.
// Melting points 1391 and 1550 °C, and together from 1274 °C on, with 42% anorthite in the melt. The two lines above that are drawn straight.
visual('earth-rocks-melt', (stage) => {
  const W = 360, H = 318, BOTH = 1274, EUT = 0.42, TOP = [1391, 1550], FROM = 1200, WARM = 1.2, MELT = 500, MOST = 940; // kJ for each kg and degree, and to melt a kg: round values
  let share = 0.2, heat = 20; // the part of anorthite, and the heat given since 1200 °C in kJ for each kg

  // ---- The numbers ----
  const end = (x) => (x < EUT ? TOP[0] - (TOP[0] - BOTH) * x / EUT : BOTH + (TOP[1] - BOTH) * (x - EUT) / (1 - EUT)); // where the last crystal melts
  const first = (x) => Math.min(x / EUT, (1 - x) / (1 - EUT)); // the part that is molten when one mineral is used up
  /** The part that is molten at a temperature above 1274 °C, and the anorthite in this melt. */
  function above(x, t) {
    if (t >= end(x)) return [1, x];
    if (x < EUT) { const l = EUT * (TOP[0] - t) / (TOP[0] - BOTH); return [x / l, l]; }
    const l = EUT + (1 - EUT) * (t - BOTH) / (TOP[1] - BOTH);
    return [(1 - x) / (1 - l), l];
  }
  const needs = (x, t) => WARM * (t - FROM) + MELT * (t > BOTH ? above(x, t)[0] : 0), START = WARM * (BOTH - FROM);
  function now(x = share, q = heat) {
    if (q <= START) return { t: FROM + q / WARM, part: 0, melt: EUT };
    if (q <= START + MELT * first(x)) return { t: BOTH, part: (q - START) / MELT, melt: EUT };
    let a = BOTH, b = 1800;
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (needs(x, m + 1e-6) < q) a = m; else b = m; }
    const [part, melt] = above(x, a + 1e-6);
    return { t: a, part, melt };
  }

  const svg = stage.svg(W, H, 'Grains of two minerals that melt, bars for what the rock and the melt are made of, and a curve of temperature against heat');
  const N = 9, SIZE = 150, X0 = 10, Y0 = 10, chance = (n) => { const v = Math.sin(n * 91.7 + 4.3) * 43758.5453; return v - Math.floor(v); };
  const clip = svg.add('clipPath', { id: 'rocks-melt' });
  clip.append(svg.add('rect', { x: X0, y: Y0, width: SIZE, height: SIZE, rx: 14 }));
  const look = svg.group({ 'clip-path': 'url(#rocks-melt)' });
  look.add('rect', { x: X0, y: Y0, width: SIZE, height: SIZE, class: 'b solid plain' });
  const corner = (i, j) => [X0 + (i + (i && i < N ? (chance(i * 31 + j) - 0.5) * 0.7 : 0)) * SIZE / N, Y0 + (j + (j && j < N ? (chance(i * 17 + j * 53 + 9) - 0.5) * 0.7 : 0)) * SIZE / N];
  const order = Array.from({ length: N * N }, (_, k) => k).sort((a, b) => chance(a + 300) - chance(b + 300)), rank = [];
  order.forEach((k, i) => { rank[k] = i; });
  const grains = Array.from({ length: N * N }, (_, k) => { const i = k % N, j = Math.floor(k / N), c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map((p) => corner(...p)); return { c, mid: [0, 1].map((q) => c.reduce((s, p) => s + p[q], 0) / 4), base: look.add('path', { style: 'fill:var(--card);stroke:none' }), e: look.add('path') }; });
  const BAR = [176, 174], rows = ['The rock', 'The melt', 'Still solid'].map((name, i) => {
    const y = 10 + i * 52;
    svg.add('text', { x: BAR[0], y: y + 11, style: 'fill:var(--text)' }, name);
    return { y: y + 17, name: svg.add('text', { x: W - 10, y: y + 11, class: 'end', style: 'fill:var(--text)' }), d: svg.add('rect', { y: y + 17, height: 20, class: 'd area', style: 'fill-opacity:.6' }), c: svg.add('rect', { y: y + 17, height: 20, class: 'c area', style: 'fill-opacity:.45' }) };
  });
  const plot = stage.plot({ svg, x: [0, MOST], y: [1200, 1560], box: [46, 184, 350, 296], xStep: 1000, yStep: 100, xSay: () => '', ySay: (v) => String(v), yName: '°C' });
  svg.add('text', { x: 350, y: 314, class: 'end' }, 'heat given →');
  const level = svg.add('path', { d: `M46 ${plot.Y(BOTH)}H350`, class: 'b dashed' });
  const curve = plot.points([], 'e bold'), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    const { t, part, melt } = now(), count = Math.round(share * N * N);
    const left = { c: share - part * melt, d: 1 - share - part * (1 - melt) }, keep = { c: limit(left.c / share, 0, 1), d: limit(left.d / (1 - share), 0, 1) };
    grains.forEach(({ c, mid, base, e }, k) => {
      const kind = rank[k] < count ? 'c' : 'd', f = Math.sqrt(keep[kind]), d = f < 0.06 ? '' : `${c.map(([x, y], i) => `${i ? 'L' : 'M'}${round(mid[0] + (x - mid[0]) * f, 1)} ${round(mid[1] + (y - mid[1]) * f, 1)}`).join('')}Z`;
      svg.set(base, { d });
      svg.set(e, { d, class: `${kind} area`, style: `fill-opacity:${kind === 'c' ? 0.45 : 0.6};stroke-width:1` });
    });
    const solid = left.c + left.d;
    [[share, 1], [melt, part], [solid > 1e-4 ? left.c / solid : 0, solid > 1e-4 ? solid : 0]].forEach(([x, how], i) => {
      const r = rows[i], on = how > 1e-4;
      for (const e of [r.d, r.c]) svg.show(e, on);
      svg.set(r.d, { x: BAR[0], width: BAR[1] * (1 - limit(x, 0, 1)) });
      svg.set(r.c, { x: BAR[0] + BAR[1] * (1 - limit(x, 0, 1)), width: BAR[1] * limit(x, 0, 1) });
      svg.set(r.name, {}, i ? (on ? `${Math.round(how * 100)}% of it` : 'none') : '');
    });
    const top = end(share), list = [[0, FROM], [START, BOTH], [START + MELT * first(share), BOTH]];
    for (let k = 1; k <= 24; k++) { const v = BOTH + (top - BOTH) * k / 24; if (top > BOTH + 0.5) list.push([needs(share, v), v]); }
    list.push([WARM * (1560 - FROM) + MELT, 1560]);
    curve.redo(list);
    for (const e of [halo, grip]) svg.set(e, { cx: plot.X(heat), cy: plot.Y(Math.min(t, 1560)) });
  }
  stage.drawn(draw);
  stage.numbers(() => { const { t, part, melt } = now(); return `**${Math.round(t)} °C** | ${part > 0.001 ? `[b:melt] with **${Math.round(melt * 100)}%** [c:anorthite]` : 'all of it is solid'}`; });
  const setHeat = (q) => { heat = limit(Math.round(q / 5) * 5, 20, 930); };
  stage.handle({
    at: () => [plot.X(heat), plot.Y(Math.min(now().t, 1560))], way: 'sideways', to: (x) => setHeat(plot.xAt(x)),
    axes: [{ label: 'Heat given to the rock', min: 20, max: 930, step: 5, get: () => heat, set: setHeat, say: () => `${Math.round(now().t)} degrees, ${Math.round(now().part * 100)}% molten` }],
  });
  stage.slider({ label: 'Anorthite in the rock', color: 'c', min: 10, max: 90, step: 2, get: () => Math.round(share * 100), set: (v) => { share = v / 100; }, say: (v) => `${v}%` });
  const solve = (x, q) => () => { [share, heat] = [x, q]; stage.update(); };
  const begun = () => { const { t, part } = now(); return !stage.held && t < BOTH + 1 && part >= 0.1 && part < first(share) - 0.02; };
  return {
    checks: { first: () => begun() && share < 0.35, other: () => begun() && share >= 0.6, all: () => !stage.held && Math.abs(share - EUT) < 0.001 && now().part > 0.995 && now().t < 1340 },
    solve: { first: solve(0.2, 240), other: solve(0.7, 240), all: solve(0.42, 590) },
  };
});
