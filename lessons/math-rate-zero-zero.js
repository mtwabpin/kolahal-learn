// Zero divided by zero: two curves that are both 0 at x = 0. Above, x is pulled there and the heights vanish. Below, a lens that
// magnifies as much as x is close, so that the same two heights stay to be seen.
visual('math-rate-zero-zero', (stage) => {
  const W = 360, H = 326, MIDDLE = 190, WIDE = 118, HIGH = 23, LENS = 242;
  const PAIRS = [
    { f: (x) => Math.sin(2 * x), g: (x) => Math.exp(x) - 1, slopes: [2, 1], name: '$\\frac{\\sin 2x}{e^x - 1}$' },
    { f: (x) => 1 - Math.cos(x), g: (x) => x * x, slopes: [0, 0], name: '$\\frac{1 - \\cos x}{x^2}$' },
  ];
  let which = 0, x = 0.8;
  const pair = () => PAIRS[which];

  const svg = stage.svg(W, H, 'Two curves that cross at zero, and under them the place around zero seen through a lens');
  const plot = stage.plot({ svg, x: [-1.3, 1.3], y: [-1, 1.8], box: [34, 8, 346, 134], xStep: 0.5, yStep: 1, xName: 'x' });
  const curves = { f: plot.curve(() => 0, 'a bold'), g: plot.curve(() => 0, 'b bold') };
  const tall = { f: svg.add('line', { class: 'a heavy' }), g: svg.add('line', { class: 'b heavy' }) };
  svg.add('rect', { x: 34, y: 166, width: 312, height: 152, rx: 14, class: 'grid' });
  svg.add('line', { x1: 34, x2: 346, y1: LENS, y2: LENS, class: 'axis' });
  svg.add('line', { x1: MIDDLE, x2: MIDDLE, y1: 166, y2: 318, class: 'axis' });
  const clip = svg.add('clipPath', { id: 'lens-of-zero' });
  clip.append(svg.add('rect', { x: 34, y: 166, width: 312, height: 152, rx: 14 }));
  const inside = svg.group({ 'clip-path': 'url(#lens-of-zero)' });
  const near = { f: inside.add('path', { class: 'a bold' }), g: inside.add('path', { class: 'b bold' }) }, close = { f: svg.add('line', { class: 'a heavy' }), g: svg.add('line', { class: 'b heavy' }) };
  const names = { f: svg.add('text', { class: 'a strong middle' }, 'f'), g: svg.add('text', { class: 'b strong middle' }, 'g') };
  const mark = svg.add('text', { class: 'strong middle' }, 'x'), zoom = svg.add('text', { x: 44, y: 184 });
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];

  /** The height in the lens at [u], where 1 is as far from 0 as x. At x = 0 only the tangents are left. */
  const seen = (k, u) => (x === 0 ? pair().slopes[k === 'f' ? 0 : 1] * u : pair()[k](u * Math.abs(x)) / Math.abs(x));
  function draw() {
    const side = x < 0 ? -1 : 1, px = plot.X(x);
    for (const k of ['f', 'g']) {
      const shift = k === 'f' ? -3 : 3;
      curves[k].redo(pair()[k]);
      svg.set(tall[k], { x1: px + shift, x2: px + shift, y1: plot.Y(0), y2: plot.Y(pair()[k](x)) });
      svg.set(near[k], { d: Array.from({ length: 41 }, (_, i) => (i - 20) / 15).map((u, i) => `${i ? 'L' : 'M'}${(MIDDLE + u * WIDE).toFixed(1)} ${(LENS - seen(k, u) * HIGH).toFixed(1)}`).join('') });
      const h = seen(k, side), cx = MIDDLE + side * WIDE + shift;
      svg.show(close[k], x !== 0);
      svg.set(close[k], { x1: cx, x2: cx, y1: LENS, y2: LENS - h * HIGH });
      // The name at the outer end of its curve; where the two are close together, one goes over and the other under them.
      const end = MIDDLE + side * WIDE * 1.2, other = seen(k === 'f' ? 'g' : 'f', side * 1.2), own = seen(k, side * 1.2), up = own > other || (own === other && k === 'f');
      svg.set(names[k], { x: end, y: limit(LENS - own * HIGH + (up ? -9 : 19), 177, 316) });
    }
    svg.show(mark, x !== 0);
    svg.set(mark, { x: MIDDLE + side * WIDE, y: LENS + (seen('f', side) < 0 ? -10 : 18) });
    svg.set(zoom, {}, x === 0 ? 'only the tangents' : `magnified ${say(1 / Math.abs(x), 1)} times`);
    for (const g of grip) svg.set(g, { cx: px, cy: plot.Y(0) });
  }
  stage.drawn(draw);
  stage.numbers(() => `x ${is(x)} | [a:f] ${is(pair().f(x), 4)} | [b:g] ${is(pair().g(x), 4)} | f ÷ g ${x === 0 ? 'has no value' : is(pair().f(x) / pair().g(x), 3)}`);
  const set = (v) => { x = limit(snap(v, 0.02), -1, 1) || 0; };
  stage.handle({ at: () => [plot.X(x), plot.Y(0)], to: (px) => set(plot.xAt(px)), way: 'sideways', axes: [{ label: 'x', min: -1, max: 1, step: 0.02, get: () => x, set }] });
  stage.choice({ label: 'Fraction', options: PAIRS.map((p) => p.name), get: () => which, set: (i) => { which = i; } });
  const go = (i, v) => () => { which = i; set(v); stage.update(); };
  return {
    checks: { close: () => which === 0 && x !== 0 && Math.abs(x) < 0.09, zero: () => which === 0 && x === 0, flat: () => which === 1 && x !== 0 && Math.abs(x) < 0.09 },
    solve: { close: go(0, 0.04), zero: go(0, 0), flat: go(1, 0.04) },
  };
});
