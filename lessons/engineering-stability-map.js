// A map of what may go wrong with a loop: to the right more delay than planned, upward more gain. The finger moves the real machine away from the plan.
visual('engineering-stability-map', (stage) => {
  // The plan is L = 1 / (s (s + 1) (s + 2)). The machine has [times] of its gain and [late] seconds of delay more.
  const END = 40, STEP = 0.01, FAR = 3, HIGH = 8, LOW = 0.5;
  let late = 0.4, times = 2, answer = [];
  /** How much delay a loop with gain k can take: the phase that is left where its size is 1, divided by that frequency. */
  function room(k) {
    let a = 1e-3, b = 10;
    for (let i = 0; i < 60; i++) { const w = Math.sqrt(a * b); if (k / (w * Math.hypot(w, 1) * Math.hypot(w, 2)) > 1) a = w; else b = w; }
    return Math.max(0, (Math.PI / 2 - Math.atan(a) - Math.atan(a / 2)) / a);
  }
  const holds = () => times < 5.999 && late < room(times);
  /** The answer to a step: y''' + 3y'' + 2y' = K (1 - y), with the y of [late] seconds ago. */
  function run() {
    const n = Math.round(late / STEP), f = ([, v, a], e) => [v, a, times * e - 2 * v - 3 * a], add = (u, w, h) => u.map((x, i) => x + w[i] * h);
    let p = [0, 0, 0];
    answer = [0];
    // The error at the middle of the step, between the two values that are known. Without a delay it is guessed from the speed.
    for (let k = 0; k < END / STEP; k++) {
      const old = k >= n ? answer[k - n] : 0, mid = n ? (k + 1 >= n ? answer[k + 1 - n] : 0) * 0.5 + old * 0.5 : old + p[1] * STEP / 2;
      const e0 = (k >= n ? 1 : 0) - old, e1 = (k >= n ? 1 : 0) - mid;
      p = add(p, f(add(p, f(p, e0), STEP / 2), e1), STEP);
      answer.push(limit(p[0], -99, 99));
    }
  }
  run();

  const W = 360, H = 326, svg = stage.svg(W, H, 'A map with more delay to the right and more gain upward, and the border beyond which the loop swings up. Below it the answer to a step');
  const map = stage.plot({ svg, x: [0, FAR], y: [Math.log2(LOW), Math.log2(HIGH)], box: [48, 34, 350, 178], xStep: 1, yStep: 1, numbers: false });
  map.inside.add('rect', { x: map.left, y: map.top, width: map.right - map.left, height: map.bottom - map.top, class: 'c area plain' });
  const edge = Array.from({ length: 61 }, (_, k) => { const y = LOW * (6 / LOW) ** (k / 60); return [Math.min(room(y), FAR + 1), Math.log2(y)]; });
  const border = edge.map(([a, b], k) => `${k ? 'L' : 'M'}${round(map.X(a), 1)} ${round(map.Y(b), 1)}`).join('');
  map.inside.add('path', { d: `${border}H${map.left}V${map.bottom}Z`, class: 'solid plain', style: 'fill:var(--card)' });
  map.inside.add('path', { d: `${border}H${map.left}V${map.bottom}Z`, class: 'd area plain' });
  map.inside.add('path', { d: border, class: 'f heavy' });
  for (const v of [1, 2, 4, 8]) svg.add('text', { x: 30, y: map.Y(Math.log2(v)) + 4, class: 'end' }, `×${v}`);
  for (const v of [0, 1, 2, 3]) svg.add('text', { x: v === 3 ? 350 : map.X(v), y: 206, class: v === 3 ? 'end' : 'middle' }, v === 3 ? '3 s more delay' : v);
  svg.add('text', { x: 48, y: 13 }, 'more gain');
  svg.add('text', { x: 350, y: 13, class: 'c end' }, 'swings up');
  const X0 = map.X(0), Y0 = map.Y(0), up = svg.arrow('b bold'), right = svg.arrow('b bold');
  up.to(X0 + 3, Y0, X0 + 3, map.Y(Math.log2(6)));
  right.to(X0, Y0, map.X(room(1)), Y0);
  svg.add('circle', { cx: X0, cy: Y0, r: 6, class: 'f dot' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const plot = stage.plot({ svg, x: [0, END], y: [-0.5, 2.5], box: [48, 220, 350, 312], xStep: 10, yStep: 1, numbers: false });
  svg.add('text', { x: 30, y: plot.Y(1) + 4, class: 'end' }, '1');
  svg.add('text', { x: 350, y: 325, class: 'end' }, '40 s');
  plot.inside.add('path', { d: `M48 ${plot.Y(1)}H350`, class: 'd dashed' });
  const curve = plot.points([], 'a bold'), spot = () => [map.X(late), map.Y(Math.log2(times))];

  stage.drawn(() => {
    const [x, y] = spot();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    curve.redo(answer.filter((_, k) => k % 12 === 0).map((v, k) => [k * 12 * STEP, v]));
  });
  stage.numbers(() => `gain ×${say(times, 1)} | delay ${say(late)} s more | ${holds() ? '[d:the swings die away]' : '[c:they don\'t die away]'}`);
  const setLate = (v) => { late = limit(snap(v, 0.05), 0, FAR); }, setTimes = (v) => { times = limit(snap(v, 0.1), LOW, HIGH); };
  stage.handle({
    at: spot, to: (x, y) => { setLate(map.xAt(x)); const v = 2 ** map.yAt(y); setTimes(Math.abs(Math.log2(v)) < 0.15 ? 1 : v); run(); },
    axes: [{ label: 'Delay beyond the plan', min: 0, max: FAR, step: 0.05, get: () => late, set: (v) => { setLate(v); run(); }, say: (v) => `${say(v)} seconds` }, { label: 'Gain, as a multiple of the plan', min: LOW, max: HIGH, step: 0.1, get: () => times, set: (v) => { setTimes(v); run(); }, say: (v) => `times ${say(v, 1)}` }],
  });
  const free = () => !stage.held, solve = (l, t) => () => { late = l; times = t; run(); stage.update(); };
  return {
    checks: { gain: () => free() && late === 0 && times >= 5.999, delay: () => free() && times === 1 && !holds(), both: () => free() && times <= 3.001 && late <= 1.001 && !holds() },
    solve: { gain: solve(0, 6), delay: solve(2.1, 1), both: solve(0.8, 2.5) },
  };
});
