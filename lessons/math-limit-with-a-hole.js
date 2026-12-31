// A curve with one point missing. A finger moves along it, and a ruler at the side keeps a mark for each height it has been at:
// the marks from the left pile up below 4, those from the right above it, and none is ever at 4.
visual('math-limit-with-a-hole', (stage) => {
  const HOLE = 2, GOAL = 4, FROM = 1, TO = 3, RULER = 316, HALF = 15;
  /** (x³ − 2x²) / (x − 2): the same as x², but with no value at 2, where it would be 0 divided by 0. */
  const f = (x) => (x === HOLE ? NaN : (x ** 3 - 2 * x * x) / (x - HOLE));
  /** The place of a finger. Close to 2 it goes to 2 itself, or nobody would ever hit it. */
  const near = (x) => (Math.abs(x - HOLE) < 0.015 ? HOLE : limit(round(x), FROM, TO));
  let x = 1.3;
  const seen = new Set([1.3]);

  const svg = stage.svg(360, 290, 'A curve with a hole at x = 2, a point on it, and a ruler with the heights it has been at');
  const plot = stage.plot({ svg, x: [FROM, TO], y: [0, 9], box: [34, 24, 274, 262], xStep: 0.5, yStep: 3, xName: 'x' });
  plot.curve((v) => v * v, 'e bold');
  const drop = svg.add('line', { class: 'dashed' }), beam = svg.add('line', { class: 'dashed' });
  svg.add('rect', { x: RULER - HALF, y: plot.top, width: HALF * 2, height: plot.bottom - plot.top, rx: 4, class: 'grid' });
  const marks = svg.group();
  svg.add('text', { x: RULER, y: 14, class: 'middle' }, 'Heights');
  svg.add('text', { x: RULER + HALF + 5, y: plot.Y(GOAL) + 5, class: 'e strong' }, '4');
  svg.add('circle', { cx: plot.X(HOLE), cy: plot.Y(GOAL), r: 6, class: 'e bold', style: 'fill:var(--card)' });
  const halo = svg.add('circle', { r: 14 }), grip = svg.add('circle', { r: 8 }), none = svg.add('text', { class: 'c strong' }, 'no height');

  const side = () => (x === HOLE ? 'c' : x < HOLE ? 'a' : 'b');
  function draw() {
    const there = x !== HOLE, px = plot.X(x), py = plot.Y(there ? f(x) : GOAL), color = side();
    marks.clear();
    for (const v of seen) {
      const left = v < HOLE;
      marks.add('line', { x1: RULER + (left ? 1 - HALF : 1), x2: RULER + (left ? -1 : HALF - 1), y1: plot.Y(f(v)), y2: plot.Y(f(v)), class: left ? 'a' : 'b' });
    }
    svg.show(beam, there);
    svg.show(none, !there);
    svg.set(none, { x: px + 20, y: py + 22 });
    svg.set(drop, { x1: px, x2: px, y1: py + 8, y2: plot.bottom, class: `${color} dashed` });
    svg.set(beam, { x1: px + 8, x2: RULER - HALF, y1: py, y2: py, class: `${color} dashed` });
    svg.set(halo, { cx: px, cy: py, class: `${color} halo` });
    svg.set(grip, { cx: px, cy: py, class: `${color} grip`, style: there ? null : 'fill:none;stroke:var(--c)' });
  }
  /** Goes to v, with a mark for the heights on the way too, as a quick finger skips some. */
  const go = (v) => {
    const from = x;
    x = near(v);
    const steps = Math.ceil(Math.abs(x - from) / 0.05);
    for (let k = 1; k <= steps; k++) { const w = near(from + (x - from) * k / steps); if (w !== HOLE) seen.add(w); }
  };
  stage.drawn(draw);
  stage.numbers(() => `$x$ = ${say(x)} | ${x === HOLE ? '[c:0 divided by 0: no height]' : `[${side()}:Height] ${is(f(x))}`}`);
  stage.handle({
    at: () => [plot.X(x), plot.Y(x === HOLE ? GOAL : f(x))], to: (px) => go(plot.xAt(px)),
    axes: [{ label: 'x', min: FROM, max: TO, step: 0.01, get: () => x, set: go }],
  });
  const set = (v) => () => { go(v); stage.update(); };
  return {
    checks: { left: () => x < HOLE && f(x) > 3.8, right: () => x > HOLE && f(x) < 4.2, hole: () => x === HOLE },
    solve: { left: set(1.97), right: set(2.03), hole: set(2) },
  };
});
