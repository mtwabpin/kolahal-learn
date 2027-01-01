// The edge of what is possible: six fields, each for grain or for apples. Every way to use them is a point, and the outermost points are the edge.
visual('economy-choosing-edge', (stage) => {
  // What each field gives: [sacks of grain, or crates of apples]. They don't stand in order of what they are good for.
  const FIELDS = [[4, 3], [1, 6], [6, 1], [2, 5], [5, 2], [3, 4]], N = FIELDS.length, W = 52, STEP = 58, LEFT = 8, TOP = 4, HIGH = 78;
  const apples = [true, false, true, true, false, false];
  const sum = (list) => list.reduce(([g, a], on, i) => (on ? [g, a + FIELDS[i][1]] : [g + FIELDS[i][0], a]), [0, 0]);
  const now = () => sum(apples);
  const EVERY = Array.from({ length: 2 ** N }, (_, k) => sum(FIELDS.map((_f, i) => !!(k >> i & 1))));
  /** A point is on the edge when no other way gives more of one and not less of the other. */
  const edge = ([g, a]) => !EVERY.some(([h, b]) => h >= g && b >= a && h + b > g + a);
  const EDGE = [...new Map(EVERY.filter(edge).map((p) => [p.join(), p])).values()].sort((p, q) => p[0] - q[0]);

  const svg = stage.svg(360, 330, 'Six fields with grain or apple trees, and below them a graph of sacks of grain and crates of apples with an edge');
  const fields = FIELDS.map(([g, a], i) => {
    const x = LEFT + i * STEP, mid = x + W / 2, ground = svg.add('rect', { x, y: TOP, width: W, height: HIGH, rx: 8 });
    const wheat = svg.group(), tree = svg.group();
    for (const s of [-13, 0, 13]) wheat.add('path', { d: `M${mid + s} ${TOP + 42}V${TOP + 14}M${mid + s} ${TOP + 24}l-5 -6M${mid + s} ${TOP + 24}l5 -6M${mid + s} ${TOP + 32}l-5 -6M${mid + s} ${TOP + 32}l5 -6`, class: 'b bold' });
    tree.add('path', { d: `M${mid} ${TOP + 43}V${TOP + 28}`, class: 'f heavy' });
    tree.add('circle', { cx: mid, cy: TOP + 20, r: 14, class: 'd area' });
    for (const [dx, dy] of [[-6, -3], [5, -6], [1, 5]]) tree.add('circle', { cx: mid + dx, cy: TOP + 20 + dy, r: 3.5, class: 'c dot', style: 'stroke-width:1' });
    return { ground, wheat, tree, big: svg.add('text', { x: mid, y: TOP + 57, class: 'strong middle', style: 'stroke:none' }), small: svg.add('text', { x: mid, y: TOP + 73, class: 'middle', style: 'stroke:none;fill:var(--text)' }), g, a };
  });
  const plot = stage.plot({ svg, x: [0, 24], y: [0, 24], box: [32, 108, 348, 290], xStep: 3, yStep: 6 }), { X, Y } = plot;
  svg.add('text', { x: 32, y: 101 }, 'crates of apples');
  svg.add('text', { x: 348, y: 324, class: 'end' }, 'sacks of grain');
  plot.inside.add('path', { d: `M${X(0)} ${Y(0)}${EDGE.map(([g, a]) => `L${X(g)} ${Y(a)}`).join('')}Z`, class: 'e area plain', style: 'fill-opacity:.12' });
  for (const [g, a] of EVERY) plot.inside.add('circle', { cx: X(g), cy: Y(a), r: 2, class: 'f solid plain', style: 'fill-opacity:.55' });
  svg.add('path', { d: EDGE.map(([g, a], i) => `${i ? 'L' : 'M'}${X(g)} ${Y(a)}`).join(''), class: 'e heavy' });
  svg.add('text', { x: X(19.2), y: Y(17.5), class: 'middle' }, 'out of reach');
  const trail = svg.arrow('f bold'), guide = svg.add('path', { class: 'f dashed' }), dot = svg.add('circle', { r: 8, class: 'dot' });
  let before = null;

  stage.drawn(() => {
    const [g, a] = now();
    fields.forEach((f, i) => {
      const on = apples[i];
      svg.set(f.ground, { class: `${on ? 'c' : 'b'} area` });
      svg.show(f.tree, on);
      svg.show(f.wheat, !on);
      svg.set(f.big, { class: `${on ? 'c' : 'b'} strong middle` }, on ? f.a : f.g);
      svg.set(f.small, {}, `or ${on ? f.g : f.a}`);
    });
    svg.set(guide, { d: `M${X(0)} ${Y(a)}H${X(g)}V${Y(0)}` });
    svg.set(dot, { cx: X(g), cy: Y(a), class: `${edge([g, a]) ? 'e' : 'a'} dot` });
    trail.show(false);
    if (before) { const [x, y, p, q] = [X(before[0]), Y(before[1]), X(g), Y(a)], l = Math.hypot(p - x, q - y); if (l > 14) trail.to(x, y, p - (p - x) * 9 / l, q - (q - y) * 9 / l, 9); }
  });
  stage.numbers(() => `[b:${now()[0]} sacks] | [c:${now()[1]} crates]${edge(now()) ? ' | [e:at the edge]' : ''}`);
  const flip = (i) => { before = now(); apples[i] = !apples[i]; };
  // A tap on a field changes what grows there.
  FIELDS.forEach((_, i) => {
    const key = svg.add('rect', { x: LEFT + i * STEP, y: TOP, width: W, height: HIGH, rx: 8, class: 'plain', role: 'button', tabindex: 0, 'aria-label': `Field ${i + 1}: change what grows there`, style: 'pointer-events:all;cursor:pointer' });
    key.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(i); stage.update(); } });
  });
  stage.tap((x, y) => {
    const i = Math.floor((x - LEFT + (STEP - W) / 2) / STEP);
    if (y < TOP + HIGH + 6 && i >= 0 && i < N) { flip(i); stage.update(); }
  });
  const put = (list) => () => { before = null; list.forEach((v, i) => { apples[i] = !!v; }); stage.update(); };
  const ALL = [1, 1, 1, 1, 1, 1];
  const taps = (list) => async (film) => { for (const [i, v] of list.entries()) if (apples[i] !== !!v) { await film.tap(LEFT + i * STEP + W / 2, TOP + 30); await film.wait(0.35); } };
  return {
    checks: {
      both: () => now()[0] > 9 && now()[1] > 9,
      edge: () => edge(now()) && now()[0] > 0 && now()[1] > 0,
      all: () => apples.every(Boolean),
    },
    solve: { both: put([1, 1, 0, 1, 0, 0]), edge: put([0, 1, 0, 1, 0, 1]), all: put(ALL) },
    film: { both: taps([1, 1, 0, 1, 0, 0]), edge: taps([0, 1, 0, 1, 0, 1]), all: taps(ALL) },
  };
});
