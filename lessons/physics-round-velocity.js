// In a circle: the velocity at two places of a round path. Put side by side they show the change, which points to the middle.
visual('physics-round-velocity', (stage) => {
  const RADII = [2, 4, 8];
  let turn = 60, v = 2, size = 1; // degrees from A to B, m/s, and which radius
  const r = () => RADII[size], rad = () => turn / 360 * TAU;
  const change = () => 2 * v * Math.sin(rad() / 2), time = () => rad() * r() / v;

  const W = 360, H = 266, CX = 114, CY = 136, M = 12.6, N = 18, SX = 338, SY = 136;
  const svg = stage.svg(W, H, 'A round path from above with a ball at A and later at B, and beside it their two velocities from one point');
  const ring = svg.add('circle', { cx: CX, cy: CY, class: 'f' }), arc = svg.add('path', { class: 'f heavy' });
  const spoke = svg.add('line', { x1: CX, y1: CY, class: 'c dashed' });
  svg.add('circle', { cx: CX, cy: CY, r: 3.5, class: 'f solid' });
  const old = svg.arrow('b heavy'), now = svg.arrow('a heavy'), pull = svg.arrow('c heavy');
  const A = svg.add('circle', { r: 7, class: 'b dot' }), halo = svg.add('circle', { r: 14, class: 'a halo' }), B = svg.add('circle', { r: 8, class: 'a grip' });
  const names = [svg.add('text', { class: 'b strong middle' }, 'A'), svg.add('text', { class: 'a strong middle' }, 'B')];
  svg.add('line', { x1: 232, x2: 232, y1: 24, y2: H - 24, class: 'grid' });
  const two = [svg.arrow('b heavy'), svg.arrow('a heavy'), svg.arrow('c heavy')];
  svg.add('circle', { cx: SX, cy: SY, r: 3.5, class: 'f solid' });
  svg.add('text', { x: 294, y: 14, class: 'middle' }, 'side by side');
  const words = svg.add('text', { x: 294, y: H - 6, class: 'c strong middle' });

  function draw() {
    const R = r() * M, at = (a, l = R) => [CX + Math.cos(a) * l, CY - Math.sin(a) * l], b = rad(), V = v * N;
    const [ax, ay] = at(0), [bx, by] = at(b), [mx, my] = at(b / 2), [ux, uy] = [-Math.sin(b) * V, -Math.cos(b) * V], C = change() * N;
    svg.set(ring, { r: R });
    svg.set(arc, { d: `M${ax} ${ay}A${R} ${R} 0 ${turn > 180 ? 1 : 0} 0 ${round(bx)} ${round(by)}` });
    svg.set(spoke, { x2: mx, y2: my });
    old.to(ax, ay, ax, ay - V);
    now.to(bx, by, bx + ux, by + uy);
    // In the middle of the way the change points exactly to the center.
    pull.to(mx, my, mx - Math.cos(b / 2) * C, my + Math.sin(b / 2) * C);
    svg.set(A, { cx: ax, cy: ay });
    for (const e of [halo, B]) svg.set(e, { cx: bx, cy: by });
    svg.set(names[0], { x: ax - 3, y: ay + 23 });
    // Outside the circle, on the side its arrow doesn't take.
    const [nx, ny] = at(b + 9 / Math.max(R, 40), R + 22);
    svg.set(names[1], { x: turn < 35 ? bx - 24 : limit(nx, 8, 222), y: turn < 35 ? by + 4 : ny + 5 });
    two[0].to(SX, SY, SX, SY - V);
    two[1].to(SX, SY, SX + ux, SY + uy);
    two[2].to(SX, SY - V, SX + ux, SY + uy);
    svg.set(words, {}, `Δv ${is(change(), 1)} m/s`);
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:Δv] ÷ time ${is(change() / time())} m/s² | v² ÷ r ${is(v * v / r())} m/s²`);
  const set = (d) => { turn = limit(snap(d, 5), 20, 180); };
  stage.handle({
    at: () => [CX + Math.cos(rad()) * r() * M, CY - Math.sin(rad()) * r() * M],
    // Under the middle the nearer of the two ends counts.
    to: (x, y) => { const d = Math.atan2(CY - y, x - CX) / TAU * 360; set(d < 0 ? (d < -90 ? 180 : 20) : d); },
    axes: [{ label: 'From A to B', min: 20, max: 180, step: 5, get: () => turn, set, say: (d) => `${d}°` }],
  });
  stage.stepper({ label: 'Speed', color: 'a', min: 1, max: 4, get: () => v, set: (n) => { v = n; }, say: (n) => `${n} m/s` });
  stage.choice({ label: 'Radius', options: ['r = 2 m', 'r = 4 m', 'r = 8 m'], get: () => size, set: (i) => { size = i; } });
  const put = (d, n, i) => () => { [turn, v, size] = [d, n, i]; stage.update(); };
  return {
    checks: { opposite: () => turn >= 175, near: () => turn <= 25, fast: () => v === 4 && r() === 4, wide: () => v === 4 && r() === 8 },
    solve: { opposite: put(180, 2, 1), near: put(20, 2, 1), fast: put(20, 4, 1), wide: put(20, 4, 2) },
  };
});
