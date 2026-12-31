// A field of slopes: at each place a short line has the slope that the rule y' = x − y asks for there. A point is put into it,
// and the one curve that follows the lines runs through it. Curves of earlier places stay, to show that no two of them cross.
visual('math-slope-field-drop', (stage) => {
  const slope = (x, y) => x - y;
  /** The solution through (px, py): x − 1 + C · e^(−x). */
  const through = (px, py) => (x) => x - 1 + (py - px + 1) * Math.exp(px - x);
  const Q = [2, 1.5], KEPT = 5;
  let x = -1, y = 1, last = [x, y], old = [];

  const svg = stage.svg(360, 318, 'A plane full of short lines, and a curve that follows them through a point');
  const plot = stage.plot({ svg, x: [-2.5, 4], y: [-2, 3.8], box: [10, 8, 350, 310], xStep: 1, yStep: 1, grid: false, xName: 'x', yName: 'y' });
  const { X, Y } = plot, U = X(1) - X(0), V = Y(0) - Y(1);
  const field = plot.inside.group({ 'stroke-opacity': 0.75 });
  for (let i = -2.5; i <= 4; i += 0.5) {
    for (let j = -2; j <= 3.5; j += 0.5) {
      const m = slope(i, j), k = 9 / Math.hypot(U, m * V);
      field.add('line', { x1: X(i) - U * k, y1: Y(j) + m * V * k, x2: X(i) + U * k, y2: Y(j) - m * V * k });
    }
  }
  const before = Array.from({ length: KEPT }, () => plot.curve(() => 0, 'a dashed'));
  const main = plot.curve(through(x, y), 'a bold');
  svg.add('circle', { cx: X(Q[0]), cy: Y(Q[1]), r: 7, class: 'b dot' });
  svg.add('text', { x: X(Q[0]), y: Y(Q[1]) - 12, class: 'b strong middle' }, 'Q');
  const here = svg.add('line', { class: 'e heavy' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  stage.drawn(() => {
    // Where the point was left before, once it is left at another place.
    if (!stage.held && (last[0] !== x || last[1] !== y)) {
      old = [last, ...old].slice(0, KEPT);
      last = [x, y];
    }
    before.forEach((c, i) => { svg.show(c.e, !!old[i]); if (old[i]) c.redo(through(...old[i])); });
    main.redo(through(x, y));
    const m = slope(x, y), k = 26 / Math.hypot(U, m * V);
    svg.set(here, { x1: X(x) - U * k, y1: Y(y) + m * V * k, x2: X(x) + U * k, y2: Y(y) - m * V * k });
    for (const c of [halo, grip]) svg.set(c, { cx: X(x), cy: Y(y) });
  });
  const bracket = (n) => (n < 0 ? `(${say(n)})` : say(n));
  stage.numbers(() => `[e:Point] (${say(x)}, ${say(y)}) | [e:slope] x − y = ${say(x)} − ${bracket(y)} = ${say(slope(x, y))}`);
  const setX = (v) => { x = limit(snap(v, 0.1), -2, 3.6); }, setY = (v) => { y = limit(snap(v, 0.1), -1.7, 3.5); };
  stage.handle({
    at: () => [X(x), Y(y)], to: (px, py) => { setX(plot.xAt(px)); setY(plot.yAt(py)); },
    axes: [{ label: 'x', min: -2, max: 3.6, step: 0.1, get: () => x, set: setX }, { label: 'y', min: -1.7, max: 3.5, step: 0.1, get: () => y, set: setY }],
  });
  const go = (a, b) => () => { [x, y] = [a, b]; stage.update(); };
  return {
    checks: {
      level: () => Math.abs(slope(x, y)) < 0.01,
      hit: () => x <= 0 && Math.abs(through(x, y)(Q[0]) - Q[1]) < 0.05,
      straight: () => Math.abs(y - x + 1) < 0.01,
    },
    solve: { level: go(1, 1), hit: go(0, 2.7), straight: go(0, -1) },
  };
});
