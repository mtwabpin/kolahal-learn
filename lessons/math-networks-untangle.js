// Drawing a net without crossings: two nets with six points and nine lines each. One comes apart, and the other never does: three houses that each
// need water, power and heat. The areas are counted by walking along the lines of the drawing.
visual('math-networks-untangle', (stage) => {
  const W = 360, H = 292, EDGE = 20, GAP = 62, TOUCH = 9;
  const NETS = [
    { lines: [[0, 1], [1, 2], [0, 2], [3, 4], [4, 5], [3, 5], [0, 3], [1, 4], [2, 5]], start: [[176, 244], [68, 210], [224, 37], [76, 114], [247, 187], [304, 107]], names: ['', '', '', '', '', ''] },
    { lines: [[0, 3], [0, 4], [0, 5], [1, 3], [1, 4], [1, 5], [2, 3], [2, 4], [2, 5]], start: [[50, 60], [158, 60], [320, 60], [50, 232], [158, 232], [320, 232]], names: ['house 1', 'house 2', 'house 3', 'water', 'power', 'heat'] },
  ];
  let which = 0, all = NETS.map((n) => n.start.map((p) => [...p])), gone = null; // gone: the line that was taken away from the houses, by its place
  const points = () => all[which], lines = () => NETS[which].lines.filter((_, k) => !(which === 1 && k === gone));
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const along = (p, a, b) => { const [u, v] = [b[0] - a[0], b[1] - a[1]], t = limit(((p[0] - a[0]) * u + (p[1] - a[1]) * v) / (u * u + v * v), 0, 1); return Math.hypot(p[0] - a[0] - t * u, p[1] - a[1] - t * v); };
  /** Where two lines cross that share no point. */
  function crossings(P = points(), L = lines()) {
    const out = [];
    L.forEach(([a, b], k) => L.slice(k + 1).forEach(([c, d]) => {
      if ([c, d].includes(a) || [c, d].includes(b)) return;
      const [s, t, u, v] = [side(P[a], P[b], P[c]), side(P[a], P[b], P[d]), side(P[c], P[d], P[a]), side(P[c], P[d], P[b])];
      if (s * t < 0 && u * v < 0) out.push([0, 1].map((n) => P[a][n] + (P[b][n] - P[a][n]) * u / (u - v)));
    }));
    return out;
  }
  /** Points that lie on a line which isn't theirs: that is no clean drawing either. */
  const touching = (P = points(), L = lines()) => P.map((_, i) => i).filter((i) => L.some(([a, b]) => a !== i && b !== i && along(P[i], P[a], P[b]) < TOUCH));
  /** The areas of a drawing without crossings: walk along each line on its left side, turning at each point to the next line. Each way round is one area. */
  function areas(P = points(), L = lines()) {
    const ways = L.flatMap(([a, b]) => [[a, b], [b, a]]), seen = new Set(), out = [], angle = (a, b) => Math.atan2(P[b][1] - P[a][1], P[b][0] - P[a][0]);
    for (const way of ways) {
      if (seen.has(way.join())) continue;
      const round_ = [];
      for (let [a, b] = way; !seen.has(`${a},${b}`);) {
        seen.add(`${a},${b}`); round_.push(a);
        const back = angle(b, a), next = ways.filter((w) => w[0] === b).map((w) => [(angle(b, w[1]) - back + TAU * 2 - 1e-9) % TAU, w[1]]).sort((p, q) => p[0] - q[0])[0][1];
        [a, b] = [b, next];
      }
      const size = round_.reduce((s, i, k) => { const [p, q] = [P[i], P[round_[(k + 1) % round_.length]]]; return s + p[0] * q[1] - p[1] * q[0]; }, 0) / 2;
      out.push({ round: round_, size });
    }
    return out;
  }
  const clean = () => !crossings().length && !touching().length;
  function put(i, x, y) {
    const P = points(), open = (p) => P.every((q, k) => k === i || Math.hypot(p[0] - q[0], p[1] - q[1]) >= GAP - 0.01);
    let p = [limit(x, EDGE, W - EDGE), limit(y, EDGE, H - EDGE)];
    for (let n = 0; n < 6 && !open(p); n++) for (const [k, q] of P.entries()) {
      const l = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (k !== i && l < GAP) { const [u, v] = l > 0.01 ? [(p[0] - q[0]) / l, (p[1] - q[1]) / l] : [1, 0]; p = [limit(q[0] + u * (GAP + 0.1), EDGE, W - EDGE), limit(q[1] + v * (GAP + 0.1), EDGE, H - EDGE)]; }
    }
    if (open(p)) P[i] = p;
  }

  const svg = stage.svg(W, H, 'Six points joined by nine lines, which can be pulled apart');
  const outside = svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 16, class: 'f area plain' });
  const fills = svg.group(), ropes = NETS[0].lines.map((_, k) => {
    const e = svg.add('line');
    e.addEventListener('keydown', (key) => { if (which === 1 && (key.key === 'Enter' || key.key === ' ')) { key.preventDefault(); take(k); stage.update(); } });
    return e;
  }), marks = svg.group();
  const PICTURES = ['M-6 6v-7l6 -6l6 6v7z', 'M0 -8c4 5 6 7 6 10a6 6 0 0 1 -12 0c0 -3 2 -5 6 -10z', 'M2 -8l-7 9h5l-2 8l7 -10h-5z', 'M0 -8c1 4 6 5 6 10a6 6 0 0 1 -12 0c0 -3 2 -3 3 -5c1 1 1 2 2 2c1 -2 0 -4 1 -7z'];
  const pins = NETS[0].start.map(() => { const g = svg.group(); return { g, halo: g.add('circle', { r: 17 }), disc: g.add('circle', { r: 13 }), pic: g.add('path', { style: 'fill:var(--card);stroke:none' }) }; });
  stage.drawn(() => {
    const P = points(), cuts = crossings(), on = touching(), free = !cuts.length && !on.length;
    svg.show(outside, free);
    fills.clear(); marks.clear();
    if (free) areas().filter((a) => a.size < 0).forEach((a, k) => fills.add('path', { d: `M${a.round.map((i) => P[i].map((v) => round(v, 1)).join(' ')).join('L')}Z`, class: `${'abdec'[k % 5]} area plain` }));
    NETS[which].lines.forEach(([a, b], k) => {
      const off = which === 1 && gone === k;
      svg.set(ropes[k], { x1: P[a][0], y1: P[a][1], x2: P[b][0], y2: P[b][1], class: off ? 'f dashed' : null, style: off ? null : 'stroke:var(--text);stroke-width:3', tabindex: which === 1 ? 0 : null, role: which === 1 ? 'button' : null, 'aria-label': which === 1 ? `Line from ${NETS[1].names[a]} to ${NETS[1].names[b]}` : null });
    });
    for (const [cx, cy] of cuts) marks.add('circle', { cx, cy, r: 7, class: 'c bold', style: 'fill:var(--card)' });
    P.forEach(([x, y], i) => {
      const c = which === 0 ? 'e' : i < 3 ? 'd' : 'a', bad = on.includes(i);
      svg.set(pins[i].g.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` });
      svg.set(pins[i].halo, { class: bad ? 'c heavy' : `${c} halo` });
      svg.set(pins[i].disc, { class: `${c} grip` });
      svg.set(pins[i].pic, { d: which === 0 ? '' : PICTURES[i < 3 ? 0 : i - 2] });
    });
  });
  stage.numbers(() => {
    const c = crossings().length, t = touching().length;
    if (c || t) return `[c:${c} ${c === 1 ? 'crossing' : 'crossings'}]${t ? ' | a point lies on a line' : ''}`;
    return `6 points − ${lines().length} lines + ${areas().length} areas = **${6 - lines().length + areas().length}**`;
  });
  NETS[0].start.forEach((_, i) => stage.handle({
    at: () => points()[i], to: (x, y) => put(i, x, y),
    axes: ['across', 'down'].map((way, k) => ({ label: `Point ${i + 1}, ${way}`, min: EDGE, max: [W, H][k] - EDGE, step: 5, get: () => points()[i][k], set: (v) => put(i, ...points()[i].map((w, n) => (n === k ? v : w))), say: (v) => `${NETS[which].names[i]} ${round(v, 0)}`.trim() })),
  }));
  stage.choice({ label: 'The net', options: ['Six points', 'Three houses'], get: () => which, set: (i) => { which = i; } });
  const take = (k) => { gone = gone === k ? null : k; };
  stage.tap((x, y) => {
    const P = points(), near = NETS[1].lines.map(([a, b], k) => [along([x, y], P[a], P[b]), k]).sort((a, b) => a[0] - b[0])[0];
    if (which === 1 && near[0] < 16) { take(near[1]); stage.update(); }
  });
  const FREE = [[40, 250], [180, 30], [320, 250], [120, 205], [180, 125], [240, 205]];
  const ONE = [[114, 171], [49, 24], [336, 267], [24, 268], [245, 171], [308, 25]], PLAN = [5, 2, 4, 0, 1, 3];
  /** A line of the houses without which the drawing is clean. */
  const loose = () => { const before = gone, k = NETS[1].lines.findIndex((_, n) => { gone = n; return clean(); }); gone = before; return k; };
  const move = (list) => { all[which] = list.map((p) => [...p]); };
  return {
    checks: {
      free: () => !stage.held && which === 0 && clean(), one: () => !stage.held && which === 1 && gone === null && crossings().length === 1 && !touching().length,
      without: () => !stage.held && which === 1 && gone !== null && clean(),
    },
    solve: {
      free: () => { which = 0; move(FREE); stage.update(); }, one: () => { which = 1; gone = null; move(ONE); stage.update(); },
      without: () => { which = 1; gone = null; move(ONE); gone = loose(); stage.update(); },
    },
    film: {
      free: async (film) => { for (const i of [4, 5, 3, 1, 0, 2]) await film.set(i, FREE[i]); },
      one: async (film) => { await film.press('Three houses', 0.3); for (const i of PLAN) await film.set(i, ONE[i]); },
      without: async (film) => { const k = loose(), P = points(), [a, b] = NETS[1].lines[k]; await film.tap(...[0, 1].map((n) => P[a][n] * 0.72 + P[b][n] * 0.28)); },
    },
  };
});
