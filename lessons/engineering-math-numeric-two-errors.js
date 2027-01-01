// A slope from two points that are h apart, calculated in the double numbers that this device really uses. With a large h the curve bends away from the
// straight line, and with a very small one the steps between the numbers can be seen. The error of each h that was tried stays as a dot below.
visual('engineering-math-numeric-two-errors', (stage) => {
  const W = 360, H = 328, BOX = [14, 6, 346, 142], LAST = -16;
  let both = 0, p = -0.2, last = p; // h = 10^p
  const tried = [new Map(), new Map()];

  // ---- The numbers ----
  const width = (e = p) => 10 ** e;
  /** The slope of e^x at 0, which is exactly 1, from two values: ahead only, or from both sides. */
  const slope = (h = width(), two = both) => (two ? (Math.exp(h) - Math.exp(-h)) / (2 * h) : (Math.exp(h) - Math.exp(0)) / h);
  const error = (e = p, two = both) => Math.abs(slope(width(e), two) - 1);
  const high = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const power = (e) => (e === 0 ? '1' : `10${String(e).split('').map((c) => high[c]).join('')}`);
  /** A small number with one digit and a power of ten. */
  const small = (v) => { if (v === 0) return '0'; let e = Math.floor(Math.log10(v) + 1e-9), d = round(v / 10 ** e, 1); if (d >= 10) { d = 1; e += 1; } return e > -3 ? say(v, 3 - e) : d === 1 ? power(e) : `${say(d, 1)} · ${power(e)}`; };

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'Above, the curve near 0 under a magnifier. Below, the error of the slope for each distance h');
  svg.add('rect', { x: BOX[0], y: BOX[1], width: BOX[2] - BOX[0], height: BOX[3] - BOX[1], rx: 12, class: 'f' });
  const clip = svg.add('clipPath', { id: 'numeric-two-errors' });
  clip.append(svg.add('rect', { x: BOX[0], y: BOX[1], width: BOX[2] - BOX[0], height: BOX[3] - BOX[1], rx: 12 }));
  const inside = svg.group({ 'clip-path': 'url(#numeric-two-errors)' });
  // The magnifier shows from -1.5 h to 1.5 h, whatever h is. Up and down it has the same scale.
  const U = (BOX[2] - BOX[0]) / 3, CX = (BOX[0] + BOX[2]) / 2, CY = 92;
  const truth = inside.add('path', { d: `M${CX - 2 * U} ${CY + 2 * U}L${CX + 2 * U} ${CY - 2 * U}`, class: 'd bold dashed' });
  const curve = inside.add('path', { class: 'a bold' }), chord = inside.add('path', { class: 'b heavy' });
  const ends = [0, 1].map(() => inside.add('circle', { r: 6, class: 'b dot' }));
  svg.set(truth, {});
  const plot = stage.plot({ svg, x: [LAST - 0.5, 0.3], y: [-13.5, 1], box: [54, 164, 346, 290], xStep: 100, yStep: 100, numbers: false });
  for (const e of [0, -4, -8, -12, -16]) {
    plot.inside.add('path', { d: `M${plot.X(e)} 164V290`, class: 'grid' });
    svg.add('text', { x: plot.X(e), y: 322, class: 'middle' }, power(e));
    if (e > -13) { plot.inside.add('path', { d: `M54 ${plot.Y(e)}H346`, class: 'grid' }); svg.add('text', { x: 46, y: plot.Y(e) + 5, class: 'end' }, power(e)); }
  }
  svg.add('text', { x: 46, y: 157, class: 'end' }, 'error');
  const trails = ['f', 'c'].map(() => plot.inside.add('path', { class: 'c heavy' }));
  const here = svg.add('path', { class: 'b dashed' }), spot = svg.add('circle', { r: 6, class: 'c dot' });
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  const X = (e) => plot.X(e), Y = (v) => plot.Y(limit(Math.log10(Math.max(v, 1e-30)), -13.3, 0.9));
  function draw() {
    const h = width();
    // Every h that the finger passed gets its dot, also when it moved fast.
    for (let e = Math.min(p, last); e < Math.max(p, last) + 0.05; e += 0.1) { const q = round(e, 1); tried[both].set(q, error(q)); }
    last = p;
    // Every point of the curve is calculated as the computer does it. Its difference from 1 is exact, so the steps are those of the numbers themselves.
    const n = 332;
    let d = '', before = null;
    for (let i = 0; i <= n; i++) {
      const t = (i / n * 3 - 1.5), v = (Math.exp(t * h) - 1) / h, y = (CY - v * U).toFixed(1);
      if (y !== before || i === n) d += `${d ? `H${(CX + t * U).toFixed(1)}V` : `M${(CX + t * U).toFixed(1)} `}${y}`;
      before = y;
    }
    svg.set(curve, { d });
    const from = both ? -1 : 0, at = (t) => [CX + t * U, CY - (Math.exp(t * h) - 1) / h * U], [x1, y1] = at(from), [x2, y2] = at(1), k = (y2 - y1) / (x2 - x1);
    svg.set(chord, { d: `M${x1 - 200} ${y1 - 200 * k}L${x2 + 200} ${y2 + 200 * k}` });
    [[x1, y1], [x2, y2]].forEach(([x, y], i) => svg.set(ends[i], { cx: x, cy: y }));
    trails.forEach((trail, i) => {
      svg.show(trail, i === both);
      svg.set(trail, { d: [...tried[i]].map(([e, v]) => `M${X(e).toFixed(1)} ${Y(v).toFixed(1)}h0.01`).join('') });
    });
    const x = X(p);
    svg.set(here, { d: `M${x} ${Y(error())}V290` });
    svg.set(spot, { cx: x, cy: Y(error()) });
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: 290 });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:h] ≈ ${small(width())} | [b:slope] ${[0, 1].includes(slope()) ? `= ${slope()}` : `≈ ${say(slope(), 10)}`} | [c:error] ≈ ${small(error())}`);
  stage.handle({
    at: () => [X(p), 290], way: 'sideways', to: (x) => { p = limit(round(plot.xAt(x), 1), LAST, 0); },
    axes: [{ label: 'The distance h, as a power of ten', min: LAST, max: 0, step: 0.1, get: () => p, set: (v) => { p = round(v, 1); }, say: (v) => `10 to the power of ${say(v, 1)}, error ${error().toExponential(1)}` }],
  });
  stage.choice({ label: 'Where the second point is', options: ['One side', 'Both sides'], get: () => both, set: (k) => { both = k; } });
  const go = (k, e) => () => { both = k; p = e; stage.update(); };
  return {
    checks: {
      good: () => !stage.held && !both && error() < 1e-7,
      zero: () => !stage.held && !both && slope() === 0,
      central: () => !stage.held && both === 1 && error() < 1e-9,
    },
    solve: { good: go(0, -8), zero: go(0, -16), central: go(1, -5) },
  };
});
