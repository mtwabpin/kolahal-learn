// Hemoglobin: a red cell with 20 seats for oxygen is pulled to where there is little oxygen or much. The seats fill and empty by themselves, and a dot on the curve below goes along.
visual('biology-oxygen-seats', (stage) => {
  const W = 360, H = 322, LEFT = 46, LONG = 268, CY = 76, SEATS = 20, BASE = 296, HIGH = 78;
  let p = 60, warm = 0, seen = [60, 60]; // p: the oxygen around the cell, in % of what is in the lungs. seen: how far the cell has been

  // ---- How many seats are taken ----

  /** The part of the seats that is taken. 100% is 100 mmHg, and half are taken at 26.8 mmHg, or at 33 in warm blood with much carbon dioxide. */
  const part = (v) => 1 / (1 + ((warm ? 33 : 26.8) / Math.max(v, 0.01)) ** 2.7);
  const taken = (v = p) => Math.round(SEATS * part(v));

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A red blood cell between a place with little oxygen and one with much, and a curve of how many of its seats are taken');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const X = (v) => LEFT + v / 100 * LONG, Y = (n) => BASE - n / SEATS * HIGH;
  svg.add('rect', { x: 2, y: 2, width: W - 4, height: 150, rx: 16, class: 'c plain', style: mix(7) });
  const gas = svg.group(), cell = svg.group();
  for (const [v, a, b] of [[20, 'muscle,', 'hard at work'], [53, 'muscle', 'at rest'], [100, 'lungs', '']]) {
    svg.add('text', { x: X(v) - (v === 20 ? 14 : 0), y: 171, class: 'middle', style: 'fill:var(--text)' }, a);
    svg.add('text', { x: X(v) - (v === 20 ? 14 : 0), y: 187, class: 'middle', style: 'fill:var(--text)' }, b);
  }
  // The place of rest is at 40, and its name a little to the right, so that the two don't touch.
  for (const v of [20, 40, 100]) svg.add('path', { d: `M${X(v)} 148V158`, style: 'stroke:var(--text);stroke-width:2' });
  for (const n of [0, 10, 20]) {
    svg.add('path', { d: `M${LEFT} ${Y(n)}H${X(100)}`, class: n ? 'grid' : 'axis' });
    svg.add('text', { x: LEFT - 7, y: Y(n) + 5, class: 'end' }, n);
  }
  svg.add('text', { x: X(100), y: 314, class: 'end' }, 'more oxygen around it');
  svg.add('path', { d: `M${X(100) + 8} 310h16m-5 -5l5 5l-5 5` });
  svg.add('text', { x: LEFT, y: 314 }, 'seats taken');
  const faint = svg.add('path', { class: 'f dashed' }), bold = svg.add('path', { class: 'c', style: 'stroke-width:3' });
  const line = svg.add('path', { class: 'c dashed' }), dot = svg.add('circle', { r: 6, class: 'c dot' });
  const curve = (from, to) => `M${Array.from({ length: 31 }, (_, i) => { const v = from + (to - from) * i / 30; return `${X(v).toFixed(1)} ${Y(SEATS * part(v)).toFixed(1)}`; }).join('L')}`;
  const pair = (into, x, y, r) => { for (const k of [-1, 1]) into.add('circle', { cx: x + k * r * 0.8, cy: y + k * r * 0.3, r, class: 'c solid plain' }); };

  stage.drawn(() => {
    const x = X(p);
    gas.clear();
    // The more to the right, the more of the 110 places have oxygen.
    for (let i = 0; i < 110; i++) {
      const gx = 12 + (i * 0.618034 % 1) * 336, gy = 14 + (i * 0.754878 % 1) * 124, much = limit((gx - LEFT) / LONG, 0.03, 1);
      if ((i * 0.56984 % 1) < much && Math.hypot(gx - x, gy - CY) > 54) pair(gas, gx, gy, 2.8);
    }
    cell.clear();
    cell.add('circle', { cx: x, cy: CY, r: 46, class: 'c', style: `${mix(26)};stroke-width:2.5` });
    const n = taken();
    for (let i = 0; i < SEATS; i++) {
      const h = Math.floor(i / 4), a = h / 5 * TAU - Math.PI / 2, hx = x + 28.5 * Math.cos(a), hy = CY + 28.5 * Math.sin(a);
      if (i % 4 === 0) cell.add('rect', { x: hx - 13, y: hy - 13, width: 26, height: 26, rx: 9, class: 'b', style: mix(45) });
      const sx = hx + (i % 2 ? 5.8 : -5.8), sy = hy + (i % 4 > 1 ? 5.8 : -5.8);
      cell.add('circle', { cx: sx, cy: sy, r: 4.4, class: i < n ? 'c solid plain' : 'f', style: i < n ? null : 'fill:var(--card);stroke-width:1.2' });
    }
    cell.add('circle', { cx: x, cy: CY, r: 11.5, class: 'e halo' });
    cell.add('circle', { cx: x, cy: CY, r: 7.5, class: 'e grip' });
    svg.set(faint, { d: curve(0, 100) });
    svg.set(bold, { d: curve(...seen) });
    svg.set(line, { d: `M${x} ${BASE}V${Y(SEATS * part(p))}` });
    svg.set(dot, { cx: x, cy: Y(SEATS * part(p)) });
  });
  stage.numbers(() => `oxygen around it: **${say(p, 0)}%** of the lungs' | [c:seats taken]: **${taken()} of ${SEATS}**`);
  const set = (v) => { p = limit([20, 40, 100].find((k) => Math.abs(v - k) < 3) ?? Math.round(v), 0, 100); seen = [Math.min(seen[0], p), Math.max(seen[1], p)]; };
  stage.handle({
    at: () => [X(p), CY], to: (x) => set((x - LEFT) / LONG * 100), way: 'sideways',
    axes: [{ label: 'Oxygen around the red cell, in percent of the lungs', min: 0, max: 100, step: 5, get: () => p, set, say: (v) => `${say(v, 0)}%, ${taken()} seats taken` }],
  });
  stage.choice({ label: 'The blood', options: ['Blood at 37 °C', 'Warmer, more CO₂'], get: () => warm, set: (i) => { warm = i; } });
  const go = (v, w = 0) => () => { warm = w; set(v); stage.update(); };
  return {
    checks: { load: () => p >= 97 && !warm, rest: () => p === 40 && !warm, work: () => p === 20 && !warm, warm: () => p === 20 && warm === 1 },
    solve: { load: go(100), rest: go(40), work: go(20), warm: go(20, 1) },
  };
});
