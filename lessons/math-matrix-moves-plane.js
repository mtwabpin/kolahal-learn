// The plane as a sheet with a picture on it. Two arrows, where (1, 0) and (0, 1) go, move the whole sheet, and a dot shows
// that each point is still the same number of steps along each arrow.
visual('math-matrix-moves-plane', (stage) => {
  const W = 360, H = 304, U = 42, CX = 160, CY = 190, STAR = [1, 3], NEAR = 1.4; // the two handles never come closer than this
  const BOAT = [[[0.2, 0.6], [0.6, 0.1], [1.45, 0.1], [1.85, 0.6]], [[0.95, 0.75], [0.95, 1.9], [0.3, 0.75]], [[1.1, 0.75], [1.1, 1.65], [1.65, 0.75]]];
  let a = [1, 0], b = [0, 1];
  /** Where the matrix with the columns a and b sends (x, y). */
  const move = ([x, y]) => [x * a[0] + y * b[0], x * a[1] + y * b[1]];
  const see = ([x, y]) => [CX + x * U, CY - y * U];
  const path = (points, end = '') => `M${points.map((p) => see(p).map((v) => v.toFixed(1)).join(' ')).join('L')}${end}`;

  const svg = stage.svg(W, H, 'A sheet with a boat on it, and the two arrows that move the sheet');
  const cut = svg.add('clipPath', { id: 'sheet' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 8 }));
  const inside = svg.group({ 'clip-path': 'url(#sheet)' });
  const lines = inside.add('path', { class: 'f', style: 'stroke-width:1;stroke-opacity:.55' }), axes = inside.add('path', { class: 'axis' });
  svg.set(axes, { d: `${path([[-9, 0], [9, 0]])}${path([[0, -9], [0, 9]])}` });
  inside.add('path', { d: BOAT.map((s) => path(s, 'Z')).join(''), class: 'f dashed' });
  const boat = inside.add('path', { class: 'e area' });
  const ways = [inside.add('path', { class: 'a dashed bold' }), inside.add('path', { class: 'b dashed bold' })];
  const star = Array.from({ length: 10 }, (_, k) => { const r = (k % 2 ? 5 : 12) / U, t = TAU * (k / 20 + 0.25) + k * TAU / 20; return [STAR[0] + r * Math.cos(t), STAR[1] + r * Math.sin(t)]; });
  svg.add('path', { d: path(star, 'Z'), class: 'd area bold' });
  const arrows = ['a', 'b'].map((c) => ({ halo: svg.add('circle', { r: 14, class: `${c} area`, style: 'stroke-opacity:.5' }), arrow: svg.arrow(`${c} bold`), name: svg.add('text', { class: `${c} strong middle` }, c) }));
  // P can go out of the picture. Its place is in the numbers too.
  const over = svg.group({ 'clip-path': 'url(#sheet)' }), dot = over.add('circle', { r: 6, class: 'd dot' }), name = over.add('text', { class: 'd strong' }, 'P');

  function draw() {
    let d = '';
    for (let k = -14; k <= 14; k++) d += path([move([k, -14]), move([k, 14])]) + path([move([-14, k]), move([14, k])]);
    svg.set(lines, { d });
    svg.set(boat, { d: BOAT.map((s) => path(s.map(move), 'Z')).join('') });
    [a, b].forEach((v, k) => {
      const [x, y] = see(v), l = Math.hypot(...v) || 1, { halo, arrow, name } = arrows[k];
      svg.set(halo, { cx: x, cy: y });
      arrow.to(CX, CY, x, y);
      // Beside the arrow, a on its right and b on its left: the dashed way to P goes straight on from a.
      const side = k ? -1 : 1;
      svg.set(name, { x: limit(x + (v[0] * 12 + side * v[1] * 21) / l, 8, W - 8), y: limit(y - (v[1] * 12 - side * v[0] * 21) / l + 5, 13, H - 5) });
    });
    const p = move([2, 1]), corner = move([2, 0]);
    svg.set(ways[0], { d: path([a, corner]) });
    svg.set(ways[1], { d: path([corner, p]) });
    const [x, y] = see(p);
    svg.set(dot, { cx: x, cy: y });
    svg.set(name, { x: x + 10, y: y - 8 });
  }
  stage.drawn(draw);
  stage.numbers(() => `$\\matrix{\\a{${a[0]}} & \\b{${b[0]}} \\\\ \\a{${a[1]}} & \\b{${b[1]}}}$ | P = 2 · [a:a] + 1 · [b:b] = (${move([2, 1]).map((v) => say(v)).join(', ')})`);
  const put = ([x, y], other) => {
    const v = [limit(snap(x, 0.5), -3, 4), limit(snap(y, 0.5), -2, 4)];
    return Math.hypot(v[0] - other[0], v[1] - other[1]) >= NEAR ? v : null;
  };
  const setA = (p) => { a = put(p, b) ?? a; }, setB = (p) => { b = put(p, a) ?? b; };
  for (const [name, get, set] of [['a', () => a, setA], ['b', () => b, setB]]) {
    stage.handle({
      at: () => see(get()), to: (x, y) => set([(x - CX) / U, (CY - y) / U]),
      axes: ['x', 'y'].map((way, i) => ({ label: `Arrow ${name}, ${way}`, min: i ? -2 : -3, max: 4, step: 0.5, get: () => get()[i], set: (v) => { const p = [...get()]; p[i] = v; set(p); } })),
    });
  }
  const at = (v, x, y) => v[0] === x && v[1] === y, go = (v, w) => () => { [a, b] = [v, w]; stage.update(); };
  return {
    checks: { wide: () => at(a, 2, 0) && at(b, 0, 1), turn: () => at(a, 0, 1) && at(b, -1, 0), star: () => at(move([2, 1]), ...STAR) },
    solve: { wide: go([2, 0], [0, 1]), turn: go([0, 1], [-1, 0]), star: go([1, 1], [-1, 1]) },
  };
});
