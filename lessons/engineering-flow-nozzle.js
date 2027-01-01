// Water runs through a nozzle. One line below is what a probe measures at a fixed place, the other what a drop goes through that is followed.
visual('engineering-flow-nozzle', (stage) => {
  // The speed in the nozzle grows evenly with the way: u = V (1 + 2x/L), with V at the inlet. V is 1 m/s, or grows by GROW from the moment the drop comes in.
  const L = 0.4, GROW = 3;
  let drop = 0.06, spot = 0.1, grows = 0;
  const shape = (x) => 1 + 2 * x / L;
  const inlet = (t) => 1 + (grows && t > 0 ? GROW * t : 0);
  const speed = (x, t) => inlet(t) * shape(x);
  /** How far the inlet's water got until t: the integral of V. And the way back. */
  const run = (t) => t + (grows && t > 0 ? GROW * t * t / 2 : 0);
  const back = (s) => (grows && s > 0 ? (Math.sqrt(1 + 2 * GROW * s) - 1) / GROW : s);
  /** dx/dt = u, solved: where a drop is that came in when run was s0, and when a drop is at x that came in at 0. */
  const place = (s) => L / 2 * (Math.exp(2 * s / L) - 1);
  const when = (x) => back(L / 2 * Math.log(shape(x)));
  /** The acceleration of the water at x: what changes at the place, and what the drop gets by moving on to faster water. */
  const local = (x) => (grows ? GROW * shape(x) : 0);
  const along = (x, t) => speed(x, t) * inlet(t) * 2 / L;

  const W = 360, H = 318, MID = 68, X = (x) => 30 + 750 * x, half = (x) => 54 / shape(x);
  const svg = stage.svg(W, H, 'Water in a nozzle that gets narrower, with a probe at one place and a drop that moves on. Below, the speed of both against time');
  const edge = (side) => Array.from({ length: 41 }, (_, k) => { const x = L * k / 40; return `${round(X(x), 1)} ${round(MID + side * half(x), 1)}`; });
  svg.add('path', { d: `M${edge(-1).join('L')}L${edge(1).reverse().join('L')}Z`, class: 'a area plain', style: 'fill-opacity:.14' });
  for (const s of [-1, 1]) svg.add('path', { d: `M${edge(s).join('L')}`, class: 'f heavy' });
  const LINES = [-0.78, -0.4, 0, 0.4, 0.78], dots = svg.group();
  const rows = Array.from({ length: 24 }, () => LINES.map(() => dots.add('circle', { r: 2.5, class: 'a solid plain', style: 'fill-opacity:.55' })));
  const stem = svg.add('path', { class: 'b bold' }), mouth = svg.add('circle', { r: 4, class: 'b dot' });
  const haloS = svg.add('circle', { r: 14, class: 'b halo' }), gripS = svg.add('circle', { r: 8, class: 'b grip' });
  const haloD = svg.add('circle', { r: 14, class: 'a halo' }), gripD = svg.add('circle', { r: 8, class: 'a grip' });
  const plot = stage.plot({ svg, x: [0, 0.24], y: [0, 5], box: [30, 194, 346, 292], xStep: 0.05, yStep: 1 });
  svg.add('text', { x: 346, y: 184, class: 'end' }, 'time in s');
  svg.add('text', { x: 14, y: 184 }, 'speed in m/s');
  const lineS = plot.points([[0, 0]], 'b bold'), lineD = plot.points([[0, 0]], 'a heavy'), now = plot.inside.add('path', { class: 'grid' });
  const endS = plot.inside.add('circle', { r: 5, class: 'b dot' }), endD = plot.inside.add('circle', { r: 5, class: 'a dot' });
  function draw() {
    const t = when(drop), s = run(t), last = when(L);
    rows.forEach((row, n) => {
      // Let go each 0.02 s, one of them together with the drop.
      const ago = (n - 12) * 0.02, x = place(s - run(ago)), on = t >= ago && x >= 0 && x <= L;
      row.forEach((dot, k) => { const seen = on && !(n === 12 && k === 2); svg.show(dot, seen); if (seen) svg.set(dot, { cx: X(x), cy: MID + LINES[k] * half(x) }); });
    });
    svg.set(stem, { d: `M${X(spot)} ${MID + 4}V150` });
    svg.set(mouth, { cx: X(spot), cy: MID });
    for (const e of [haloS, gripS]) svg.set(e, { cx: X(spot), cy: 150 });
    for (const e of [haloD, gripD]) svg.set(e, { cx: X(drop), cy: MID });
    const list = (f, to) => Array.from({ length: 33 }, (_, k) => [to * k / 32, f(to * k / 32)]);
    lineS.redo(list((q) => speed(spot, q), last));
    lineD.redo(list((q) => speed(place(run(q)), q), t));
    svg.set(now, { d: `M${plot.X(t)} 194V292` });
    svg.set(endS, { cx: plot.X(t), cy: plot.Y(speed(spot, t)) });
    svg.set(endD, { cx: plot.X(t), cy: plot.Y(speed(drop, t)) });
  }
  stage.drawn(draw);
  stage.numbers(() => { const t = when(drop); return `[b:Spot] ${is(speed(spot, t))} m/s, slope ${say(local(spot), 1)} m/s² | [a:Drop] ${is(speed(drop, t))} m/s, slope ${say(local(drop) + along(drop, t), 1)} m/s²`; });
  const put = (v) => limit(snap(v, 0.01), 0, L), meters = (v) => `${say(v)} meters from the inlet`;
  const hand = (label, at, get, set) => stage.handle({ at, way: 'sideways', to: (x) => set(put((x - 30) / 750)), axes: [{ label, min: 0, max: L, step: 0.01, get, set: (v) => set(put(v)), say: meters }] });
  hand('The drop that is followed', () => [X(drop), MID], () => drop, (v) => { drop = v; });
  hand('The spot where the probe measures', () => [X(spot), 150], () => spot, (v) => { spot = v; });
  stage.choice({ label: 'The flow', options: ['Steady flow', 'Flow that grows'], get: () => grows, set: (i) => { grows = i; } });
  const near = (a, b) => Math.abs(a - b) < 0.006, set = (d, s, g) => () => { if (d !== null) drop = d; if (s !== null) spot = s; grows = g; stage.update(); };
  return {
    checks: {
      through: () => !stage.held && !grows && drop >= L - 0.001,
      both: () => !stage.held && !grows && near(spot, 0.2) && near(drop, 0.2),
      grows: () => !stage.held && grows === 1 && drop >= L - 0.001,
    },
    solve: { through: set(L, null, 0), both: set(0.2, 0.2, 0), grows: set(L, null, 1) },
  };
});
