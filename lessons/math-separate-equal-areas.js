// Separating the variables in dy/dx = x/y: y dy = x dx says that two areas are equal. The one under the x axis belongs to the way
// that x has gone, the one left of the y axis to the way that y has gone. Where they are equal, the point is on the curve.
visual('math-separate-equal-areas', (stage) => {
  const U = 28, OX = 176, OY = 176, FROM = 3, MOST = [5, 6], STEP = 0.4; // all three pictures have the same unit, so that the eye can compare the areas
  const under = (x) => x * x / 2, beside = (y) => (y * y - FROM * FROM) / 2, curve = (x) => Math.sqrt(FROM * FROM + x * x);
  let x = 2, y = 5, found = [];
  const X = (v) => OX + v * U, Y = (v) => OY - v * U;
  const same = () => x >= 0.5 && Math.abs(under(x) - beside(y)) < 1e-6;
  const path = (...list) => list.map(([a, b], i) => `${i ? 'L' : 'M'}${round(X(a))} ${round(Y(b))}`).join('');

  const svg = stage.svg(360, 326, 'A point over an x axis, with an area below the axis and another one left of the y axis');
  for (let v = 1; v <= 6; v++) {
    if (v < 6) svg.add('path', { d: path([v, 0], [v, 6]), class: 'grid' });
    svg.add('path', { d: path([0, v], [5.6, v]), class: 'grid' });
  }
  const low = svg.add('path', { class: 'a area' }), side = svg.add('path', { class: 'b area' });
  const slims = ['a', 'b'].map((c) => svg.add('path', { class: `${c} solid plain`, style: 'fill-opacity:.7' }));
  // The heights over the two axes: x under one, y beside the other.
  svg.add('path', { d: path([0, 0], [5.2, -5.2]), class: 'a' });
  svg.add('path', { d: path([0, 0], [-6, 6]), class: 'b' });
  svg.add('path', { d: path([0, 0], [5.8, 0]), class: 'axis' });
  svg.add('path', { d: path([0, 0], [0, 6.1]), class: 'axis' });
  svg.add('text', { x: X(5.9), y: Y(0) + 5, class: 'a strong' }, 'x');
  svg.add('text', { x: X(0) + 7, y: 18, class: 'b strong' }, 'y');
  const drawn = svg.add('path', { class: 'e bold', d: path(...Array.from({ length: 51 }, (_, i) => [i / 10, curve(i / 10)])) });
  const lines = svg.add('path', { class: 'f dashed' }), marks = svg.group(), slope = svg.add('line', { class: 'e heavy' });
  svg.add('circle', { cx: X(0), cy: Y(FROM), r: 5, class: 'e dot' });
  svg.add('text', { x: X(0) + 8, y: Y(FROM) + 17 }, 'start: 3');
  const sizes = ['a', 'b'].map((c) => svg.add('text', { class: `${c} strong` }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const whole = () => found.length >= 3;

  stage.drawn(() => {
    // A place that fits leaves a mark, if none is near it.
    if (same() && !found.some((v) => Math.abs(v - x) < 0.75)) found.push(x);
    svg.set(low, { d: `${path([0, 0], [x, 0], [x, -x])}Z` });
    svg.set(side, { d: `${path([0, FROM], [-FROM, FROM], [-y, y], [0, y])}Z` });
    // The last step along the curve: its two strips are exactly equal.
    const dx = Math.min(STEP, x), dy = y - curve(x - dx);
    svg.set(slims[0], { d: `${path([x - dx, 0], [x, 0], [x, -x], [x - dx, dx - x])}Z` });
    svg.set(slims[1], { d: `${path([0, y - dy], [dy - y, y - dy], [-y, y], [0, y])}Z` });
    svg.show(slims[0], same());
    svg.show(slims[1], same());
    svg.set(lines, { d: path([x, 0], [x, y], [0, y]) });
    const k = 0.75 / Math.hypot(1, x / y);
    svg.set(slope, { x1: X(x - k), y1: Y(y - k * x / y), x2: X(x + k), y2: Y(y + k * x / y) });
    marks.clear();
    for (const v of found) marks.add('circle', { cx: X(v), cy: Y(curve(v)), r: 5, class: 'e dot' });
    svg.show(drawn, whole());
    svg.set(sizes[0], { x: X(0) + 6, y: Y(-4.4) }, `area ${is(under(x))}`);
    svg.set(sizes[1], { x: X(-6) + 4, y: Y(0.9) }, `area ${is(beside(y))}`);
    for (const c of [halo, grip]) svg.set(c, { cx: X(x), cy: Y(y) });
  });
  stage.numbers(() => `[a:x] ${is(x)} | [b:y] ${is(y)} | ${same() ? 'the areas are equal' : under(x) > beside(y) ? '[a:x area] is larger' : '[b:y area] is larger'}`);
  const setX = (v) => { x = limit(snap(v, 0.1), 0.5, MOST[0]); };
  // Near the curve it goes onto it, as a finger can't hit a height like 3.61.
  const setY = (v) => { const c = curve(x); y = Math.abs(v - c) < 0.13 ? c : limit(snap(v, 0.1), FROM, MOST[1]); };
  stage.handle({
    at: () => [X(x), Y(y)], to: (px, py) => { setX((px - OX) / U); setY((OY - py) / U); },
    axes: [{ label: 'x', min: 0.5, max: MOST[0], step: 0.1, get: () => x, set: (v) => { setX(v); } }, { label: 'y', min: FROM, max: MOST[1], step: 0.1, get: () => y, set: setY }],
  });
  const put = (v) => { x = v; y = curve(v); stage.update(); };
  return {
    checks: { four: () => same() && Math.abs(x - 4) < 0.01, more: whole },
    solve: { four: () => put(4), more: () => { put(1.5); put(2.8); } },
    film: { more: async (film) => { for (const v of [1.5, 2.8]) await film.set(0, v, curve(v)); } },
  };
});
