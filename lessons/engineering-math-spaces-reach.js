// Two arrows in space, and a point that a finger pulls: it gets only to places x·a + y·b, which are a flat sheet. A third arrow
// either lies in that sheet or leads out of it. Seen at a slant, without perspective.
visual('engineering-math-spaces-reach', (stage) => {
  const W = 360, H = 312, U = 30, CX = 180, CY = 167, FLAT = 0.4, TALL = 0.92;
  const A = [2, 0, 1], B = [0, 2, 1], THIRD = [null, { name: 'c', v: [-2, 2, 0] }, { name: 'd', v: [0, 0, 2] }];
  const G = [2, -4, -1], F = [2, 2, 4];
  let x = 1, y = 0.5, z = 0, third = 0, view = -20;
  const been = new Map();

  // ---- The numbers ----
  const sum = (...list) => [0, 1, 2].map((i) => list.reduce((t, [k, v]) => t + k * v[i], 0));
  const foot = () => sum([x, A], [y, B]), tip = () => (third ? sum([1, foot()], [z, THIRD[third].v]) : foot());
  const same = (p, q) => p.every((v, i) => Math.abs(v - q[i]) < 1e-9);
  /** The sheet is shown up to |x|, |y| and |x + y| = 2, and c must not lead over its edge. */
  const fits = (p, q) => Math.max(Math.abs(p), Math.abs(q), Math.abs(p + q)) <= 2 && (third !== 1 || Math.max(Math.abs(p - z), Math.abs(q + z)) <= 2);
  function put(p, q) {
    let best = null;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const d = (i / 2 - p) ** 2 + (j / 2 - q) ** 2;
      if (fits(i / 2, j / 2) && (!best || d < best.d)) best = { d, p: i / 2, q: j / 2 };
    }
    [x, y] = [best.p, best.q];
  }

  // ---- The drawing ----
  /** Seen with the sheet rising away from the eye; view turns it, in degrees. */
  const see = ([p, q, h]) => {
    const t = (view - 45) * TAU / 360, c = Math.cos(t), s = Math.sin(t), side = p * c - q * s * -1, deep = -p * s + q * c;
    return [CX + side * U, CY - (deep * FLAT + h * TALL) * U];
  };
  const path = (list, end = '') => `M${list.map((p) => see(p).map((v) => v.toFixed(1)).join(' ')).join('L')}${end}`;
  const svg = stage.svg(W, H, 'Two arrows in space, the sheet of all points they reach, and two goals: g in the sheet, h above it');
  const g = svg.group(), ways = svg.group();
  const arrows = ['a heavy', 'b heavy', 'c heavy'].map((c) => svg.arrow(c)), over = svg.group();
  /** The first of some places for a name that is clear of all that is there, [x, y, half as wide, half as tall], or else the one with the most room. */
  const free = (places, taken) => {
    const room = ([x, y]) => Math.min(x - 9, W - 9 - x, y - 14, H - 4 - y, ...taken.map(([u, v, w, h]) => Math.max(Math.abs(u - x) - w, Math.abs(v - y + 5) - h)));
    return places.find((p) => room(p) >= 0) ?? places.reduce((p, q) => (room(q) > room(p) ? q : p));
  };
  /** Places for the name of an arrow from p to q: beyond its tip, then beside the tip, then beside its middle. */
  const beside = ([px, py], [qx, qy]) => { const l = Math.hypot(qx - px, qy - py) || 1, u = (qx - px) / l, v = (qy - py) / l, mx = (px + qx) / 2, my = (py + qy) / 2; return [[qx + u * 15, qy + v * 15], [qx - v * 17, qy + u * 17], [qx + v * 17, qy - u * 17], [mx - v * 16, my + u * 16], [mx + v * 16, my - u * 16]].map(([x, y]) => [x, y + 5]); };
  function draw() {
    const t = tip(), f = foot(), o = [0, 0, 0];
    if (!stage.held) been.set(t.join(), t);
    for (const part of [g, ways, over]) part.clear();
    const edge = [[2, 0], [0, 2], [-2, 2], [-2, 0], [0, -2], [2, -2]].map(([p, q]) => sum([p, A], [q, B]));
    g.add('path', { d: path(edge, 'Z'), class: 'd area', style: 'fill-opacity:.16' });
    for (let k = -2; k <= 2; k++) for (const [p, q] of [[A, B], [B, A]]) g.add('path', { d: path([sum([k, p], [Math.max(-2, -2 - k), q]), sum([k, p], [Math.min(2, 2 - k), q])]), class: 'd', style: 'stroke-opacity:.3;stroke-width:1' });
    for (const p of been.values()) { const [cx, cy] = see(p); g.add('circle', { cx, cy, r: 3, class: 'd solid plain' }); }
    // h stands over the sheet: a dashed line goes straight down to it.
    g.add('path', { d: path([F, [F[0], F[1], (F[0] + F[1]) / 2]]), class: 'f dashed' });
    const [fx, fy] = see(f), [tx, ty] = see(t), taken = [[fx, fy, 15, 17]];
    const name = (text, c, places) => { const [x, y] = free(places, taken); taken.push([x, y - 5, 16, 16]); over.add('text', { x, y, class: `${c} strong middle` }, text); };
    for (const [text, p] of [['g', G], ['h', F]]) {
      const [cx, cy] = see(p), there = same(p, t);
      g.add('circle', { cx, cy, r: there ? 13 : 9, class: `${there ? 'd' : 'f'} bold` });
      name(text, '', [[cx + 23, cy + 5], [cx - 23, cy + 5], [cx, cy - 17], [cx, cy + 27]]);
    }
    ways.add('path', { d: path([o, sum([x, A]), f]), class: 'a dashed' });
    ways.add('path', { d: path([o, sum([y, B]), f]), class: 'b dashed' });
    arrows[0].to(...see(o), ...see(A));
    arrows[1].to(...see(o), ...see(B));
    name('a', 'a', beside(see(o), see(A)));
    name('b', 'b', beside(see(o), see(B)));
    arrows[2].to(fx, fy, tx, ty);
    if (third) {
      const v = THIRD[third], end = z ? t : sum([1, f], [1, v.v]);
      if (!z) over.add('path', { d: path([f, end]), class: 'c dashed' });
      const places = beside([fx, fy], see(end));
      name(v.name, 'c', [...places.slice(3), ...places.slice(0, 3), [fx, fy - 15], [fx + 24, fy + 5], [fx, fy + 26]]);
    }
    over.add('circle', { cx: see(o)[0], cy: see(o)[1], r: 4, class: 'dot' });
    over.add('circle', { cx: fx, cy: fy, r: 14, class: 'e halo' });
    over.add('circle', { cx: fx, cy: fy, r: 8, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:${say(x)}] · [a:a] ${y < 0 ? '−' : '+'} [b:${say(Math.abs(y))}] · [b:b]${third ? ` ${z < 0 ? '−' : '+'} [c:${say(Math.abs(z))}] · [c:${THIRD[third].name}]` : ''} = (${tip().map((v) => say(v)).join(', ')})`);
  const axis = (label, get, set) => ({ label, min: -2, max: 2, step: 0.5, get, set });
  stage.handle({
    at: () => see(foot()),
    to: (px, py) => {
      const [o, a, b] = [[0, 0, 0], A, B].map(see), [ax, ay, bx, by] = [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1]], det = ax * by - bx * ay, [u, v] = [px - o[0], py - o[1]];
      put((u * by - bx * v) / det, (ax * v - u * ay) / det);
    },
    axes: [axis('How much of a', () => x, (v) => put(v, y)), axis('How much of b', () => y, (v) => put(x, v))],
  });
  stage.slider({ label: 'Walk around it', min: -80, max: 80, step: 5, get: () => view, set: (v) => { view = v; }, say: (v) => `${say(v)}°` });
  const setZ = (v) => { z = v; put(x, y); };
  stage.choice({ label: 'The arrows', options: ['a and b', 'with c', 'with d'], get: () => third, set: (k) => { if (k !== third) { third = k; setZ(0); more.show(k > 0); } } });
  const more = stage.stepper({ label: 'of the third arrow', color: 'c', min: -1, max: 1, get: () => z, set: setZ });
  more.show(false);
  const go = (k, p, q, r) => () => { third = k; z = r; put(p, q); more.show(k > 0); stage.update(); };
  return {
    checks: {
      sheet: () => !stage.held && same(tip(), G),
      inside: () => !stage.held && third === 1 && z !== 0 && same(tip(), G),
      out: () => !stage.held && third === 2 && same(tip(), F),
    },
    solve: { sheet: go(0, 1, -2, 0), inside: go(1, 0, -1, -1), out: go(2, 1, 1, 1) },
  };
});
