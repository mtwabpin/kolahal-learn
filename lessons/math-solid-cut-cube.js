// A cube cut in two by the plane through three points on its edges. The points can go round a corner of the cube, and the piece in front is pulled off.
visual('math-solid-cut-cube', (stage) => {
  const W = 360, H = 262, U = 114, TILT = 30 * TAU / 360, APART = 172;
  // The upright edge at x = 0, y = 0 is in front; x goes away to the right, y away to the left, z up.
  const FACES = [[[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]],
    [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]];
  let p = -0.3, q = 0.7, r = 0.6, pull = 0;
  /** Where the three points are: P goes down the front edge and then along the bottom, Q up the right edge and then along the top, R on the left edge. */
  const P = (v = p) => (v < 0 ? [0, 0, -v] : [v, 0, 0]), Q = (v = q) => (v < 1 ? [1, 0, v] : [1, v - 1, 1]), R = (v = r) => [0, 1, v];
  const minus = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const length = (a) => Math.sqrt(dot(a, a)), same = (a, b) => length(minus(a, b)) < 1e-6;

  /** The two pieces, as lists of faces, and the cut, as a list of corners in their order. The front piece is the one with the corner on top in front. */
  function halves() {
    const n = cross(minus(Q(), P()), minus(R(), P())), sign = Math.sign(dot(n, minus([0, 0, 1], P())));
    const over = (a) => { const v = sign * dot(n, minus(a, P())); return Math.abs(v) < 1e-9 ? 0 : v; }, edge = [], front = [], rest = [];
    for (const face of FACES) {
      const [f, b] = [[], []];
      face.forEach((a, i) => {
        const c = face[(i + 1) % 4], [u, v] = [over(a), over(c)];
        if (u >= 0) f.push(a);
        if (u <= 0) b.push(a);
        if (u === 0) edge.push(a);
        if (u * v < 0) { const m = a.map((w, k) => w + (c[k] - w) * u / (u - v)); f.push(m); b.push(m); edge.push(m); }
      });
      if (f.length > 2) front.push(f);
      if (b.length > 2) rest.push(b);
    }
    const corners = edge.filter((a, i) => edge.findIndex((b) => same(a, b)) === i), middle = [0, 1, 2].map((i) => corners.reduce((s, a) => s + a[i], 0) / corners.length);
    const e1 = minus(corners[0], middle), e2 = cross(n, e1).map((v) => v / length(n)), turn = (a) => Math.atan2(dot(minus(a, middle), e2), dot(minus(a, middle), e1));
    return { front, rest, cut: corners.sort((a, b) => turn(a) - turn(b)) };
  }
  /** The name of the cut, from its sides and its corners. */
  function named(cut) {
    const n = cut.length, sides = cut.map((a, i) => minus(cut[(i + 1) % n], a)), l = sides.map(length), equal = Math.max(...l) - Math.min(...l) < 1e-6;
    const square = (i) => Math.abs(dot(sides[i], sides[(i + 1) % n])) < 1e-6, along = (i) => length(cross(sides[i], sides[(i + 2) % n])) < 1e-6;
    const corner = (i) => dot(sides[i], sides[(i + 1) % n]) / l[i] / l[(i + 1) % n], even = equal && sides.every((_, i) => Math.abs(corner(i) - corner(0)) < 1e-6);
    if (n === 3) return equal ? 'triangle, all sides equal' : 'triangle';
    if (n === 4) return square(0) && square(1) && square(2) ? (equal ? 'square' : 'rectangle') : along(0) && along(1) ? (equal ? 'rhombus' : 'parallelogram') : 'trapezoid';
    return n === 5 ? 'pentagon' : even ? 'hexagon, all sides equal' : 'hexagon';
  }

  const near = ([x, y, z]) => -(x + y) * Math.SQRT1_2 * Math.cos(TILT) + z * Math.sin(TILT);
  const see = ([x, y, z], shift = 0) => [W / 2 + shift + (x - y) * Math.SQRT1_2 * U, 232 - ((x + y) * Math.SQRT1_2 * Math.sin(TILT) + z * Math.cos(TILT)) * U];
  const left = () => -pull * APART / 2, right = () => pull * APART / 2;
  const points = (list, shift) => list.map((a) => see(a, shift).map((v) => v.toFixed(1)).join()).join(' ');
  const svg = stage.svg(W, H, 'A cube, cut through three points on its edges, and the shape of the cut');
  const body = svg.group(), over = svg.group();
  const middle = (f) => near([0, 1, 2].map((i) => f.reduce((s, a) => s + a[i], 0) / f.length));
  function piece(faces, shift, opacity) {
    for (const f of [...faces].sort((a, b) => middle(a) - middle(b))) {
      // Seen from here are the two upright faces in front and the top. The others show through a little.
      const front = f.every((a) => a[1] === 0) || f.every((a) => a[0] === 0), top = f.every((a) => a[2] === 1), hidden = !front && !top;
      body.add('polygon', { points: points(f, shift), class: `a${hidden ? ' dashed' : ''}`, style: `fill:color-mix(in srgb,var(--c) ${top ? 26 : f.every((a) => a[1] === 0) ? 44 : 34}%,var(--card));fill-opacity:${hidden ? 0 : opacity};stroke-opacity:${hidden ? 0.5 : 1}` });
    }
  }
  function draw() {
    body.clear();
    over.clear();
    const { front, rest, cut } = halves();
    piece(rest, left(), 0.8);
    body.add('polygon', { points: points(cut, left()), class: 'e bold', style: 'fill:color-mix(in srgb,var(--c) 55%,var(--card));fill-opacity:.92' });
    piece(front, right(), pull ? 0.8 : 0.4);
    body.add('polygon', { points: points(cut, right()), class: pull ? 'e dashed' : 'e bold' });
    for (const [a, color, name, dx, dy] of [[P(), 'b', 'P', p < 0 ? 25 : 0, p < 0 ? 5 : 29], [Q(), 'b', 'Q', 5, -19], [R(), 'b', 'R', -5, -19]]) {
      const [cx, cy] = see(a, left());
      over.add('circle', { cx, cy, r: 14, class: `${color} halo` });
      over.add('circle', { cx, cy, r: 8, class: `${color} grip` });
      over.add('text', { x: cx + dx, y: cy + dy, class: `${color} strong middle` }, name);
    }
    const [cx, cy] = knob();
    over.add('circle', { cx, cy, r: 14, class: 'd halo' });
    over.add('circle', { cx, cy, r: 8, class: 'd grip' });
  }
  const knob = () => see([0, 0, 1], right());
  stage.drawn(draw);
  stage.numbers(() => `[e:The cut:] **${named(halves().cut)}**`);
  /** The step of a point that lies closest to the finger. */
  const closest = (where, low, high, x, y) => {
    let best = low, least = Infinity;
    for (let v = low; v <= high + 1e-9; v += 0.1) { const [a, b] = see(where(v), left()), d = Math.hypot(a - x, b - y); if (d < least) [best, least] = [v, d]; }
    return snap(best, 0.1);
  };
  const point = (label, where, low, high, get, set) => stage.handle({
    at: () => see(where(), left()), to: (x, y) => set(closest(where, low, high, x, y)),
    axes: [{ label, min: low, max: high, step: 0.1, get, set: (v) => set(snap(v, 0.1)) }],
  });
  point('P, up the front edge or along the bottom', P, -0.5, 0.6, () => p, (v) => { p = v; });
  point('Q, on the right edge or along the top', Q, 0.2, 1.6, () => q, (v) => { q = v; });
  point('R, on the left edge', R, 0, 1, () => r, (v) => { r = v; });
  stage.handle({
    at: knob, way: 'sideways', to: (x) => { const v = (x - W / 2) / (APART / 2); pull = v < 0.06 ? 0 : v > 0.94 ? 1 : v; },
    axes: [{ label: 'How far the front piece is pulled off', min: 0, max: 1, step: 0.1, get: () => pull, set: (v) => { pull = v; }, say: (v) => `${Math.round(v * 100)}%` }],
  });
  const kind = (n) => { const { cut } = halves(); return cut.length === n && named(cut); };
  const go = (a, b, c, d) => () => { [p, q, r, pull] = [a, b, c, d]; stage.update(); };
  return {
    checks: { square: () => kind(4) === 'square' && pull > 0.5, triangle: () => String(kind(3)).includes('equal'), five: () => kind(5) !== false, six: () => String(kind(6)).includes('equal') },
    solve: { square: go(-0.4, 0.4, 0.4, 1), triangle: go(0, 1, 1, 1), five: go(-0.2, 0.8, 0.8, 1), six: go(0.5, 1.5, 0.5, 1) },
  };
});
