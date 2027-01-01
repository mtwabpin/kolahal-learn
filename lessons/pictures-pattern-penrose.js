// A floor and a copy of it on tracing paper. The copy is pulled about, and every tile that comes to lie on an equal one lights up. One floor repeats, the other never does.
visual('pictures-pattern-penrose', (stage) => {
  const W = 360, H = 304, O = [180, 146], E = 17, DEG = Math.PI / 180, REACH = [140, 112];
  let kind = 0, move = [14, 9], turn = 0;
  const way = (j, k = 1) => [Math.cos(j * k * 72 * DEG - 90 * DEG), Math.sin(j * k * 72 * DEG - 90 * DEG)];
  /** A rhomb from two edges at a place: its corners, its middle, which kind it is, and how it lies. */
  const rhomb = (p, u, v, type) => ({ type, list: [p, [p[0] + u[0], p[1] + u[1]], [p[0] + u[0] + v[0], p[1] + u[1] + v[1]], [p[0] + v[0], p[1] + v[1]]], mid: [p[0] + (u[0] + v[0]) / 2, p[1] + (u[1] + v[1]) / 2], lies: Math.atan2(u[1] + v[1], u[0] + v[0]) });
  /** The floor that never repeats, found as de Bruijn did it: five sets of parallel lines, and a tile for each place where two of them cross. */
  function never() {
    const out = [], G = 0.2, N = 13; // with equal shifts, whose sum is a whole number, the floor fits itself after a fifth of a turn
    for (let r = 0; r < 5; r++) for (let s = r + 1; s < 5; s++) for (let a = -N; a <= N; a++) for (let b = -N; b <= N; b++) {
      const [u, v] = [way(r), way(s)], det = u[0] * v[1] - u[1] * v[0], p = a - G, q = b - G, x = (p * v[1] - q * u[1]) / det, y = (q * u[0] - p * v[0]) / det;
      const at = [0, 1, 2, 3, 4].map((j) => (j === r ? a : j === s ? b : Math.ceil(x * way(j)[0] + y * way(j)[1] + G - 1e-9)));
      const place = [0, 1].map((c) => E * at.reduce((t, n, j) => t + n * way(j)[c], 0)), d = (s - r) % 5;
      if (Math.hypot(...place) < 345) out.push(rhomb(place, u.map((c) => c * E), v.map((c) => c * E), d === 1 || d === 4 ? 0 : 1));
    }
    return out;
  }
  function often() {
    const e = 27, dir = [0, 1, 2].map((j) => [e * Math.cos((j * 120 + 90) * DEG), e * Math.sin((j * 120 + 90) * DEG)]), out = [];
    const a = [dir[0][0] - dir[1][0], dir[0][1] - dir[1][1]], b = [dir[1][0] - dir[2][0], dir[1][1] - dir[2][1]];
    for (let i = -9; i <= 9; i++) for (let k = -9; k <= 9; k++) { const p = [i * a[0] + k * b[0], i * a[1] + k * b[1]]; if (Math.hypot(...p) < 370) for (let j = 0; j < 3; j++) out.push(rhomb(p, dir[j], dir[(j + 1) % 3], j % 2)); }
    return out;
  }
  const FLOORS = [often(), never()].map((tiles) => {
    const cells = new Map(), cell = (p) => `${Math.floor(p[0] / 12)},${Math.floor(p[1] / 12)}`;
    for (const t of tiles) { const c = cell(t.mid); cells.set(c, [...(cells.get(c) ?? []), t]); }
    return { tiles, find(mid, type, lies) {
      const [x, y] = mid.map((v) => Math.floor(v / 12));
      for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) for (const t of cells.get(`${x + i},${y + k}`) ?? []) if (t.type === type && Math.hypot(t.mid[0] - mid[0], t.mid[1] - mid[1]) < 1.6 && Math.abs(Math.sin(t.lies - lies)) < 0.03) return true;
      return false;
    } };
  });
  const turned = ([x, y], m = move, a = turn) => { const c = Math.cos(a * DEG), s = Math.sin(a * DEG); return [x * c - y * s + m[0], x * s + y * c + m[1]]; };
  const inside = ([x, y]) => Math.abs(x) < W / 2 - 4 && Math.abs(y - 6) < H / 2 - 4;
  /** The copy's tiles in view, and those of them that lie on an equal tile. */
  function compare(m = move, a = turn, f = FLOORS[kind]) {
    const seen = [], same = [];
    for (const t of f.tiles) { const mid = turned(t.mid, m, a); if (!inside(mid)) continue; seen.push(t); if (f.find(mid, t.type, t.lies + a * DEG)) same.push(t); }
    return { seen, same, share: Math.floor(same.length / seen.length * 100 + 1e-9) };
  }
  // Where the copy fits well: differences between corners of tiles, of which the good ones are kept. A finger is caught there.
  const GOOD = FLOORS.map((f, k) => {
    const near = f.tiles.filter((t) => Math.hypot(...t.mid) < 170), from = [...near].sort((p, q) => Math.hypot(...p.mid) - Math.hypot(...q.mid)).slice(0, k ? 14 : 3), out = [];
    for (const a of from) for (const b of near) {
      if (a.type !== b.type || Math.abs(Math.sin(a.lies - b.lies)) > 0.02) continue;
      const m = [b.mid[0] - a.mid[0], b.mid[1] - a.mid[1]];
      if (Math.abs(m[0]) > REACH[0] || Math.abs(m[1]) > REACH[1] || out.some((g) => Math.hypot(g[0] - m[0], g[1] - m[1]) < 1)) continue;
      if (compare(m, 0, f).share >= (k ? 35 : 100)) out.push(m);
    }
    return out;
  });
  const svg = stage.svg(W, H, 'A floor of tiles and a copy of it that can be moved');
  const cut = svg.add('clipPath', { id: 'pattern-penrose' });
  cut.append(svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 14 }));
  const all = svg.group({ 'clip-path': 'url(#pattern-penrose)' }), base = all.group({ transform: `translate(${O})` }), copy = all.group();
  const under = [0, 1].map((i) => base.add('path', { class: 'plain', style: `fill:var(--${i ? 'info' : 'accent'});fill-opacity:.16` })), lines = base.add('path', { class: 'f', style: 'stroke-opacity:.55;stroke-width:1' });
  const lit = [0, 1].map((i) => copy.add('path', { class: 'plain', style: `fill:var(--${i ? 'info' : 'accent'});fill-opacity:.85` })), net = copy.add('path', { class: 'c', style: 'stroke-width:1.5;stroke-opacity:.8' });
  const halo = svg.add('circle', { r: 17, class: 'c', style: 'fill:var(--card);fill-opacity:.8;stroke:none' }), grip = svg.add('circle', { r: 11, class: 'c grip' });
  svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 14, class: 'grid' });
  const d = (tiles) => tiles.map((t) => `M${t.list.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}Z`).join('');
  let now, shown = null;
  function draw() {
    const f = FLOORS[kind];
    now = compare();
    if (shown !== kind) {
      const view = f.tiles.filter((t) => Math.abs(t.mid[0]) < 210 && Math.abs(t.mid[1]) < 190);
      under.forEach((u, i) => svg.set(u, { d: d(view.filter((t) => t.type === i)) }));
      svg.set(lines, { d: d(view) });
      svg.set(net, { d: d(f.tiles) });
      shown = kind;
    }
    svg.set(copy.root, { transform: `translate(${O[0] + move[0]} ${O[1] + move[1]}) rotate(${turn})` });
    lit.forEach((l, i) => svg.set(l, { d: d(now.same.filter((t) => t.type === i)) }));
    for (const e of [halo, grip]) svg.set(e, { cx: O[0] + move[0], cy: O[1] + move[1] });
  }
  stage.drawn(draw);
  const put = (x, y) => {
    const to = [limit(x, -REACH[0], REACH[0]), limit(y, -REACH[1], REACH[1])], near = [[0, 0], ...(turn % 72 ? [] : GOOD[kind])].map((g) => [Math.hypot(g[0] - to[0], g[1] - to[1]), g]).sort((p, q) => p[0] - q[0])[0];
    move = near[0] < (kind ? 12 : 8) ? [...near[1]] : to;
  };
  const far = () => Math.hypot(...move);
  stage.handle({ at: () => [O[0] + move[0], O[1] + move[1]], to: (x, y) => put(x - O[0], y - O[1]), axes: [
    { label: 'The copy, to the side', min: -REACH[0], max: REACH[0], step: 4, get: () => move[0], set: (v) => put(v, move[1]), say: () => `${now.share} percent fit` },
    { label: 'The copy, down', min: -REACH[1], max: REACH[1], step: 4, get: () => move[1], set: (v) => put(move[0], v), say: () => `${now.share} percent fit` }] });
  stage.numbers(() => `Tiles that lie on an equal one: **${now.share}%**`);
  const knob = stage.slider({ label: 'Turn the copy', color: 'c', min: 0, max: 90, step: 3, get: () => turn, set: (v) => { turn = v; }, say: (v) => `${v}°` });
  stage.choice({ label: 'The floor', options: ['Repeats', 'Never repeats'], get: () => kind, set: (v) => { if (v !== kind) { kind = v; move = v ? [14, 3] : [14, 9]; turn = 0; } } });
  stage.buttons([['Back to the start', () => { move = [0, 0]; turn = 0; }]]);
  const sort = () => knob.show(kind === 1);
  stage.again.push(sort);
  sort();
  const go = (act) => () => { act(); stage.update(); }, best = (k) => [...GOOD[k]].filter((g) => Math.hypot(...g) > 40).sort((p, q) => compare(q, 0, FLOORS[k]).share - compare(p, 0, FLOORS[k]).share)[0];
  return {
    checks: { all: () => !stage.held && !kind && far() > 40 && now.share === 100, most: () => !stage.held && kind === 1 && turn === 0 && far() > 40 && now.share > 50, fifth: () => !stage.held && kind === 1 && turn === 72 && now.share === 100 },
    solve: { all: go(() => { kind = 0; turn = 0; move = [...best(0)]; }), most: go(() => { kind = 1; turn = 0; move = [...best(1)]; }), fifth: go(() => { kind = 1; move = [0, 0]; turn = 72; }) },
    film: {
      most: async (film) => { await film.press('Never repeats', 0.5); await film.set(0, ...best(1)); await film.wait(0.5); },
      fifth: async (film) => { await film.press('Back to the start', 0.3); await film.set(1, 72); await film.wait(0.3); },
    },
  };
});
