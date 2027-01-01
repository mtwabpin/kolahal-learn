// A rod of aluminum with both ends in ice water, in 16 cells of 1 cm. Its middle was heated. The heat is calculated in steps of time: with steps up to
// half a second it levels out as it should, and with longer ones a zigzag grows from step to step.
visual('engineering-math-numeric-explode', (stage) => {
  const W = 360, H = 326, N = 16, LEFT = 20, WIDE = 20, ZERO = 196, PX = 1.15, TOP = 6, LOW = 262, LINE = 294, ALL = 12, D = 1; // D in cm² per second: aluminum has nearly 1
  const now = { tenths: 3, steps: 4, back: false };

  // ---- The numbers ----
  const START = Array.from({ length: N }, (_, i) => (i >= 5 && i < 9 ? 100 : 0));
  /** One step with the changes as they are at its start: each cell moves toward the mean of its two neighbors. Beyond both ends it is 0°. */
  const forward = (u, r) => u.map((v, i) => v + r * ((u[i - 1] ?? 0) - 2 * v + (u[i + 1] ?? 0)));
  /** One step with the changes as they are at its end: 16 equations at once, solved from one end to the other and back. */
  function backward(u, r) {
    const c = [], d = [], x = [];
    u.forEach((v, i) => { const m = 1 + 2 * r + r * (c[i - 1] ?? 0); c[i] = -r / m; d[i] = (v + r * (d[i - 1] ?? 0)) / m; });
    for (let i = N - 1; i >= 0; i--) x[i] = d[i] - c[i] * (x[i + 1] ?? 0);
    return x;
  }
  const calculated = (steps = now.steps, dt = now.tenths / 10, back = now.back) => { let u = START; for (let i = 0; i < steps; i++) u = (back ? backward : forward)(u, D * dt); return u; };
  /** The same cells with very short steps, for comparison. */
  const fine = (t) => { const count = Math.ceil(t / 0.02); let u = START; for (let i = 0; i < count; i++) u = forward(u, D * t / count); return u; };
  const most = () => Math.floor(ALL * 10 / now.tenths + 1e-9);
  const time = () => round(now.steps * now.tenths / 10, 1);
  const wild = () => { const u = calculated(); return Math.max(...u) > 100.5 || Math.min(...u) < -0.5; };

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'The temperature of 16 cells of a rod as bars, the exact temperature as a line, and a ruler of time below');
  for (const t of [-50, 0, 50, 100, 150]) { svg.add('path', { d: `M${LEFT + 16} ${ZERO - t * PX}h${N * WIDE}`, class: t ? 'grid' : 'axis' }); svg.add('text', { x: LEFT + 11, y: ZERO - t * PX + 5, class: 'end' }, say(t)); }
  const clip = svg.add('clipPath', { id: 'numeric-explode' });
  clip.append(svg.add('rect', { x: LEFT + 16, y: TOP, width: N * WIDE, height: LOW - TOP }));
  const inside = svg.group({ 'clip-path': 'url(#numeric-explode)' });
  const bars = START.map((_, i) => inside.add('rect', { x: LEFT + 16 + i * WIDE + 1.5, width: WIDE - 3 }));
  const line = inside.add('path', { class: 'd heavy' });
  const X = (t) => 36 + t / ALL * 300;
  const ruler = svg.add('path', { class: 'f bold' });
  for (const t of [0, 3, 6, 9, 12]) svg.add('text', { x: X(t), y: 323, class: 'middle' }, t === 12 ? '12 s' : t);
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const Y = (v) => limit(ZERO - v * PX, TOP - 30, LOW + 30);
  function draw() {
    const u = calculated();
    u.forEach((v, i) => { const y = Y(v), odd = v < -0.5 || v > 100.5; svg.set(bars[i], { y: Math.min(y, ZERO), height: Math.abs(ZERO - y), class: `${odd ? 'c' : 'a'} area` }); });
    svg.set(line, { d: `M${fine(time()).map((v, i) => `${LEFT + 16 + (i + 0.5) * WIDE} ${Y(v).toFixed(1)}`).join('L')}` });
    svg.set(ruler, { d: `M${X(0)} ${LINE}H${X(ALL)}${Array.from({ length: most() + 1 }, (_, i) => `M${X(i * now.tenths / 10).toFixed(1)} ${LINE - 5}v10`).join('')}` });
    for (const c of [halo, grip]) svg.set(c, { cx: X(time()), cy: LINE });
  }
  stage.drawn(draw);
  const big = (v) => { const r = Math.round(v), t = String(Math.abs(r)); return `${r < 0 ? '−' : ''}${t.length > 4 ? t.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : t}°`; };
  stage.numbers(() => { const u = calculated(); return `after ${say(time(), 1)} s, ${now.steps} steps | hottest ${big(Math.max(...u))} | coldest ${big(Math.min(...u))}`; });
  const put = (t) => { now.steps = limit(Math.round(t / (now.tenths / 10)), 0, most()); };
  stage.handle({
    at: () => [X(time()), LINE], way: 'sideways', to: (x) => put((x - 36) / 300 * ALL),
    axes: [{ label: 'The time', min: 0, max: ALL, step: 0.1, get: time, set: (t) => { const before = now.steps; put(t); if (now.steps === before && Math.abs(t - time()) > 0.05) now.steps = limit(before + Math.sign(t - time()), 0, most()); }, say: (t) => `${say(t, 1)} seconds` }],
  });
  stage.slider({ label: 'Length of a step', color: 'a', min: 1, max: 10, step: 1, get: () => now.tenths, set: (v) => { const t = time(); now.tenths = v; put(t); }, say: (v) => `${say(v / 10, 1)} s` });
  stage.choice({ label: 'Which temperatures give the change', options: ['Start of a step', 'End of a step'], get: () => (now.back ? 1 : 0), set: (k) => { now.back = k === 1; } });
  const go = (tenths, steps, back) => () => { Object.assign(now, { tenths, steps, back }); stage.update(); };
  return {
    checks: {
      calm: () => !stage.held && !now.back && now.tenths <= 5 && time() >= 11.4,
      wild: () => !stage.held && !now.back && now.tenths > 5 && wild(),
      back: () => !stage.held && now.back && now.tenths === 10 && time() === 12,
    },
    solve: { calm: go(3, 40, false), wild: go(6, 14, false), back: go(10, 12, true) },
  };
});
