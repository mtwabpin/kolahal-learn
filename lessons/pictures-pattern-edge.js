// A tile whose edges are pulled: what comes out on one side goes into its neighbor. By the first rule an edge slides across to the other side, by the second it turns around a corner.
visual('pictures-pattern-edge', (stage) => {
  const W = 360, H = 304, S = 140, X0 = 110, Y0 = 82, PARTS = 14;
  let rule = 0;
  // Two points for each of two edges, in units of the drawing from the tile's upper left corner.
  const FIRST = { left: [[12, 42], [-8, 98]], top: [[42, -10], [98, 8]], right: [[S - 8, 42], [S + 12, 98]] }, copy = (o) => Object.fromEntries(Object.entries(o).map(([k, l]) => [k, l.map((p) => [...p])]));
  let pts = copy(FIRST);
  /** A smooth line from a to b by way of p and q. */
  function smooth(a, [p, q], b) {
    const k = [[2 * a[0] - p[0], 2 * a[1] - p[1]], a, p, q, b, [2 * b[0] - q[0], 2 * b[1] - q[1]]], out = [];
    for (let i = 1; i < 4; i++) for (let j = 0; j < PARTS; j++) {
      const t = j / PARTS, [u, v, w, z] = [k[i - 1], k[i], k[i + 1], k[i + 2]];
      out.push([0, 1].map((c) => 0.5 * (2 * v[c] + (w[c] - u[c]) * t + (2 * u[c] - 5 * v[c] + 4 * w[c] - z[c]) * t * t + (3 * v[c] - u[c] - 3 * w[c] + z[c]) * t * t * t)));
    }
    return [...out, b];
  }
  /** The outline of the tile, with the clock from the upper left corner. */
  function outline(p = pts, r = rule) {
    const left = smooth([0, 0], p.left, [0, S]); // down
    if (!r) { const top = smooth([0, 0], p.top, [S, 0]); return [...top, ...left.map(([x, y]) => [x + S, y]), ...[...top].reverse().map(([x, y]) => [x, y + S]), ...[...left].reverse()]; }
    const right = smooth([S, 0], p.right, [S, S]);
    // A quarter turn about the upper left corner lays the left edge on the top one, and one about the lower right corner the right edge on the bottom one.
    return [...left.map(([x, y]) => [y, -x]), ...right, ...[...right].reverse().map(([x, y]) => [y, 2 * S - x]), ...[...left].reverse()];
  }
  const area = (o) => Math.abs(o.reduce((t, p, i) => { const q = o[(i + 1) % o.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const edges = () => (rule ? ['left', 'right'] : ['left', 'top']);
  /** Whether it is still a tile: its outline doesn't cross or nearly touch itself, and each point can be held alone. */
  function fits(p) {
    const held = edges().flatMap((e) => p[e]);
    if (held.some((a, i) => held.some((b, k) => k > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 54))) return false;
    const o = outline(p).filter((_, i) => i % 3 === 0), n = o.length, side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    for (let i = 0; i < n; i++) for (let k = i + 2; k < n; k++) {
      if (!i && k === n - 1) continue;
      const [a, b, c, d] = [o[i], o[(i + 1) % n], o[k], o[(k + 1) % n]];
      if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return false;
      if (Math.min(k - i, n - k + i) > 5 && Math.hypot(a[0] - c[0], a[1] - c[1]) < 11) return false;
    }
    return true;
  }
  const svg = stage.svg(W, H, 'Tiles of one shape that fit into each other, one of them with points to pull');
  const cut = svg.add('clipPath', { id: 'pattern-edge' });
  cut.append(svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 14 }));
  const floor = svg.group({ 'clip-path': 'url(#pattern-edge)' }), over = svg.group();
  const tiles = [], eyes = [];
  for (let i = -2; i <= 2; i++) for (let k = -1; k <= 1; k++) {
    const own = !i && !k;
    tiles.push({ i, k, own, e: floor.add('path', { class: 'plain' }) });
    eyes.push([floor.add('circle', { r: 7, style: 'fill:#fff;stroke:#1f1b2e;stroke-width:1.5' }), floor.add('circle', { r: 3, style: 'fill:#1f1b2e;stroke:none' })]);
  }
  const square = over.add('rect', { x: X0, y: Y0, width: S, height: S, class: 'dashed', style: 'stroke:var(--text);stroke-opacity:.7' }), mine = over.add('path', { class: 'bold', style: 'stroke:var(--text)' });
  const twins = over.add('path', { class: 'c heavy' }), pulled = over.add('path', { class: 'c heavy' });
  const pins = [[0, 0], [S, S]].map(([x, y]) => over.add('circle', { cx: X0 + x, cy: Y0 + y, r: 7, class: 'd dot', style: 'stroke:var(--card);stroke-width:2' }));
  const halos = [0, 1, 2, 3].map(() => over.add('circle', { r: 15, class: 'c halo' })), grips = halos.map(() => over.add('circle', { r: 8, class: 'c grip' }));
  let now = null; // the edge that was pulled last
  /** How a tile of the floor is turned by the second rule, in quarters with the clock: around each pinned corner lie four. */
  const quarter = (i, k) => (rule ? [[0, 3], [1, 2]][Math.abs(i % 2)][Math.abs(k % 2)] : 0);
  const spin = ([x, y], q) => { let p = [x - S / 2, y - S / 2]; for (let n = 0; n < q; n++) p = [-p[1], p[0]]; return [p[0] + S / 2, p[1] + S / 2]; };
  const d = (list, close = 'Z') => `M${list.map(([x, y]) => `${round(x + X0, 1)} ${round(y + Y0, 1)}`).join('L')}${close}`;
  const point = (n) => pts[edges()[n >> 1]][n % 2];
  function draw() {
    const o = outline(), eye = [0.66 * S, 0.34 * S], clear = Math.min(...o.map((p) => Math.hypot(p[0] - eye[0], p[1] - eye[1]))) > 13;
    tiles.forEach((t, j) => {
      const at = (p) => { const [x, y] = spin(p, quarter(t.i, t.k)); return [x + t.i * S, y + t.k * S]; }, even = (t.i + t.k) % 2 === 0;
      svg.set(t.e, { d: d(o.map(at)), style: even ? `fill:var(--accent);fill-opacity:${t.own ? 0.95 : 0.7}` : 'fill:var(--info);fill-opacity:.55' });
      const look = at([eye[0] + 2.5, eye[1]]), e = at(eye);
      svg.set(eyes[j][0], { cx: e[0] + X0, cy: e[1] + Y0 });
      svg.set(eyes[j][1], { cx: look[0] + X0, cy: look[1] + Y0 });
      for (const c of eyes[j]) svg.show(c, clear);
    });
    svg.set(mine, { d: d(o) });
    const line = (e) => (e === 'left' ? smooth([0, 0], pts.left, [0, S]) : e === 'top' ? smooth([0, 0], pts.top, [S, 0]) : smooth([S, 0], pts.right, [S, S]));
    const twin = { left: ([x, y]) => (rule ? [y, -x] : [x + S, y]), top: ([x, y]) => [x, y + S], right: ([x, y]) => [y, 2 * S - x] };
    svg.show(pulled, now !== null);
    svg.show(twins, now !== null);
    if (now) { const l = line(now); svg.set(pulled, { d: d(l, '') }); svg.set(twins, { d: d(l.map(twin[now]), ''), 'stroke-dasharray': '1 7' }); }
    for (const p of pins) svg.show(p, rule === 1);
    halos.forEach((h, n) => { const [x, y] = point(n); for (const e of [h, grips[n]]) svg.set(e, { cx: x + X0, cy: y + Y0 }); });
  }
  stage.drawn(draw);
  const REACH = 50;
  function pull(n, x, y) {
    const e = edges()[n >> 1], k = n % 2, home = e === 'top' ? [k ? 98 : 42, 0] : [e === 'right' ? S : 0, k ? 98 : 42];
    const to = [limit(Math.round(x), home[0] - (e === 'top' ? 20 : REACH), home[0] + (e === 'top' ? 20 : REACH)), limit(Math.round(y), home[1] - (e === 'top' ? REACH : 20), home[1] + (e === 'top' ? REACH : 20))];
    const from = pts[e][k];
    // As far on the way to the finger as it stays a tile.
    for (let t = 1; t > 0.05; t -= 0.1) {
      const next = copy(pts);
      next[e][k] = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
      if (fits(next)) { pts = next; now = e; return; }
    }
  }
  for (const n of [0, 1, 2, 3]) stage.handle({ at: () => { const [x, y] = point(n); return [x + X0, y + Y0]; }, to: (x, y) => pull(n, x - X0, y - Y0), axes: [
    { label: `Point ${n + 1}, to the side`, min: -60, max: S + 60, step: 4, get: () => point(n)[0], set: (v) => pull(n, v, point(n)[1]) },
    { label: `Point ${n + 1}, down`, min: -60, max: S + 60, step: 4, get: () => point(n)[1], set: (v) => pull(n, point(n)[0], v) }] });
  stage.numbers(() => `The square: 100 | your tile: **${Math.round(area(outline()) / S / S * 100)}**`);
  stage.choice({ label: 'The rule', options: ['Slide across', 'Turn about a corner'], get: () => rule, set: (v) => { if (v !== rule) { rule = v; pts = copy(FIRST); now = null; } } });
  stage.buttons([['Back to the square', () => { pts = { left: [[0, 42], [0, 98]], top: [[42, 0], [98, 0]], right: [[S, 42], [S, 98]] }; now = null; }]]);
  const away = (n) => { const e = edges()[n >> 1], p = point(n); return e === 'top' ? Math.abs(p[1]) : Math.abs(p[0] - (e === 'right' ? S : 0)); };
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: {
      out: () => !stage.held && !rule && pts.left.some((p) => p[0] <= -28),
      all: () => !stage.held && !rule && [0, 1, 2, 3].every((n) => away(n) >= 15),
      turn: () => !stage.held && rule === 1 && now !== null && [0, 1, 2, 3].some((n) => away(n) >= 24),
    },
    solve: {
      out: go(() => { rule = 0; pull(1, -36, 98); }),
      all: go(() => { rule = 0; pull(0, 22, 40); pull(2, 46, -24); pull(3, 98, 20); pull(1, -36, 98); }),
      turn: go(() => { if (!rule) { rule = 1; pts = copy(FIRST); } pull(1, -34, 98); }),
    },
  };
});
