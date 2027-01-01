// Once around a garden: a walker follows its fence meter by meter, and the way walked is laid out below in one straight line.
visual('primary-walk-around', (stage) => {
  // Corners in meters, y up, in the order of the walk. Sides that lie flat are blue, upright ones yellow: both gardens have as much of each.
  const SHAPES = [[[0, 0], [6, 0], [6, 4], [0, 4]], [[0, 0], [6, 0], [6, 2], [3, 2], [3, 4], [0, 4]]];
  const U = 36, X = 72, FOOT = 182, LINE = 250, M = 16, LEFT = 20;
  let kind = 0, went = 0; // the garden, and the meters walked
  const sides = (k) => SHAPES[k].map((p, i, all) => { const q = all[(i + 1) % all.length]; return { from: p, to: q, long: Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]), color: p[1] === q[1] ? 'a' : 'b' }; });
  const around = (k) => sides(k).reduce((sum, s) => sum + s.long, 0);
  /** Where one is after [m] meters. */
  function place(k, m) {
    for (const s of sides(k)) {
      if (m <= s.long) return [0, 1].map((i) => s.from[i] + (s.to[i] - s.from[i]) * m / s.long);
      m -= s.long;
    }
    return SHAPES[k][0];
  }
  const px = ([x, y]) => [X + x * U, FOOT - y * U], n = (p) => p.map((v) => round(v, 1)).join(' ');

  const svg = stage.svg(360, 290, 'A garden with a fence. A walker goes along it, and the way is drawn below as a straight line');
  const ground = svg.add('path', { class: 'd area plain' }), squares = svg.add('path', { class: 'grid' }), fence = svg.add('path', { class: 'f bold dashed' });
  const way = [0, 1, 2, 3, 4, 5].map(() => ({ on: svg.add('line', {}), below: svg.add('line', {}), name: svg.add('text', { class: 'strong middle' }), words: svg.add('text', { y: LINE - 14 }) }));
  for (let m = 0; m <= 20; m++) svg.add('line', { x1: LEFT + m * M, x2: LEFT + m * M, y1: LINE + 9, y2: LINE + (m % 5 ? 13 : 18), class: 'f' });
  for (let m = 0; m <= 20; m += 5) svg.add('text', { x: LEFT + m * M, y: LINE + 33, class: 'middle' }, m);
  const start = svg.add('circle', { r: 5, class: 'dot' });
  const walker = svg.group();
  walker.add('circle', { r: 20, class: 'e halo' });
  walker.add('circle', { r: 13, class: 'e grip' });
  const end = svg.add('circle', { r: 6, cy: LINE, class: 'e grip' });
  stage.drawn(() => {
    const d = `M${SHAPES[kind].map((p) => n(px(p))).join('L')}Z`, all = sides(kind);
    svg.set(ground, { d });
    svg.set(fence, { d });
    let grid = '';
    for (let x = 1; x < 6; x++) grid += `M${n(px([x, 0]))}V${FOOT - (kind && x >= 3 ? 2 : 4) * U}`;
    for (let y = 1; y < 4; y++) grid += `M${n(px([0, y]))}H${X + (kind && y >= 2 ? 3 : 6) * U}`;
    svg.set(squares, { d: grid });
    let before = 0;
    // A label at the dent lies close to its side, or it would touch the next one.
    const p = (s) => s.from[1] === 2;
    way.forEach((w, i) => {
      const s = all[i], done = s ? limit(went - before, 0, s.long) : 0;
      for (const e of [w.on, w.below, w.words]) svg.show(e, done > 0);
      svg.show(w.name, !!s);
      if (!s) return;
      const [a, b] = [px(s.from), px(s.to)], t = done / s.long, x = LEFT + before * M;
      svg.set(w.on, { x1: a[0], y1: a[1], x2: a[0] + (b[0] - a[0]) * t, y2: a[1] + (b[1] - a[1]) * t, class: `${s.color} heavy` });
      svg.set(w.below, { x1: x, x2: x + done * M, y1: LINE, y2: LINE, class: `${s.color}`, style: 'stroke-width:10;stroke-linecap:butt' });
      svg.set(w.words, { x: x + done * M / 2, class: `${s.color} strong middle` }, done);
      // The length of a side stands outside of the garden: under the lower side, right of the right ones, over the upper ones.
      const out = s.color === 'a' ? [0, b[0] > a[0] ? 30 : p(s) ? -12 : -24] : [b[1] < a[1] ? 30 : -30, 5], mid = [(a[0] + b[0]) / 2 + out[0], (a[1] + b[1]) / 2 + out[1]];
      svg.set(w.name, { x: mid[0], y: mid[1], class: `${s.color} strong middle` }, `${s.long} m`);
      before += s.long;
    });
    svg.set(start, { cx: X, cy: FOOT });
    svg.set(walker.root, { transform: `translate(${n(px(place(kind, went)))})` });
    svg.set(end, { cx: LEFT + went * M });
  });
  stage.numbers(() => `Walked: [e:${went} m]${went === around(kind) ? ' | once around' : ''}`);
  /** The nearest full meter of the fence, not far from where the walker is: so nobody jumps across the garden. */
  function follow(x, y) {
    let best = went, near = Infinity;
    for (let m = Math.max(0, went - 4); m <= Math.min(around(kind), went + 4); m++) {
      const p = px(place(kind, m)), d = Math.hypot(p[0] - x, p[1] - y);
      if (d < near - 0.01) [best, near] = [m, d];
    }
    went = best;
  }
  stage.handle({ at: () => px(place(kind, went)), to: follow,
    axes: [{ label: 'The walker', min: 0, max: 20, step: 1, get: () => went, set: (m) => { went = Math.round(m); }, say: (m) => `${m} meters walked` }] });
  stage.choice({ label: 'The garden', options: ['Rectangle', 'L shape'], get: () => kind, set: (k) => { if (k !== kind) [kind, went] = [k, 0]; } });
  const at = (k, m) => !stage.held && kind === k && went === m, go = (k, m) => () => { [kind, went] = [k, m]; stage.update(); };
  return {
    checks: { corner: () => at(0, 6), around: () => at(0, 20), ell: () => at(1, 20) },
    solve: { corner: go(0, 6), around: go(0, 20), ell: go(1, 20) },
    film: { ell: async (film) => { await film.set(1, 1); await film.set(0, 20); } },
  };
});
