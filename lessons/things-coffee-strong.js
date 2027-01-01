// How much coffee and how long: two causes, and where they put the drink on a map of strength and extraction. Extraction nears 28% of the coffee with
// time (a chosen curve, 20% after 4 minutes); strength follows from it by weighing. The words on the map are what trained tasters found.
visual('things-coffee-strong', (stage) => {
  const WATER = 300, MOST = 28, SLOW = 4 / Math.log(MOST / (MOST - 20));
  let dose = 18, time = 4;
  const ext = () => MOST * (1 - Math.exp(-time / SLOW)), strong = () => ext() * dose / WATER;
  const W = 360, H = 318, TONE = 'color-mix(in srgb, var(--warn) 45%, black)', PALE = 'color-mix(in srgb, var(--warn) 22%, white)', shade = (k) => `color-mix(in srgb, ${TONE} ${round(k * 100)}%, ${PALE})`, svg = stage.svg(W, H, 'A heap of ground coffee, a jug, and a map: to the right more is drawn out of the coffee, upward the drink is stronger');
  // The heap, and the jug.
  const HX = 48, HY = 232, heap = svg.add('path', { style: `fill:${TONE};stroke:none` }), g = svg.add('text', { x: HX, y: 252, class: 'middle strong' });
  svg.add('path', { d: `M10 ${HY + 1}H86`, class: 'f heavy' });
  const h1 = [svg.add('circle', { cx: HX, r: 15, class: 'd halo' }), svg.add('circle', { cx: HX, r: 9, class: 'd grip' })];
  const jug = svg.add('path', { d: 'M20 26V82Q20 90 28 90H68Q76 90 76 82V26Z', style: 'stroke:none' });
  svg.add('path', { d: 'M20 14V82Q20 90 28 90H68Q76 90 76 82V14M76 30h6q12 0 12 16t-12 16h-6', class: 'f bold' });
  // The map.
  const L = 138, R = 348, T = 32, B = 216, X = (e) => L + (e - 8) / 20 * (R - L), Y = (s) => B - s / 3.2 * (B - T);
  svg.add('rect', { x: L, y: T, width: R - L, height: B - T, rx: 8, class: 'f area plain', style: 'fill-opacity:.1' });
  svg.add('path', { d: `M${L} ${T}V${B}H${R}`, class: 'axis' });
  for (const v of [1, 2, 3]) svg.add('text', { x: L - 5, y: Y(v) + 4, class: 'end' }, `${v}%`);
  for (const v of [10, 15, 20, 25]) svg.add('text', { x: X(v), y: B + 17, class: 'middle' }, `${v}%`);
  svg.add('rect', { x: X(18), y: Y(1.35), width: X(22) - X(18), height: Y(1.15) - Y(1.35), class: 'f dashed' });
  const words = [['sour', L, T - 9, ''], ['bitter', R, T - 9, 'end'], ['sweet', L, B + 38, ''], ['like tea', R, B + 38, 'end']].map(([t, x, y, c]) => svg.add('text', { x, y, class: `strong ${c}` }, t));
  const way = svg.add('path', { class: 'e dashed bold' }), dot = svg.add('circle', { r: 9, class: 'e dot' });
  const T0 = 66, T1 = 338, TY = 290, XT = (m) => T0 + (m - 1) / 7 * (T1 - T0);
  svg.add('text', { x: 14, y: TY + 5 }, 'time'); svg.add('path', { d: `M${T0} ${TY}H${T1}`, class: 'f heavy' });
  const gone = svg.add('path', { class: 'a heavy' }), h2 = [svg.add('circle', { cy: TY, r: 15, class: 'a halo' }), svg.add('circle', { cy: TY, r: 9, class: 'a grip' })];
  const top = () => HY - 20 - dose * 2.1;
  function draw() {
    const y = HY - dose * 2.1, x = X(ext()), s = strong();
    svg.set(heap, { d: `M12 ${HY}Q${HX - 14} ${round(y + 2)} ${HX} ${round(y)}Q${HX + 14} ${round(y + 2)} 84 ${HY}Z` });
    for (const e of h1) svg.set(e, { cy: top() }); svg.set(g, {}, `${dose} g`);
    svg.set(jug, { style: `fill:${shade(0.08 + 0.86 * (1 - Math.exp(-s / 1.1)))};stroke:none` });
    svg.set(way, { d: `M${round(x, 1)} ${B}V${round(Y(s), 1)}H${L}` }); svg.set(dot, { cx: x, cy: Y(s) });
    svg.set(gone, { d: `M${T0} ${TY}H${round(XT(time), 1)}` }); for (const e of h2) svg.set(e, { cx: XT(time) });
    const near = [[11, 2], [25, 2.6], [11, 0.4], [25, 0.4]].map(([a, b]) => Math.hypot((ext() - a) / 20, (s - b) / 3.2)), best = near.indexOf(Math.min(...near));
    words.forEach((e, i) => svg.set(e, { style: `fill-opacity:${near[best] < 0.33 && i === best ? 1 : 0.5}` }));
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:${say(time, 1)} min] | Drawn out of the coffee: **${Math.round(ext())}%** | Strength of the drink: [e:${say(strong(), 1)}%]`);
  const setD = (v) => { dose = limit(Math.round(v), 6, 36); }, setT = (v) => { time = limit(Math.round(v * 2) / 2, 1, 8); };
  stage.handle({ at: () => [HX, top()], way: 'upright', to: (x, y) => setD((HY - 20 - y) / 2.1), axes: [{ label: 'Ground coffee', min: 6, max: 36, step: 1, get: () => dose, set: setD, say: (v) => `${v} g` }] });
  stage.handle({ at: () => [XT(time), TY], way: 'sideways', to: (x) => setT(1 + (x - T0) / (T1 - T0) * 7), axes: [{ label: 'Time in the water', min: 1, max: 8, step: 0.5, get: () => time, set: setT, say: (v) => `${v} minutes` }] });
  const go = (d, t) => () => { dose = d; time = t; stage.update(); };
  return {
    checks: { sour: () => !stage.held && strong() >= 1.3 && ext() <= 14, bitter: () => !stage.held && strong() >= 2 && ext() >= 23, tea: () => !stage.held && strong() <= 0.8 && ext() >= 23 },
    solve: { sour: go(36, 2), bitter: go(30, 7.5), tea: go(8, 7.5) },
  };
});
