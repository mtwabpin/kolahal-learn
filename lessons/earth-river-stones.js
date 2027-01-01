// What a river can carry: a cut along a stream with sand, gravel and stones on its bed. One finger tilts the bed, the other raises the water.
visual('earth-river-stones', (stage) => {
  const W = 360, H = 240, FOOT = 164, METER = 31, TILT = 9; // the bed's lower end; units for 1 m of water; units for 1% of slope
  const SIZES = [0.001, 0.01, 0.05, 0.2, 0.8], NAMES = ['1 mm', '1 cm', '5 cm', '20 cm', '80 cm'], SEEN = [1.5, 3, 5.6, 8.6, 12.5], MANY = [22, 11, 6, 3, 2];
  let depth = 0.5, slope = 0.2; // in m, and in %

  // ---- The numbers ----
  /** What the water pulls at each square meter of the bed with, in N: the part of its weight that points downhill. */
  const pull = () => 1000 * 9.81 * depth * slope / 100;
  /** The largest stone that this moves, in m: a stone begins to roll when the pull is about 0.045 of its weight in water, for the same area (Shields). */
  const largest = () => pull() / (0.045 * 1650 * 9.81);
  const moves = (i) => SIZES[i] <= largest();
  /** How fast the water is, in m/s, over a bed of stones (Manning, n = 0.04). */
  const speed = () => depth ** (2 / 3) * Math.sqrt(slope / 100) / 0.04;

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A cut along a river: water over a bed with sand and stones. The slope of the bed and the depth of the water can be changed');
  const bed = (x) => FOOT - slope * TILT * (1 - x / W), top = (x) => bed(x) - depth * METER;
  // The bank behind the river, 2.7 m high, with trees: what one sees before anything moves.
  const bank = svg.add('path', { class: 'd area', style: 'fill-opacity:.16;stroke-opacity:.5;stroke-width:1.5' }), trees = [22, 66, 96, 168, 254].map((x, i) => [x, [24, 30, 21, 26, 30][i], svg.add('path', { class: 'd solid plain', style: 'fill-opacity:.4' })]);
  const ground = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.35' }), water = svg.add('path', { class: 'a area plain' }), face = svg.add('path', { class: 'a bold' });
  // A staff with marks for meters, as they stand in rivers.
  const staff = svg.add('path', { class: 'f' }), meters = [1, 2].map((m) => svg.add('text', { class: 'end' }, `${m} m`));
  const clip = svg.add('clipPath', { id: 'earth-stones-clip' });
  clip.append(svg.add('rect', { width: W, height: H }));
  const inside = svg.group({ 'clip-path': 'url(#earth-stones-clip)' });
  let seed = 5;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  const streaks = Array.from({ length: 11 }, (_, i) => ({ x: (i * 0.382 % 1) * W, high: 0.14 + 0.78 * random(), line: inside.add('path', { class: 'a', style: 'stroke-opacity:.75' }) }));
  const stones = SIZES.flatMap((_, i) => Array.from({ length: MANY[i] }, (_, n) => {
    const r = SEEN[i] * (0.9 + random() * 0.2), flat = 0.76 + random() * 0.16, a = (n + 0.2 + random() * 0.6) / MANY[i];
    return { i, r, x: i === 4 ? [120, 262][n] : 46 + a * 270, turn: random() * 360, shape: inside.add('ellipse', { rx: r, ry: r * flat, class: i ? 'f dot' : 'b solid plain', style: i ? 'fill:color-mix(in srgb, var(--muted) 70%, var(--card));stroke-width:1' : null }) };
  })).sort((a, b) => b.r - a.r);
  for (const s of stones) inside.root.append(s.shape);
  // Below: one of each size, and whether it moves.
  const keys = SIZES.map((_, i) => {
    const x = 42 + i * 69;
    return { arrow: svg.arrow('d bold'), x, size: svg.add('text', { x, y: H - 26, class: 'middle' }, NAMES[i]), say: svg.add('text', { x, y: H - 7, class: 'middle' }) };
  });
  const slopeText = svg.add('text', { class: 'e strong' }), depthText = svg.add('text', { class: 'a strong end' });
  const marks = [['e', () => [24, bed(24)]], ['a', () => [326, top(326)]]].map(([c, at]) => ({ at, shapes: [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })] }));

  function draw() {
    const shore = (x) => bed(x) - 2.7 * METER;
    svg.set(bank, { d: `M0 ${bed(0)}V${shore(0)}L${W} ${shore(W)}V${bed(W)}Z` });
    for (const [x, h, e] of trees) svg.set(e, { d: `M${x} ${shore(x) - h}l${h * 0.3} ${h * 0.82}h${-h * 0.22}v${h * 0.18}h${-h * 0.16}v${-h * 0.18}h${-h * 0.22}Z` });
    svg.set(ground, { d: `M0 ${bed(0)}L${W} ${bed(W)}V${FOOT + 20}H0Z` });
    svg.set(water, { d: `M0 ${bed(0)}L${W} ${bed(W)}V${top(W)}L0 ${top(0)}Z` });
    svg.set(face, { d: `M0 ${top(0)}L${W} ${top(W)}` });
    const foot = bed(232), up = (m) => foot - m * METER;
    svg.set(staff, { d: `M232 ${foot}V${up(2.6)}${[0.5, 1, 1.5, 2, 2.5].map((m) => `M232 ${up(m)}h${m % 1 ? 5 : 9}`).join('')}` });
    meters.forEach((t, i) => svg.set(t, { x: 226, y: up(i + 1) + 4 }));
    const long = limit(speed() * 14, 4, 60);
    for (const s of streaks) { const y = (x) => bed(x) - s.high * depth * METER; svg.set(s.line, { d: `M${s.x} ${y(s.x)}L${s.x + long} ${y(s.x + long)}` }); }
    for (const s of stones) { const y = bed(s.x) - s.r * 0.72; svg.set(s.shape, { cx: s.x, cy: y, transform: `rotate(${round(s.turn, 1)} ${round(s.x, 1)} ${round(y, 1)})` }); }
    keys.forEach((k, i) => {
      const on = moves(i);
      svg.set(k.size, { class: `${on ? 'd' : ''} middle strong` });
      svg.set(k.say, { class: `${on ? 'd' : ''} middle` }, on ? 'moves' : 'lies');
      if (on) k.arrow.to(k.x - 16, H - 46, k.x + 16, H - 46); else k.arrow.show(false);
    });
    svg.set(slopeText, { x: 44, y: bed(44) + 19 }, `slope ${slope.toFixed(1)}%`);
    svg.set(depthText, { x: W - 6, y: top(326) - 22 }, `${depth.toFixed(1)} m deep`);
    for (const m of marks) { const [x, y] = m.at(); for (const e of m.shapes) svg.set(e, { cx: x, cy: y }); }
  }
  stage.drawn(draw);
  stage.numbers(() => { const d = largest(); return `The water pulls with **${say(pull(), 0)} N** on each m² | moves stones up to ${d < 0.1 ? `${say(d * 1000, 0)} mm` : `${say(d * 100, 0)} cm`}`; });
  stage.handle({
    at: marks[0].at, way: 'upright', to: (_, y) => { slope = limit(snap((FOOT - y) / TILT / (1 - 24 / W), 0.1), 0.1, 5); },
    axes: [{ label: 'Slope of the bed', min: 0.1, max: 5, step: 0.1, get: () => slope, set: (v) => { slope = round(v, 1); }, say: (v) => `${round(v, 1)}%` }],
  });
  stage.handle({
    at: marks[1].at, way: 'upright', to: (_, y) => { depth = limit(snap((bed(326) - y) / METER, 0.1), 0.2, 2.5); },
    axes: [{ label: 'Depth of the water', min: 0.2, max: 2.5, step: 0.1, get: () => depth, set: (v) => { depth = round(v, 1); }, say: (v) => `${round(v, 1)} m` }],
  });
  stage.motion((s) => {
    for (const k of streaks) { k.x += speed() * METER * s; if (k.x > W) k.x -= W + 60; }
    for (const k of stones) {
      if (!moves(k.i)) continue;
      const by = limit(26 * Math.sqrt(largest() / SIZES[k.i]), 26, 110) * s;
      k.x += by;
      k.turn += by / k.r * 57;
      if (k.x > W + 20) k.x = -20;
    }
    draw();
  });
  const set = (d, s) => () => { [depth, slope] = [d, s]; stage.update(); };
  return {
    checks: {
      tilt: () => !stage.held && depth <= 0.5 && moves(2),
      flood: () => !stage.held && slope <= 1 && moves(3),
      fall: () => !stage.held && !moves(1) && moves(0),
    },
    solve: { tilt: set(0.5, 1), flood: set(1.8, 1), fall: set(0.3, 0.2) },
  };
});
