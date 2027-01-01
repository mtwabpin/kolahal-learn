// ln as an area: two edges cut a piece out of the area under 1/x. Small boxes of 0.1 behind it are there to be counted.
visual('math-growth-ln-area', (stage) => {
  const LOW = 0.12; // how high the left edge is held, so that the two points are never on each other
  let left = 1, right = 2;
  const catches = (v, list) => list.find((t) => Math.abs(v - t) < 0.06) ?? v;
  const a = () => catches(left, [1, 2, 3, 4, 5]), b = () => catches(right, [Math.E, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const area = () => Math.log(b() / a()), f = (x) => 1 / x;

  const svg = stage.svg(360, 290, 'The curve of 1 divided by x, and the area under it between two edges');
  const plot = stage.plot({ svg, x: [0, 9.3], y: [0, 1.2], box: [32, 12, 348, 262], xStep: 1, yStep: 0.2, grid: false });
  let boxes = '';
  for (let x = 0.5; x < 9.3; x += 0.5) boxes += `M${plot.X(x)} ${plot.top}V${plot.bottom}`;
  for (let y = 0.2; y < 1.3; y += 0.2) boxes += `M${plot.left} ${plot.Y(y)}H${plot.right}`;
  const piece = plot.area(f, 1, 2, 'd area plain');
  plot.inside.add('path', { d: boxes, class: 'grid' });
  plot.area(f, 1, 2, 'dashed bold').e.setAttribute('style', 'stroke:var(--text);stroke-opacity:.6');
  plot.curve(f, 'e bold', 0.8, 9.3);
  const edges = ['a', 'c'].map((c) => svg.add('line', { class: `${c} bold` }));
  // One box, to say how much it is.
  svg.add('rect', { x: plot.X(6), y: plot.Y(1), width: plot.X(0.5) - plot.X(0), height: plot.Y(0) - plot.Y(0.2), class: 'd area' });
  svg.add('text', { x: plot.X(6.7), y: plot.Y(0.9) + 5 }, 'area 0.1');
  const words = svg.add('text', { class: 'd strong middle' });
  const grips = ['a', 'c'].map((c) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g.root; });
  const places = () => [[plot.X(a()), plot.Y(LOW)], [plot.X(b()), plot.Y(f(b()))]];
  stage.drawn(() => {
    piece.redo(f, a(), b());
    [a(), b()].forEach((x, i) => {
      svg.set(edges[i], { x1: plot.X(x), x2: plot.X(x), y1: plot.bottom, y2: plot.Y(f(x)) });
      svg.set(grips[i], { transform: `translate(${places()[i].map((v) => round(v, 1)).join(' ')})` });
    });
    // Above the curve, over the middle of the piece.
    const m = Math.sqrt(a() * b());
    svg.set(words, { x: plot.X(m) + 30, y: plot.Y(f(m)) - 16 }, say(area()));
  });
  stage.numbers(() => `from [a:${say(a())}] to [c:${say(b())}] | [d:area ${is(area())}] | about ${say(area() * 10, 0)} boxes`);
  const setA = (v) => { left = limit(v, 1, right - 0.5); }, setB = (v) => { right = limit(v, left + 0.5, 9); };
  stage.handle({ at: () => places()[0], to: (x) => setA(limit(plot.xAt(x), 1, 5)), way: 'sideways', axes: [{ label: 'The left edge', min: 1, max: 5, step: 0.1, get: () => left, set: setA, say: () => say(a()) }] });
  stage.handle({ at: () => places()[1], to: (x) => setB(plot.xAt(x)), way: 'sideways', axes: [{ label: 'The right edge', min: 1.5, max: 9, step: 0.1, get: () => right, set: setB, say: () => `${say(b())}, area ${say(area())}` }] });
  const set = (x, y) => () => { [left, right] = [x, y]; stage.update(); };
  return {
    checks: { one: () => a() === 1 && b() === Math.E, same: () => a() === 2 && b() === 4, eight: () => a() === 1 && b() === 8 },
    solve: { one: set(1, 2.7), same: set(2, 4), eight: set(1, 8) },
  };
});
