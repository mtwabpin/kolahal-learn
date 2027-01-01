// A small building of cubes that a finger pulls up and pushes down, and its three views: from the front, from the side and from the top.
visual('math-solid-views', (stage) => {
  const W = 360, H = 306, U = 40, C = U * Math.cos(TAU / 12), LEFT = 10, MID = 208, N = 3;
  // heights[i][j]: i counts to the right along the front, j away from it.
  const PLANS = [
    { name: 'Building', start: [[0, 0, 1], [1, 1, 1], [2, 0, 1]], goal: [[0, 0, 1], [1, 2, 3], [0, 0, 2]] },
    { name: 'Three full squares', start: [[3, 3, 3], [3, 3, 3], [3, 3, 3]], goal: [[3, 3, 3], [3, 3, 3], [3, 3, 3]] },
  ];
  let plan = 0, heights = PLANS[0].start.map((r) => [...r]), at = [1, 1];
  const all = Array.from({ length: N * N }, (_, k) => [Math.floor(k / N), k % N]);
  /** What is seen from each way: for each of the 3 by 3 squares, from the left and from below, whether a cube is behind it. */
  function views(h) {
    const front = [0, 1, 2].map((i) => Math.max(...h[i])), side = [0, 1, 2].map((j) => Math.max(...h.map((r) => r[j])));
    return [(x, y) => h[x][y] > 0, (x, y) => front[x] > y, (x, y) => side[x] > y];
  }
  const fits = () => { const now = views(heights), goal = views(PLANS[plan].goal); return now.every((v, k) => all.every(([x, y]) => v(x, y) === goal[k](x, y))); };
  const cubes = () => heights.flat().reduce((a, b) => a + b, 0);

  const see = (i, j, z) => [LEFT + (i + j) * C, MID + (i - j) * U / 2 - z * U];
  const points = (...list) => list.map((p) => see(...p).map((v) => v.toFixed(1)).join()).join(' ');
  const svg = stage.svg(W, H, 'A building of cubes, and how it looks from the front, from the side and from the top');
  svg.root.style.touchAction = 'none'; // every column is pulled, so a finger here never scrolls
  const floor = svg.group(), body = svg.group(), over = svg.group(), flat = svg.group();
  for (let k = 0; k <= N; k++) { floor.add('polyline', { points: points([k, 0, 0], [k, N, 0]), class: 'grid' }); floor.add('polyline', { points: points([0, k, 0], [N, k, 0]), class: 'grid' }); }
  svg.add('text', { x: LEFT + 1.5 * C - 22, y: MID + 0.75 * U + 22, class: 'a strong middle' }, 'front');
  svg.add('text', { x: LEFT + 4.5 * C + 22, y: MID + 0.75 * U + 22, class: 'b strong middle' }, 'side');
  const S = 24, X = 276, VIEWS = [['from the top', 'd', 18], ['from the front', 'a', 118], ['from the side', 'b', 218]];
  for (const [name, color, y] of VIEWS) svg.add('text', { x: X + 1.5 * S, y: y - 5, class: `${color} middle` }, name);
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];

  function draw() {
    body.clear();
    flat.clear();
    // From the back to the front: the last ones cover those before them.
    for (const [i, j] of [...all].sort((p, q) => (p[0] - p[1]) - (q[0] - q[1]))) {
      const h = heights[i][j], tint = (n) => `fill:color-mix(in srgb,var(--c) ${n}%,var(--card));fill-opacity:1`;
      for (let z = 0; z < h; z++) {
        body.add('polygon', { points: points([i, j, z], [i + 1, j, z], [i + 1, j, z + 1], [i, j, z + 1]), class: 'a', style: tint(45) });
        body.add('polygon', { points: points([i + 1, j, z], [i + 1, j + 1, z], [i + 1, j + 1, z + 1], [i + 1, j, z + 1]), class: 'b', style: tint(45) });
      }
      if (h) body.add('polygon', { points: points([i, j, h], [i + 1, j, h], [i + 1, j + 1, h], [i, j + 1, h]), class: 'd', style: tint(45) });
    }
    const now = views(heights), goal = views(PLANS[plan].goal);
    VIEWS.forEach(([, color, top], k) => {
      for (const [x, y] of all) {
        const has = now[k](x, y), should = goal[k](x, y), box = { x: X + x * S, y: top + (N - 1 - y) * S, width: S, height: S };
        flat.add('rect', { ...box, class: 'grid' });
        if (has) flat.add('rect', { ...box, class: `${should ? color : 'c'} area` });
        if (has && !should) flat.add('path', { d: `M${box.x + 7} ${box.y + 7}l10 10m0 -10l-10 10`, class: 'c' });
        if (should && !has) flat.add('rect', { x: box.x + 3, y: box.y + 3, width: S - 6, height: S - 6, class: `${color} dashed` });
      }
    });
    const [x, y] = top();
    for (const e of grip) svg.set(e, { cx: x, cy: y });
  }
  const top = ([i, j] = at) => see(i + 0.5, j + 0.5, heights[i][j]);
  const set = (h) => { heights[at[0]][at[1]] = limit(Math.round(h), 0, N); };
  /** The column that is seen at a place of the drawing: the front one if there are more. */
  function find(x, y) {
    const hit = [...all].sort((p, q) => (q[0] - q[1]) - (p[0] - p[1])).find(([i, j]) => {
      const [cx, cy] = see(i + 0.5, j + 0.5, 0), dx = Math.abs(x - cx);
      return dx <= C && y <= cy + (C - dx) / C * U / 2 && y >= cy - heights[i][j] * U - (C - dx) / C * U / 2;
    });
    return hit ?? null;
  }
  // Any column can be taken hold of at once. The point only shows which one was last, and is there for the keys.
  let finger = null, from = 0, start = 0;
  const { root } = svg;
  root.addEventListener('pointerdown', (e) => {
    const [x, y] = stage.place(e), column = find(x, y);
    if (!column || finger !== null) return;
    [finger, at, from, start] = [e.pointerId, column, y, heights[column[0]][column[1]]];
    try { root.setPointerCapture(finger); } catch { /* a finger that is gone already */ }
    stage.update();
  });
  root.addEventListener('pointermove', (e) => { if (e.pointerId === finger) { set(start + (from - stage.place(e)[1]) / U); stage.update(); } });
  for (const end of ['pointerup', 'pointercancel']) root.addEventListener(end, (e) => { if (e.pointerId === finger) finger = null; });
  stage.drawn(draw);
  stage.handle({
    at: top, way: 'upright', to: (x, y) => set((see(at[0] + 0.5, at[1] + 0.5, 0)[1] - y) / U),
    axes: [
      { label: 'Height of the column', min: 0, max: N, step: 1, get: () => heights[at[0]][at[1]], set },
      { label: 'Which column', min: 0, max: N * N - 1, step: 1, get: () => at[0] * N + at[1], set: (k) => { at = [Math.floor(k / N), k % N]; }, say: (k) => `${Math.floor(k / N) + 1} from the left, ${k % N + 1} from the front` },
    ],
  });
  stage.numbers(() => `**${cubes()}** cubes | ${fits() ? 'all three views fit' : 'the views do not fit yet'}`);
  const choose = (k) => { if (k !== plan) { plan = k; heights = PLANS[k].start.map((r) => [...r]); at = k ? [2, 0] : [1, 1]; } };
  stage.choice({ label: 'Plan', options: PLANS.map((p) => p.name), get: () => plan, set: choose });
  const LESS = [[3, 1, 1], [1, 3, 1], [1, 1, 3]], SOME = [[3, 3, 3], [1, 3, 3], [1, 1, 3]];
  const go = (k, h) => () => { choose(k); heights = h.map((r) => [...r]); stage.update(); };
  const film = (k, h) => async (hand) => {
    if (plan !== k) await hand.press(PLANS[k].name);
    for (const [i, j] of [...all].sort((p, q) => (p[0] - p[1]) - (q[0] - q[1]))) {
      if (heights[i][j] === h[i][j]) continue;
      const a = [...top([i, j])], b = [a[0], a[1] - (h[i][j] - heights[i][j]) * U], z = heights[i][j];
      await hand.move(a, b, 0.4, (x, y) => { at = [i, j]; set(z + (a[1] - y) / U); stage.update(); });
    }
  };
  return {
    checks: { building: () => plan === 0 && fits(), fewer: () => plan === 1 && fits() && cubes() <= 21, fewest: () => plan === 1 && fits() && cubes() === 15 },
    solve: { building: go(0, PLANS[0].goal), fewer: go(1, SOME), fewest: go(1, LESS) },
    film: { building: film(0, PLANS[0].goal), fewer: film(1, SOME), fewest: film(1, LESS) },
  };
});
