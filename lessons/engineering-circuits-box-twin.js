// A box with a circuit in it, and a twin of one source and one resistor. Any load gets the same from both once their lines are the same.
visual('engineering-circuits-box-twin', (stage) => {
  // V, Ω and A. In the box are a source and two resistors.
  const IN = 12, R1 = 3, R2 = 6, twin = { v: 12, r: 3 };
  let v = 4; // the voltage at the load, which says how large the load is
  /** The voltage at the clamps when a current is taken from them: the node equation of the upper clamp. */
  const clamp = (i) => (IN / R1 - i) / (1 / R1 + 1 / R2);
  const open = clamp(0), inner = clamp(0) - clamp(1); // the line is straight: two points say all of it
  const amps = (x) => (open - x) / inner, load = () => (amps(v) > 1e-9 ? v / amps(v) : Infinity);
  /** What the same load gets from the twin: [V, A]. */
  const other = () => { const r = load(); return r === Infinity ? [twin.v, 0] : [twin.v * r / (twin.r + r), twin.v / (twin.r + r)]; };

  const W = 360, H = 328, UP = 38, LOW = 106, MID = 72, svg = stage.svg(W, H, 'A box with a circuit and a load, its twin with the same load, and below the current over the voltage of both');
  const wire = (d) => svg.add('path', { d, class: 'f bold' });
  const across = (x, y, words) => { svg.add('rect', { x: x - 18, y: y - 8, width: 36, height: 16, rx: 2, class: 'b bold', style: 'fill:var(--card)' }); return svg.add('text', { x, y: y - 13, class: 'b middle' }, words); };
  const source = (x, y, words) => {
    svg.add('circle', { cx: x, cy: y, r: 15, class: 'a bold', style: 'fill:var(--card)' });
    svg.add('text', { x, y: y - 2, class: 'middle a' }, '+');
    svg.add('text', { x, y: y + 12, class: 'middle a' }, '−');
    return svg.add('text', { x: x + 20, y: y + 5, class: 'a' }, words);
  };
  for (const [x, w, t, c] of [[4, 134, 'the box', 'f'], [204, 100, 'the twin', 'e']]) {
    svg.add('rect', { x, y: 4, width: w, height: 114, rx: 10, class: `${c} area plain`, style: 'fill-opacity:.12' });
    svg.add('text', { x: x + w / 2, y: 134, class: `middle ${c === 'e' ? 'e' : ''}` }, t);
  }
  wire(`M28 ${UP}H166V${LOW}H28ZM98 ${UP}V${LOW}`);
  wire(`M226 ${UP}H332V${LOW}H226Z`);
  source(28, MID, '12 V');
  across(66, UP, '3 Ω');
  svg.add('rect', { x: 90, y: MID - 18, width: 16, height: 36, rx: 2, class: 'b bold', style: 'fill:var(--card)' });
  svg.add('text', { x: 111, y: MID + 5, class: 'b' }, '6 Ω');
  const mine = [source(226, MID, ''), across(270, UP, '')];
  const loads = [166, 332].map((x) => {
    const gap = svg.add('path', { d: `M${x} ${UP + 8}V${LOW - 8}`, style: 'stroke:var(--card);stroke-width:8' });
    const box = svg.add('rect', { x: x - 8, y: MID - 18, width: 16, height: 36, rx: 2, class: 'd bold', style: 'fill:var(--card)' });
    const ends = [UP, LOW].map((y) => svg.add('circle', { cx: x, cy: y, r: 4, class: 'f dot' }));
    return { x, gap, box, ends, arrow: svg.arrow('c bold'), text: svg.add('text', { x, y: LOW + 20, class: 'd middle' }) };
  });

  const plot = stage.plot({ svg, x: [0, 12], y: [0, 6], box: [30, 156, 350, 302], xStep: 2, yStep: 1, xSay: (n) => (n === 12 ? '12 V' : n), ySay: (n) => (n === 6 ? '6 A' : n) });
  const hers = plot.curve(() => 0, 'e bold dashed'), line = plot.curve(amps, 'f heavy', 0, open), ray = plot.points([[0, 0]], 'd');
  const name = svg.add('text', { class: 'd' }, 'load'), dot = plot.inside.add('circle', { r: 6, class: 'e dot' });
  const grip = [svg.add('circle', { r: 14, class: 'd halo' }), svg.add('circle', { r: 8, class: 'd grip' })];

  function draw() {
    const r = load(), two = other(), words = r === Infinity ? 'nothing' : r ? `${say(r, 1)} Ω` : 'a wire';
    svg.set(mine[0], {}, `${twin.v} V`);
    svg.set(mine[1], {}, `${twin.r} Ω`);
    loads.forEach((l, k) => {
      svg.show(l.gap, r === Infinity);
      svg.show(l.box, r > 0 && r < Infinity);
      const i = k ? two[1] : amps(v), long = limit(i * 9, 0, 54);
      if (long > 3) l.arrow.to(l.x + 18, MID - long / 2, l.x + 18, MID + long / 2, 9); else l.arrow.show(false);
      svg.set(l.text, {}, words);
    });
    hers.redo((x) => (twin.v - x) / twin.r, 0, twin.v);
    const far = Math.min(12 / Math.max(v, 1e-6), 6 / Math.max(amps(v), 1e-6));
    ray.redo([[0, 0], [v * far, amps(v) * far]]);
    const p = Math.min(far, 1.9), at = [plot.X(v * p), plot.Y(amps(v) * p)];
    svg.set(name, { x: limit(at[0] + 10, 44, 318), y: limit(at[1] + 4, 172, 286) });
    svg.set(dot, { cx: plot.X(two[0]), cy: plot.Y(two[1]) });
    for (const g of grip) svg.set(g, { cx: plot.X(v), cy: plot.Y(amps(v)) });
  }
  stage.drawn(draw);
  stage.numbers(() => { const two = other(); return `Box: [a:${say(v, 1)} V], [c:${say(amps(v), 2)} A] | [e:Twin]: [a:${say(two[0], 1)} V], [c:${say(two[1], 2)} A]`; });
  const put = (x) => { v = snap(limit(x, 0, open), 0.5); };
  stage.handle({
    at: () => [plot.X(v), plot.Y(amps(v))], way: 'sideways', to: (x) => put(plot.xAt(x)),
    axes: [{ label: 'The load, by the voltage that it gets', min: 0, max: round(open), step: 0.5, get: () => v, set: put, say: (n) => `${say(n)} V` }],
  });
  stage.stepper({ label: 'Twin: source', color: 'e', min: 2, max: 12, get: () => twin.v, set: (n) => { twin.v = n; }, say: (n) => `${n} V` });
  stage.stepper({ label: 'Twin: resistor', color: 'e', min: 1, max: 6, get: () => twin.r, set: (n) => { twin.r = n; }, say: (n) => `${n} Ω` });
  const solve = (x) => () => { put(x); stage.update(); };
  const same = () => Math.abs(twin.v - open) < 1e-6 && Math.abs(twin.r - inner) < 1e-6;
  return {
    checks: { open: () => v > open - 0.01, short: () => v === 0, twin: same },
    solve: { open: solve(open), short: solve(0), twin: () => { twin.v = round(open); twin.r = round(inner); stage.update(); } },
  };
});
