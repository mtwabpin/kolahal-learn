// A tape over a rocky shore, seen from above. Two fingers' ends of it can be pulled. At every meter a frame is looked at, and the diagram below
// shows how much of it each kind covers. Along the shore every frame says the same, straight up the shore each says something else.
visual('biology-counting-tape', (stage) => {
  const LEFT = 30, RIGHT = 350, TOP = 24, LOW = 158, M = 10; // 10 units are a meter
  // Where a level lies, as its distance from the top of the map in meters: the shore isn't straight.
  const shift = (x) => 0.9 * Math.sin(x / 32 * TAU * 0.9 + 0.6) + 0.5 * Math.sin(x / 32 * TAU * 2.1);
  const level = (x, y) => y - shift(x); // 0 is high water, 13 low water
  // [name, color, letter, where it is thickest, how far it reaches to each side, how much it covers there]
  const KINDS = [['wrack', 'b', 'W', 2.2, 1.9, 0.7], ['barnacles', 'f', 'B', 5.4, 2.2, 0.9], ['mussels', 'a', 'M', 8.7, 2.1, 0.95], ['kelp', 'd', 'K', 11.9, 1.9, 0.85]];
  const cover = (k, l) => { const t = Math.abs(l - KINDS[k][3]) / KINDS[k][4]; return t >= 1 ? 0 : KINDS[k][5] * (1 - t * t) ** 1.2; };
  let ends = [[5, 4], [13, 7]];
  const long = () => Math.hypot(ends[1][0] - ends[0][0], ends[1][1] - ends[0][1]);
  const frames = () => { const l = long(), n = Math.max(1, Math.round(l)); return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, x = ends[0][0] + (ends[1][0] - ends[0][0]) * t, y = ends[0][1] + (ends[1][1] - ends[0][1]) * t; return { at: t * l, x, y, c: KINDS.map((_, k) => cover(k, level(x, y))) }; }); };
  const has = (k, list = frames(), part = 0.5) => list.some((f) => f.c[k] >= part * KINDS[k][5]);

  const svg = stage.svg(360, 326, 'A rocky shore from above with a tape on it, and below how much each kind covers along the tape');
  const X = (x) => LEFT + x * M, Y = (y) => TOP + y * M;
  const edge = (l, back) => { const p = Array.from({ length: 33 }, (_, i) => `${round(X(i), 1)} ${round(limit(Y(l + shift(i)), TOP, LOW), 1)}`); return (back ? p.reverse() : p).join('L'); };
  svg.add('rect', { x: LEFT, y: TOP, width: RIGHT - LEFT, height: LOW - TOP, style: 'fill:var(--tile);stroke:none' });
  KINDS.forEach(([, color, letter, mid, far]) => {
    svg.add('path', { d: `M${edge(mid - far * 0.72)}L${edge(mid + far * 0.72, true)}Z`, class: `${color} area plain`, style: 'fill-opacity:.42' });
    svg.add('text', { x: 14, y: Y(mid + shift(0)) + 5, class: `${color} strong middle` }, letter);
  });
  svg.add('text', { x: RIGHT, y: 16, class: 'end' }, 'land: dry most of the day');
  svg.add('text', { x: RIGHT, y: 174, class: 'end' }, 'sea: dry for a short time only');
  const tape = svg.add('line', { style: 'stroke:var(--text);stroke-width:2' }), squares = svg.add('path', { style: 'stroke:var(--text);fill:var(--card);stroke-width:1.2' });
  const halos = ends.map(() => svg.add('circle', { r: 14, class: 'e halo' })), grips = ends.map(() => svg.add('circle', { r: 8, class: 'e grip' }));
  const names = ['A', 'B'].map((n) => svg.add('text', { class: 'e strong middle' }, n));
  // The diagram: a lane for each kind, as wide as what it covers.
  const X0 = 96, X1 = 344, LANE = (k) => 199 + k * 27, kites = KINDS.map(([name, color], k) => {
    svg.add('text', { x: 6, y: LANE(k) + 4, class: color }, name);
    svg.add('line', { x1: X0, x2: X1, y1: LANE(k), y2: LANE(k), class: 'grid' });
    return svg.add('path', { class: `${color} area`, style: 'fill-opacity:.6' });
  });
  const ruler = svg.add('path', { class: 'axis' });
  svg.add('text', { x: X0, y: 320, class: 'e strong middle' }, 'A');
  svg.add('text', { x: X1, y: 320, class: 'e strong middle' }, 'B');
  const length = svg.add('text', { x: (X0 + X1) / 2, y: 320, class: 'middle' });
  function draw() {
    const list = frames(), l = long(), px = ends.map(([x, y]) => [X(x), Y(y)]), P = (v) => X0 + v / l * (X1 - X0);
    svg.set(tape, { x1: px[0][0], y1: px[0][1], x2: px[1][0], y2: px[1][1] });
    svg.set(squares, { d: list.slice(1, -1).map((f) => `M${round(X(f.x) - 3, 1)} ${round(Y(f.y) - 3, 1)}h6v6h-6Z`).join('') });
    px.forEach(([x, y], i) => {
      for (const c of [halos[i], grips[i]]) svg.set(c, { cx: x, cy: y });
      // The letter stands away from the other end.
      const [ox] = px[1 - i], side = x === ox ? (i ? 1 : -1) : Math.sign(x - ox), out = x + side * 23;
      svg.set(names[i], { x: out < LEFT + 8 || out > RIGHT - 8 ? x - side * 23 : out, y: limit(y + (out < LEFT + 8 || out > RIGHT - 8 ? (y > px[1 - i][1] ? 18 : -10) : 5), TOP + 14, LOW - 4) });
    });
    kites.forEach((kite, k) => {
      const up = list.map((f) => `${round(P(f.at), 1)} ${round(LANE(k) - 12 * f.c[k], 1)}`), down = list.map((f) => `${round(P(f.at), 1)} ${round(LANE(k) + 12 * f.c[k], 1)}`).reverse();
      svg.set(kite, { d: list.some((f) => f.c[k] > 0.01) ? `M${up.join('L')}L${down.join('L')}Z` : '' });
    });
    svg.set(ruler, { d: `M${X0} 297H${X1}${list.map((f) => `M${round(P(f.at), 1)} 297v5`).join('')}` });
    svg.set(length, {}, `${say(l, 1)} m, ${list.length} frames`);
  }
  stage.drawn(draw);
  const put = (i, x, y) => {
    const o = ends[1 - i], p = [limit(x, 1, 31), limit(y, 0.6, 12.8)], d = Math.hypot(p[0] - o[0], p[1] - o[1]);
    // Never nearer than 6 m, so that each end can be held.
    if (d >= 6) { ends[i] = p; return; }
    const a = d > 0.01 ? Math.atan2(p[1] - o[1], p[0] - o[0]) : 0, q = [o[0] + 6 * Math.cos(a), o[1] + 6 * Math.sin(a)];
    if (q[0] >= 1 && q[0] <= 31 && q[1] >= 0.6 && q[1] <= 12.8) ends[i] = q;
  };
  ends.forEach((_, i) => stage.handle({
    at: () => [X(ends[i][0]), Y(ends[i][1])], to: (x, y) => put(i, (x - LEFT) / M, (y - TOP) / M),
    axes: [
      { label: `End ${'AB'[i]} of the tape, along the shore`, min: 1, max: 31, step: 0.5, get: () => ends[i][0], set: (v) => put(i, v, ends[i][1]), say: (v) => `${round(v, 1)} m` },
      { label: `End ${'AB'[i]} of the tape, toward the sea`, min: 0.6, max: 12.8, step: 0.2, get: () => ends[i][1], set: (v) => put(i, ends[i][0], v), say: (v) => `${round(v, 1)} m` },
    ],
  }));
  const lay = (a, b) => () => { ends = [a, b]; stage.update(); }, all = () => { const l = frames(); return KINDS.every((_, k) => has(k, l)); };
  // One kind only: it is in every frame, and no other is thick in any.
  const one = () => { const l = frames(); return long() >= 8 && KINDS.some((_, k) => l.every((f) => f.c[k] >= 0.25 && f.c.every((c, j) => j === k || c <= 0.3))); };
  return {
    checks: { one: () => !stage.held && one(), all: () => !stage.held && all(), short: () => !stage.held && all() && long() <= 8.1 },
    solve: { one: lay([3, 6.1], [12, 5.6]), all: lay([3, 2.5], [24, 11.8]), short: lay([15.5, 3.1], [15.5, 10.8]) },
    film: { short: async (film) => { await film.set(0, 15.5, 3.1); await film.set(1, 15.5, 10.8); } },
  };
});
