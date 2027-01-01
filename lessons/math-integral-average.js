// The average of a curve: a heap of sand between two walls, and the level it would have if it were raked flat.
visual('math-integral-average', (stage) => {
  const W = 360, H = 290, sand = (x) => x * (6 - x), LEAST = 2.5;
  const inside = (b) => 3 * b * b - b ** 3 / 3, mean = (b) => inside(b) / b;
  let wall = 6, level = 4.5;
  /** How much of the heap is over the level, and how much room is under it. */
  function shares() {
    let over = 0, room = 0;
    const count = 2000, w = wall / count;
    for (let i = 0; i < count; i++) { const d = sand((i + 0.5) * w) - level; if (d > 0) over += d * w; else room -= d * w; }
    return { over, room };
  }
  const even = () => Math.abs(level - mean(wall)) < 1e-9;

  const svg = stage.svg(W, H, 'A heap of sand between two walls, and a level line through it');
  const plot = stage.plot({ svg, x: [0, 6], y: [0, 10], box: [34, 12, 334, 262], xStep: 1, yStep: 2 });
  const rest = plot.area(sand, 0, 6, 'f area plain'), over = plot.area(sand, 0, 6, 'b solid plain'), room = plot.inside.add('path', { class: 'c area plain' });
  const line = plot.inside.add('line', { class: 'd heavy' });
  plot.curve(sand, 'f dashed');
  const heap = plot.curve(sand, 'e bold');
  const side = svg.add('line', { class: 'bold', style: 'stroke:var(--text)' });
  svg.add('line', { x1: plot.X(0), x2: plot.X(0), y1: 12, y2: 262, class: 'bold', style: 'stroke:var(--text)' });
  const grips = ['d', 'e'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  const places = [() => [plot.X(wall), plot.Y(level)], () => [plot.X(wall), plot.Y(0)]];
  function draw() {
    const { X, Y } = plot, xs = Array.from({ length: 61 }, (_, i) => wall * i / 60);
    const strip = (f, g) => `M${xs.map((x) => `${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`).join('L')}L${[...xs].reverse().map((x) => `${X(x).toFixed(1)} ${Y(g(x)).toFixed(1)}`).join('L')}Z`;
    rest.redo((x) => Math.min(sand(x), level), 0, wall);
    svg.set(over.e, { d: strip((x) => Math.max(sand(x), level), () => level), style: 'fill-opacity:.55' });
    svg.set(room, { d: strip(() => level, (x) => Math.min(sand(x), level)) });
    heap.redo(sand, 0, wall);
    svg.set(line, { x1: X(0), x2: X(wall), y1: Y(level), y2: Y(level) });
    svg.set(side, { x1: X(wall), x2: X(wall), y1: 12, y2: 262 });
    places.forEach((at, i) => { const [cx, cy] = at(); for (const g of grips[i]) svg.set(g, { cx, cy }); });
  }
  stage.drawn(draw);
  stage.numbers(() => { const s = shares(); return `[d:level] ${is(level)} | [b:over it] ${is(s.over, 1)} | [c:gaps] ${is(s.room, 1)}${even() ? ' | **even**' : ''}`; });
  const setLevel = (v) => {
    level = limit(snap(v, 0.25), LEAST, 9);
    // Held fast where both are equal, also when that isn't a round number.
    if (Math.abs(v - mean(wall)) < 0.13) level = mean(wall);
  };
  const setWall = (v) => { wall = limit(snap(v, 0.25), 1.5, 6); };
  stage.handle({ at: places[0], to: (_, y) => setLevel(plot.yAt(y)), way: 'upright', axes: [{ label: 'Level', min: LEAST, max: 9, step: 0.25, get: () => level, set: setLevel }] });
  stage.handle({ at: places[1], to: (x) => setWall(plot.xAt(x)), way: 'sideways', axes: [{ label: 'Place of the right wall', min: 1.5, max: 6, step: 0.25, get: () => wall, set: setWall }] });
  const go = (w, l) => () => { setWall(w); setLevel(l); stage.update(); };
  return {
    checks: { level: () => wall === 6 && even(), half: () => wall === 3 && even(), most: () => wall === 4.5 && even() },
    solve: { level: go(6, 6), half: go(3, 6), most: go(4.5, 6.75) },
  };
});
