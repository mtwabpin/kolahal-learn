// Predator and prey: hares and lynx. Above, both numbers are one point, which goes around in a loop. Below, the same years
// as two curves. One point sets where it starts, and the other one the year.
visual('biology-predator-prey', (stage) => {
  // Hares grow by 0.7 a year without lynx, and lynx die off by 0.57 a year without hares (Lotka and Volterra).
  const A = 0.7, C = 0.57, HARES = 300, LYNX = 20, YEARS = 20, DT = 0.02, KEEP = 5, STEP = DT * KEEP;
  let start = [520, 14], year = 0, run = [], round1 = 0;
  const change = ([x, y]) => [A * x * (1 - y / LYNX), C * y * (x / HARES - 1)];
  /** The same number all along one loop: larger for a wider loop. */
  const width = ([x, y]) => C * (x / HARES - Math.log(x / HARES)) + A * (y / LYNX - Math.log(y / LYNX));
  function calculate() {
    let p = [...start];
    run = [p];
    round1 = Infinity;
    let angle = 0, before = Math.atan2(p[1] / LYNX - 1, p[0] / HARES - 1);
    for (let i = 1; i <= YEARS / DT; i++) {
      const add = (k, t) => [p[0] + k[0] * t, p[1] + k[1] * t], k1 = change(p), k2 = change(add(k1, DT / 2)), k3 = change(add(k2, DT / 2)), k4 = change(add(k3, DT));
      p = p.map((v, n) => v + DT / 6 * (k1[n] + 2 * k2[n] + 2 * k3[n] + k4[n]));
      const a = Math.atan2(p[1] / LYNX - 1, p[0] / HARES - 1);
      angle += ((a - before + 3 * Math.PI) % TAU) - Math.PI;
      before = a;
      if (angle >= TAU && round1 === Infinity) round1 = i * DT;
      if (i % KEEP === 0) run.push(p);
    }
  }
  /** Puts the start where the finger is, or as near to it as its loop still fits in the picture. */
  function setStart(x, y) {
    let p = [limit(x, 40, 860), limit(y, 3, 58)];
    for (let k = 0; k < 40 && width(p) > 1.75; k++) p = [p[0] + (HARES - p[0]) * 0.04, p[1] + (LYNX - p[1]) * 0.04];
    start = p;
    year = 0;
    calculate();
  }
  calculate();
  const at = () => run[limit(Math.round(year / STEP), 0, run.length - 1)], most = (k) => Math.max(...run.map((p) => p[k])), least = (k) => Math.min(...run.map((p) => p[k]));
  const setYear = (v) => { year = limit(v, 0, YEARS); };

  const svg = stage.svg(360, 330, 'Above, a loop of the numbers of hares and lynx. Below, both numbers over 20 years');
  const up = stage.plot({ svg, x: [0, 900], y: [0, 60], box: [34, 8, 350, 156], xStep: 300, yStep: 20, xName: 'Hares', yName: 'Lynx' });
  const low = stage.plot({ svg, x: [0, YEARS], y: [0, 1], box: [34, 186, 350, 276], xStep: 5, yStep: 2, xSay: (v) => (v === 5 ? 'year 5' : say(v)) });
  const loop = up.points([[0, 0]], 'f bold'), path = up.points([[0, 0]], 'e heavy');
  const hares = low.points([[0, 0]], 'a bold'), lynx = low.points([[0, 0]], 'c bold');
  const ways = [0, 1, 2, 3].map(() => svg.arrow('f bold')), over = svg.group();
  function draw() {
    const [x, y] = at(), once = run.slice(0, Math.min(run.length, Math.ceil(round1 / STEP) + 2)), n = Math.round(year / STEP);
    loop.redo(once);
    path.redo(run.slice(0, n + 1));
    // Which way it goes around.
    const wide = most(0) - least(0) > 150;
    ways.forEach((w, k) => {
      const i = Math.round((k + 0.5) / 4 * (once.length - 3)), a = once[i], b = once[i + 1] ?? a;
      const [ax, ay, bx, by] = [up.X(a[0]), up.Y(a[1]), up.X(b[0]), up.Y(b[1])], l = Math.hypot(bx - ax, by - ay) || 1;
      if (wide) w.to(ax - (bx - ax) / l * 6, ay - (by - ay) / l * 6, ax + (bx - ax) / l * 6, ay + (by - ay) / l * 6, 11);
      else w.show(false);
    });
    hares.redo(run.map((p, i) => [i * STEP, p[0] / 960]));
    lynx.redo(run.map((p, i) => [i * STEP, p[1] / 64]));
    over.clear();
    const t = low.X(year);
    over.add('path', { d: `M${t} 182V276`, style: 'stroke:var(--text);stroke-width:1.5' });
    // The names of the curves, over a top of each.
    if (wide && round1 < 13) {
      const top = (k, from) => { let best = Math.round(from / STEP); for (let i = best; i < best + round1 / STEP && i < run.length; i++) if (run[i][k] > run[best][k]) best = i; return best; };
      const h = top(0, round1 * 0.6), l = top(1, 0);
      const [hx, lx] = [low.X(h * STEP), Math.max(low.X(l * STEP), 60)], [hy, ly] = [low.Y(run[h][0] / 960) - 7, low.Y(run[l][1] / 64) - 7];
      // Side by side when the two tops are near each other.
      const push = Math.abs(hy - ly) < 16 ? Math.max(0, 44 - Math.abs(hx - lx)) / 2 * (hx < lx ? -1 : 1) : 0;
      over.add('text', { x: hx + push, y: hy, class: 'a middle' }, 'hares');
      over.add('text', { x: lx - push, y: ly, class: 'c middle' }, 'lynx');
    }
    over.add('circle', { cx: t, cy: low.Y(x / 960), r: 5.5, class: 'a dot' });
    over.add('circle', { cx: t, cy: low.Y(y / 64), r: 5.5, class: 'c dot' });
    over.add('circle', { cx: t, cy: 314, r: 14, class: 'halo' });
    over.add('circle', { cx: t, cy: 314, r: 8, class: 'grip' });
    over.add('circle', { cx: up.X(start[0]), cy: up.Y(start[1]), r: 14, class: 'e halo' });
    over.add('circle', { cx: up.X(start[0]), cy: up.Y(start[1]), r: 8, class: 'e grip' });
    if (year > 0) over.add('circle', { cx: up.X(x), cy: up.Y(y), r: 6.5, class: 'dot' });
  }
  stage.drawn(draw);
  stage.numbers(() => { const [x, y] = at(); return `Year **${say(year, 1)}** | [a:≈ ${round(x / 10, 0) * 10} hares] | [c:≈ ${round(y, 0)} lynx]`; });
  stage.handle({
    at: () => [up.X(start[0]), up.Y(start[1])], to: (x, y) => setStart(up.xAt(x), up.yAt(y)),
    axes: [{ label: 'Hares at the start', min: 40, max: 860, step: 20, get: () => start[0], set: (v) => setStart(v, start[1]) }, { label: 'Lynx at the start', min: 3, max: 58, step: 1, get: () => start[1], set: (v) => setStart(start[0], v) }],
  });
  stage.handle({
    at: () => [low.X(year), 314], to: (x) => setYear(low.xAt(x)), way: 'sideways',
    axes: [{ label: 'Year', min: 0, max: YEARS, step: 0.2, get: () => year, set: setYear, say: (v) => say(v, 1) }],
  });
  const motion = stage.motion((s) => { setYear(year + 1.6 * s); if (year >= YEARS) motion.rest(); stage.update(); }, { go: false });
  stage.buttons([[() => (motion.on ? 'Stop' : 'Let the years pass'), () => { if (motion.on) motion.rest(); else { if (year >= YEARS) year = 0; motion.go(); } }]]);
  const wide = () => most(1) > 1.3 * least(1);
  const top = () => { let best = 0; run.slice(0, Math.ceil(Math.min(round1, YEARS) / STEP)).forEach((p, i, l) => { if (p[1] > l[best][1]) best = i; }); return best * STEP; };
  const still = () => !stage.held && !motion.on;
  return {
    checks: {
      around: () => wide() && year >= round1 - 0.2, lynx: () => still() && wide() && year > 0.3 && at()[1] > 0.97 * most(1),
      rest: () => still() && most(0) < 1.35 * least(0) && most(1) < 1.35 * least(1),
    },
    solve: { around: () => { setYear(round1 + 0.1); stage.update(); }, lynx: () => { setYear(top()); stage.update(); }, rest: () => { setStart(HARES + 5, LYNX); stage.update(); } },
  };
});
