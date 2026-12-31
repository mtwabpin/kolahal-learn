// Two equations as one question: how much of a and how much of b lead to the goal? Then Cramer's rule: a parallelogram that
// slides along b keeps its area, until it lies on tiles of a and b that can be counted.
visual('math-matrix-ratio-of-areas', (stage) => {
  const W = 360, H = 268, U = 32, CX = 136, CY = 236, a = [3, 1], b = [-1, 1], g = [3, 5];
  let mode = 0, x = 1, y = 1, slid = 0;
  const det = (v, w) => v[0] * w[1] - w[0] * v[1], sum = (k, v, n, w) => [k * v[0] + n * w[0], k * v[1] + n * w[1]];
  const see = ([p, q]) => [CX + p * U, CY - q * U];
  const path = (points, end = '') => `M${points.map((p) => see(p).map((v) => v.toFixed(1)).join(' ')).join('L')}${end}`;
  const tip = () => sum(1, g, -slid, b); // the corner that slides from the goal, along b

  const svg = stage.svg(W, H, 'Two arrows, a goal, and the parallelogram that reaches it');
  let d = '';
  for (let k = -4; k <= 6; k++) d += path([[k, -0.7], [k, 7]]);
  for (let k = 0; k <= 7; k++) d += path([[-4.1, k], [6.9, k]]);
  svg.add('path', { d, class: 'grid' });
  svg.add('path', { d: path([[-4.1, 0], [6.9, 0]]) + path([[0, -0.7], [0, 7]]), class: 'axis' });
  svg.add('path', { d: path([[0, 0], [6.9, 2.3]]), class: 'a dashed' });
  const lineB = svg.add('path', { d: path([[0, 0], [-4.1, 4.1]]), class: 'b dashed' });
  const slide = svg.add('path', { d: path([sum(1, g, 0.6, b), sum(1, g, -3.5, b)]), class: 'e dashed' });
  const tiles = svg.add('path', { d: path([[0, 0], a, sum(1, a, 1, b), b], 'Z') + path([a, sum(2, a, 0, b), sum(2, a, 1, b), sum(1, a, 1, b)], 'Z'), class: 'd bold' });
  const area = svg.add('path', { class: 'd area bold' });
  const [arrowA, arrowB] = [svg.arrow('a bold'), svg.arrow('b bold')];
  const [gx, gy] = see(g);
  svg.add('circle', { cx: gx, cy: gy, r: 9, class: 'd bold' });
  const goal = svg.add('circle', { cx: gx, cy: gy, r: 3.5, class: 'd solid plain' });
  const goalName = svg.add('text', { x: gx + 14, y: gy - 8, class: 'd strong' }, 'g');
  const dots = ['a', 'b', 'e'].map((c) => ({ halo: svg.add('circle', { r: 14, class: `${c} halo` }), grip: svg.add('circle', { r: 8, class: `${c} grip` }) }));
  const names = ['a', 'b'].map((c) => svg.add('text', { class: `${c} strong middle` }));

  function draw() {
    const areas = mode === 1, p = areas ? a : sum(x, a, 0, b), q = areas ? b : sum(0, a, y, b), end = tip();
    svg.set(area, { d: areas ? path([[0, 0], end, sum(1, end, 1, b), b], 'Z') : path([[0, 0], p, sum(1, p, 1, q), q], 'Z') });
    arrowA.to(CX, CY, ...see(p));
    arrowB.to(CX, CY, ...see(q));
    for (const e of [slide, tiles]) svg.show(e, areas);
    svg.show(lineB, !areas);
    dots.forEach(({ halo, grip }, k) => {
      const [cx, cy] = see([p, q, end][k]);
      for (const e of [halo, grip]) { svg.show(e, (k === 2) === areas); svg.set(e, { cx, cy }); }
    });
    const [ax, ay] = see(p), [bx, by] = see(q);
    svg.set(names[0], { x: Math.min(ax + (areas ? 8 : 14), W - 22), y: ay + (areas ? 19 : 24) }, areas ? 'a' : 'x · a');
    svg.set(names[1], { x: areas ? bx - 12 : Math.max(bx - 4, 22), y: areas ? by + 14 : by - 20 }, areas ? 'b' : 'y · b');
    // The sliding point starts on the goal and hides it.
    svg.show(goal, !areas || slid !== 0);
    svg.set(goalName, { x: gx + (areas ? 20 : 14) });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    if (mode) return `[d:Area of g and b] = ${det(g, b)} | Area of one tile = ${det(a, b)} | ${det(g, b)} ÷ ${det(a, b)} = ${det(g, b) / det(a, b)}`;
    const [p, q] = sum(x, a, y, b);
    return `[a:x] = ${say(x)}, [b:y] = ${say(y)} | 3[a:x] − [b:y] = ${say(p)} | [a:x] + [b:y] = ${say(q)}`;
  });
  stage.choice({ label: 'What to do', options: ['Reach the goal', 'Compare areas'], get: () => mode, set: (v) => { mode = v; } });
  const setX = (v) => { x = limit(snap(v, 0.25), 0.5, 2.25); }, setY = (v) => { y = limit(snap(v, 0.25), 0.75, 4); }, setSlid = (v) => { slid = limit(snap(v, 0.25), -0.5, 3.5); };
  /** How far along v a place of the finger is. */
  const along = (v, px, py) => ((px - CX) / U * v[0] + (CY - py) / U * v[1]) / (v[0] ** 2 + v[1] ** 2);
  const grips = [
    stage.handle({ at: () => see(sum(x, a, 0, b)), to: (px, py) => setX(along(a, px, py)), axes: [{ label: 'x, how much of a', min: 0.5, max: 2.25, step: 0.25, get: () => x, set: setX }] }),
    stage.handle({ at: () => see(sum(0, a, y, b)), to: (px, py) => setY(along(b, px, py)), axes: [{ label: 'y, how much of b', min: 0.75, max: 4, step: 0.25, get: () => y, set: setY }] }),
    stage.handle({ at: () => see(tip()), to: (px, py) => setSlid(along(b, gx, gy) - along(b, px, py)), axes: [{ label: 'How far the corner has slid', min: -0.5, max: 3.5, step: 0.25, get: () => slid, set: setSlid }] }),
  ];
  const again = () => grips.forEach((h, k) => h.show((k === 2) === (mode === 1)));
  stage.again.push(again);
  again();
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: { goal: () => mode === 0 && x === 2 && y === 3, tiles: () => mode === 1 && slid === 3 },
    solve: { goal: go(() => { [mode, x, y] = [0, 2, 3]; }), tiles: go(() => { [mode, slid] = [1, 3]; }) },
  };
});
