// Two planes: before the move and after it. A finger pulls the point where something landed, and the other plane shows where
// it came from. With a flat matrix most places can't be reached, and the others are reached from a whole line.
visual('math-matrix-way-back', (stage) => {
  const W = 360, H = 232, U = 20, HALF = 84, CY = 120, MID = [86, 274];
  const KINDS = [[1, 2, -1, 2], [1, 2, 1, 2]];
  let kind = 0, to = [3, 1];
  const det = ([p, q, r, s]) => p * s - q * r;
  const move = ([p, q, r, s], [x, y]) => [p * x + q * y, r * x + s * y];
  /** Where the point came from, or null when it isn't one place. */
  const from = () => { const m = KINDS[kind], n = det(m), [p, q, r, s] = m; return n ? move([s / n, -q / n, -r / n, p / n], to) : null; };
  const reached = () => det(KINDS[kind]) !== 0 || to[0] === to[1];
  const see = (side, [x, y]) => [MID[side] + x * U, CY - y * U];
  const path = (side, points, end = '') => `M${points.map((p) => see(side, p).map((v) => v.toFixed(1)).join(' ')).join('L')}${end}`;

  const svg = stage.svg(W, H, 'Two planes, before and after a move, with a point in each');
  const parts = [0, 1].map((side) => {
    const cut = svg.add('clipPath', { id: `side${side}` });
    cut.append(svg.add('rect', { x: MID[side] - HALF, y: CY - HALF, width: 2 * HALF, height: 2 * HALF, rx: 8 }));
    svg.add('rect', { x: MID[side] - HALF, y: CY - HALF, width: 2 * HALF, height: 2 * HALF, rx: 8, class: 'grid', style: 'fill:none' });
    const g = svg.group({ 'clip-path': `url(#side${side})` });
    g.add('path', { d: path(side, [[-5, 0], [5, 0]]) + path(side, [[0, -5], [0, 5]]), class: 'axis' });
    return { lines: g.add('path', { class: 'f', style: 'stroke-width:1;stroke-opacity:.6' }), tile: g.add('path', { class: 'e area' }), g };
  });
  svg.add('text', { x: MID[0], y: 24, class: 'middle a strong' }, 'before');
  svg.add('text', { x: MID[1], y: 24, class: 'middle b strong' }, 'after');
  const back = svg.arrow('f bold');
  back.to(MID[1] - 36, 219, MID[0] + 36, 219);
  const all = parts[0].g.add('path', { class: 'a heavy' });
  const start = svg.add('circle', { r: 7, class: 'a dot' }), none = svg.add('text', { x: MID[0], y: CY - 44, class: 'middle a strong' }, 'from nowhere');
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });

  function draw() {
    const m = KINDS[kind], square = [[0, 0], [1, 0], [1, 1], [0, 1]];
    parts.forEach(({ lines, tile }, side) => {
      const f = side ? (p) => move(m, p) : (p) => p;
      let d = '';
      for (let k = -9; k <= 9; k++) d += path(side, [f([k, -9]), f([k, 9])]) + path(side, [f([-9, k]), f([9, k])]);
      svg.set(lines, { d, style: `stroke-opacity:.6;stroke-width:${side && kind ? 3 : 1}` });
      svg.set(tile, { d: path(side, square.map(f), 'Z'), class: side && kind ? 'e area heavy' : 'e area' });
    });
    const p = from(), [x, y] = see(1, to);
    svg.show(start, !!p);
    if (p) { const [px, py] = see(0, p); svg.set(start, { cx: px, cy: py }); }
    svg.show(none, !reached());
    // x + 2y = to: all of them land on the same point.
    svg.show(all, !p && reached());
    svg.set(all, { d: path(0, [[-9, (to[0] + 9) / 2], [9, (to[0] - 9) / 2]]) });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  const at = (p) => `(${p.map((v) => say(v)).join(', ')})`;
  stage.numbers(() => `[b:Lands on] ${at(to)} | ${from() ? `[a:comes from] ${at(from())}` : reached() ? '[a:comes from] each point of the line' : '[a:comes from] no point'}`);
  stage.choice({ label: 'The matrix', options: KINDS.map(([p, q, r, s]) => `$\\matrix{${p} & ${q} \\\\ ${r} & ${s}}$`), get: () => kind, set: (v) => { kind = v; } });
  const set = ([x, y]) => { to = [x, y].map((v) => limit(Math.round(v), -4, 4) + 0); };
  stage.handle({
    at: () => see(1, to), to: (x, y) => set([(x - MID[1]) / U, (CY - y) / U]),
    axes: ['x', 'y'].map((way, i) => ({ label: `Where it lands, ${way}`, min: -4, max: 4, step: 1, get: () => to[i], set: (v) => { const p = [...to]; p[i] = v; set(p); } })),
  });
  const go = (k, ...v) => () => { [kind, to] = [k, v]; stage.update(); };
  return {
    checks: { start: () => kind === 0 && to.join() === '4,0', unit: () => kind === 0 && to.join() === '1,0', flat: () => kind === 1 && reached() },
    solve: { start: go(0, 4, 0), unit: go(0, 1, 0), flat: go(1, 2, 2) },
  };
});
