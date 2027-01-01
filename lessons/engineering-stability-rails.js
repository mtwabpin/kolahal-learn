// The poles of a closed loop run on fixed rails when the gain grows. The finger pulls one along, and below is the answer of the loop to a step.
visual('engineering-stability-rails', (stage) => {
  // The open loop is K / (s (s + 1) (s + 2)). Closed: s³ + 3s² + 2s + K = 0. Time in seconds.
  const END = 30, STEP = 0.01, MOST = 8;
  let gain = 0.1, answer = [], peak = 0;
  /** The three poles: one is real and left of -2, found by halving. What is left is a quadratic. Each is [re, im], the upper of a pair first. */
  function poles(k) {
    let a = -5, b = -2;
    for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (m * (m + 1) * (m + 2) + k > 0) b = m; else a = m; }
    const p = 3 + a, q = a * p + 2, d = p * p / 4 - q;
    return [...(d >= 0 ? [[-p / 2 + Math.sqrt(d), 0], [-p / 2 - Math.sqrt(d), 0]] : [[-p / 2, Math.sqrt(-d)], [-p / 2, -Math.sqrt(-d)]]), [a, 0]];
  }
  /** The answer to a step of 1, from the differential equation y''' + 3y'' + 2y' + K y = K, by the midpoint method. */
  function run() {
    let p = [0, 0, 0];
    const f = ([y, v, a]) => [v, a, gain * (1 - y) - 2 * v - 3 * a], add = (u, w, h) => u.map((n, i) => n + w[i] * h);
    answer = [0];
    for (let k = 0; k < END / STEP; k++) { p = add(p, f(add(p, f(p), STEP / 2)), STEP); answer.push(p[0]); }
    peak = Math.max(...answer);
  }
  run();
  const track = Array.from({ length: 161 }, (_, k) => round(k * 0.05)), paths = track.map((k) => poles(k));

  const W = 360, H = 326, svg = stage.svg(W, H, 'The plane of s with three poles on rails, and below it the answer of the loop to a step');
  const plane = stage.plot({ svg, x: [-4, 2], y: [-1.9, 1.9], box: [14, 10, 350, 184], xStep: 1, yStep: 1, numbers: false });
  plane.inside.add('rect', { x: plane.X(0), y: plane.top, width: plane.right - plane.X(0), height: plane.bottom - plane.top, class: 'c area plain' });
  for (const v of [-3, -2, -1, 1]) svg.add('text', { x: plane.X(v), y: 200, class: 'middle' }, say(v));
  svg.add('text', { x: plane.X(0), y: 200, class: 'middle' }, '0');
  for (const v of [1, -1]) svg.add('text', { x: 346, y: plane.Y(v) + 4, class: 'end' }, `${say(v)}i`);
  const fine = Array.from({ length: 400 }, (_, k) => poles(MOST * (k / 399) ** 2));
  for (const i of [0, 1, 2]) plane.points(fine.map((p) => p[i]), 'f bold');
  for (const v of [0, -1, -2]) plane.inside.add('circle', { cx: plane.X(v), cy: plane.Y(0), r: 3, class: 'f solid plain' });
  const crosses = [0, 1, 2].map(() => svg.add('path', { class: 'e heavy' })), halo = svg.add('circle', { r: 15, class: 'e halo' });
  const plot = stage.plot({ svg, x: [0, END], y: [0, 2.2], box: [34, 216, 350, 310], xStep: 5, yStep: 1, numbers: false });
  for (const v of [1, 2]) svg.add('text', { x: 29, y: plot.Y(v) + 4, class: 'end' }, v);
  svg.add('text', { x: 350, y: 324, class: 'end' }, '30 s');
  plot.inside.add('path', { d: `M34 ${plot.Y(1)}H350`, class: 'd dashed' });
  const curve = plot.points([], 'a bold');

  stage.drawn(() => {
    const now = poles(gain);
    now.forEach(([x, y], k) => svg.set(crosses[k], { d: `M${round(plane.X(x) - 6, 1)} ${round(plane.Y(y) - 6, 1)}l12 12m0 -12l-12 12` }));
    svg.set(halo, { cx: plane.X(now[0][0]), cy: plane.Y(now[0][1]) });
    curve.redo(answer.filter((_, k) => k % 10 === 0).map((v, k) => [k * 10 * STEP, v]));
  });
  const words = () => (gain >= 6 ? 'the swings never die away' : peak < 1.002 ? 'not past the wanted value' : `${Math.round((peak - 1) * 100)}% past the wanted value`);
  stage.numbers(() => `gain K = ${say(gain)} | ${words()}`);
  const set = (v) => { const next = limit(snap(v, 0.05), 0.05, MOST); if (next !== gain) { gain = next; run(); } };
  stage.handle({
    at: () => { const [x, y] = poles(gain)[0]; return [plane.X(x), plane.Y(y)]; },
    // The place on the rail of this pole that is nearest to the finger.
    to: (x, y) => { let best = 1, least = Infinity; paths.forEach((p, k) => { const d = Math.hypot(plane.X(p[0][0]) - x, plane.Y(p[0][1]) - y); if (k && d < least) [best, least] = [k, d]; }); set(track[best]); },
    axes: [{ label: 'Gain of the loop', min: 0.05, max: MOST, step: 0.05, get: () => gain, set }],
  });
  const free = () => !stage.held, solve = (k) => () => { set(k); stage.update(); };
  return {
    checks: { meet: () => free() && gain >= 0.349 && gain <= 0.451, over: () => free() && peak > 1.13 && peak < 1.17, never: () => free() && gain >= 6 },
    solve: { meet: solve(0.4), over: solve(1), never: solve(6) },
  };
});
