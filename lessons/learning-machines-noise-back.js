// From noise back to a shape. The examples are the points of a star. For so few the best guess can be calculated exactly, and each dot goes toward its own, a step at a time.
visual('learning-machines-noise-back', (stage) => {
  const W = 360, H = 300, SCALE = 68, DOTS = 170, STEPS = [1, 4, 40];
  // The star, with the spread 1 in each direction on average, as the noise has it.
  const corner = (k) => { const r = k % 2 ? 0.45 : 1, t = k * TAU / 10 - TAU / 4; return [r * Math.cos(t), r * Math.sin(t)]; };
  const raw = Array.from({ length: 10 }, (_, k) => k).flatMap((k) => { const [p, q] = [corner(k), corner(k + 1)]; return Array.from({ length: 6 }, (_, i) => [0, 1].map((d) => p[d] + (q[d] - p[d]) * i / 6)); });
  const size = Math.sqrt(raw.reduce((s, [x, y]) => s + x * x + y * y, 0) / raw.length / 2), STAR = raw.map((p) => p.map((v) => v / size)), TIP = STAR[0];
  /** The best guess for a point with the share a of a star point in it and the share b of noise: the average of all star points, the near ones with more weight. */
  function guess([x, y], a, b) {
    const d = STAR.map(([u, v]) => ((x - a * u) ** 2 + (y - a * v) ** 2) / 2 / b / b), least = Math.min(...d);
    let sum = 0, gx = 0, gy = 0;
    STAR.forEach(([u, v], i) => { const w = Math.exp(least - d[i]); sum += w; gx += w * u; gy += w * v; });
    return [gx / sum, gy / sum];
  }
  /** The way of a point from noise to the end in n steps. Each time the guess says how much of it is noise, and it is mixed again with a little less of that. */
  function way(start, n) {
    const out = [start], guesses = [];
    for (let k = 0; k < n; k++) {
      const [t, u] = [k, k + 1].map((i) => TAU / 4 * (1 - i / n)), [a, b] = [Math.cos(t), Math.sin(t)], p = out.at(-1), g = guess(p, a, b);
      guesses.push(g);
      out.push(p.map((v, i) => Math.cos(u) * g[i] + Math.sin(u) * (v - a * g[i]) / b));
    }
    return { out, guesses };
  }
  let s = 5;
  const random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, normal = () => Math.sqrt(-2 * Math.log(random())) * Math.cos(TAU * random());
  const starts = Array.from({ length: DOTS }, () => [normal(), normal()]), ways = {};
  let which = 2, done = 0, own = [1.3, 0.9], key = '', path; // which: how many steps. done: how far along, 0 to 1. own: the start of the ringed dot
  const steps = () => STEPS[which], all = () => (ways[steps()] ??= starts.map((p) => way(p, steps()).out));
  const mine = () => { const now = `${own} ${which}`; if (now !== key) { key = now; path = way(own, steps()); } return path; };
  const along = (list) => { const at = done * (list.length - 1), k = Math.min(list.length - 2, Math.floor(at)); return list[k].map((v, i) => v + (list[k + 1][i] - v) * (at - k)); };
  const last = () => mine().out.at(-1);
  const noisy = () => Math.sin(TAU / 4 * (1 - Math.floor(done * steps() + 1e-9) / steps())); // the share of the noise after the last whole step

  const g = stage.canvas(W, H, 'A cloud of dots that goes back to the outline of a star as noise is taken away');
  const X = (x) => W / 2 + x * SCALE, Y = (y) => H / 2 + y * SCALE;
  const dot = ([x, y], r, color, alpha = 1) => { g.globalAlpha = alpha; g.fillStyle = stage.color(color); g.beginPath(); g.arc(X(x), Y(y), r, 0, TAU); g.fill(); g.globalAlpha = 1; };
  stage.drawn(() => {
    g.clear();
    STAR.forEach((p) => dot(p, 2, 'f', 0.9));
    all().forEach((list) => dot(along(list), 3.2, 'a', 0.75));
    const { out, guesses } = mine(), now = along(out), target = guesses[Math.min(guesses.length - 1, Math.floor(done * guesses.length))];
    g.lineWidth = 2;
    g.strokeStyle = stage.color('accent');
    g.beginPath();
    out.forEach(([x, y], i) => { if (i <= done * (out.length - 1)) g.lineTo(X(x), Y(y)); });
    g.lineTo(X(now[0]), Y(now[1]));
    g.stroke();
    // What is the best guess from here: a small cross, and a dashed line to it.
    const [gx, gy] = [X(target[0]), Y(target[1])];
    g.strokeStyle = stage.color('b');
    g.setLineDash([3, 5]);
    g.beginPath(); g.moveTo(X(now[0]), Y(now[1])); g.lineTo(gx, gy); g.stroke();
    g.setLineDash([]);
    g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(gx - 6, gy - 6); g.lineTo(gx + 6, gy + 6); g.moveTo(gx + 6, gy - 6); g.lineTo(gx - 6, gy + 6); g.stroke();
    g.strokeStyle = stage.color('accent');
    g.lineWidth = 1.5;
    g.beginPath(); g.arc(X(own[0]), Y(own[1]), 14, 0, TAU); g.stroke();
    dot(now, 7.5, 'card');
    dot(now, 5.5, 'accent');
  });
  // Exactly on the middle line a dot would stay between the two sides of the star, which are equally near: so it never is.
  const move = (x, y) => { own = [limit(round(x, 2), -2.4, 2.4) || 0.01, limit(round(y, 2), -2, 2)]; };
  stage.handle({
    at: () => [X(own[0]), Y(own[1])], to: (x, y) => move((x - W / 2) / SCALE, (y - H / 2) / SCALE),
    axes: [
      { label: 'Start of the ringed dot, sideways', min: -2.4, max: 2.4, step: 0.1, get: () => own[0], set: (v) => move(v, own[1]) },
      { label: 'Start of the ringed dot, down', min: -2, max: 2, step: 0.1, get: () => own[1], set: (v) => move(own[0], v) },
    ],
  });
  stage.numbers(() => `[a:●] dots | [b:×] best guess for the [e:ringed dot] | share of noise: ${say(noisy(), 2)}`);
  stage.slider({ label: 'Way from noise to the end', color: 'a', min: 0, max: 1, step: 0.025, get: () => done, set: (v) => { done = v; }, say: (v) => `${say(v * 100, 0)}%` });
  stage.choice({ label: 'In how many steps', options: STEPS.map((n) => `${n} ${n === 1 ? 'step' : 'steps'}`), get: () => which, set: (v) => { which = v; } });
  const still = (test) => () => !stage.held && done === 1 && test(), put = (n, p = own) => () => { which = n; done = 1; own = [...p]; stage.update(); };
  return {
    checks: { star: still(() => which === 2), tip: still(() => which === 2 && Math.hypot(last()[0] - TIP[0], last()[1] - TIP[1]) < 0.3), one: still(() => which === 0) },
    solve: { star: put(2), tip: put(2, [0.01, -2]), one: put(0) },
  };
});
