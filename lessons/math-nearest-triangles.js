// A net of triangles between eleven points. A tap on a side turns it over in its four-cornered piece, until no point lies in the circle of any triangle: the net of the nearest neighbors.
visual('math-nearest-triangles', (stage) => {
  const W = 360, H = 290, P = [[24, 44], [136, 18], [262, 24], [338, 96], [330, 226], [226, 272], [96, 268], [20, 178], [112, 118], [214, 104], [190, 192]];
  let net, last = null, cells = 0; // net: triangles, each three places in P. last: the side that was turned
  const key = (i, j) => (i < j ? `${i} ${j}` : `${j} ${i}`), cross = (a, b, c) => (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function circle([a, b, c]) {
    const [[ax, ay], [bx, by], [cx, cy]] = [P[a], P[b], P[c]], k = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), s = (x, y) => x * x + y * y;
    const m = [(s(ax, ay) * (by - cy) + s(bx, by) * (cy - ay) + s(cx, cy) * (ay - by)) / k, (s(ax, ay) * (cx - bx) + s(bx, by) * (ax - cx) + s(cx, cy) * (bx - ax)) / k];
    return { m, r: far(m, P[a]) };
  }
  /** Every side, with the triangles at it. In one with two triangles, over holds the two corners opposite it. */
  function sides(t = net) {
    const out = new Map();
    for (const three of t) for (let k = 0; k < 3; k++) { const i = three[k], j = three[(k + 1) % 3], o = three[(k + 2) % 3], s = out.get(key(i, j)) ?? { i, j, over: [], at: [] }; s.over.push(o); s.at.push(three); out.set(key(i, j), s); }
    return [...out.values()];
  }
  /** Whether a side can be turned: its two triangles make a piece with four corners that isn't dented. */
  const turns = (s) => s.over.length === 2 && cross(s.over[0], s.over[1], s.i) * cross(s.over[0], s.over[1], s.j) < -1e-6;
  /** Whether the point opposite lies in the circle of the triangle on the other side. */
  const bad = (s) => { if (s.over.length < 2) return false; const { m, r } = circle(s.at[0]); return far(m, P[s.over[1]]) < r - 1e-6; };
  const turn = (s, t = net) => [...t.filter((x) => !s.at.includes(x)), [s.over[0], s.over[1], s.i], [s.over[0], s.over[1], s.j]];
  const middle = (s) => [(P[s.i][0] + P[s.j][0]) / 2, (P[s.i][1] + P[s.j][1]) / 2];
  const START = (() => { // all triangles with an empty circle, then some sides turned the wrong way
    const n = P.length, out = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) { if (Math.abs(cross(a, b, c)) < 1) continue; const { m, r } = circle([a, b, c]); if (P.every((p, k) => k === a || k === b || k === c || far(p, m) > r)) out.push([a, b, c]); }
    return out;
  })();
  const WRONG = ['1 8', '8 10', '3 9', '5 10', '7 8']; // five sides that are turned at the start
  const again = () => { net = START; last = null; for (const k of WRONG) { const s = sides().find((x) => key(x.i, x.j) === k); if (s && turns(s) && !bad(s)) net = turn(s); } };
  again();
  const wrong = () => sides().filter(bad);
  const sharp = (t = net) => Math.min(...t.flatMap((x) => x.map((a, k) => { const [b, c] = [x[(k + 1) % 3], x[(k + 2) % 3]], u = [P[b][0] - P[a][0], P[b][1] - P[a][1]], v = [P[c][0] - P[a][0], P[c][1] - P[a][1]]; return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 360 / TAU; })));
  function cell(k) {
    let shape = [[0, 0], [W, 0], [W, H], [0, H]];
    P.forEach((o, n) => {
      if (n === k) return;
      const f = ([x, y]) => (x - (P[k][0] + o[0]) / 2) * (o[0] - P[k][0]) + (y - (P[k][1] + o[1]) / 2) * (o[1] - P[k][1]), out = [];
      shape.forEach((c, i) => { const e = shape[(i + 1) % shape.length], u = f(c), v = f(e); if (u <= 0) out.push(c); if (u * v < 0) out.push([c[0] + (e[0] - c[0]) * u / (u - v), c[1] + (e[1] - c[1]) * u / (u - v)]); });
      shape = out;
    });
    return shape;
  }

  const svg = stage.svg(W, H, 'Eleven points joined by triangles. Sides with a dot have a point inside the circle of their triangle');
  const clip = svg.add('clipPath', { id: 'nearest-triangles-field' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const fills = svg.group(), borders = svg.add('path', { class: 'e heavy' }), rings = svg.group({ 'clip-path': 'url(#nearest-triangles-field)' }), lines = svg.group(), marks = svg.group();
  for (const [cx, cy] of P) svg.add('circle', { cx, cy, r: 6.5, class: 'a dot' });
  // Each border once, and not the edge of the map.
  const edge = (a, b) => (a[0] === b[0] && (a[0] === 0 || a[0] === W)) || (a[1] === b[1] && (a[1] === 0 || a[1] === H)), spot = (c) => `${round(c[0], 1)} ${round(c[1], 1)}`;
  svg.set(borders, { d: [...new Set(P.flatMap((_, k) => { const s = cell(k); return s.flatMap((c, i) => { const e = s[(i + 1) % s.length]; return edge(c, e) ? [] : [`M${[spot(c), spot(e)].sort().join('L')}`]; }); }))].join('') });
  stage.drawn(() => {
    for (const g of [fills, rings, lines, marks]) g.clear();
    const now = last && sides().find((s) => key(s.i, s.j) === last);
    if (now && !cells) for (const t of now.at) { const { m, r } = circle(t); fills.add('path', { d: `M${t.map((k) => P[k].join(' ')).join('L')}Z`, class: 'd area plain', style: 'fill-opacity:.2' }); rings.add('circle', { cx: m[0], cy: m[1], r, class: `${bad(now) ? 'c' : 'd'} dashed`, style: 'stroke-width:1.8' }); }
    for (const s of sides()) lines.add('line', { x1: P[s.i][0], y1: P[s.i][1], x2: P[s.j][0], y2: P[s.j][1], class: bad(s) ? 'c bold' : s === now ? 'd bold' : 'a', style: cells && !bad(s) ? 'stroke-opacity:.8' : '' });
    for (const s of wrong()) { const [cx, cy] = middle(s); marks.add('circle', { cx, cy, r: 13, class: 'c halo' }); marks.add('circle', { cx, cy, r: 7, class: 'c dot' }); }
    svg.show(borders, !!cells);
  });
  stage.numbers(() => `[c:sides to turn: ${wrong().length}] | sharpest corner of all: ${say(sharp(), 0)}°`);
  const flip = (s) => { net = turn(s); last = key(s.over[0], s.over[1]); };
  /** A tap turns the side nearest to it, and one with a dot before the others. */
  stage.tap((x, y) => {
    const near = (list, most) => list.map((s) => ({ s, d: far(middle(s), [x, y]) })).filter((o) => o.d < most).sort((a, b) => a.d - b.d)[0]?.s, s = near(wrong(), 30) ?? near(sides().filter(turns), 22);
    if (s) { flip(s); stage.update(); }
  });
  stage.buttons([['Turn one', () => { const s = wrong()[0]; if (s) flip(s); }], ['Start again', again]]);
  // What does nothing is left out, and its place is kept so that nothing jumps.
  const [one, anew] = stage.parts.at(-1).all, show = () => { one.style.visibility = wrong().length ? '' : 'hidden'; anew.style.visibility = last ? '' : 'hidden'; };
  stage.again.push(show);
  show();
  stage.choice({ label: 'What is shown', options: ['Triangles', 'With the cells'], get: () => cells, set: (v) => { cells = v; } });
  let first = null;
  const all = () => { while (wrong().length) flip(wrong()[0]); };
  const taps = async (film, until) => { for (let n = 0; n < 12 && !until(); n++) await film.tap(...middle(wrong()[0])); };
  return {
    checks: { one: () => wrong().length < (first ??= sides(net).filter(bad).length), all: () => !wrong().length, cells: () => !!cells && !wrong().length },
    solve: { one: () => { flip(wrong()[0]); stage.update(); }, all: () => { all(); stage.update(); }, cells: () => { all(); cells = 1; stage.update(); } },
    film: { all: (film) => taps(film, () => !wrong().length) },
  };
});
