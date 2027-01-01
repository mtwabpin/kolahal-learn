// Hysteresis: a finger drives the field H of a coil to and fro, and the field B in the metal follows late. One full round encloses an area,
// which is the energy that is lost. The metal is made of 12 parts, and each turns only when H has gone far enough.
visual('engineering-physics-magnet-loop', (stage) => {
  const W = 360, H = 312, MOST = 400, N = 12, MIX = [5, 0, 8, 3, 11, 6, 1, 9, 4, 10, 2, 7];
  // Coercive field, how gently a part turns, and the most its magnetization adds (T). H in kA/m for the magnet, in A/m for the iron.
  const METALS = [{ hold: 130, soft: 60, most: 1, unit: 'kA/m', energy: 'kJ', own: 4e-4 * Math.PI }, { hold: 40, soft: 60, most: 1.5, unit: 'A/m', energy: 'J', own: 4e-7 * Math.PI }];
  let kind = 0, h = 0, parts, trail, start, turned, full, loop, lost;
  const metal = () => METALS[kind], late = (i) => metal().hold * (0.3 + 1.4 * i / (N - 1));
  const one = (i) => Math.tanh(parts[i] / metal().soft);
  const field = () => metal().most * parts.reduce((s, _, i) => s + one(i), 0) / N + metal().own * h;
  function fresh() { h = 0; parts = Array(N).fill(0); trail = [[0, 0]]; start = -1; turned = full = false; loop = null; lost = 0; }
  fresh();
  /** H goes to [to], in steps, so that a quick finger leaves the same trace as a slow one. */
  function move(to) {
    to = limit(to, -MOST, MOST);
    while (h !== to) {
      const next = to > h ? Math.min(to, Math.floor(h / 10 + 1 + 1e-9) * 10) : Math.max(to, Math.ceil(h / 10 - 1 - 1e-9) * 10);
      h = next;
      parts = parts.map((p, i) => limit(p, h - late(i), h + late(i)));
      const at = [h, field()], last = trail.at(-1), before = trail.at(-2);
      // Between two steps of 10 the last point is moved along.
      if (before && last[0] % 10 && (last[0] - before[0]) * (h - last[0]) > 0) trail[trail.length - 1] = at; else trail.push(at);
      if (h <= -MOST + 4) turned = true;
      if (h >= MOST - 4) {
        full = true;
        if (turned && start >= 0) {
          loop = trail.slice(start);
          lost = Math.abs(loop.reduce((s, [x, y], i) => (i ? s + (x + loop[i - 1][0]) / 2 * (y - loop[i - 1][1]) : 0), 0));
          trail = loop.slice();
        }
        start = trail.length - 1;
        turned = false;
      }
      if (trail.length > 900) { trail = trail.slice(-400); start = -1; }
    }
  }
  const svg = stage.svg(W, H, 'A bar of metal in a coil, and below it the magnetic field in the metal against the field of the coil');
  svg.add('rect', { x: 46, y: 12, width: 300, height: 26, rx: 4, class: 'f area', style: 'fill-opacity:.15' });
  for (let i = 0; i < 13; i++) svg.add('path', { d: `M${46 + i * 25} 42C${40 + i * 25} 52 ${52 + i * 25} -2 ${46 + i * 25} 8`, class: 'b' });
  const needles = MIX.map(() => {
    const g = svg.group();
    g.add('path', { d: 'M0 -4L10 0L0 4Z', class: 'c solid plain' });
    g.add('path', { d: 'M0 -4L-10 0L0 4Z', class: 'a solid plain' });
    return g;
  });
  const plot = stage.plot({ svg, x: [-MOST, MOST], y: [-2, 2], box: [46, 60, 346, 300], xStep: 200, yStep: 1, yName: 'B in T' });
  const unit = svg.add('text', { x: 346, y: 172, class: 'end' });
  const inside = plot.points([[0, 0]], 'e area plain'), line = plot.points([[0, 0]], 'e bold');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const at = () => [plot.X(h), plot.Y(field())];
  function draw() {
    needles.forEach((g, k) => {
      const i = MIX[k], m = one(i);
      svg.set(g.root, { transform: `translate(${58.5 + k * 25} 25) rotate(${round((k % 2 ? 1 : -1) * Math.acos(limit(m, -1, 1)) * 360 / TAU, 1)})` });
    });
    svg.set(unit, {}, `H in ${metal().unit}`);
    inside.redo(loop ?? [[0, 0]]);
    line.redo(trail);
    const [x, y] = at();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  const take = (v) => move(Math.abs(v) > MOST - 8 ? Math.sign(v) * MOST : Math.abs(v) < 5 ? 0 : v);
  stage.handle({
    at, way: 'sideways', to: (x) => take(plot.xAt(x)),
    axes: [{ label: 'H, the field of the coil', min: -MOST, max: MOST, step: 10, get: () => h, set: take, say: (v) => `${say(v, 0)} ${metal().unit}` }],
  });
  stage.numbers(() => `H = ${say(Math.round(h))} ${metal().unit} | B ${is(field())} T | ${loop ? `one round: **${say(lost, 0)} ${metal().energy}/m³**` : 'no full round yet'}`);
  stage.choice({ label: 'The metal', options: ['Permanent magnet', 'Soft iron'], get: () => kind, set: (i) => { if (i !== kind) { kind = i; fresh(); } } });
  const go = (i, ...way) => () => { kind = i; fresh(); way.forEach(move); stage.update(); };
  const drive = (...way) => async (f) => { for (const v of way) await f.set(0, v); };
  return {
    checks: {
      stays: () => kind === 0 && full && Math.abs(h) <= 12 && field() > 0.5, zero: () => kind === 0 && full && h < -20 && Math.abs(field()) < 0.1,
      round: () => kind === 0 && !!loop, thin: () => kind === 1 && !!loop,
    },
    solve: { stays: go(0, MOST, 0), zero: go(0, MOST, -120), round: go(0, MOST, -MOST, MOST), thin: go(1, MOST, -MOST, MOST) },
    film: { stays: drive(MOST, 0), zero: drive(-120), round: drive(MOST, -MOST, MOST), thin: async (f) => { await f.set(1, 1); await drive(MOST, -MOST, MOST)(f); } },
  };
});
