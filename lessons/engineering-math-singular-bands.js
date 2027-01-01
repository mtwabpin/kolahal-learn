// A point found from two measurements, each only good to 1 mm: each says "the point is in this band". Where the bands cross at a small angle, a small error
// of a measurement throws the calculated point far along them. A third measurement from another side repairs that.
visual('engineering-math-singular-bands', (stage) => {
  const W = 360, H = 306, CX = 180, CY = 152, MM = 12, ARM = 132;
  const now = { b: 65, c: 300, third: false }; // degrees in which the lines b and c run from the middle. a lies level

  // ---- The numbers ----
  // A line that runs at an angle gives one equation: normal · point = what was measured. The rows of the matrix are the normals, each of length 1.
  const rows = () => [0, now.b, ...(now.third ? [now.c] : [])].map((d) => [-Math.sin(d * TAU / 360), Math.cos(d * TAU / 360)]);
  /** What the errors e of the measurements do to the calculated point: the least squares solution, which for two lines is where they cross. Null for parallel lines. */
  function moved(e, n = rows()) {
    let p = 0, q = 0, r = 0, u = 0, v = 0;
    n.forEach(([x, y], i) => { p += x * x; q += x * y; r += y * y; u += x * e[i]; v += y * e[i]; });
    const d = p * r - q * q;
    return d < 1e-9 ? null : [(r * u - q * v) / d, (p * v - q * u) / d];
  }
  /** Largest and smallest singular value. */
  function values() {
    let p = 0, q = 0, r = 0;
    for (const [x, y] of rows()) { p += x * x; q += x * y; r += y * y; }
    const half = Math.hypot((p - r) / 2, q);
    return [Math.sqrt((p + r) / 2 + half), Math.sqrt(Math.max(0, (p + r) / 2 - half))];
  }
  const kappa = () => { const [s, t] = values(); return t < 1e-6 ? Infinity : s / t; };
  const SIGNS = [[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1]];
  /** How far off the point can be when each measurement is off by 1 mm at most. */
  const worst = () => (kappa() === Infinity ? Infinity : Math.max(...SIGNS.map((e) => Math.hypot(...moved(e)))));
  // 90 sets of three errors, evenly spread between -1 and 1 mm: a seeded generator, so that the picture is the same each time.
  let seed = 7;
  const chance = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647 * 2 - 1; };
  const ERRORS = Array.from({ length: 90 }, () => [chance(), chance(), chance()]);

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'Two bands that cross, and dots where the calculated point can be');
  const cut = svg.add('clipPath', { id: 'singular-bands' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const inside = svg.group({ 'clip-path': 'url(#singular-bands)' });
  const way = (deg, r) => [CX + r * Math.cos(deg * TAU / 360), CY - r * Math.sin(deg * TAU / 360)];
  const lines = ['a', 'b', 'c'].map((c) => ({ band: inside.add('path', { class: `${c} area plain`, style: 'fill-opacity:.22' }), mid: inside.add('path', { class: `${c}` }) }));
  const dots = ERRORS.map(() => inside.add('circle', { r: 2.2, class: 'e solid plain' }));
  svg.add('circle', { cx: CX, cy: CY, r: 4, class: 'dot' });
  const marks = ['b', 'c'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const names = ['a', 'b', 'c'].map((c) => svg.add('text', { class: `${c} strong middle` }, c));
  svg.add('path', { d: `M14 ${H - 14}h${MM * 2}m0 -5v10m${-MM * 2} 0v-10`, class: 'f' });
  svg.add('text', { x: 45, y: H - 9 }, '2 mm');
  function draw() {
    const angles = [0, now.b, now.c];
    lines.forEach(({ band, mid }, i) => {
      const on = i < 2 || now.third, [x1, y1] = way(angles[i], 400), [x2, y2] = way(angles[i] + 180, 400), [nx, ny] = way(angles[i] + 90, MM), d = [nx - CX, ny - CY];
      for (const e of [band, mid]) svg.show(e, on);
      svg.set(band, { d: `M${x1 + d[0]} ${y1 + d[1]}L${x2 + d[0]} ${y2 + d[1]}L${x2 - d[0]} ${y2 - d[1]}L${x1 - d[0]} ${y1 - d[1]}Z` });
      svg.set(mid, { d: `M${x1} ${y1}L${x2} ${y2}` });
      svg.show(names[i], on);
    });
    const n = rows();
    ERRORS.forEach((e, i) => { const p = moved(e, n); svg.show(dots[i], !!p); if (p) svg.set(dots[i], { cx: limit(CX + p[0] * MM, -99, 999), cy: limit(CY - p[1] * MM, -99, 999) }); });
    [now.b, now.c].forEach((deg, i) => {
      const [x, y] = way(deg, ARM), [tx, ty] = way(deg + 11, ARM - 2);
      for (const e of marks[i]) { svg.show(e, !i || now.third); svg.set(e, { cx: x, cy: y }); }
      svg.set(names[i + 1], { x: tx, y: ty + 5 });
    });
    svg.set(names[0], { x: 14, y: CY + (now.b < 90 ? -20 : 32) });
  }
  stage.drawn(draw);
  const many = (v) => (v === Infinity ? 'without limit' : v > 99.5 ? 'over 100' : say(v, v < 9.95 ? 1 : 0));
  stage.numbers(() => `measured to ±1 mm | point off by up to ${worst() === Infinity ? '… no limit' : `${many(worst())} mm`} | $\\kappa$ ${kappa() === Infinity ? 'has no value' : `≈ ${many(kappa())}`}`);
  const turner = (key, [min, max], label) => stage.handle({
    at: () => way(now[key], ARM),
    to: (x, y) => {
      let d = Math.atan2(CY - y, x - CX) * 360 / TAU;
      const middle = (min + max) / 2;
      d = ((d - middle) % 360 + 540) % 360 - 180 + middle;
      now[key] = limit(Math.round(d), min, max);
    },
    axes: [{ label, min, max, step: 1, get: () => now[key], set: (v) => { now[key] = v; }, say: (v) => `${v}°, off by up to ${many(worst())} mm` }],
  });
  turner('b', [0, 160], 'The direction of line b');
  const c = turner('c', [200, 330], 'The direction of line c');
  const showC = () => c.show(now.third);
  showC();
  stage.choice({ label: 'How many measurements', options: ['Two measurements', 'Three'], get: () => (now.third ? 1 : 0), set: (k) => { now.third = k === 1; showC(); } });
  const go = (b, third, deg = now.c) => () => { Object.assign(now, { b, third, c: deg }); showC(); stage.update(); };
  const small = () => now.b <= 11; // where the bands a and b alone have a condition number over 10
  return {
    checks: {
      best: () => !stage.held && !now.third && Math.abs(now.b - 90) <= 2,
      flat: () => !stage.held && !now.third && small() && now.b > 0,
      third: () => !stage.held && now.third && small() && worst() < 1.55,
    },
    solve: { best: go(90, false), flat: go(8, false), third: () => go(now.b <= 11 ? now.b : 8, true, 270)() },
  };
});
