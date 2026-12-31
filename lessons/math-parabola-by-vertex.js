// A parabola pulled at its vertex and at a point 2 to the side of it: the vertex carries the whole curve along, and the
// other point opens it, closes it or turns it over. A dashed curve is there to be covered.
visual('math-parabola-by-vertex', (stage) => {
  const SIDE = 2, WIDE = 3, HIGH = 4, OPEN = 1.5, TARGETS = [{ a: 1, h: 2, k: -3 }, { a: -0.5, h: -3, k: 4 }];
  let a = 1, h = 0, k = 0;
  const on = (t) => a === t.a && h === t.h && k === t.k;
  let shown = 0; // which of them is dashed

  const svg = stage.svg(360, 306, 'A parabola with two points to pull: its vertex and a point 2 to the right of it');
  const plot = stage.plot({ svg, x: [-6, 6], y: [-10, 10], box: [16, 8, 344, 298], xStep: 2, yStep: 5, xName: 'x', yName: 'y' });
  const target = plot.curve(() => 0, 'f bold dashed'), middle = plot.inside.add('line', { y1: plot.top, y2: plot.bottom, class: 'b dashed' });
  const curve = plot.curve(() => 0, 'e bold');
  const across = svg.add('line', { class: 'f bold' }), up = svg.add('line', { class: 'a bold' });
  const two = svg.add('text', { class: 'middle' }, SIDE), four = svg.add('text', { class: 'a strong' }, '4a');
  const point = (color) => { const g = svg.group(); g.add('circle', { r: 14, class: `${color} halo` }); g.add('circle', { r: 8, class: `${color} grip` }); return g; };
  const vertex = point('d'), side = point('a');

  stage.drawn(() => {
    const t = TARGETS[Math.min(shown, 1)], x = plot.X(h), y = plot.Y(k), px = plot.X(h + SIDE), py = plot.Y(k + a * SIDE ** 2);
    svg.show(target.e, shown < TARGETS.length);
    target.redo((v) => t.a * (v - t.h) ** 2 + t.k);
    curve.redo((v) => a * (v - h) ** 2 + k);
    svg.set(middle, { x1: x, x2: x });
    svg.set(across, { x1: x, x2: px, y1: y, y2: y });
    svg.set(up, { x1: px, x2: px, y1: y, y2: py });
    svg.set(two, { x: (x + px) / 2 + 2, y: a < 0 ? y - 7 : y + 17 });
    // It makes room for the numbers of the axes: those of x are 1 to the right of an odd place, those of y left of the axis.
    const at = (y + py) / 2, taken = [];
    if (h === WIDE) taken.push([plot.Y(0), 27]); // the name of the axis is there too
    else if (h % 2) taken.push([plot.Y(0) + 11, 15]);
    if (h + SIDE === -1) taken.push([plot.Y(-5), 15], [plot.Y(5), 15]);
    const [number, room] = taken.find(([n, r]) => Math.abs(at - n) < r) ?? [at, 0];
    svg.set(four, { x: px + 17, y: number + (at < number ? -room : room) + 5 });
    svg.show(four, Math.abs(a) >= 0.5);
    svg.set(vertex.root, { transform: `translate(${x} ${y})` });
    svg.set(side.root, { transform: `translate(${px} ${py})` });
  });

  /** A number with its sign, for a sum: "+ 3", or nothing for 0. */
  const plus = (n, after = '') => (n ? `${n < 0 ? '-' : '+'} ${after && Math.abs(n) === 1 ? '' : Math.abs(round(n))}${after}` : '');
  const first = (n) => (n === 1 ? '' : n === -1 ? '-' : round(n));
  stage.numbers(() => {
    if (!a) return `$a = 0$: a straight line, $y = ${k}$`;
    const square = h ? `(x ${h > 0 ? '-' : '+'} \\b{${Math.abs(h)}})^2` : 'x^2', b = -2 * a * h, c = a * h * h + k;
    const start = `$y = \\a{${first(a)}}${square} ${k ? `${k < 0 ? '-' : '+'} \\d{${Math.abs(k)}}` : ''}$`;
    // Without a move to the side both forms are the same.
    return !h ? start : `${start} | $y = ${first(a)}x^2 ${plus(b, 'x')} ${plus(c)}$`;
  });
  const setH = (v) => { h = limit(Math.round(v), -WIDE, WIDE); }, setK = (v) => { k = limit(Math.round(v), -HIGH, HIGH); };
  const setA = (v) => { a = limit(snap(v, 0.25), -OPEN, OPEN); };
  stage.handle({
    at: () => [plot.X(h), plot.Y(k)], to: (x, y) => { setH(plot.xAt(x)); setK(plot.yAt(y)); },
    axes: [{ label: 'Vertex, sideways', min: -WIDE, max: WIDE, step: 1, get: () => h, set: setH }, { label: 'Vertex, up and down', min: -HIGH, max: HIGH, step: 1, get: () => k, set: setK }],
  });
  stage.handle({
    at: () => [plot.X(h + SIDE), plot.Y(k + a * SIDE ** 2)], to: (x, y) => setA((plot.yAt(y) - k) / SIDE ** 2), way: 'upright',
    axes: [{ label: 'a', min: -OPEN, max: OPEN, step: 0.25, get: () => a, set: setA }],
  });
  // The checks of a task are first asked when it is read: then its own dashed curve is shown, or none.
  const show = (n) => { if (shown !== n) { shown = n; stage.draw(); } };
  const set = (t) => () => { ({ a, h, k } = t); stage.update(); };
  return {
    checks: { first: () => on(TARGETS[0]), second: () => { show(1); return on(TARGETS[1]); }, even: () => { show(2); return h === 0 && a !== 0; } },
    solve: { first: set(TARGETS[0]), second: set(TARGETS[1]), even: set({ a: -0.5, h: 0, k: 4 }) },
  };
});
