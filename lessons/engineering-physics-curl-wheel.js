// Curl: a paddle wheel in streaming water. In a straight river it turns beside the middle, and in a whirlpool it stands still outside the core.
visual('engineering-physics-curl-wheel', (stage) => {
  const W = 360, H = 250, M = 60, CX = 180, CY = 125, R = 0.35, CORE = 0.5; // 60 units are 1 m
  let pool = 0, x = -0.6, y = 1.2, turned = 0.3;

  // ---- The numbers, in meters and seconds, with y upward ----
  /** The velocity of the water. The river is fastest in the middle. The pool turns like a wheel in its core, and ever slower outside. */
  const water = (px, py) => {
    if (!pool) return [Math.max(0, 2 * (1 - py * py / 4)), 0];
    const r2 = px * px + py * py, k = r2 < CORE * CORE ? 4 : 4 * CORE * CORE / r2;
    return [-k * py, k * px];
  };
  /** The curl under the wheel: once around its rim, the part of the velocity along the rim, divided by the area (Stokes). */
  function curl() {
    let sum = 0;
    for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, [vx, vy] = water(x + R * Math.cos(a), y + R * Math.sin(a)); sum += vy * Math.cos(a) - vx * Math.sin(a); }
    const c = sum / 48 * 2 / R;
    return Math.abs(c) < 1e-3 ? 0 : c;
  }

  // ---- The drawing ----
  const at = (px, py) => [CX + px * M, CY - py * M];
  const svg = stage.svg(W, H, 'Water seen from above, with arrows for its speed, and a small paddle wheel in it');
  svg.add('rect', { x: 0, y: 5, width: W, height: 240, class: 'a area plain', style: 'fill-opacity:.12' });
  const banks = svg.add('path', { d: `M0 5H${W}M0 245H${W}`, class: 'f heavy' }), core = svg.add('circle', { cx: CX, cy: CY, r: CORE * M, class: 'f dashed' });
  const still = svg.add('path', { class: 'f' }), drops = svg.add('path', { class: 'a', style: 'stroke-width:5;stroke-opacity:.5' });
  const pushes = [0, 1, 2, 3].map(() => svg.arrow('a bold'));
  const wheel = svg.add('path', { class: 'b heavy' }), hub = svg.add('circle', { r: 8, class: 'b grip' }), rim = svg.add('circle', { r: R * M, class: 'b' });
  const turn = svg.add('path', { class: 'd heavy' }), head = svg.add('path', { class: 'd solid' });
  // Some drops that swim along, so that the water is seen to move.
  const all = Array.from({ length: 64 }, (_, i) => [((i * 0.7549) % 1) * 6 - 3, ((i * 0.5698) % 1) * 3.9 - 1.95]);
  let shown = -1;
  function arrows() {
    if (shown === pool) return;
    shown = pool;
    svg.show(banks, !pool);
    svg.show(core, pool);
    const from = pool ? [0.5, 1.05, 1.7].flatMap((r) => Array.from({ length: r < 1 ? 4 : r < 1.5 ? 8 : 10 }, (_, i) => { const a = (i + 0.5) / (r < 1 ? 4 : r < 1.5 ? 8 : 10) * TAU; return [r * Math.cos(a), r * Math.sin(a)]; }))
      : [-2.9, -1.1, 0.7].flatMap((px) => [-1.75, -1.25, -0.75, -0.25, 0.25, 0.75, 1.25, 1.75].map((py) => [px, py]));
    svg.set(still, { style: 'stroke-opacity:.75', d: from.map(([px, py]) => {
      const [vx, vy] = water(px, py), v = Math.hypot(vx, vy), l = v * 24, [ux, uy] = [vx / v, -vy / v], [sx, sy] = at(px, py), [tx, ty] = [sx + ux * l, sy + uy * l], k = Math.min(6, l * 0.5);
      return `M${round(sx, 1)} ${round(sy, 1)}L${round(tx, 1)} ${round(ty, 1)}M${round(tx - ux * k - uy * k * 0.6, 1)} ${round(ty - uy * k + ux * k * 0.6, 1)}L${round(tx, 1)} ${round(ty, 1)}L${round(tx - ux * k + uy * k * 0.6, 1)} ${round(ty - uy * k - ux * k * 0.6, 1)}`;
    }).join('') });
  }
  function draw() {
    arrows();
    const [px, py] = at(x, y), r = R * M, c = curl();
    svg.set(drops, { d: all.map(([dx, dy]) => `M${(CX + dx * M).toFixed(1)} ${(CY - dy * M).toFixed(1)}h0`).join('') });
    svg.set(wheel, { d: [0, 1, 2].map((i) => { const a = turned + i * TAU / 6, [ax, ay] = [Math.cos(a) * r, -Math.sin(a) * r]; return `M${px - ax} ${py - ay}L${px + ax} ${py + ay}`; }).join('') });
    for (const e of [hub, rim]) svg.set(e, { cx: px, cy: py });
    // The water at four places of the rim.
    [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(([ux, uy], i) => {
      const [vx, vy] = water(x + ux * R, y + uy * R), sx = px + ux * (r + 2), sy = py - uy * (r + 2);
      pushes[i].to(sx, sy, sx + vx * 24, sy - vy * 24, 8);
    });
    // A bent arrow: the way the wheel turns, longer for a faster one.
    const on = Math.abs(c) >= 0.05;
    svg.show(turn, on);
    svg.show(head, on);
    if (!on) return;
    const s = Math.sign(c), far = r + 13, long = limit(0.5 + Math.abs(c) * 0.75, 0.5, 4.6), from = TAU * 0.5 - s * long / 2, to = from + s * long;
    const p = (a, k = far) => [px + k * Math.cos(a), py - k * Math.sin(a)], put = (q) => q.map((n) => n.toFixed(1)).join(' ');
    svg.set(turn, { d: `M${put(p(from))}A${far} ${far} 0 ${long > TAU / 2 ? 1 : 0} ${s > 0 ? 0 : 1} ${put(p(to))}` });
    svg.set(head, { d: `M${put(p(to + s * 0.36))}L${put(p(to, far - 6))}L${put(p(to, far + 6))}Z` });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const c = curl(), on = Math.abs(c) >= 0.05;
    return `[d:Curl] ${on ? `≈ ${c > 0 ? '+' : ''}${say(c, 1)} per second` : '= 0'} | ${on ? `One turn in ≈ ${say(TAU / Math.abs(c / 2), 1)} s` : 'The wheel stands still'}`;
  });
  const move = (px, py) => { [x, y] = [limit(px, -2.5, 2.5), limit(py, -1.6, 1.6)]; };
  stage.handle({
    at: () => at(x, y),
    to: (px, py) => {
      let [nx, ny] = [(px - CX) / M, (CY - py) / M];
      if (!pool && Math.abs(ny) < 0.07) ny = 0;
      if (pool && Math.hypot(nx, ny) < 0.1) nx = ny = 0;
      move(nx, ny);
    },
    axes: [
      { label: 'The wheel, across', min: -2.5, max: 2.5, step: 0.1, get: () => x, set: (v) => move(v, y), say: () => `curl ${say(curl(), 1)}` },
      { label: 'The wheel, upward', min: -1.6, max: 1.6, step: 0.1, get: () => y, set: (v) => move(x, v), say: () => `curl ${say(curl(), 1)}` },
    ],
  });
  /** Each water begins with the wheel turning in it. */
  const choose = (k) => { if (k === pool) return; pool = k; [x, y] = k ? [0, 0] : [-0.6, 1.2]; };
  stage.choice({ label: 'The water', options: ['River', 'Whirlpool'], get: () => pool, set: choose });
  stage.motion((s) => {
    turned += curl() / 2 * s;
    for (const p of all) {
      const [vx, vy] = water(...p);
      if (!pool) { p[0] += vx * s; if (p[0] > 3.05) p[0] -= 6.1; continue; }
      // Around the middle, on the same circle.
      const r = Math.hypot(...p), a = Math.atan2(p[1], p[0]) + Math.hypot(vx, vy) / (r || 1) * s;
      [p[0], p[1]] = [r * Math.cos(a), r * Math.sin(a)];
    }
    draw();
  });
  const set = (k, px, py) => () => { choose(k); [x, y] = [px, py]; stage.update(); };
  return {
    checks: {
      middle: () => !stage.held && !pool && Math.abs(curl()) < 0.05,
      clockwise: () => !stage.held && !pool && curl() <= -1.4,
      around: () => !stage.held && !!pool && Math.abs(curl()) < 0.05,
    },
    solve: { middle: set(0, -0.6, 0), clockwise: set(0, -0.6, -1.5), around: set(1, 1.2, 0.3) },
  };
});
