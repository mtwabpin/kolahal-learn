// A sail is moved, and each of its corners makes the same step. Pull the copy to change the step. Pull the first sail and
// the step goes along unchanged: a vector says how far and which way, not where.
visual('math-vector-as-step', (stage) => {
  const COLUMNS = 12, ROWS = 9, U = 27, LEFT = 18, TOP = 10, NEAR = 2;
  const CORNERS = [[-1, -1], [1, -1], [0, 1]];
  let from = [3, 2], step = [3, 1];
  const long = (v) => Math.hypot(...v);
  const X = (x) => LEFT + x * U, Y = (y) => TOP + (ROWS - y) * U;
  const inside = (p) => [limit(Math.round(p[0]), 1, COLUMNS - 1), limit(Math.round(p[1]), 1, ROWS - 1)];

  const svg = stage.svg(360, 278, 'A sail and its moved copy on a grid, with the same arrow from each corner to its copy');
  for (let x = 0; x <= COLUMNS; x++) svg.add('line', { x1: X(x), x2: X(x), y1: Y(0), y2: Y(ROWS), class: 'grid' });
  for (let y = 0; y <= ROWS; y++) svg.add('line', { x1: X(0), x2: X(COLUMNS), y1: Y(y), y2: Y(y), class: 'grid' });
  const g = svg.group();

  function arrow(x1, y1, x2, y2, name) {
    const l = Math.hypot(x2 - x1, y2 - y1) || 1, [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l], [bx, by] = [x2 - ux * 11, y2 - uy * 11];
    g.add('line', { x1, y1, x2: bx, y2: by, class: `${name} bold` });
    g.add('path', { d: `M${x2} ${y2}L${bx - uy * 5} ${by + ux * 5}L${bx + uy * 5} ${by - ux * 5}Z`, class: `${name} solid plain` });
  }
  const sail = (at, name) => {
    g.add('path', { d: `M${CORNERS.map(([x, y]) => `${X(at[0] + x)} ${Y(at[1] + y)}`).join('L')}Z`, class: `${name} area` });
    g.add('circle', { cx: X(at[0]), cy: Y(at[1]), r: 8, class: `${name} grip` });
  };
  const copy = () => [from[0] + step[0], from[1] + step[1]];

  function draw() {
    g.clear();
    const [x, y] = step, side = x < 0 ? -1 : 1;
    // The two parts, at the lower corner on the side it goes to: there they are clear of the sails.
    const c = [from[0] + side, from[1] - 1], bend = [c[0] + x, c[1]];
    if (x) {
      g.add('line', { x1: X(c[0]), y1: Y(c[1]), x2: X(bend[0]), y2: Y(bend[1]), class: 'b bold dashed' });
      g.add('text', { x: X(c[0] + x / 2), y: Y(c[1]) + (y < 0 ? -7 : 16), class: 'b strong middle' }, say(x));
    }
    if (y) {
      g.add('line', { x1: X(bend[0]), y1: Y(bend[1]), x2: X(bend[0]), y2: Y(bend[1] + y), class: 'c bold dashed' });
      g.add('text', { x: X(bend[0]) + side * 7, y: Y(c[1] + y / 2) + 5, class: `c strong ${side < 0 ? 'end' : ''}` }, say(y));
    }
    sail(from, 'f');
    sail(copy(), 'e');
    for (const [a, b] of CORNERS) arrow(X(from[0] + a), Y(from[1] + b), X(from[0] + a + x), Y(from[1] + b + y), 'a');
  }
  stage.drawn(draw);
  stage.numbers(() => `$\\a{\\vec{v}} = \\matrix{\\b{${round(step[0])}} \\\\ \\c{${round(step[1])}}}$ | [a:length] $= \\sqrt{${step[0] ** 2} + ${step[1] ** 2}}$ ${is(long(step))}`);

  const setStep = (p) => { const [x, y] = inside(p), v = [x - from[0], y - from[1]]; if (long(v) >= NEAR) step = v; };
  // Both sails stay on the grid.
  const setFrom = (p) => { from = [0, 1].map((i) => limit(Math.round(p[i]), Math.max(1, 1 - step[i]), Math.min([COLUMNS, ROWS][i] - 1, [COLUMNS, ROWS][i] - 1 - step[i]))); };
  const back = (x, y) => [(x - LEFT) / U, ROWS - (y - TOP) / U];
  const axes = (name, get, set) => ['across', 'up'].map((way, i) => ({
    label: `${name}, ${way}`, min: 1, max: [COLUMNS, ROWS][i] - 1, step: 1, get: () => get()[i], set: (v) => { const p = [...get()]; p[i] = v; set(p); },
  }));
  stage.handle({ at: () => [X(from[0]), Y(from[1])], to: (x, y) => setFrom(back(x, y)), axes: axes('First sail', () => from, setFrom) });
  stage.handle({ at: () => [X(copy()[0]), Y(copy()[1])], to: (x, y) => setStep(back(x, y)), axes: axes('Moved sail', copy, setStep) });
  const same = (p, q) => p[0] === q[0] && p[1] === q[1];
  const go = (p, v) => () => { [from, step] = [p, v]; stage.update(); };
  return {
    checks: { step: () => same(step, [4, 3]), carry: () => same(step, [4, 3]) && same(from, [1, 1]), left: () => long(step) === 5 && step[0] < 0 },
    solve: { step: go([3, 2], [4, 3]), carry: go([1, 1], [4, 3]), left: go([7, 2], [-3, 4]) },
  };
});
