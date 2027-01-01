// A point b over a sheet that two arrows span. The point p is pulled over the sheet. Where e = b - p is square to one arrow is a line in the
// sheet, and the two lines cross in the nearest point: two equations for two numbers.
visual('engineering-math-least-square-on', (stage) => {
  const W = 360, H = 286, U = 43, CX = 180, CY = 178, FLAT = 0.52, TALL = 0.86;
  const A = [2, 1, 0], B = [0, 1, 1], GOAL = [3, 1, 4], X = [-0.25, 2], Y = [-0.25, 3];
  let x = 0.25, y = 1.25, view = 0;
  const found = new Set();

  // ---- The numbers ----
  const dot = (p, q) => p.reduce((t, v, i) => t + v * q[i], 0), long = (p) => Math.sqrt(dot(p, p));
  const at = (p, q) => A.map((v, i) => p * v + q * B[i]), left = () => GOAL.map((v, i) => v - at(x, y)[i]);
  const toA = () => dot(left(), A), toB = () => dot(left(), B), zero = (v) => Math.abs(v) < 0.02;
  const angle = (p) => Math.acos(limit(dot(left(), p) / long(left()) / long(p), -1, 1)) * 360 / TAU;
  function put(p, q, pull = true) {
    [x, y] = [limit(p, ...X), limit(q, ...Y)];
    if (!pull) return;
    // Close to one of the lines it goes onto it, and close to both onto the place where they cross.
    if (Math.hypot(x - 1, y - 2) < 0.16) [x, y] = [1, 2];
    else if (Math.abs(toA()) < 0.45) x = limit((7 - y) / 5, ...X);
    else if (Math.abs(toB()) < 0.22) y = limit((5 - x) / 2, ...Y);
  }

  // ---- The drawing: the sheet is the floor, whatever its place in space ----
  const unit = (p) => p.map((v) => v / long(p)), N = unit([1, -2, 2]), E1 = unit(A), E2 = [N[1] * E1[2] - N[2] * E1[1], N[2] * E1[0] - N[0] * E1[2], N[0] * E1[1] - N[1] * E1[0]];
  const MID = at(0.875, 1.375);
  const see = (p) => {
    const d = p.map((v, i) => v - MID[i]), [u, v, h] = [E1, E2, N].map((n) => dot(d, n)), t = (view + 20) * TAU / 360, c = Math.cos(t), s = Math.sin(t);
    return [CX + (u * c - v * s) * U, CY - ((u * s + v * c) * FLAT + h * TALL) * U];
  };
  const path = (list, end = '') => `M${list.map((p) => see(p).map((v) => v.toFixed(1)).join(' ')).join('L')}${end}`;
  const svg = stage.svg(W, H, 'A sheet with two arrows, a point b over it, and the way from a point p of the sheet to b');
  /** The first of some places for a name that is clear of all that is there, [x, y, half as wide, half as tall], or else the one with the most room. */
  const free = (places, taken) => {
    const room = ([x, y]) => Math.min(x - 9, W - 9 - x, y - 14, H - 4 - y, ...taken.map(([u, v, w, h]) => Math.max(Math.abs(u - x) - w, Math.abs(v - y + 5) - h)));
    return places.find((p) => room(p) >= 0) ?? places.reduce((p, q) => (room(q) > room(p) ? q : p));
  };
  const g = svg.group(), arrows = [svg.arrow('a heavy'), svg.arrow('b heavy')], over = svg.group();
  function draw() {
    if (!stage.held) { if (zero(toA())) found.add('a'); if (zero(toB())) found.add('b'); }
    g.clear();
    over.clear();
    g.add('path', { d: path([at(X[0], Y[0]), at(X[1], Y[0]), at(X[1], Y[1]), at(X[0], Y[1])], 'Z'), class: 'd area', style: 'fill-opacity:.14' });
    for (let k = 0; k <= 2; k++) g.add('path', { d: path([at(k, Y[0]), at(k, Y[1])]), class: 'd', style: 'stroke-opacity:.3;stroke-width:1' });
    for (let k = 0; k <= 3; k++) g.add('path', { d: path([at(X[0], k), at(X[1], k)]), class: 'd', style: 'stroke-opacity:.3;stroke-width:1' });
    if (found.has('a')) g.add('path', { d: path([at(1.45, -0.25), at(0.8, 3)]), class: 'a dashed bold' });
    if (found.has('b')) g.add('path', { d: path([at(-0.25, 2.625), at(2, 1.5)]), class: 'b dashed bold' });
    const o = see([0, 0, 0]), names = [], p = at(x, y), [px, py] = see(p), [gx, gy] = see(GOAL), e = left();
    [[A, 'a', 'a₁'], [B, 'b', 'a₂']].forEach(([v, c, name], k) => {
      const t = see(v), l = Math.hypot(t[0] - o[0], t[1] - o[1]), s = k ? -1 : 1;
      arrows[k].to(...o, ...t);
      const u = (t[0] - o[0]) / l, n = (t[1] - o[1]) / l, mx = (o[0] + t[0]) / 2, my = (o[1] + t[1]) / 2 + 5;
      names.push(free([[mx - n * 16 * s, my + u * 16 * s], [mx + n * 16 * s, my - u * 16 * s], [t[0] + u * 16, t[1] + n * 16 + 5]], [[px, py, 20, 17], ...names.map(([x, y]) => [x, y - 5, 20, 16])]));
      over.add('text', { x: names[k][0], y: names[k][1], class: `${c} strong middle` }, name);
    });
    over.add('circle', { cx: o[0], cy: o[1], r: 4, class: 'dot' });
    // A small square where e stands at a right angle to an arrow.
    for (const [v, c, on] of [[A, 'a', zero(toA())], [B, 'b', zero(toB())]]) {
      if (!on) continue;
      const u = unit(v).map((n) => n * 0.3), w = unit(e).map((n) => n * 0.3), add = (...q) => p.map((n, i) => n + q.reduce((t, m) => t + m[i], 0));
      over.add('path', { d: path([add(u), add(u, w), add(w)]), class: `${c} bold` });
    }
    over.add('path', { d: path([p, GOAL]), class: 'c heavy' });
    over.add('circle', { cx: gx, cy: gy, r: 6, class: 'dot' });
    over.add('text', { x: gx + 12, y: gy + 2, class: 'strong' }, 'b');
    const l = Math.hypot(gx - px, gy - py) || 1;
    over.add('text', { x: (gx + px) / 2 + (gy - py) / l * 15, y: (gy + py) / 2 - (gx - px) / l * 15 + 5, class: 'c strong middle' }, 'e');
    // Beside the point, where no other name is.
    const [nx, ny] = free([[24, 12], [-24, 12], [24, -8], [-24, -8], [0, 28]].map(([u, v]) => [px + u, py + v]), names.map(([x, y]) => [x, y - 5, 20, 16]));
    over.add('text', { x: nx, y: ny, class: 'e strong middle' }, 'p');
    over.add('circle', { cx: px, cy: py, r: 14, class: 'e halo' });
    over.add('circle', { cx: px, cy: py, r: 8, class: 'e grip' });
  }
  stage.drawn(draw);
  const turn = (v, on) => (on ? '**90°**' : `≈ ${say(angle(v), 0)}°`);
  stage.numbers(() => `[e:p] = [a:${say(x)}] · [a:a₁] ${y < 0 ? '−' : '+'} [b:${say(Math.abs(y))}] · [b:a₂] | [c:e] to [a:a₁] ${turn(A, zero(toA()))} | [c:e] to [b:a₂] ${turn(B, zero(toB()))} | length of [c:e] ${is(long(left()))}`);
  stage.handle({
    at: () => see(at(x, y)),
    to: (px, py) => {
      const [o, a, b] = [[0, 0, 0], A, B].map(see), [ax, ay, bx, by] = [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1]], d = ax * by - bx * ay, [u, v] = [px - o[0], py - o[1]];
      put(round((u * by - bx * v) / d, 2), round((ax * v - u * ay) / d, 2));
    },
    axes: [{ label: 'How much of the first arrow', min: X[0], max: X[1], step: 0.05, get: () => x, set: (v) => put(v, y, false) }, { label: 'How much of the second arrow', min: Y[0], max: Y[1], step: 0.05, get: () => y, set: (v) => put(x, v, false) }],
  });
  stage.slider({ label: 'Walk around it', min: -40, max: 40, step: 5, get: () => view, set: (v) => { view = v; }, say: (v) => `${say(v)}°` });
  const go = (p, q) => () => { [x, y] = [p, q]; stage.update(); };
  return {
    checks: { one: () => !stage.held && zero(toA()), two: () => !stage.held && zero(toB()), both: () => !stage.held && zero(toA()) && zero(toB()) },
    solve: { one: go(1.3, 0.5), two: go(0.5, 2.25), both: go(1, 2) },
  };
});
