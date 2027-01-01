// Principal components: a cloud of points in space, seen from a side that a finger chooses. What is seen is its shadow on the screen. How much of the whole spread is in that shadow is worked
// out from the points, and so are the three main directions: the eigenvectors of their covariance matrix.
visual('learning-machines-cluster-shadow', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 322, MIDDLE = [180, 118], SIZE = 112, DOME = [300, 262], ROUND = 46, BAR = [14, 270, 196];
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], unit = (p) => p.map((v) => v / Math.hypot(...p));
  /** What is right and what is up on the screen, for an eye in direction [eye]. */
  const screen = (eye) => { const right = unit(cross([0, 1, 0], eye)); return [right, cross(eye, right)]; };
  // A fish, flat and standing aslant in space: its side is toward [SIDE].
  const SIDE = unit([-0.5, 0.36, 0.79]), [LONG, HIGH] = screen(SIDE), random = draws(9);
  const POINTS = [];
  while (POINTS.length < 260) {
    const x = -1.35 + 2.35 * random(), y = -0.62 + 1.24 * random(), body = x > -0.85 ? 0.46 * Math.sqrt(Math.max(0, 1 - ((x - 0.08) / 0.92) ** 2)) : 0, tail = x < -0.68 ? 0.1 + 0.75 * (-0.68 - x) : 0;
    if (Math.abs(y) > Math.max(body, tail) || Math.hypot(x - 0.66, y - 0.1) < 0.1) continue;
    const z = (random() - 0.5) * (0.12 + 0.5 * body);
    POINTS.push([0, 1, 2].map((i) => x * LONG[i] + y * HIGH[i] + z * SIDE[i]));
  }
  const mean = [0, 1, 2].map((i) => POINTS.reduce((s, p) => s + p[i], 0) / POINTS.length);
  const EYE = [0, 1, 2].map((i) => 0.66 * LONG[i] + 0.1 * HIGH[i] - mean[i]);
  for (const p of POINTS) for (let i = 0; i < 3; i++) p[i] -= mean[i];
  const spread = [0, 1, 2].map((i) => [0, 1, 2].map((k) => POINTS.reduce((s, p) => s + p[i] * p[k], 0) / POINTS.length));
  const along = (v) => dot(v, spread.map((row) => dot(row, v))), ALL = spread[0][0] + spread[1][1] + spread[2][2];
  /** The main directions: the first by multiplying with the matrix again and again, the next one at right angles to it in the same way, and the third at right angles to both. */
  const MAIN = [];
  for (const start of [[1, 0.3, 0.2], [0.1, 1, 0.3]]) {
    let v = start;
    for (let i = 0; i < 200; i++) { v = spread.map((row) => dot(row, v)); for (const m of MAIN) { const d = dot(v, m); v = v.map((x, k) => x - d * m[k]); } v = unit(v); }
    MAIN.push(v);
  }
  MAIN.push(cross(...MAIN));
  const WIDE = MAIN.map((v) => Math.sqrt(along(v))), BEST = 1 - along(MAIN[2]) / ALL;
  let from = [0.3, -0.56]; // the place on the dome: how far right and up the eye is
  const eye = () => [from[0], from[1], Math.sqrt(Math.max(0, 1 - from[0] ** 2 - from[1] ** 2))], seen = () => 1 - along(eye()) / ALL;

  const svg = stage.svg(W, H, 'A cloud of points in space as it is seen from one side, with its three main directions, and a small dome that shows from where it is seen');
  const cloud = svg.group(), eyeball = svg.add('circle', { r: 5, class: 'e solid', style: 'stroke:var(--card);stroke-width:1.5' });
  const COLORS = ['c', 'd', 'b'], arrows = COLORS.map((c) => svg.arrow(`${c} bold`)), names = COLORS.map((c, i) => svg.add('text', { class: `${c} strong middle` }, i + 1));
  const dots = POINTS.map(() => cloud.add('circle', { r: 2.7, class: 'a solid plain' }));
  svg.add('circle', { cx: DOME[0], cy: DOME[1], r: ROUND, class: 'f area' });
  svg.add('path', { d: `M${DOME[0] - ROUND} ${DOME[1]}q${ROUND} 22 ${2 * ROUND} 0M${DOME[0]} ${DOME[1] - ROUND}q22 ${ROUND} 0 ${2 * ROUND}`, class: 'grid' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const [bx, by, bw] = BAR;
  svg.add('text', { x: bx, y: by - 10 }, 'spread in this picture');
  svg.add('rect', { x: bx, y: by, width: bw, height: 16, rx: 5, class: 'f area plain' });
  const bar = svg.add('rect', { x: bx, y: by, height: 16, rx: 5, class: 'a solid plain' }), says = svg.add('text', { y: by + 34, class: 'a strong' });
  stage.drawn(() => {
    const e = eye(), [right, up] = screen(e), at = (p) => [MIDDLE[0] + dot(p, right) * SIZE, MIDDLE[1] - dot(p, up) * SIZE];
    POINTS.forEach((p, i) => { const [x, y] = at(p); svg.set(dots[i], { cx: x, cy: y, style: `fill-opacity:${round(limit(0.7 + dot(p, e) * 0.35, 0.3, 1))}` }); });
    const [ex, ey] = at(EYE);
    svg.set(eyeball, { cx: ex, cy: ey });
    MAIN.forEach((m, i) => {
      const s = dot(m, e) < -0.02 || (i === 0 && dot(m, LONG) < 0) ? -1 : 1, l = WIDE[i] * 1.5, [x, y] = at(m.map((v) => v * l * s)), [dx, dy] = [x - MIDDLE[0], y - MIDDLE[1]], long = Math.hypot(dx, dy);
      arrows[i].to(MIDDLE[0], MIDDLE[1], x, y, 10);
      // A direction that points at the eye is only a dot, and has no number.
      svg.show(names[i], long > 16);
      svg.set(names[i], { x: x + dx / (long || 1) * 12, y: y + dy / (long || 1) * 12 + 5 });
    });
    for (const c of [halo, grip]) svg.set(c, { cx: DOME[0] + from[0] * ROUND, cy: DOME[1] - from[1] * ROUND });
    svg.set(bar, { width: bw * seen() });
    svg.set(says, { x: bx }, `${say(seen() * 100, 0)}% of all`);
  });
  const look = (x, y) => { const r = Math.hypot(x, y), k = r > 0.92 ? 0.92 / r : 1; from = [x * k, y * k]; };
  stage.handle({ at: () => [DOME[0] + from[0] * ROUND, DOME[1] - from[1] * ROUND], to: (x, y) => look((x - DOME[0]) / ROUND, (DOME[1] - y) / ROUND), axes: [
    { label: 'Seen from left or right', min: -0.92, max: 0.92, step: 0.02, get: () => from[0], set: (v) => look(v, from[1]) },
    { label: 'Seen from below or above', min: -0.92, max: 0.92, step: 0.02, get: () => from[1], set: (v) => look(from[0], v) },
  ] });
  const go = (x, y) => () => { from = [x, y]; stage.update(); };
  return {
    checks: { wide: () => !stage.held && seen() >= 0.95, narrow: () => !stage.held && seen() <= 0.25 },
    solve: { wide: go(MAIN[2][0] * Math.sign(MAIN[2][2]), MAIN[2][1] * Math.sign(MAIN[2][2])), narrow: go(MAIN[0][0] * Math.sign(MAIN[0][2]), MAIN[0][1] * Math.sign(MAIN[0][2])) },
  };
});
