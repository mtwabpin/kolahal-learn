// An arm that a motor turns to a mark. The motor pulls against where the arm will be in a moment: now, plus its speed times the time it looks ahead.
visual('engineering-feedback-arm', (stage) => {
  // Without the look ahead the arm swings with 1 per second: angle'' = -(angle + ahead · angle'). Degrees and seconds.
  const START = 60, END = 12, STEP = 0.01;
  let ahead = 0.4, now = 0.8, sliding = false, way = [];
  /** The whole motion from rest at 60°, by the classical Runge-Kutta method: [angle, speed] for each step. */
  function run() {
    const f = ([a, v]) => [v, -(a + ahead * v)], add = (p, q, h) => [p[0] + q[0] * h, p[1] + q[1] * h];
    let p = [START, 0];
    way = [p];
    for (let k = 0; k < END / STEP; k++) {
      const a = f(p), b = f(add(p, a, STEP / 2)), c = f(add(p, b, STEP / 2)), d = f(add(p, c, STEP));
      p = [0, 1].map((i) => p[i] + (a[i] + 2 * b[i] + 2 * c[i] + d[i]) * STEP / 6);
      way.push(p);
    }
  }
  run();
  const at = (s = now) => way[Math.round(s / STEP)], guess = () => at()[0] + ahead * at()[1], over = () => Math.max(0, -Math.min(...way.map(([a]) => a)));

  const W = 360, H = 326, PX = 150, PY = 134, LONG = 104, svg = stage.svg(W, H, 'An arm that turns to a mark, with a dashed arm for where the motor expects it, and below it the angle over time');
  const place = (deg, r) => [PX + r * Math.sin(deg * TAU / 360), PY - r * Math.cos(deg * TAU / 360)], p = (deg, r) => place(deg, r).map((v) => round(v, 1)).join(' ');
  svg.add('path', { d: `M${p(-75, LONG + 6)}A${LONG + 6} ${LONG + 6} 0 0 1 ${p(75, LONG + 6)}`, class: 'grid' });
  svg.add('path', { d: `M${PX} ${PY}V12`, class: 'd dashed' });
  svg.add('text', { x: PX + 8, y: 14, class: 'd' }, 'mark');
  const fan = svg.add('path', { class: 'b area plain' }), soon = svg.add('path', { class: 'b bold dashed' }), arm = svg.add('path', { class: 'a', style: 'stroke-width:9' });
  const pull = svg.add('path', { class: 'c heavy' }), head = svg.add('path', { class: 'c solid' });
  svg.add('circle', { cx: PX, cy: PY, r: 9, class: 'f dot' });
  const motor = svg.add('text', { x: 352, y: 40, class: 'c end strong' }), does = svg.add('text', { x: 352, y: 58, class: 'end' });
  const plot = stage.plot({ svg, x: [0, END], y: [-65, 65], box: [46, 168, 350, 314], xStep: 2, yStep: 30, numbers: false });
  for (const v of [60, 30, 0, -30, -60]) svg.add('text', { x: 31, y: plot.Y(v) + 4, class: 'end' }, `${say(v)}°`);
  svg.add('text', { x: 350, y: 163, class: 'end' }, '12 s');
  plot.inside.add('path', { d: `M46 ${plot.Y(0)}H350`, class: 'd dashed' });
  const curve = plot.points([], 'a bold'), line = plot.inside.add('path', { class: 'b bold' }), end = plot.inside.add('circle', { r: 5, class: 'b dot' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });

  function draw() {
    const [a, v] = at(), g = guess(), seen = limit(g, -100, 100);
    svg.set(arm, { d: `M${PX} ${PY}L${p(a, LONG)}` });
    svg.set(soon, { d: `M${PX} ${PY}L${p(seen, LONG)}` });
    svg.set(fan, { d: `M${PX} ${PY}L${p(a, LONG)}A${LONG} ${LONG} 0 0 ${seen > a ? 1 : 0} ${p(seen, LONG)}Z` });
    // The pull of the motor: an arrow around the pivot, as long as the pull is strong, and toward the side it turns to.
    const r = 34, to = limit(-g * 1.5, -110, 110), on = Math.abs(to) > 4, s = Math.sign(to), tip = place(to, r), back = place(to - s * 16, r - 7), front = place(to - s * 16, r + 7);
    svg.show(pull, on);
    svg.show(head, on);
    svg.set(pull, { d: `M${p(0, r)}A${r} ${r} 0 0 ${s > 0 ? 1 : 0} ${p(to - s * 8, r)}` });
    svg.set(head, { d: `M${[tip, back, front].map((q) => q.map((n) => round(n, 1)).join(' ')).join('L')}Z` });
    const still = Math.abs(g) < 4;
    svg.set(motor, {}, still ? 'motor rests' : g > 0 ? 'motor turns left' : 'motor turns right');
    svg.set(does, {}, still || Math.abs(v) < 1 ? '' : v * g > 0 ? 'and brakes' : 'and speeds up');
    curve.redo(way.filter((_, k) => k % 8 === 0).map(([b], k) => [k * 8 * STEP, b]));
    svg.set(line, { d: `M${plot.X(now)} ${plot.Y(a)}L${plot.X(now + ahead)} ${plot.Y(g)}` });
    svg.show(line, ahead);
    svg.set(end, { cx: plot.X(now + ahead), cy: plot.Y(g) });
    for (const e of [halo, grip]) svg.set(e, { cx: plot.X(now), cy: plot.Y(a) });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:arm] ${say(at()[0], 0)}° | [b:expected] ${say(guess(), 0)}° | past the mark by ${over() < 1e-6 ? '0°' : over() < 0.05 ? 'less than 0.05°' : `${say(over(), 1)}° at most`}`);
  const setNow = (v) => { now = limit(snap(v, 0.05), 0, 10); };
  stage.handle({ at: () => [plot.X(now), plot.Y(at()[0])], way: 'sideways', to: (x) => setNow(plot.xAt(x)), axes: [{ label: 'Time', min: 0, max: 10, step: 0.05, get: () => now, set: setNow, say: (v) => `${say(v)} seconds` }] });
  stage.slider({ label: 'How far the motor looks ahead', color: 'b', min: 0, max: 3, step: 0.1, get: () => ahead, set: (v) => { ahead = v; run(); }, say: (v) => `${say(v, 1)} s` });
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  const still = () => !stage.held && !sliding, is1 = (v) => Math.abs(ahead - v) < 0.01;
  const solve = (a, n) => () => { ahead = a; now = n; run(); stage.update(); };
  return {
    checks: { little: () => still() && is1(1.4), rests: () => still() && Math.abs(guess()) < 4 && at()[0] > 8, none: () => still() && is1(2) },
    solve: { little: solve(1.4, 0.8), rests: () => { let best = 0; for (let k = 0; k <= 60; k++) { now = round(k * 0.05); if (Math.abs(guess()) < Math.abs(at(best)[0] + ahead * at(best)[1])) best = now; } now = best; stage.update(); }, none: () => { ahead = 2; run(); stage.update(); } },
  };
});
