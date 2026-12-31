// Two lamps in a row and two side by side, next to each other. Each lamp can be pulled out of its place.
visual('physics-two-lamps', (stage) => {
  const TOP = 86, RUNG = 170, LOW = 246, GAP = 28, OHMS = 6, OUT = 42, R = 16;
  let volts = 6;
  const lamps = [
    { x: 57, y: TOP, way: -1, name: 'First lamp in the row' }, { x: 127, y: TOP, way: -1, name: 'Second lamp in the row' },
    { x: 272, y: TOP, way: -1, name: 'Upper lamp, side by side' }, { x: 272, y: RUNG, way: 1, name: 'Lower lamp, side by side' },
  ].map((l) => ({ ...l, pulled: 0 }));
  const inside = (l) => l.pulled === 0, row = () => inside(lamps[0]) && inside(lamps[1]);
  // The row has the battery's voltage for two lamps together. Side by side each lamp has 6 V for itself.
  const current = (i) => (i < 2 ? (row() ? volts / (2 * OHMS) : 0) : inside(lamps[i]) ? 6 / OHMS : 0);
  const power = (i) => current(i) ** 2 * OHMS;

  const svg = stage.svg(360, 290, 'On the left two lamps in a row, on the right two lamps side by side, each pair with its own battery');
  const loop = (left, right, y) => [[(left + right) / 2, LOW], [left, LOW], [left, y], [right, y], [right, LOW], [(left + right) / 2, LOW]];
  const loops = [loop(24, 160, TOP), loop(204, 340, TOP), loop(204, 340, RUNG)];
  svg.add('text', { x: 92, y: 14, class: 'strong middle' }, 'In a row');
  svg.add('text', { x: 272, y: 14, class: 'strong middle' }, 'Side by side');
  for (const l of loops) svg.add('path', { d: `M${l.map((p) => p.join(' ')).join('L')}`, class: 'f bold' });
  // The place of a lamp is a gap in the wire.
  for (const l of lamps) svg.add('rect', { x: l.x - R, y: l.y - 4, width: 2 * R, height: 8, style: 'fill:var(--card);stroke:none' });
  for (const l of lamps) for (const x of [l.x - R, l.x + R]) svg.add('circle', { cx: x, cy: l.y, r: 4, class: 'f dot' });
  const dots = svg.group();
  for (const x of [92, 272]) {
    svg.add('rect', { x: x - 27, y: LOW - 13, width: 54, height: 26, rx: 6, style: 'fill:var(--card);stroke:none' });
    svg.add('rect', { x: x - 27, y: LOW - 13, width: 54, height: 26, rx: 6, class: 'f area bold' });
    svg.add('text', { x: x - 16, y: LOW + 5, class: 'strong middle', style: 'stroke:none' }, '+');
    svg.add('text', { x: x + 16, y: LOW + 5, class: 'strong middle', style: 'stroke:none' }, '−');
  }
  const say2 = [92, 272].map((x) => [svg.add('text', { x: x - 6, y: LOW + 34, class: 'a strong end' }), svg.add('text', { x: x + 6, y: LOW + 34, class: 'c strong' })]);
  const rungs = [2, 3].map((i) => svg.add('text', { x: 230, y: lamps[i].y - 11, class: 'c middle' }));
  const shapes = lamps.map(() => {
    const g = svg.group();
    return {
      g, rays: g.add('path', { class: 'b bold' }), back: g.add('circle', { r: R, style: 'fill:var(--card);stroke:none' }), glass: g.add('circle', { r: R }),
      thread: g.add('path', { d: `M-${R} 0h5l3-6 5 12 5-12 5 12 3-6h6`, class: 'f' }),
    };
  });
  const watts = lamps.map((l) => svg.add('text', { x: l.x, y: l.y + 43, class: 'b middle' }));

  const along = (points, s) => {
    for (let k = 1; k < points.length; k++) {
      const [a, b] = [points[k - 1], points[k]], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (s <= d) return [a[0] + (b[0] - a[0]) * s / d, a[1] + (b[1] - a[1]) * s / d];
      s -= d;
    }
    return points.at(-1);
  };
  const length = (points) => points.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
  // Dots 28 apart in each loop. Those of the lower loop go between those of the upper one where both use the same wire.
  // A loop that is cut keeps only the dots in its own part, and they stand still.
  const phase = [0, 0], shift = [0, 0, GAP / 2], stopped = [0, 0, 0], OWN = 68 + LOW - RUNG;
  function draw() {
    dots.clear();
    loops.forEach((points, k) => {
      const all = length(points), on = k ? current(k + 1) > 0 : row();
      if (on) stopped[k] = (phase[Math.min(k, 1)] + shift[k]) % GAP;
      for (let s = stopped[k]; s < all; s += GAP) {
        if (!on && k && (s < OWN || s > all - OWN)) continue;
        const [x, y] = along(points, s);
        // None in an empty place.
        if (lamps.some((l, i) => (k ? i === k + 1 : i < 2) && !inside(l) && Math.abs(x - l.x) < R + 5 && Math.abs(y - l.y) < 2)) continue;
        dots.add('circle', { cx: x, cy: y, r: 4.5, class: 'c dot' });
      }
    });
    lamps.forEach((l, i) => {
      const s = shapes[i], p = power(i), far = R + 7 + p;
      svg.set(s.g.root, { transform: `translate(${l.x} ${l.y + l.way * l.pulled})` });
      svg.set(s.glass, { class: p ? 'b area bold' : 'f bold', style: p ? `fill-opacity:${0.12 + p * 0.09}` : null });
      svg.set(s.rays, { d: p ? Array.from({ length: 12 }, (_, n) => { const a = (n + 0.5) / 12 * TAU, c = Math.cos(a), v = Math.sin(a); return `M${(R + 5) * c} ${(R + 5) * v}L${far * c} ${far * v}`; }).join('') : '' });
      svg.set(watts[i], {}, `${exact(p, 1) ? '' : '≈ '}${say(p, 1)} W`);
      svg.show(watts[i], inside(l));
    });
    [volts, 6].forEach((v, i) => {
      const c = i ? current(2) + current(3) : current(0);
      svg.set(say2[i][0], {}, `${v} V`);
      svg.set(say2[i][1], {}, `${say(c)} A`);
    });
    rungs.forEach((t, i) => svg.set(t, {}, `${say(current(i + 2))} A`));
  }
  stage.drawn(draw);
  for (const l of lamps) {
    const pull = (d) => { l.pulled = d < 12 ? 0 : Math.min(d, OUT); };
    stage.handle({
      at: () => [l.x, l.y + l.way * l.pulled], way: 'upright', to: (x, y) => pull((y - l.y) * l.way),
      axes: [{ label: l.name, min: 0, max: OUT, step: OUT, get: () => l.pulled, set: pull, say: (d) => (d ? 'taken out' : 'in its place') }],
    });
  }
  stage.stepper({ label: 'Battery of the row', color: 'a', min: 3, max: 12, step: 3, get: () => volts, set: (v) => { volts = v; }, say: (v) => `${v} V` });
  stage.motion((s) => {
    phase[0] += s * 34 * current(0);
    phase[1] += s * 34 * Math.max(current(2), current(3));
    draw();
  }, { held: false });
  const right = () => lamps.slice(2).filter(inside).length;
  const set = (v, out) => () => { volts = v; lamps.forEach((l, i) => { l.pulled = i === out ? OUT : 0; }); stage.update(); };
  return {
    checks: { row: () => !row(), side: () => row() && right() === 1, bright: () => row() && right() === 2 && volts === 12 },
    solve: { row: set(6, 1), side: set(6, 2), bright: set(12, -1) },
  };
});
