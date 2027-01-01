// A handful of soil in a jar of water. A finger shakes the jar, and then pulls the time on: large grains sink first, the finest need a day.
visual('primary-soil-jar', (stage) => {
  const W = 360, H = 308, L = 62, R = 206, TOP = 58, FLOOR = 282, DAY = 86400;
  const mix = (name, part, on = 'var(--card)') => `color-mix(in srgb, var(--${name}) ${part}%, ${on})`;
  const KINDS = {
    sand: { color: mix('warn', 25, '#d9b36a'), edge: mix('warn', 25, '#8a6428'), r: 3.3, count: 56, tall: 40, size: [0.1, 0.5] },
    silt: { color: mix('warn', 15, '#a87c4f'), edge: 'none', r: 2, count: 80, tall: 28, size: [0.005, 0.035] },
    clay: { color: mix('bad', 15, '#7d5138'), edge: 'none', r: 1.3, count: 110, tall: 20, size: [0.0015, 0.0019] },
  };
  const WATER = TOP + 22, HEAP = 88;
  // How well it is shaken up, from 0 to 1, where the jar is, and the seconds since the shaking.
  let mixed = 0, dx = 0, dy = 0, time = 0;

  /** How fast a grain sinks in water, in cm a second: four times as fast when it is twice as large (Stokes). [d] in mm. A large one is slowed down more. */
  const speed = (d) => Math.min(90 * d * d, 6 * Math.sqrt(d));
  const PX = 13; // units of the drawing for a cm
  const some = (i, q) => { const v = Math.sin(i * 127.1 + q * 311.7) * 43758.5453; return v - Math.floor(v); }; // the same jar each time
  const grains = Object.entries(KINDS).flatMap(([kind, k]) => Array.from({ length: k.count }, (_, i) => ({
    kind, x: L + 8 + some(i, k.r) * (R - L - 16), high: WATER + 6 + some(i, k.r + 1) * (FLOOR - WATER - 12), heap: FLOOR - 4 - some(i, k.r + 2) * (HEAP - 8), v: speed(k.size[0] + (k.size[1] - k.size[0]) * some(i, k.r + 3)) * PX,
  })));
  const start = (g) => g.heap + (g.high - g.heap) * mixed;
  const sunk = (g) => start(g) + g.v * time >= FLOOR - 4;
  /** The part of a kind that lies on the floor. */
  const down = (kind) => { const all = grains.filter((g) => g.kind === kind); return mixed < 1 ? 0 : all.filter(sunk).length / all.length; };

  const svg = stage.svg(W, H, 'A glass jar with soil and water');
  const jar = svg.group();
  const clip = `jar${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: clip }).append(svg.add('rect', { x: L, y: WATER - 10, width: R - L, height: FLOOR - WATER + 10, rx: 12 }));
  jar.add('rect', { x: L, y: WATER - 4, width: R - L, height: FLOOR - WATER + 4, rx: 12, style: `fill:${mix('info', 22)};stroke:none` });
  const inside = jar.group({ 'clip-path': `url(#${clip})` });
  const haze = inside.add('rect', { x: L, y: WATER - 4, width: R - L, height: FLOOR - WATER + 4 });
  const heap = inside.add('rect', { x: L, width: R - L });
  const layers = Object.fromEntries(Object.entries(KINDS).map(([k, { color }]) => [k, inside.add('rect', { x: L, width: R - L, style: `fill:${color};stroke:none` })]));
  const dots = grains.map((g) => inside.add('circle', { cx: g.x, r: KINDS[g.kind].r, style: `fill:${KINDS[g.kind].color};stroke:${KINDS[g.kind].edge};stroke-width:.8` }));
  const bits = Array.from({ length: 7 }, (_, i) => inside.add('path', { class: 'd solid', style: `stroke:none;fill:${mix('good', 70, '#4b3a22')}`, d: 'M-8 0Q0 -6 9 0Q0 4 -8 0Z' }));
  jar.add('path', { d: `M${L} ${TOP}V${FLOOR - 8}Q${L} ${FLOOR + 3} ${L + 12} ${FLOOR + 3}H${R - 12}Q${R} ${FLOOR + 3} ${R} ${FLOOR - 8}V${TOP}`, class: 'f heavy' });
  jar.add('rect', { x: L - 7, y: TOP - 22, width: R - L + 14, height: 24, rx: 7, class: 'e solid', style: 'stroke:none' });
  const shaking = jar.group();
  shaking.add('circle', { cx: (L + R) / 2, cy: TOP - 10, r: 14, class: 'b halo' });
  shaking.add('circle', { cx: (L + R) / 2, cy: TOP - 10, r: 8, class: 'b grip' });
  const names = Object.fromEntries([['bits', 'bits of plants'], ['clay', 'clay'], ['silt', 'silt'], ['sand', 'sand']].map(([k, words]) => [k, { line: svg.add('path', { class: 'f' }), text: svg.add('text', { x: 232, class: 'strong' }, words) }]));
  const wavy = svg.add('path', { d: 'M28 26q-8 12 0 24M18 22q-10 16 0 32M240 26q8 12 0 24M250 22q10 16 0 32', class: 'b bold' });

  function draw() {
    const cloudy = mixed * (0.12 + 0.3 * (1 - down('silt')) + 0.5 * (1 - down('clay'))) - (mixed === 1 && down('clay') === 1 ? 0.12 : 0);
    svg.set(jar.root, { transform: `translate(${dx} ${dy})` });
    svg.show(wavy, mixed < 1);
    svg.set(haze, { style: `fill:${mix('bad', 15, '#8a6040')};stroke:none;fill-opacity:${round(cloudy, 2)}` });
    svg.set(heap, { y: FLOOR + 3 - HEAP * (1 - mixed), height: HEAP * (1 - mixed), style: `fill:${mix('warn', 15, '#6b4a33')};stroke:none` });
    let floor = FLOOR + 3;
    const tops = {};
    for (const [k, { tall }] of Object.entries(KINDS)) {
      const h = tall * down(k);
      floor -= h;
      svg.set(layers[k], { y: floor, height: h });
      tops[k] = [floor + h / 2, h];
    }
    grains.forEach((g, i) => {
      const lies = mixed === 1 && sunk(g);
      svg.show(dots[i], !lies);
      if (!lies) svg.set(dots[i], { cy: Math.min(start(g) + g.v * time * (mixed === 1), mixed < 1 ? FLOOR - 4 : floor - 3) });
    });
    // Bits of dead plants are lighter than water when they are full of air.
    bits.forEach((b, i) => {
      const y = (FLOOR - 12 - some(i, 9) * 60) * (1 - mixed) + (WATER + 10 + some(i, 8) * 170) * mixed, up = Math.max(WATER - 1 + (i % 2) * 3, y - time * 30 * (mixed === 1));
      svg.set(b, { transform: `translate(${L + 16 + i * 18} ${up}) rotate(${Math.round((some(i, 7) - 0.5) * 50 * (up > WATER + 4 ? 2 : 0.3))})` });
    });
    const at = { ...tops, bits: [WATER, mixed === 1 && time > 6 ? 20 : 0] };
    for (const [k, n] of Object.entries(names)) {
      const [y, h] = at[k], on = h > 9;
      svg.show(n.line, on); svg.show(n.text, on);
      if (on) { svg.set(n.line, { d: `M${R + 6 + dx} ${y + dy}H226` }); svg.set(n.text, { y: y + 5 + dy }); }
    }
  }
  stage.drawn(draw);

  const shake = (x, y) => {
    const [a, b] = [dx, dy];
    [dx, dy] = [limit(x, -24, 24), limit(y, -18, 18)];
    const way = Math.hypot(dx - a, dy - b);
    if (way < 0.5) return;
    if (mixed === 1 && time > 0 && way > 3) mixed = 0.6; // shaken up again
    time = 0;
    mixed = Math.min(1, mixed + way / 260);
  };
  stage.handle({
    at: () => [(L + R) / 2 + dx, TOP - 10 + dy], to: (x, y) => shake(x - (L + R) / 2, y - TOP + 10),
    axes: [{ label: 'Shake the jar', min: -24, max: 24, step: 12, get: () => dx, set: (v) => shake(v, dy), say: () => `${Math.round(mixed * 100)}% mixed` }],
  });
  // The time goes from a second to a day, each part of the slider a little longer than the last.
  const words = (v) => (v < 1 ? 'none yet' : v < 90 ? `${Math.round(v)} ${Math.round(v) === 1 ? 'second' : 'seconds'}` : v < 5400 ? `${Math.round(v / 60)} minutes` : v < DAY * 0.97 ? `${Math.round(v / 3600)} hours` : '1 day');
  stage.slider({ label: 'Time since the shaking', color: 'b', min: 0, max: 100, step: 1, get: () => (time ? Math.log(time) / Math.log(DAY) * 100 : 0), set: (p) => { time = p > 0 ? DAY ** (p / 100) : 0; }, say: () => words(time) });
  const ready = () => { mixed = 1; dx = dy = 0; };
  return {
    checks: { shaken: () => mixed === 1, sand: () => down('sand') === 1, clear: () => down('clay') >= 0.99 },
    solve: {
      shaken: () => { ready(); time = 0; stage.update(); },
      sand: () => { ready(); time = DAY ** 0.26; stage.update(); },
      clear: () => { ready(); time = DAY; stage.update(); },
    },
    film: {
      shaken: async (film) => { for (const x of [24, -24, 24, -24, 24, -24, 0]) await film.move([(L + R) / 2 + dx, TOP - 10 + dy], [(L + R) / 2 + x, TOP - 10], 0.3, (a) => shake(a - (L + R) / 2, 0)); },
      sand: async (film) => { await film.set(1, 26); },
      clear: async (film) => { await film.set(1, 100); },
    },
  };
});
