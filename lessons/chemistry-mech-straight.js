// Measured concentrations, and a scale for them that a finger bends: with the order n each value c is drawn as c^(1−n), for n = 1 as its logarithm. The
// first and the last point stay where they are, so the finger pulls the line between them straight.
visual('chemistry-mech-straight', (stage) => {
  const RUNS = [
    { times: [0, 600, 1200, 1800, 2400, 3000, 3600], values: [36.5, 27.4, 20.6, 15.7, 11.7, 8.6, 6.4], to: 3600, mark: 1200, order: 1 },
    { times: [0, 1600, 3200, 4800, 6200], values: [10, 5.04, 3.37, 2.53, 2.08], to: 6200, mark: 1600, order: 2 },
    // From the law that was measured: 2.8 mmol/L at the start, and 0.0013 less each second.
    { times: [0, 240, 480, 720, 960, 1200, 1440, 1680], values: [0, 240, 480, 720, 960, 1200, 1440, 1680].map((t) => 2.8 - 0.0013 * t), to: 1680, mark: 480, order: 0 },
  ];
  let which = 0, n = 0;
  const run = () => RUNS[which], first = () => run().values[0], last = () => run().values.at(-1);
  const bend = (c, k) => (Math.abs(k - 1) < 1e-4 ? Math.log(c) : (c ** (1 - k) - 1) / (1 - k));
  /** The height of a concentration in the drawing: 1 for the first one, 0 for the last. */
  const height = (c, k = n) => (bend(c, k) - bend(last(), k)) / (bend(first(), k) - bend(last(), k));
  /** When the concentration was c, by the law with the order of this reaction. */
  const when = (c) => { const k = run().order; return run().to * (1 - (bend(c, k) - bend(last(), k)) / (bend(first(), k) - bend(last(), k))); };
  const W = 360, H = 306, LEFT = 58, RIGHT = 344, TOP = 22, BOTTOM = 226;
  const svg = stage.svg(W, H, 'Measured points of a concentration that falls, on a scale that can be bent, and the times in which it halves');
  const X = (t) => LEFT + t / run().to * (RIGHT - LEFT), Y = (h) => BOTTOM - h * (BOTTOM - TOP);
  const back = svg.group(), straight = svg.add('line', { class: 'f dashed' }), curve = svg.add('path', { class: 'a bold', style: 'fill:none' }), dots = svg.group();
  const halo = svg.add('circle', { r: 16, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });
  // The middle point is the one to pull.
  const mid = () => (run().times.length - 1) >> 1, place = () => [X(run().times[mid()]), Y(height(run().values[mid()]))];
  function draw() {
    back.clear(); dots.clear();
    back.add('path', { d: `M${LEFT} ${TOP - 8}V${BOTTOM}H${RIGHT}`, class: 'axis', style: 'fill:none' });
    for (let t = 0; t <= run().to; t += run().mark) back.add('text', { x: X(t), y: BOTTOM + 18, class: 'middle' }, t === 0 ? '0 s' : t);
    // The scale itself: equal steps of concentration, which bend with it.
    for (let k = 1; k <= 9; k++) { const c = first() * k / 10; if (c > last()) back.add('line', { x1: LEFT - 7, x2: RIGHT, y1: Y(height(c)), y2: Y(height(c)), class: 'grid' }); }
    back.add('text', { x: LEFT - 11, y: TOP + 5, class: 'end' }, say(first(), 1)); back.add('text', { x: LEFT - 11, y: BOTTOM + 4, class: 'end' }, say(last(), 1));
    back.add('text', { x: LEFT + 8, y: 9 }, 'concentration, mmol/L');
    svg.set(straight, { x1: LEFT, y1: TOP, x2: RIGHT, y2: BOTTOM });
    let d = '';
    for (let k = 0; k <= 40; k++) { const c = first() * (last() / first()) ** (k / 40); d += `${k ? 'L' : 'M'}${X(when(c)).toFixed(1)} ${Y(height(c)).toFixed(1)}`; }
    svg.set(curve, { d });
    run().times.forEach((t, i) => { if (i !== mid()) dots.add('circle', { cx: X(t), cy: Y(height(run().values[i])), r: 5, class: 'a dot' }); });
    const [x, y] = place();
    svg.set(halo, { cx: x, cy: y }); svg.set(grip, { cx: x, cy: y });
    // How long each halving takes, as lengths under the axis.
    let from = 0;
    for (let c = first() / 2, k = 0; c >= last() * 0.999; c /= 2, k++) {
      const t = when(c);
      dots.add('rect', { x: X(from) + 1, y: BOTTOM + 30, width: X(t) - X(from) - 2, height: 22, rx: 4, class: 'b area bold' });
      dots.add('text', { x: (X(from) + X(t)) / 2, y: BOTTOM + 46, class: 'middle' }, `${Math.round((t - from) / 10) * 10} s`);
      from = t;
    }
    dots.add('text', { x: LEFT, y: BOTTOM + 70 }, 'time for each halving');
  }
  const close = () => Math.abs(n - run().order) < 0.07;
  /** The order for which the middle point is at this height. The higher the order, the lower it lies, so halving the range finds it. */
  function pull(h) {
    let [a, b] = [-0.5, 2.8];
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (height(run().values[mid()], m) > h) b = m; else a = m; }
    n = (a + b) / 2;
    for (const whole of [0, 1, 2]) if (Math.abs(n - whole) < 0.09) n = whole;
  }
  stage.drawn(draw);
  stage.numbers(() => `order of the scale: [e:n ${is(n, 1)}] | ${close() ? '**straight**' : 'bent'}`);
  stage.handle({
    at: place, way: 'upright', to: (x, y) => pull((BOTTOM - y) / (BOTTOM - TOP)),
    axes: [{ label: 'Order of the scale', min: -0.5, max: 2.8, step: 0.1, get: () => n, set: (v) => { n = v; for (const whole of [0, 1, 2]) if (Math.abs(n - whole) < 0.04) n = whole; }, say: (v) => say(v, 1) }],
  });
  stage.choice({ label: 'Reaction', options: ['$\\text{N}_2\\text{O}_5$', '$\\text{C}_4\\text{H}_6$', '$\\text{NH}_3$'], get: () => which, set: (i) => { which = i; } });
  const good = (i) => () => !stage.held && which === i && close(), go = (i) => () => { which = i; n = RUNS[i].order; stage.update(); };
  return {
    checks: { first: good(0), second: good(1), zero: good(2) }, solve: { first: go(0), second: go(1), zero: go(2) },
    film: { second: async (film) => { await film.set(1, 1); await film.set(0, 2); }, zero: async (film) => { await film.set(1, 2); await film.set(0, 0); } },
  };
});
