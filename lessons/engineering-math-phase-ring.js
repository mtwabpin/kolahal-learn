// Two amounts that change each other, as one point in a plane. To the right of the plane the height of the point runs on in time, below it its place sideways:
// each curve is one shadow of the same motion. A start anywhere on a ring gives the same ring, and the same two curves, only shifted.
visual('engineering-math-phase-ring', (stage) => {
  const W = 360, H = 322, L = 28, R = 178, T = 12, B = 162, U = 37.5, AX = 196, AR = 350, DT = 182, DB = 312, LONG = 14, STEP = 0.02, HIGH = 4 - Math.log(4) + 1;
  let x0 = 2.2, y0 = 1, first = null; // first: the start with which the ring of peak 3 was found

  // ---- The numbers ----
  const rate = (x, y) => [x * (1 - y), y * (x - 1)];
  /** One step of Runge and Kutta. Half of STEP gives the same rings to four digits. */
  function step([x, y], h) {
    const a = rate(x, y), b = rate(x + h / 2 * a[0], y + h / 2 * a[1]), c = rate(x + h / 2 * b[0], y + h / 2 * b[1]), d = rate(x + h * c[0], y + h * c[1]);
    return [x + h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]), y + h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1])];
  }
  /** What stays the same all along a ring. It is 2 in the middle. */
  const kept = (x, y) => x - Math.log(x) + y - Math.log(y);
  /** How far to the right the ring through a point goes. */
  function peak(x, y) {
    const k = kept(x, y) - 1;
    let a = 1, b = 5;
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (m - Math.log(m) < k) a = m; else b = m; }
    return a;
  }
  const way = (x, y) => { const list = [[x, y]]; for (let t = 0; t < LONG; t += STEP) list.push(step(list.at(-1), STEP)); return list; };
  /** After which time it is back: where it has gone once around the middle. */
  function round1(list) {
    let turned = 0;
    for (let i = 1; i < list.length; i++) {
      const [a, b] = [list[i - 1], list[i]].map(([x, y]) => Math.atan2(y - 1, x - 1));
      const d = b - a - Math.round((b - a) / TAU) * TAU;
      if (turned + d >= TAU) return (i - 1 + (TAU - turned) / d) * STEP;
      turned += d;
    }
    return LONG;
  }
  const still = () => x0 === 1 && y0 === 1;
  const RING = kept(3, 1);
  function put(x, y, finger) {
    [x, y] = [limit(x, 0.08, 4), limit(y, 0.08, 4)];
    if (Math.hypot(x - 1, y - 1) < (finger ? 0.14 : 0.02)) { [x0, y0] = [1, 1]; return; }
    // Out to the ring that still fits the picture, and with the finger close to the ring with peak 3, onto that.
    const onto = (k) => { let a = 0, b = 1, far = 1; while (kept(1 + (x - 1) * far, 1 + (y - 1) * far) < k && far < 9) far += 0.1; b = far; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (kept(1 + (x - 1) * m, 1 + (y - 1) * m) < k) a = m; else b = m; } return [1 + (x - 1) * a, 1 + (y - 1) * a]; };
    if (kept(x, y) > HIGH) [x, y] = onto(HIGH);
    if (finger) { const [u, v] = onto(RING); if (Math.hypot(u - x, v - y) < (first ? 0.2 : 0.12)) [x, y] = [u, v]; }
    [x0, y0] = [x, y];
  }

  // ---- The drawing ----
  const X = (v) => L + v * U, Y = (v) => B - v * U, A = (t) => AX + t / LONG * (AR - AX), D = (t) => DT + t / LONG * (DB - DT);
  const svg = stage.svg(W, H, 'A plane of small fish and large fish with the path of a point, the large fish over time at its right and the small fish over time below it');
  svg.add('path', { d: [1, 2, 3, 4].map((v) => `M${X(v)} ${T}V${B}M${X(v)} ${DT}V${DB}M${L} ${Y(v)}H${R}M${AX} ${Y(v)}H${AR}`).join(''), class: 'grid' });
  svg.add('path', { d: `M${L} ${T}V${B}H${R}M${AX} ${T}V${B}H${AR}M${L} ${DB}V${DT}H${R}`, class: 'axis' });
  let arrows = '';
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
    const px = X(0.3 + i * 0.57), py = Y(0.3 + j * 0.57), [u, v] = rate(0.3 + i * 0.57, 0.3 + j * 0.57), l = Math.hypot(u, v);
    if (l < 0.1) continue;
    const ux = u / l, uy = -v / l, tx = px + ux * 5, ty = py + uy * 5;
    arrows += `M${px - ux * 5} ${py - uy * 5}L${tx} ${ty}M${tx - ux * 4 - uy * 3} ${ty - uy * 4 + ux * 3}L${tx} ${ty}L${tx - ux * 4 + uy * 3} ${ty - uy * 4 - ux * 3}`;
  }
  svg.add('path', { d: arrows.replace(/-?\d+\.\d+/g, (n) => Number(n).toFixed(1)), class: 'f', style: 'stroke-opacity:.55;stroke-width:1.5' });
  for (const v of [1, 2, 3]) svg.add('text', { x: L - 6, y: Y(v) + 4, class: 'end' }, v);
  svg.add('text', { x: AR, y: B + 15, class: 'end' }, 'time →');
  svg.add('text', { x: L - 6, y: DB, transform: `rotate(-90 ${L - 6} ${DB})` }, '← time');
  svg.add('text', { x: AX + 7, y: T + 11, class: 'c strong' }, 'y');
  svg.add('text', { x: R - 2, y: DT + 16, class: 'a strong end' }, 'x');
  svg.add('text', { x: 204, y: 216, class: 'a strong' }, 'x: small fish');
  svg.add('text', { x: 204, y: 240, class: 'c strong' }, 'y: large fish');
  svg.add('text', { x: 204, y: 262 }, 'that eat them');
  const old = ['', '', ''].map(() => svg.add('path', { class: 'f dashed' }));
  const guide = svg.add('path', { class: 'f', style: 'stroke-opacity:.8' });
  const ring = svg.add('path', { class: 'e bold' }), right = svg.add('path', { class: 'c bold' }), down = svg.add('path', { class: 'a bold' });
  const balls = ['e', 'c', 'a'].map((c) => svg.add('circle', { r: 5, class: `${c} dot` }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  const line = (list, f) => list.filter((_, i) => i % 5 === 0).map((p, i) => f(p, i * 5 * STEP).map((n) => n.toFixed(1)).join(' ')).map((p, i) => (i ? 'L' : 'M') + p).join('');
  const three = (list, T1) => [line(list.slice(0, Math.ceil(T1 / STEP) + 5), ([x, y]) => [X(x), Y(y)]), line(list, ([, y], t) => [A(t), Y(y)]), line(list, ([x], t) => [X(x), D(t)])];
  let before = '', list = [], once = 0, time = 0, was = null;
  const run = stage.motion((s) => { time += s * 2.2; if (time >= once) { time = 0; run.rest(); } draw(); }, { go: false });
  function draw() {
    const now = [x0, y0].join();
    if (now !== before) {
      list = way(x0, y0);
      once = still() ? 0 : round1(list);
      three(list, once).forEach((d, i) => svg.set([ring, right, down][i], { d }));
      time = 0;
      if (before && !stage.calm && !still()) run?.go();
      before = now;
    }
    if (first !== was) { was = first; if (first) { const l = way(...first); three(l, round1(l)).forEach((d, i) => svg.set(old[i], { d })); } }
    const [px, py] = list[Math.min(list.length - 1, Math.round(time / STEP))];
    svg.set(guide, { d: `M${X(px)} ${Y(py)}H${A(time)}M${X(px)} ${Y(py)}V${D(time)}` });
    [[X(px), Y(py)], [A(time), Y(py)], [X(px), D(time)]].forEach(([cx, cy], i) => svg.set(balls[i], { cx, cy }));
    svg.show(balls[0], time > 0);
    for (const e of [halo, grip]) svg.set(e, { cx: X(x0), cy: Y(y0) });
  }
  stage.drawn(draw);
  stage.numbers(() => (still() ? '[a:x = 1] | [c:y = 1] | nothing changes' : `[a:x ${is(x0, 1)}] | [c:y ${is(y0, 1)}] | [a:x] peaks at ${say(peak(x0, y0), 1)} | one round takes ${say(once, 1)}`));
  stage.handle({
    at: () => [X(x0), Y(y0)], to: (x, y) => put((x - L) / U, (B - y) / U, true),
    axes: [
      { label: 'Small fish at the start', min: 0.1, max: 4, step: 0.05, get: () => x0, set: (v) => put(v, y0) },
      { label: 'Large fish at the start', min: 0.1, max: 4, step: 0.05, get: () => y0, set: (v) => put(x0, v) },
    ],
  });
  const three_ = () => !still() && Math.abs(peak(x0, y0) - 3) < 0.05;
  const go = (x, y) => () => { put(x, y); stage.update(); };
  return {
    checks: {
      rest: () => !stage.held && still(),
      peak: () => { const ok = !stage.held && three_(); if (ok && !first) { first = [x0, y0]; draw(); } return ok; },
      again: () => !stage.held && !!first && three_() && Math.hypot(x0 - first[0], y0 - first[1]) > 1,
    },
    film: { again: async (film) => { if (!first) { await film.set(0, 3, 1); await film.wait(0.3); first = [3, 1]; draw(); } await film.set(0, 0.4, 0.27); await film.wait(1); } },
    solve: { rest: go(1, 1), peak: go(3, 1), again: () => { first ??= [3, 1]; put(0.4, 0.48); const k = [0.4, 0.48]; for (let i = 0; i < 400 && kept(...k) < RING; i++) k[1] -= 0.001; put(...k); stage.update(); } },
  };
});
