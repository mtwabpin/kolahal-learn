// A box, 2δ wide and 2ε high, with its middle on a curve. The curve has to leave it at the sides, never through the top or the bottom. A finger carries it along the curve.
// The bar under the axis says for each place whether the box would fit there: green where it does, red where it doesn't.
visual('math-epsilon-box', (stage) => {
  const E_ = 0.5, FAR = 4, HIGH = 4.4, LEAST = 0.05; // with a smaller δ, no place that can be reached on 1/x is too steep
  const CURVES = [{ f: Math.sqrt, from: 0 }, { f: (x) => 1 / x, from: 0.25 }];
  let which = 0, d = 0.9, c = 2.4;
  const f = (x) => CURVES[which].f(x);
  /** Both curves go one way only, and change most at the left edge of the box. Left of 0 (or at 0 for 1/x) there is no curve. */
  const fits = (at) => {
    if (which && at - d <= 0) return false; // 1/x is as high as you like in there
    if (at - d < -1e-9 && f(at) >= E_ - 1e-9) return false; // the root of 0 is inside the box, not at its edge
    return Math.abs(f(Math.max(0, at - d)) - f(at)) <= E_ + 1e-9 && Math.abs(f(at + d) - f(at)) <= E_ + 1e-9;
  };
  const everywhere = () => which === 0 && d <= E_ * E_ + 1e-9; // the square root is worst at 0: √δ ≤ ε

  const svg = stage.svg(360, 292, 'A curve with a box around one of its points, and a bar that says where the box fits');
  const plot = stage.plot({ svg, x: [0, FAR], y: [0, HIGH], box: [30, 10, 346, 232], xStep: 1, yStep: 1, grid: false });
  const under = plot.inside.group(), box = under.add('rect', { class: 'area plain' }), tops = under.add('path', { class: 'b bold' }), sides = under.add('path', { class: 'a bold' });
  const whole = plot.inside.add('path', { class: 'f bold' }), good = plot.inside.add('path', { class: 'd heavy' }), bad = plot.inside.add('path', { class: 'c heavy' });
  const bars = ['d', 'c'].map((k) => svg.add('path', { class: k, style: 'stroke-width:8;stroke-linecap:butt' }));
  svg.add('text', { x: 346, y: 284, class: 'end' }, 'where the box fits, and where not');
  const mark = svg.add('path', { style: 'stroke:var(--text);stroke-width:2.5' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const line = (from, to) => { let s = ''; for (let k = 0; k <= 120; k++) { const u = k / 120, x = from + (to - from) * u * u; s += `${k ? 'L' : 'M'}${plot.X(x).toFixed(1)} ${plot.Y(Math.min(f(x), 99)).toFixed(1)}`; } return s; };
  stage.drawn(() => {
    const { X, Y } = plot, y = f(c), l = X(c - d), r = X(c + d), t = Y(y + E_), b = Y(y - E_), low = which ? 0.05 : 0;
    under.set(box, { x: l, y: t, width: r - l, height: b - t });
    under.set(tops, { d: `M${l} ${t}H${r}M${l} ${b}H${r}` });
    under.set(sides, { d: `M${l} ${t}V${b}M${r} ${t}V${b}` });
    svg.set(whole, { d: line(low, FAR) });
    const parts = ['', ''], from = Math.max(low, c - d), to = Math.min(FAR, c + d);
    for (let k = 0; k < 90; k++) {
      const [p, q] = [k, k + 1].map((i) => from + (to - from) * i / 90), out = Math.abs(f((p + q) / 2) - y) > E_;
      parts[out ? 1 : 0] += `M${X(p).toFixed(1)} ${Y(f(p)).toFixed(1)}L${X(q).toFixed(1)} ${Y(f(q)).toFixed(1)}`;
    }
    svg.set(good, { d: parts[0] });
    svg.set(bad, { d: parts[1] });
    const two = ['', ''], N = 316;
    for (let k = 0; k < N; k++) two[fits(FAR * (k + 0.5) / N) ? 0 : 1] += `M${X(FAR * k / N).toFixed(1)} 262h1.1`;
    bars.forEach((p, i) => svg.set(p, { d: two[i] }));
    svg.set(mark, { d: `M${X(c)} 255v14` });
    for (const g of [halo, grip]) svg.set(g, { cx: X(c), cy: Y(y) });
  });
  stage.numbers(() => `middle at ${say(c)} | ${fits(c) ? '[d:The box fits here]' : '[c:The curve runs out of the box]'}`);
  const put = (v) => { c = limit(round(v), CURVES[which].from, FAR); };
  /** The place on the curve that is nearest to the finger. */
  const near = (x, y) => { let best = c, least = Infinity; for (let v = CURVES[which].from; v <= FAR + 1e-9; v += 0.01) { const l = Math.hypot(plot.X(v) - x, plot.Y(f(v)) - y); if (l < least) [best, least] = [v, l]; } put(best); };
  stage.choice({ label: 'The curve', options: ['$y = \\sqrt{x}$', '$y = \\frac{1}{x}$'], get: () => which, set: (i) => { which = i; put(c); } });
  stage.handle({ at: () => [plot.X(c), plot.Y(f(c))], to: near, axes: [{ label: 'The middle of the box', min: 0, max: FAR, step: 0.01, get: () => c, set: put, say: (v) => `${say(v)}, the box ${fits(v) ? 'fits' : 'doesn\'t fit'}` }] });
  stage.slider({ letter: 'δ', label: 'half the width', color: 'a', min: LEAST, max: 1, step: 0.01, get: () => d, set: (v) => { d = round(v); } });
  const go = (...v) => () => { [which, d, c] = v; stage.update(); };
  return {
    checks: { out: () => !stage.held && !which && !fits(c), all: () => !stage.held && everywhere(), never: () => !stage.held && which === 1 && d <= 0.1 && !fits(c) },
    solve: { out: go(0, 0.9, 0.1), all: go(0, 0.2, 0.1), never: go(1, 0.08, 0.3) },
    film: { never: async (film) => { await film.set(0, 1); await film.set(2, 0.08); await film.set(1, 0.3); await film.wait(0.4); } },
  };
});
