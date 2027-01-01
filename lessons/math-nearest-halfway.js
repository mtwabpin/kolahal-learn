// Two stations on a grid, and the border between what is nearer to A and what is nearer to B. A finger pulls B from crossing to crossing. Where the border goes through the school, B leaves a mark.
visual('math-nearest-halfway', (stage) => {
  const W = 360, H = 310, U = 29, NX = 12, NY = 10, X = (x) => 6 + x * U, Y = (y) => H - 10 - y * U;
  const A = [2, 2], S = [6, 5]; // the school is 5 from A, so that there are many crossings that are 5 from it too
  let b = [7, 7], marks = new Map();
  const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), middle = () => [(A[0] + b[0]) / 2, (A[1] + b[1]) / 2], step = () => [b[0] - A[0], b[1] - A[1]];
  const even = () => Math.abs(far(S, b) - far(S, A)) < 1e-9;
  /** The side of the field that is nearer to A (1) or to B (-1): the field cut off at the border. */
  function side(way) {
    const [dx, dy] = step(), m = middle(), box = [[0, 0], [NX, 0], [NX, NY], [0, NY]], f = ([x, y]) => way * ((x - m[0]) * dx + (y - m[1]) * dy), out = [];
    box.forEach((p, k) => {
      const q = box[(k + 1) % 4], u = f(p), v = f(q);
      if (u <= 0) out.push(p);
      if (u * v < 0) out.push([p[0] + (q[0] - p[0]) * u / (u - v), p[1] + (q[1] - p[1]) * u / (u - v)]);
    });
    return out;
  }
  const path = (list) => (list.length ? `M${list.map(([x, y]) => `${round(X(x), 1)} ${round(Y(y), 1)}`).join('L')}Z` : '');
  const common = (a, c) => (c ? common(c, a % c) : Math.abs(a));
  /** A slope in words: up over right, as a fraction. */
  function slope(up, right) { if (!right) return 'none'; const g = common(up, right), s = up * right < 0 ? '−' : '', [u, r] = [Math.abs(up / g), Math.abs(right / g)]; return u ? `${s}${u}${r > 1 ? `/${r}` : ''}` : '0'; }

  const svg = stage.svg(W, H, 'A grid with the stations A and B, the school S, and the border between the places that are nearer to A and to B');
  const nearA = svg.add('path', { class: 'a area plain', style: 'fill-opacity:.2' }), nearB = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.2' });
  for (let x = 0; x <= NX; x++) svg.add('line', { x1: X(x), x2: X(x), y1: Y(0), y2: Y(NY), class: x ? 'grid' : 'axis' });
  for (let y = 0; y <= NY; y++) svg.add('line', { x1: X(0), x2: X(NX), y1: Y(y), y2: Y(y), class: y ? 'grid' : 'axis' });
  const old = svg.group(), ab = svg.add('line', { class: 'f dashed bold' }), ways = [svg.add('line', { class: 'a bold' }), svg.add('line', { class: 'b bold' })], border = svg.add('line', { class: 'e heavy' }), corner = svg.add('path', { class: 'e' });
  const INK = 'paint-order:stroke;stroke:var(--card);stroke-width:4px';
  const put = (c, name) => [svg.add('circle', { r: 8, class: `${c} dot` }), svg.add('text', { class: `${c} strong middle`, style: INK }, name)];
  const a_ = put('a', 'A'), s_ = put('d', 'S'), halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' }), nameB = svg.add('text', { class: 'b strong middle', style: INK }, 'B');
  const at = ([dot, text], p, lines) => { svg.set(dot, { cx: X(p[0]), cy: Y(p[1]) }); name(text, p, lines); };
  /** Puts the name of a point to the side where no line goes out from it. lines: the ways they go, [right, up]. */
  function name(text, [x, y], lines) {
    const ways = lines.map(([u, v]) => { const l = Math.hypot(u, v); return [u / l, v / l]; }), clear = ([u, v]) => Math.max(...ways.map((w) => w[0] * u + w[1] * v));
    const free = Array.from({ length: 8 }, (_, k) => [Math.cos(k * TAU / 8), Math.sin(k * TAU / 8)]).filter(([u, v]) => x + u * 0.8 > 0 && x + u * 0.8 < NX && y + v * 0.8 > 0 && y + v * 0.8 < NY).sort((p, q) => clear(p) - clear(q))[0];
    svg.set(text, { x: X(x) + free[0] * 21, y: Y(y) - free[1] * 21 + 5 });
  }
  stage.drawn(() => {
    svg.set(nearA, { d: path(side(1)) });
    svg.set(nearB, { d: path(side(-1)) });
    old.clear();
    for (const [x, y] of marks.values()) old.add('circle', { cx: X(x), cy: Y(y), r: 5, class: 'b bold', style: 'fill:var(--card)' });
    const m = middle(), [dx, dy] = step(), l = Math.hypot(dx, dy), [u, v] = [dx / l, dy / l];
    svg.set(ab, { x1: X(A[0]), y1: Y(A[1]), x2: X(b[0]), y2: Y(b[1]) });
    // The border is the edge that both sides have in common.
    const cut = side(1).filter(([x, y]) => Math.abs((x - m[0]) * dx + (y - m[1]) * dy) < 1e-6);
    if (cut.length > 1) svg.set(border, { x1: X(cut[0][0]), y1: Y(cut[0][1]), x2: X(cut.at(-1)[0]), y2: Y(cut.at(-1)[1]) });
    const c = (p, q) => `${round(X(m[0] + (u * p - v * q) * 0.35), 1)} ${round(Y(m[1] + (v * p + u * q) * 0.35), 1)}`; // the sign of a right angle
    svg.set(corner, { d: l > 1.5 ? `M${c(1, 0)}L${c(1, 1)}L${c(0, 1)}` : '' });
    ways.forEach((w, k) => { const p = k ? b : A; svg.show(w, even()); svg.set(w, { x1: X(S[0]), y1: Y(S[1]), x2: X(p[0]), y2: Y(p[1]) }); });
    const to = (p, q) => [q[0] - p[0], q[1] - p[1]], more = even() ? [to(S, A)] : [];
    at(a_, A, [to(A, b), ...(even() ? [to(A, S)] : [])]);
    at(s_, S, [to(S, b), [-dy, dx], [dy, -dx], ...more]);
    for (const e of [halo, grip]) svg.set(e, { cx: X(b[0]), cy: Y(b[1]) });
    name(nameB, b, [to(b, A), to(b, S)]);
  });
  stage.numbers(() => { const [dx, dy] = step(); return `slope of AB: ${slope(dy, dx)} | [e:slope of the border: ${slope(-dx, dy)}] | [a:SA = ${say(far(S, A), 1)}] | [b:SB ${is(far(S, b), 1)}]`; });
  const go = (x, y) => {
    const to = [limit(Math.round(x), 0, NX), limit(Math.round(y), 0, NY)];
    if ((to[0] === A[0] && to[1] === A[1]) || (to[0] === S[0] && to[1] === S[1])) return;
    b = to;
  };
  /** A crossing counts when the finger stays there. */
  const keep = () => { if (!stage.held && even()) marks.set(String(b), b); };
  stage.again.push(keep);
  stage.handle({
    at: () => [X(b[0]), Y(b[1])], to: (x, y) => go((x - 6) / U, (H - 10 - y) / U),
    axes: [{ label: 'B, from left to right', min: 0, max: NX, step: 1, get: () => b[0], set: (v) => go(v, b[1]) }, { label: 'B, from bottom to top', min: 0, max: NY, step: 1, get: () => b[1], set: (v) => go(b[0], v) }],
  });
  const put_ = (...list) => () => { for (const [x, y] of list) { go(x, y); stage.update(); } };
  return {
    checks: { upright: () => !stage.held && b[1] === A[1], school: () => !stage.held && even(), three: () => { keep(); return !stage.held && marks.size >= 4; } },
    solve: { upright: put_([8, 2]), school: put_([9, 1]), three: put_([10, 8], [3, 9], [1, 5]) },
    film: { three: async (film) => { await film.set(0, 10, 8); await film.set(0, 3, 9); await film.set(0, 1, 5); } },
  };
});
