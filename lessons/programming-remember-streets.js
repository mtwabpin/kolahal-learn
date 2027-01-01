// A table that fills itself: in how many ways can one walk to each crossing, only to the right and down? Each number is the one above plus the one at the left.
visual('programming-remember-streets', (stage) => {
  const W = 360, N = 5, X0 = 30, DX = 58, Y0 = 32, DY = 58, H = Y0 + 4 * DY + 34, PARK = [330, 86];
  let ring = [2, 2], barrier = null; // places as [column, row]. barrier null: it stands beside the map
  const X = (c) => X0 + c * DX, Y = (r) => Y0 + r * DY, same = (p, q) => !!p && !!q && p[0] === q[0] && p[1] === q[1];
  /** Row by row, each crossing once. */
  function table(closed = barrier) {
    const t = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { t[r] ??= []; t[r][c] = same(closed, [c, r]) ? 0 : !r && !c ? 1 : (r ? t[r - 1][c] : 0) + (c ? t[r][c - 1] : 0); }
    return t;
  }
  const end = (closed) => table(closed)[N - 1][N - 1], ALL = end(null);
  const svg = stage.svg(W, H, 'A map of five by five crossings, each with the number of ways that lead to it'), back = svg.group(), shapes = svg.group();
  for (let i = 0; i < N; i++) { back.add('line', { x1: X(0), x2: X(N - 1), y1: Y(i), y2: Y(i), class: 'grid', style: 'stroke-width:9' }); back.add('line', { x1: X(i), x2: X(i), y1: Y(0), y2: Y(N - 1), class: 'grid', style: 'stroke-width:9' }); }
  stage.drawn(() => {
    if (!stage.held && same(ring, barrier)) ring = [N - 1, N - 1]; // the sign may close the crossing with the ring, which then goes to the goal
    shapes.clear();
    const t = table(), before = table(null), [c, r] = ring;
    // From where the ways to the ring come.
    if (r) shapes.arrow('a heavy').to(X(c), Y(r - 1) + 16, X(c), Y(r) - 21, 10);
    if (c) shapes.arrow('b heavy').to(X(c - 1) + 16, Y(r), X(c) - 21, Y(r), 10);
    for (let q = 0; q < N; q++) for (let p = 0; p < N; p++) {
      if (same(barrier, [p, q])) continue;
      const other = t[q][p] !== before[q][p], kind = other ? 'c' : p === c && q === r - 1 ? 'a' : p === c - 1 && q === r ? 'b' : p === N - 1 && q === N - 1 ? 'd' : 'f';
      shapes.add('circle', { cx: X(p), cy: Y(q), r: 16, style: 'fill:var(--card);stroke:none' });
      shapes.add('circle', { cx: X(p), cy: Y(q), r: 16, class: `${kind} area ${kind === 'd' || other ? 'bold' : ''}` });
      shapes.add('text', { x: X(p), y: Y(q) + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600;font-size:15px' }, t[q][p]);
    }
    shapes.add('circle', { cx: X(c), cy: Y(r), r: 20, class: 'e bold' });
    shapes.add('text', { x: X(0), y: 11, class: 'middle' }, 'start');
    shapes.add('text', { x: X(N - 1), y: Y(N - 1) + 32, class: 'd middle strong' }, 'goal');
    const [bx, by] = barrier ? [X(barrier[0]), Y(barrier[1])] : PARK;
    shapes.add('circle', { cx: bx, cy: by, r: 17, style: 'fill:var(--card);stroke:none' });
    shapes.add('circle', { cx: bx, cy: by, r: 17, class: 'c heavy' });
    shapes.add('line', { x1: bx - 9, x2: bx + 9, y1: by, y2: by, class: 'c', style: 'stroke-width:6' });
    if (!barrier) shapes.add('text', { x: bx, y: by + 34, class: 'c middle' }, 'closed');
  });
  const cell = (x, y) => [limit(Math.round((x - X0) / DX), 0, N - 1), limit(Math.round((y - Y0) / DY), 0, N - 1)], corner = ([c, r]) => c === r && c % (N - 1) === 0;
  const moveRing = (p) => { if (!same(p, barrier)) ring = p; }, moveBarrier = (p) => { if (p === null || !corner(p)) barrier = p; };
  const axes = (what, get, move) => ['across', 'down'].map((way, k) => ({ label: `${what}, ${way}`, min: 1, max: N, step: 1, get: () => get()[k] + 1, set: (v) => { const p = [...get()]; p[k] = v - 1; move(p); } }));
  stage.handle({ at: () => [X(ring[0]), Y(ring[1])], to: (x, y) => moveRing(cell(x, y)), axes: axes('The ring', () => ring, moveRing) });
  stage.handle({ at: () => (barrier ? [X(barrier[0]), Y(barrier[1])] : PARK), to: (x, y) => moveBarrier(x > X(N - 1) + 30 ? null : cell(x, y)), axes: axes('The closed crossing', () => barrier ?? [4, 1], moveBarrier) });
  stage.numbers(() => {
    const t = table(), [c, r] = ring, sum = !r && !c ? 'start: 1' : r && c ? `[a:${t[r - 1][c]}] + [b:${t[r][c - 1]}] = ${t[r][c]}` : r ? `[a:${t[r - 1][c]}] from above` : `[b:${t[r][c - 1]}] from the left`;
    return `ring: ${sum} | [d:${end(barrier)} ways to the goal]`;
  });
  const set = (p, q) => () => { [ring, barrier] = [p, q]; stage.update(); };
  const many = () => table()[ring[1]][ring[0]];
  return {
    checks: {
      twenty: () => !stage.held && many() === 20, thirty: () => !stage.held && !!barrier && end(barrier) === 30, one: () => !stage.held && !!barrier && end(barrier) === ALL - 1,
    },
    solve: { twenty: set([3, 3], null), thirty: set([3, 3], [1, 1]), one: set([3, 3], [0, 4]) },
    film: {
      thirty: async (film) => { await film.move(PARK, [X(1), Y(1)], 1.4); await film.wait(0.8); },
      one: async (film) => { await film.move(barrier ? [X(barrier[0]), Y(barrier[1])] : PARK, [X(0), Y(4)], 1.2); await film.wait(0.6); },
    },
  };
});
