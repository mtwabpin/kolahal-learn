// A bridge that hangs from a cable. A finger pulls the cable tight, and a triangle of forces shows what that costs.
visual('things-standing-cable', (stage) => {
  // 1.1 units are 1 m, both ways. The span is 200 m, the towers stand 88 m above the road. Weights are in kilonewtons for each meter of road.
  const M = 1.1, L = 70, R = 290, ROAD = 156, TOP = 60, SPAN = 200, HOLD = 5000, LOADS = [20, 30];
  let sag = 70, full = 0;
  const half = () => LOADS[full] * SPAN / 2;
  /** The pull sideways of a cable that carries an even load: w L² / 8 f. */
  const side = (f = sag) => LOADS[full] * SPAN * SPAN / (8 * f);
  const slips = () => side() > HOLD + 1;

  const svg = stage.svg(360, 330, 'A bridge whose road hangs from a cable between two towers, and below it the triangle of the forces at the top of a tower');
  svg.add('path', { d: 'M0 190Q40 186 58 206H302Q320 186 360 190V212H0Z', class: 'f area plain' });
  svg.add('path', { d: 'M58 206H302', class: 'a', style: 'stroke-width:3' });
  const hangers = svg.add('path', { class: 'f' }), blocks = [0, 1].map(() => svg.add('path', { class: 'd area' }));
  for (const x of [L, R]) svg.add('path', { d: `M${x - 7} 208L${x - 4} ${TOP}h8L${x + 7} 208Z`, class: 'f solid' });
  const road = svg.add('path', { class: 'f', style: 'stroke-width:6' }), cars = svg.group();
  const cable = svg.add('path', { class: 'c heavy' }), cut = svg.add('circle', { cx: L, cy: TOP, r: 9, class: 'e bold' });
  const says = svg.add('text', { x: 180, y: 24, class: 'strong middle' }), sagText = svg.add('text', { class: 'middle' }), sagLine = svg.add('path', { class: 'f dashed' });
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  svg.add('circle', { cx: 18, cy: 226, r: 7, class: 'e bold' });
  svg.add('text', { x: 31, y: 230 }, 'at the top of the tower');
  const tri = { up: svg.arrow('b heavy'), flat: svg.arrow('d heavy'), pull: svg.arrow('c heavy') };
  const words = { up: svg.add('text', { class: 'b end' }), flat: svg.add('text', { class: 'd middle' }), pull: svg.add('text', { class: 'c' }) };

  const y = (x) => TOP + sag * M * (1 - ((x - 180) / 110) ** 2);
  function draw() {
    const off = slips() ? 9 : 0;
    blocks.forEach((e, i) => { const s = i ? -1 : 1, x = (i ? 356 : 4) + s * off; svg.set(e, { d: `M${x} ${ROAD + 4}h${s * 30}v34h${-s * 30}Z` }); });
    let d = '';
    for (let x = L + 20; x < R; x += 20) d += `M${x} ${round(y(x), 1)}V${ROAD}`;
    svg.set(hangers, { d });
    const drop = off ? 7 : 0;
    svg.set(road, { d: `M4 ${ROAD}H${L}Q180 ${ROAD + drop * 2} ${R} ${ROAD}H356` });
    svg.set(cable, { d: `M${20 + off} ${ROAD + 4}L${L} ${TOP}Q180 ${TOP + 2 * sag * M} ${R} ${TOP}L${340 - off} ${ROAD + 4}` });
    cars.clear();
    for (const [i, x] of (full ? [84, 112, 140, 168, 196, 224, 252] : [112, 224]).entries()) {
      const b = ROAD - 5 + drop * (1 - ((x + 10 - 180) / 110) ** 2);
      cars.add('path', { d: i % 3 ? `M${x} ${b}v-6h4l3 -5h8l3 5h3v6Z` : `M${x} ${b}v-12h14v4h5l2 4v4Z`, class: 'b solid' });
      for (const k of [5, 16]) cars.add('circle', { cx: x + k, cy: b, r: 2.4, class: 'dot', style: 'stroke:none' });
    }
    svg.set(sagLine, { d: `M${L + 9} ${TOP}H${R - 9}` });
    svg.set(sagText, { x: 180, y: TOP - 8 }, `hangs down ${say(sag, 0)} m`);
    for (const e of [halo, grip]) svg.set(e, { cx: 180, cy: TOP + sag * M });
    svg.set(says, { class: `strong middle ${off ? 'c' : ''}` }, off ? 'The blocks slip' : 'The blocks hold');
    // The forces at the tower's top, at one scale. The cable pulls along itself, so its slope is the slope of the cable there.
    const K = 0.022, u = half() * K, f = side() * K, x0 = 92, y0 = 244;
    tri.up.to(x0, y0 + u, x0, y0, 12);
    tri.flat.to(x0, y0 + u, x0 + f, y0 + u, 12);
    tri.pull.to(x0, y0, x0 + f, y0 + u, 13);
    svg.set(words.up, { x: x0 - 9, y: y0 + u / 2 + 5 }, `${say(half(), 0)} kN`);
    svg.set(words.flat, { x: x0 + Math.max(f / 2, 30), y: y0 + u + 17 }, `${say(snap(side(), 10), 0)} kN`);
    const wide = f > 150;
    svg.set(words.pull, { x: x0 + f * (wide ? 0.5 : 0.62) + 8, y: y0 + u * (wide ? 0.5 : 0.62) - 8 }, `${say(snap(Math.hypot(side(), half()), 10), 0)} kN`);
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Half the weight] ${say(half(), 0)} kN | [d:Pull at the block] ≈ ${say(snap(side(), 10), 0)} kN, it holds ${HOLD} kN`);
  const set = (v) => { sag = limit(Math.round(v), full ? 15 : 10, 78); };
  stage.handle({
    at: () => [180, TOP + sag * M], way: 'upright', to: (x, h) => set((h - TOP) / M),
    axes: [{ label: 'How far the cable hangs down', min: 10, max: 78, step: 1, get: () => sag, set, say: (v) => `${say(v)} m` }],
  });
  stage.choice({ label: 'What is on the road', options: ['Two cars', 'Full of cars'], get: () => full, set: (v) => { full = v; set(sag); } });
  const put = (s, f) => () => { sag = s; full = f; stage.update(); };
  return {
    checks: { slip: () => !full && slips(), flat: () => !full && !slips() && sag <= 23, full: () => full === 1 && !slips() && sag <= 33 },
    solve: { slip: put(13, 0), flat: put(20, 0), full: put(31, 1) },
  };
});
