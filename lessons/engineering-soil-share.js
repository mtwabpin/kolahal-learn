// Five meters of sand with water in it. A finger moves the water level, and a pipe that pushes water in from below. Two bars say who carries the weight at the bottom.
visual('engineering-soil-share', (stage) => {
  // In kN/m³: damp sand, sand full of water, water. Levels in meters over the ground; [more] is how much higher the water stands in the pipe.
  const DAMP = 18, FULL = 20, WATER = 10, DEEP = 5, LOW = -4, LAKE = 3;
  let level = LOW, more = 0;
  const total = () => DAMP * Math.max(0, -level) + FULL * (DEEP - Math.max(0, -level)) + WATER * Math.max(0, level);
  const water = () => WATER * (DEEP + level + more), grains = () => Math.max(0, total() - water()), quick = () => grains() < 0.5;

  const M = 17, BASE = 262, GROUND = BASE - DEEP * M, L = 14, R = 150, PX = 196, svg = stage.svg(360, 306, 'A tank with sand and water, a pipe that leads into it from below, and bars for the weight and for who carries it');
  const Y = (v) => GROUND - v * M;
  const lake = svg.add('path', { class: 'a area plain' }), sand = svg.add('rect', { x: L, y: GROUND, width: R - L, height: BASE - GROUND, class: 'b area plain', style: 'fill-opacity:.3' });
  // Grains on a grid that is a little uneven. They lie on each other, and drift apart when nothing presses them together.
  const dots = [];
  for (let j = 0; j < 7; j++) for (let i = 0; i < 11; i++) dots.push([L + 8 + i * 12 + (j % 2) * 4, BASE - 7 - j * 12, (i * 7 + j * 5) % 9 - 4, svg.add('circle', { r: 5, class: 'b', style: 'fill:var(--card)' })]);
  svg.add('path', { d: `M${L} ${Y(5)}V${BASE + 16}H${PX + 9}V${Y(8.6)}M${PX - 9} ${Y(8.6)}V${BASE}H${R}V${Y(5)}`, class: 'f bold' });
  svg.add('path', { d: `M${L} ${BASE}H${R}`, class: 'f dashed' });
  const tube = svg.add('path', { class: 'a area plain' }), line = svg.add('path', { class: 'a bold' }), lift = [0, 1, 2].map(() => svg.arrow('a bold'));
  const X = [252, 312], W = 36, K = 1.35;
  const weigh = svg.add('rect', { x: X[0] - W / 2, width: W, class: 'f area' }), wet = svg.add('rect', { x: X[1] - W / 2, width: W, class: 'a area' }), dry = svg.add('rect', { x: X[1] - W / 2, width: W, class: 'b area' });
  const values = [svg.add('text', { x: X[0], class: 'strong middle' }), svg.add('text', { x: X[1], class: 'a strong middle' }), svg.add('text', { x: X[1], class: 'b strong middle' })];
  svg.add('text', { x: X[0], y: BASE + 17, class: 'middle' }, 'weight');
  svg.add('text', { x: X[1], y: BASE + 17, class: 'middle' }, 'carried by');
  svg.add('text', { x: X[0] - 18, y: BASE + 35, style: 'font-size:12px' }, 'in kPa, at the bottom');
  svg.add('path', { d: `M${X[0] - 26} ${BASE}H${X[1] + 30}`, class: 'f' });
  const grips = ['a', 'e'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const TX = 46;
  function draw() {
    const y = Y(level), up = Y(level + more);
    svg.set(lake, { d: `M${L} ${y}H${R}V${BASE + 16}H${L}Z` });
    svg.set(line, { d: `M${L} ${y}H${R}` });
    svg.set(tube, { d: `M${R} ${BASE}H${PX - 9}V${up}H${PX + 9}V${BASE + 16}H${R}Z` });
    for (const [x, by, d, e] of dots) { const k = quick() ? 1 : 0; svg.set(e, { cx: x + d * k * 0.7, cy: by - k * ((BASE - by) * 0.2 + d * 0.8) }); }
    lift.forEach((e, i) => { const x = L + 74 + i * 24, s = more * 7; e.to(x, BASE - 8, x, BASE - 8 - s, 9); });
    const [t, w, g] = [total(), Math.min(water(), total()), grains()];
    svg.set(weigh, { y: BASE - t * K, height: t * K });
    svg.set(wet, { y: BASE - w * K, height: w * K });
    svg.set(dry, { y: BASE - t * K, height: g * K });
    svg.set(values[0], { y: BASE - t * K / 2 + 5 }, say(t, 0));
    svg.set(values[1], { y: BASE - w * K / 2 + 5 }, say(w, 0));
    svg.set(values[2], { y: BASE - w * K - g * K / 2 + 5 }, say(g, 0));
    svg.show(values[1], w * K >= 17);
    svg.show(values[2], g * K >= 17);
    for (const e of grips[0]) svg.set(e, { cx: TX, cy: y });
    for (const e of grips[1]) { svg.set(e, { cx: PX, cy: up }); svg.show(e, level >= 0); }
  }
  stage.drawn(draw);
  const where = () => (level > 0 ? `${say(level, 2)} m of water over the sand` : level < 0 ? `Water ${say(-level, 2)} m below the ground` : 'Water up to the ground');
  stage.numbers(() => `${where()} | Weight ${say(total(), 0)} kPa: [a:water] ${say(Math.min(water(), total()), 0)}, [b:grains] ${say(grains(), 0)}`);
  const raise = (v) => { level = limit(snap(v, 0.25), LOW, LAKE); if (level < 0) more = 0; };
  const press = (v) => { more = level < 0 ? 0 : limit(snap(v, 0.25), 0, DEEP); };
  stage.handle({ at: () => [TX, Y(level)], way: 'upright', to: (x, y) => raise((GROUND - y) / M), axes: [{ label: 'Water level over the ground', min: LOW, max: LAKE, step: 0.25, get: () => level, set: raise, say: (v) => `${say(v, 2)} m` }] });
  const pipe = stage.handle({ at: () => [PX, Y(level + more)], way: 'upright', to: (x, y) => press((GROUND - y) / M - level), axes: [{ label: 'How much higher the water stands in the pipe', min: 0, max: DEEP, step: 0.25, get: () => more, set: press, say: (v) => `${say(v, 2)} m` }] });
  const look = () => pipe.show(level >= 0);
  stage.again.push(look);
  look();
  const put = (l, m) => () => { raise(l); press(m); stage.update(); };
  return {
    checks: { ground: () => !stage.held && level === 0 && more === 0, lake: () => !stage.held && level >= 2 && more === 0, quick: () => !stage.held && quick() },
    solve: { ground: put(0, 0), lake: put(3, 0), quick: put(0, 5) },
  };
});
