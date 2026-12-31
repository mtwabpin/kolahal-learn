// Newton's way to a zero: from a start on the axis up or down to the curve, along the tangent back to the axis, and again from there.
visual('math-curve-newton', (stage) => {
  const W = 360, H = 300, BOX = [30, 10, 350, 270], STEPS = 4, LOW = ['₀', '₁', '₂', '₃', '₄'];
  const CURVES = [
    { name: '$x^2 - 2$', f: (x) => x * x - 2, slope: (x) => 2 * x, x: [0, 4], y: [-3, 12], start: 3.6, low: 0.3, high: 3.8, zeros: [Math.SQRT2] },
    { name: '$x^3 - 3x + 1$', f: (x) => x ** 3 - 3 * x + 1, slope: (x) => 3 * x * x - 3, x: [-3, 3], y: [-5, 10], start: 2.4, low: -2.6, high: 2.6, zeros: [2, 14, 8].map((k) => 2 * Math.cos(k * Math.PI / 9)).sort((a, b) => a - b) },
  ];
  let which = 0, start = CURVES[0].start, tried = [[], []];
  const curve = () => CURVES[which];
  /** The places one after another. The list ends early where the tangent is level. */
  function walk(from, count = STEPS) {
    const out = [from];
    while (out.length <= count) { const x = out.at(-1), m = curve().slope(x); if (Math.abs(m) < 1e-9) break; out.push(x - curve().f(x) / m); }
    return out;
  }
  /** Which zero it ends at, or −1. */
  const ends = (from) => { const x = walk(from, 60).at(-1); return curve().zeros.findIndex((z) => Math.abs(z - x) < 1e-6); };
  const COLORS = ['a', 'd', 'c'];

  const svg = stage.svg(W, H, 'A curve, and tangents that lead closer and closer to its zero');
  const planes = CURVES.map((c) => {
    const g = svg.group(), plot = stage.plot({ svg: g, x: c.x, y: c.y, box: BOX, xStep: 1, yStep: 5 });
    plot.curve(c.f, 'f heavy');
    return { g, plot, lines: plot.inside, tangents: Array.from({ length: STEPS }, () => [plot.inside.add('path', { class: 'b dashed' }), plot.inside.add('path', { class: 'e bold' })]) };
  });
  const over = svg.group();
  const list = svg.group();
  /** A number with its digits that are right already in green. */
  function digits(x, y, name, value, goal) {
    const t = list.add('text', { x, y }, `${name} = `), put = (text, color) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); e.textContent = text; if (color) e.setAttribute('style', `fill:var(--${color});font-weight:600`); t.append(e); };
    if (Math.abs(value) >= 1000) return put('far away');
    const own = say(value, 7).includes('.') ? value.toFixed(7).replace('-', '−') : say(value, 7), real = goal === null ? '' : goal.toFixed(9).replace('-', '−');
    let k = 0;
    while (k < own.length && own[k] === real[k]) k++;
    put(own.slice(0, k), 'good');
    put(own.slice(k));
  }
  function draw() {
    const { plot, tangents } = planes[which], c = curve(), all = walk(start), end = ends(start), at = limit;
    planes.forEach((p, i) => { svg.show(p.g, i === which); svg.show(p.plot.over, i === which); });
    over.clear();
    list.clear();
    tangents.forEach(([up, down], k) => {
      const x = all[k], next = all[k + 1], y = x === undefined ? 0 : c.f(x), put = (a, b) => `${at(plot.X(a), -2000, 2000).toFixed(1)} ${at(plot.Y(b), -2000, 2000).toFixed(1)}`;
      svg.set(up, { d: x === undefined ? '' : `M${put(x, 0)}L${put(x, y)}` });
      // Where it is level, the tangent goes on to both sides and never meets the axis.
      svg.set(down, { d: x === undefined ? '' : next === undefined ? `M${put(x - 9, y)}L${put(x + 9, y)}` : `M${put(x, y)}L${put(next, 0)}` });
    });
    for (const [x, z] of tried[which]) over.add('path', { d: `M${plot.X(x).toFixed(1)} 279v8`, class: `${z < 0 ? 'f' : COLORS[z]} heavy` });
    c.zeros.forEach((z, i) => over.add('circle', { cx: plot.X(z), cy: plot.Y(0), r: 5, class: `${COLORS[i]} dot` }));
    const [cx, cy] = place();
    over.add('circle', { cx, cy: plot.Y(c.f(start)), r: 5, class: 'e dot' });
    over.add('circle', { cx, cy, r: 14, class: 'e halo' });
    over.add('circle', { cx, cy, r: 8, class: 'e grip' });
    all.forEach((x, k) => digits(42, 27 + k * 19, `x${LOW[k]}`, x, end < 0 ? null : c.zeros[end]));
  }
  const place = () => [planes[which].plot.X(start), planes[which].plot.Y(0)];
  const mark = () => { const z = ends(start), old = tried[which].find(([x]) => x === start); if (!old) tried[which].push([start, z]); };
  const set = (v) => { start = limit(snap(v, 0.1), curve().low, curve().high); mark(); };
  mark();
  stage.drawn(draw);
  stage.numbers(() => {
    const z = ends(start), all = walk(start);
    return all.length < 2 ? '[c:The tangent is level: no next step]' : z < 0 ? 'it finds no zero from here' : `from ${say(start)} it leads to the zero ${is(curve().zeros[z], 4)}`;
  });
  stage.handle({ at: place, way: 'sideways', to: (x) => set(planes[which].plot.xAt(x)), axes: [{ label: 'Start', min: -2.6, max: 3.8, step: 0.1, get: () => start, set }] });
  const choose = (i) => { if (i !== which) { which = i; start = CURVES[i].start; mark(); } };
  stage.choice({ label: 'Curve', options: CURVES.map((c) => c.name), get: () => which, set: choose });
  const go = (i, x) => () => { choose(i); set(x); stage.update(); };
  return {
    checks: { quick: () => which === 0 && Math.abs(walk(start)[2] - Math.SQRT2) < 5e-6, level: () => which === 1 && walk(start).length < 2, other: () => which === 1 && start < 0 && ends(start) === 2 },
    solve: { quick: go(0, 1.4), level: go(1, 1), other: go(1, -0.8) },
  };
});
