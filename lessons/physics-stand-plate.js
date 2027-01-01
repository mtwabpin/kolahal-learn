// A square plate is held in the middle and stroked with a bow. A finger on its edge keeps that place still, and sand gathers where nothing moves.
visual('physics-stand-plate', (stage) => {
  // A model: the shapes cos(mπx)·cos(nπy) of a square with free edges. Two with the same tone mix, so that the finger's place is at rest.
  const shape = (m, n) => (x, y) => Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y), N = 48, CUT = 72;
  const one = (f) => ({ make: () => f }), two = (m, n) => {
    const [p, q] = [shape(m, n), shape(n, m)];
    return { make: (t, b) => { let [u, v] = [q(...t), -p(...t)]; if (Math.hypot(u, v) < 0.05) [u, v] = [p(...b), q(...b)]; const l = Math.hypot(u, v) || 1; return (x, y) => (u * p(x, y) + v * q(x, y)) / l; } };
  };
  const less = (m, n) => one((x, y) => shape(m, n)(x, y) - shape(n, m)(x, y));
  // From the lowest tone up. Each has its middle at rest, where the plate is held.
  const TONES = [one(shape(1, 1)), less(2, 0), two(2, 1), two(3, 0), two(3, 1), two(3, 2), less(4, 0), two(4, 1), one(shape(3, 3)), less(4, 2)];
  /** A place on the edge, 0 to 47 clockwise from the upper left corner, 12 to a side: [x, y] from 0 to 1. */
  const spot = (i) => { const k = ((i % N) + N) % N, s = (k % 12) / 12; return [[s, 0], [1, s], [1 - s, 1], [0, 1 - s]][Math.floor(k / 12)]; };
  let finger = 2, bow = 30, tone = null, field = null, pieces = 0, age = 0;
  /** The lowest tone that is at rest under the finger and swings widely under the bow. */
  function listen() {
    const t = spot(finger), b = spot(bow);
    for (const { make } of TONES) {
      const f = make(t, b), grid = new Float32Array((CUT + 1) ** 2);
      let most = 0;
      for (let j = 0; j <= CUT; j++) for (let i = 0; i <= CUT; i++) { const v = f(i / CUT, j / CUT); grid[j * (CUT + 1) + i] = v; most = Math.max(most, Math.abs(v)); }
      if (Math.abs(f(...t)) > 0.1 * most || Math.abs(f(...b)) < 0.45 * most) continue;
      for (let i = 0; i < grid.length; i++) grid[i] /= most;
      return { f, grid, most };
    }
    return null;
  }
  /** Into how many pieces the lines cut the plate. */
  function count({ f, most }) {
    const M = 60, sign = [], seen = new Set();
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const v = f((i + 0.56) / M, (j + 0.47) / M); sign.push(Math.abs(v) < 0.06 * most ? 0 : Math.sign(v)); } // 0: on a line
    let n = 0;
    for (let s = 0; s < M * M; s++) {
      if (!sign[s] || seen.has(s)) continue;
      const stack = [s];
      let size = 0;
      seen.add(s);
      while (stack.length) { const c = stack.pop(), i = c % M; size++; for (const [d, ok] of [[-1, i > 0], [1, i < M - 1], [-M, c >= M], [M, c < M * (M - 1)]]) if (ok && !seen.has(c + d) && sign[c + d] === sign[s]) { seen.add(c + d); stack.push(c + d); } }
      if (size > 8) n++;
    }
    return n;
  }
  let seed = 7;
  const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const sand = Array.from({ length: 900 }, () => [chance(), chance()]);
  /** A grain hops the farther, the wider the plate swings under it, in any direction. */
  function hop(times) {
    if (!field) return;
    for (let k = 0; k < times; k++) for (const g of sand) {
      const v = Math.abs(field.grid[Math.round(g[1] * CUT) * (CUT + 1) + Math.round(g[0] * CUT)]), a = chance() * TAU, l = 0.06 * v;
      for (const [i, d] of [[0, Math.cos(a)], [1, Math.sin(a)]]) { const to = g[i] + l * d; g[i] = to < 0 ? -to : to > 1 ? 2 - to : to; }
    }
  }

  const X0 = 72, Y0 = 46, S = 216, OUT = 20, svg = stage.svg(360, 308, 'A square plate with sand on it, seen from above. At its edge a finger holds it and a bow strokes it');
  svg.add('rect', { x: X0, y: Y0, width: S, height: S, rx: 3, class: 'f bold', style: 'fill:var(--tile)' });
  const up = svg.add('path', { class: 'a plain', style: 'fill:var(--c);fill-opacity:.2' }), down = svg.add('path', { class: 'b plain', style: 'fill:var(--c);fill-opacity:.16' });
  const grains = svg.add('path', { style: 'stroke:var(--text);stroke-width:2' });
  svg.add('circle', { cx: X0 + S / 2, cy: Y0 + S / 2, r: 5, class: 'f dot' });
  const marks = ['d', 'e'].map((c) => ({ stem: svg.add('path', { class: `${c} heavy` }), halo: svg.add('circle', { r: 14, class: `${c} halo` }), grip: svg.add('circle', { r: 8, class: `${c} grip` }) }));
  /** Where a handle is: a little outside of its place on the edge, at a corner outside of both sides. */
  const outside = (i) => { const [x, y] = spot(i), side = (v) => (v === 0 ? -1 : v === 1 ? 1 : 0), k = side(x) && side(y) ? 0.75 : 1; return [X0 + S * x + OUT * k * side(x), Y0 + S * y + OUT * k * side(y)]; };
  const pour = () => svg.set(grains, { d: sand.map(([x, y]) => `M${round(X0 + 2 + x * (S - 4), 1)} ${round(Y0 + 2 + y * (S - 4), 1)}h0`).join('') });
  let last = '';
  function draw() {
    const key = `${finger} ${bow}`;
    if (key !== last) {
      last = key;
      field = listen();
      pieces = field ? count(field) : 0;
      tone = field;
      age = 0;
      const paint = ['', ''], H = S / CUT;
      if (field) for (let j = 0; j < CUT; j++) for (let i = 0, from = 0; i < CUT; i++) {
        const sign = (k) => field.f((k + 0.5) / CUT, (j + 0.5) / CUT) > 0;
        if (i === CUT - 1 || sign(i) !== sign(i + 1)) { paint[sign(i) ? 0 : 1] += `M${X0 + from * H} ${Y0 + j * H}h${(i + 1 - from) * H}v${H}h${-(i + 1 - from) * H}z`; from = i + 1; }
      }
      svg.set(up, { d: paint[0] });
      svg.set(down, { d: paint[1] });
      if (stage.calm) { hop(500); age = 9; } else motion?.go();
    }
    [finger, bow].forEach((i, k) => {
      const [x, y] = outside(i), [u, v] = spot(i);
      svg.set(marks[k].stem, { d: `M${round(x, 1)} ${round(y, 1)}L${round(X0 + S * u, 1)} ${round(Y0 + S * v, 1)}` });
      for (const e of [marks[k].halo, marks[k].grip]) svg.set(e, { cx: x, cy: y });
    });
    pour();
  }
  let motion = null;
  motion = stage.motion((s) => {
    const before = age;
    age += s;
    hop(3);
    pour();
    if (before < 1.5 && age >= 1.5) stage.update(); // now the figure can be seen, and a task counts
    if (age > 7) motion.rest();
  }, { held: false });
  field = listen();
  hop(500);
  stage.drawn(draw);
  age = 9;
  stage.numbers(() => (tone ? `The plate swings in **${pieces} pieces** | [a:Up] while [b:down]` : 'No clear tone: move the bow or the finger'));
  /** The nearest place on the edge, unless the other one is too close. */
  const near = (x, y) => { let best = 0, far = Infinity; for (let i = 0; i < N; i++) { const [a, b] = outside(i), d = Math.hypot(a - x, b - y); if (d < far) [best, far] = [i, d]; } return best; };
  const free = (i, other) => { const d = Math.abs(i - other); return Math.min(d, N - d) >= 4; };
  const hold = (i) => { i = Math.round(i) % N; if (free(i, bow)) finger = i; }, stroke = (i) => { i = Math.round(i) % N; if (free(i, finger)) bow = i; };
  const where = (i) => `${['top', 'right', 'bottom', 'left'][Math.floor(i / 12) % 4]} side, ${i % 12} of 12`;
  stage.handle({ at: () => outside(finger), to: (x, y) => hold(near(x, y)), axes: [{ label: 'The finger on the edge', min: 0, max: N - 1, step: 1, get: () => finger, set: hold, say: where }] });
  stage.handle({ at: () => outside(bow), to: (x, y) => stroke(near(x, y)), axes: [{ label: 'The bow on the edge', min: 0, max: N - 1, step: 1, get: () => bow, set: stroke, say: where }] });
  const calm = () => !stage.held && tone && (stage.calm || age >= 1.5), go = (a, b) => () => { [finger, bow] = [a, b]; draw(); hop(400); age = 9; stage.update(); };
  const cross = (f) => tone && f(0.5, 0.2) ** 2 + f(0.2, 0.5) ** 2 < 1e-6, slant = (f) => tone && f(0.2, 0.2) ** 2 + f(0.8, 0.2) ** 2 < 1e-6;
  return {
    checks: { cross: () => calm() && pieces === 4 && cross(tone.f), slant: () => calm() && pieces === 4 && slant(tone.f), many: () => calm() && pieces >= 6 },
    solve: { cross: go(6, 24), slant: go(12, 30), many: go(3, 19) },
  };
});
