// Gram-Schmidt with a crooked box: the arrow b slides along a until it stands square on it, then c slides along both. The box becomes a cube, and
// its volume stays, as a stack of cards keeps its volume when it is pushed straight.
visual('engineering-math-least-upright', (stage) => {
  const W = 360, H = 190, U = 66, CX = 24, CY = 156, FLAT = 0.3, LEAN = 0.4, TALL = 1.2;
  // Three arrows at right angles, each 3 long. a is the first, b and c are made of them: b = Q2 + k a, c = Q3 + l a + m Q2.
  const Q = [[1, 2, 2], [2, 1, -2], [2, -2, 1]];
  let k = 2, l = 1, m = 1;
  const a = () => Q[0], b = () => Q[1].map((v, i) => v + k * Q[0][i]), c = () => Q[2].map((v, i) => v + l * Q[0][i] + m * Q[1][i]);
  const dot = (p, q) => p.reduce((t, v, i) => t + v * q[i], 0);

  const see = ([u, v, w]) => [CX + (u + v * LEAN) * U, CY - (v * FLAT + w * TALL) * U];
  const path = (list, end = '') => `M${list.map((p) => see(p).map((v) => v.toFixed(1)).join(' ')).join('L')}${end}`;
  const svg = stage.svg(W, H, 'A box with the edges a, b and c');
  const rails = svg.group(), box = svg.group(), arrows = ['a heavy', 'b heavy', 'c heavy'].map((n) => svg.arrow(n)), over = svg.group();
  function draw() {
    for (const g of [rails, box, over]) g.clear();
    const o = [0, 0, 0], A = [1, 0, 0], B = [k, 1, 0], C = [l, m, 1], add = (...list) => [0, 1, 2].map((i) => list.reduce((t, p) => t + p[i], 0));
    // Where the tips can slide, and where they stand square.
    rails.add('path', { d: path([[-0.25, 1, 0], [2, 1, 0]]), class: 'b dashed' });
    rails.add('path', { d: path([[-0.25, 0, 1], [1, 0, 1], [1, 1.5, 1], [-0.25, 1.5, 1]], 'Z'), class: 'c dashed' });
    for (const [p, n] of [[[0, 1, 0], 'b'], [[0, 0, 1], 'c']]) { const [cx, cy] = see(p); rails.add('circle', { cx, cy, r: 5, class: `${n} bold` }); }
    box.add('path', { d: path([o, A, add(A, B), B], 'Z'), class: 'd area', style: 'fill-opacity:.3' });
    for (const face of [[o, B, add(B, C), C], [A, add(A, B), add(A, B, C), add(A, C)], [C, add(A, C), add(A, B, C), add(B, C)], [o, A, add(A, C), C]]) box.add('path', { d: path(face, 'Z'), class: 'f area', style: 'fill-opacity:.07' });
    arrows[0].to(...see(o), ...see(A));
    arrows[1].to(...see(o), ...see(B));
    arrows[2].to(...see(o), ...see(C));
    const mark = (p, q, n) => { const s = 0.17, u = p.map((v) => v * s), v = q.map((t) => t * s); over.add('path', { d: path([u, add(u, v), v]), class: `${n} bold` }); };
    if (!k) mark(A, [0, 1, 0], 'b');
    if (!l) mark(A, C, 'c');
    if (!(m + k * l)) mark(B.map((v) => v / Math.hypot(...B)), C, 'c');
    const name = (p, n, dx, dy) => { const [x, y] = see(p); over.add('text', { x: limit(x + dx, 10, W - 10), y: y + dy, class: `${n} strong middle` }, n); };
    name([0.6, 0, 0], 'a', 0, 20);
    name(B, 'b', 21, 14);
    name(C, 'c', 0, -20);
    over.add('circle', { cx: see(o)[0], cy: see(o)[1], r: 4, class: 'dot' });
    for (const [p, n] of [[B, 'b'], [C, 'c']]) {
      const [cx, cy] = see(p);
      over.add('circle', { cx, cy, r: 14, class: `${n} halo` });
      over.add('circle', { cx, cy, r: 8, class: `${n} grip` });
    }
  }
  stage.drawn(draw);
  const list = (v) => `(${v.map((n) => say(n)).join(', ')})`;
  stage.numbers(() => `[a:a] = ${list(a())} | [b:b] = ${list(b())} | [c:c] = ${list(c())} | [a:a] · [b:b] = ${say(dot(a(), b()))} | [a:a] · [c:c] = ${say(dot(a(), c()))} | [b:b] · [c:c] = ${say(dot(b(), c()))} | volume 27`);
  const fix = (v, from, to) => limit(snap(v, 0.25), from, to);
  stage.handle({
    at: () => see([k, 1, 0]), way: 'sideways', to: (x) => { k = fix((x - CX) / U - LEAN, -0.25, 2); },
    axes: [{ label: 'b along a', min: -0.25, max: 2, step: 0.25, get: () => k, set: (v) => { k = fix(v, -0.25, 2); } }],
  });
  stage.handle({
    at: () => see([l, m, 1]),
    to: (x, y) => { const v = ((CY - y) / U - TALL) / FLAT; m = fix(v, 0, 1.5); l = fix((x - CX) / U - m * LEAN, -0.25, 1); },
    axes: [{ label: 'c along a', min: -0.25, max: 1, step: 0.25, get: () => l, set: (v) => { l = fix(v, -0.25, 1); } }, { label: 'c along the other edge', min: 0, max: 1.5, step: 0.25, get: () => m, set: (v) => { m = fix(v, 0, 1.5); } }],
  });
  const go = (...v) => () => { [k, l, m] = v; stage.update(); };
  return {
    checks: { first: () => !stage.held && k === 0, second: () => !stage.held && k === 0 && l === 0 && m === 0 },
    solve: { first: () => go(0, l, m)(), second: go(0, 0, 0) },
  };
});
