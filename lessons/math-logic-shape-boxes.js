// A sentence and the same sentence turned round: a shape with four corners is pulled about, and each shape goes into one of four boxes, by
// what is true of it. The box that would break a true sentence stays empty, however the corners are pulled.
visual('math-logic-shape-boxes', (stage) => {
  const COLUMNS = 17, ROWS = 8, CELL = 20, LEFT = 10, TOP = 44, NEAR = 3; // corners stay 3 cells apart, so that a finger finds each
  const less = ([a, b], [c, d]) => [a - c, b - d], cross = ([a, b], [c, d]) => a * d - b * c, squared = ([a, b]) => a * a + b * b;
  /** The four sides, one after the other around the shape. */
  const sides = (s) => s.map((p, i) => less(s[(i + 1) % 4], p));
  const parallel = (s) => { const [a, b, c, d] = sides(s); return cross(a, c) === 0 && cross(b, d) === 0; };
  const square = (s, i) => { const [p, q] = [less(s[(i + 1) % 4], s[i]), less(s[(i + 3) % 4], s[i])]; return p[0] * q[0] + p[1] * q[1] === 0; };
  const rectangle = (s) => [0, 1, 2, 3].every((i) => square(s, i));
  const equal = (s) => squared(less(s[2], s[0])) === squared(less(s[3], s[1]));
  const halved = (s) => [0, 1].every((k) => s[0][k] + s[2][k] === s[1][k] + s[3][k]);
  const convex = (s) => { const v = sides(s); return v.every((p, i) => cross(p, v[(i + 1) % 4]) > 0); };
  const apart = (s) => s.every((p, i) => s.slice(i + 1).every((q) => squared(less(p, q)) >= NEAR * NEAR));

  const SENTENCES = [
    { p: rectangle, q: equal, words: ['If it is a rectangle,', 'its diagonals are equally long.'], short: [['rectangle', 'no rectangle'], ['equal', 'not equal']] },
    { p: parallel, q: halved, words: ['If its opposite sides are parallel,', 'its diagonals cut each other in half.'], short: [['parallel', 'not parallel'], ['halved', 'not halved']] },
  ];
  let at = 0, shape = [[4, 1], [12, 2], [14, 7], [2, 6]];
  const seen = [[null, null, null, null], [null, null, null, null]];
  /** 0: both are true, 1: only the first, 2: only the second, 3: neither. */
  const box = (s, k = at) => (SENTENCES[k].p(s) ? 0 : 2) + (SENTENCES[k].q(s) ? 0 : 1);
  function move(i, x, y) {
    const next = shape.map((p, k) => (k === i ? [limit(Math.round(x), 0, COLUMNS), limit(Math.round(y), 0, ROWS)] : p));
    if (convex(next) && apart(next)) shape = next;
  }

  const svg = stage.svg(360, 318, 'A shape with four corners on a grid, and four boxes that collect the shapes');
  const words = [0, 1].map((i) => svg.add('text', { x: LEFT, y: 14 + i * 19, class: `${'ab'[i]} strong` }));
  let grid = '';
  for (let c = 0; c <= COLUMNS; c++) grid += `M${LEFT + c * CELL} ${TOP}v${ROWS * CELL}`;
  for (let r = 0; r <= ROWS; r++) grid += `M${LEFT} ${TOP + r * CELL}h${COLUMNS * CELL}`;
  svg.add('path', { d: grid, class: 'grid' });
  const X = (c) => LEFT + c * CELL, Y = (r) => TOP + r * CELL;
  const outline = (s, x, y) => `M${s.map(([c, r]) => `${round(x(c), 1)} ${round(y(r), 1)}`).join('L')}Z`;
  const face = svg.add('path', { class: 'a area bold' }), diagonals = svg.add('path', { class: 'b bold' }), corners = svg.add('path', { class: 'a' });
  const middles = [0, 1].map(() => svg.add('circle', { r: 4.5, class: 'b dot' }));
  const grips = shape.map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  // The boxes: what they are for is written over each.
  const WIDE = 80, HIGH = 58, UNDER = 256;
  const boxes = [0, 1, 2, 3].map((i) => {
    const x = LEFT + i * (WIDE + 6.6), m = x + WIDE / 2;
    return {
      x, frame: svg.add('rect', { x, y: UNDER, width: WIDE, height: HIGH, rx: 8 }), small: svg.add('path', { class: 'a area' }), lines: svg.add('path', { class: 'b' }),
      none: svg.add('text', { x: m, y: UNDER + 34, class: 'middle' }, 'none yet'),
      heads: [0, 1].map((k) => svg.add('text', { x: m, y: 230 + k * 17, class: `${'ab'[k]} middle` })),
    };
  });
  const across = (s, x, y) => [[0, 2], [1, 3]].map(([i, k]) => `M${round(x(s[i][0]), 1)} ${round(y(s[i][1]), 1)}L${round(x(s[k][0]), 1)} ${round(y(s[k][1]), 1)}`).join('');
  stage.drawn(() => {
    const now = SENTENCES[at], here = box(shape);
    seen[at][here] = shape;
    now.words.forEach((w, i) => svg.set(words[i], {}, w));
    svg.set(face, { d: outline(shape, X, Y) });
    svg.set(diagonals, { d: across(shape, X, Y) });
    // A small square in each corner that is a right angle.
    svg.set(corners, { d: shape.map((p, i) => {
      if (!square(shape, i)) return '';
      const [u, v] = [1, 3].map((k) => { const w = less(shape[(i + k) % 4], p), l = Math.hypot(...w) / 0.9; return [w[0] / l, w[1] / l]; });
      return `M${X(p[0] + u[0])} ${Y(p[1] + u[1])}L${X(p[0] + u[0] + v[0])} ${Y(p[1] + u[1] + v[1])}L${X(p[0] + v[0])} ${Y(p[1] + v[1])}`;
    }).join('') });
    middles.forEach((m, i) => {
      svg.show(m, at === 1);
      svg.set(m, { cx: X((shape[i][0] + shape[i + 2][0]) / 2), cy: Y((shape[i][1] + shape[i + 2][1]) / 2) });
    });
    grips.forEach((g, i) => g.forEach((c) => svg.set(c, { cx: X(shape[i][0]), cy: Y(shape[i][1]) })));
    boxes.forEach((b, i) => {
      const s = seen[at][i];
      svg.set(b.frame, { class: i === here ? 'e bold' : 'f', 'stroke-opacity': i === here ? 1 : 0.5 });
      svg.set(b.heads[0], {}, now.short[0][i < 2 ? 0 : 1]);
      svg.set(b.heads[1], {}, now.short[1][i % 2]);
      svg.show(b.none, !s);
      for (const e of [b.small, b.lines]) svg.show(e, s);
      if (!s) return;
      const [cs, rs] = [0, 1].map((k) => s.map((p) => p[k])), [c0, r0] = [Math.min(...cs), Math.min(...rs)], [w, h] = [Math.max(...cs) - c0, Math.max(...rs) - r0];
      const k = Math.min((WIDE - 18) / w, (HIGH - 16) / h), x = (c) => b.x + WIDE / 2 + (c - c0 - w / 2) * k, y = (r) => UNDER + HIGH / 2 + (r - r0 - h / 2) * k;
      svg.set(b.small, { d: outline(s, x, y) });
      svg.set(b.lines, { d: across(s, x, y) });
    });
  });
  stage.numbers(() => {
    const long = (i) => Math.sqrt(squared(less(shape[i + 2], shape[i])));
    if (at === 0) return `[b:Diagonals ${is(long(0)).replace('= ', '')} and ${is(long(1)).replace('= ', '')}]`;
    return halved(shape) ? '[b:Both diagonals have the same middle]' : '[b:The diagonals have different middles]';
  });
  shape.forEach((_, i) => stage.handle({
    at: () => [X(shape[i][0]), Y(shape[i][1])], to: (x, y) => move(i, (x - LEFT) / CELL, (y - TOP) / CELL),
    axes: [
      { label: `Corner ${'ABCD'[i]}, sideways`, min: 0, max: COLUMNS, step: 1, get: () => shape[i][0], set: (v) => move(i, v, shape[i][1]) },
      { label: `Corner ${'ABCD'[i]}, up and down`, min: 0, max: ROWS, step: 1, get: () => shape[i][1], set: (v) => move(i, shape[i][0], v) },
    ],
  }));
  stage.choice({ label: 'The sentence', options: ['Rectangle', 'Parallel sides'], get: () => at, set: (i) => { at = i; } });
  const slanted = () => seen[1][0] && !rectangle(seen[1][0]);
  const put = (k, ...list) => () => { at = k; for (const s of list) { shape = s; stage.update(); } };
  return {
    checks: { converse: () => at === 0 && !!seen[0][2], rectangle: () => at === 0 && rectangle(shape), both: () => at === 1 && !!seen[1][3] && !!slanted() },
    solve: {
      converse: put(0, [[5, 1], [11, 1], [14, 7], [2, 7]]), rectangle: put(0, [[3, 1], [13, 1], [13, 7], [3, 7]]),
      both: put(1, [[4, 1], [13, 1], [13, 7], [3, 7]], [[5, 1], [14, 1], [12, 7], [3, 7]]),
    },
  };
});
