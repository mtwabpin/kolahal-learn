// The field around two charges, found with a third one, the probe. A finger carries the probe: each charge pushes or pulls it, and the two
// forces add up. Where it has been, small arrows stay: they are the field, which is there with or without the probe.
visual('physics-field-probe', (stage) => {
  const W = 360, H = 290, MID = 145, CM = 6, LEFT = 90, RIGHT = 270, GAP = 36, STEP = 3, NEAR = 30, LONGEST = 92, EDGE = 24, SIDE = 6, RIGHTS = [4, 1, -4];
  let x = 129, y = 85, probe = 1, right = 0;
  const charges = () => [{ x: LEFT, q: 4 }, { x: RIGHT, q: RIGHTS[right] }];
  /** The field of one charge at a place in N/C, as [across, down]: 9 · 10⁹ · q / r², with nC and cm. */
  const one = (c, px, py) => { const dx = px - c.x, dy = py - MID, r = Math.hypot(dx, dy), e = 9e4 * c.q / (r / CM) ** 2; return [e * dx / r, e * dy / r]; };
  const field = (px, py) => charges().map((c) => one(c, px, py)).reduce(([a, b], [u, v]) => [a + u, b + v]);
  const strength = () => Math.hypot(...field(x, y));

  const cells = [];
  for (let cy = MID - 4 * GAP + 18; cy < H; cy += GAP) for (let cx = 18; cx < W; cx += GAP) if (Math.min(Math.hypot(cx - LEFT, cy - MID), Math.hypot(cx - RIGHT, cy - MID)) > 24) cells.push({ cx, cy, seen: false });
  const see = () => { for (const c of cells) if (Math.hypot(c.cx - x, c.cy - y) < 48) c.seen = true; };

  const svg = stage.svg(W, H, 'Two charges, a probe that can be moved, and arrows for the forces on it');
  const spots = svg.add('path', { class: 'f', style: 'stroke-opacity:.35' }), arrows = svg.add('path', { class: 'f bold' });
  const balls = [0, 1].map(() => [svg.add('circle', { r: 18, cy: MID, class: 'dot' }), svg.add('text', { y: MID + 5, class: 'on middle', style: 'font-size:15px' })]);
  const side = svg.add('path', { class: 'd dashed' }), parts = ['b bold', 'b bold'].map((c) => svg.arrow(c)), sum = svg.arrow('d heavy');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' }), plus = svg.add('path', { style: 'stroke:var(--card);stroke-width:2' });

  function draw() {
    if (stage.held) see();
    let dots = '', d = '';
    for (const c of cells) {
      if (!c.seen) { dots += `M${c.cx} ${c.cy}h.1`; continue; }
      const [u, v] = field(c.cx, c.cy), e = Math.hypot(u, v), l = 5 + 11 * e / (e + 1500), a = u / e, b = v / e, tx = c.cx + a * l, ty = c.cy + b * l;
      if (e > 1) d += `M${(c.cx - a * l).toFixed(1)} ${(c.cy - b * l).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}M${(tx - a * 6 - b * 4).toFixed(1)} ${(ty - b * 6 + a * 4).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}L${(tx - a * 6 + b * 4).toFixed(1)} ${(ty - b * 6 - a * 4).toFixed(1)}`;
    }
    svg.set(spots, { d: dots, 'stroke-width': 4 });
    svg.set(arrows, { d });
    charges().forEach((c, i) => {
      svg.set(balls[i][0], { cx: c.x, class: `${c.q > 0 ? 'c' : 'a'} dot` });
      svg.set(balls[i][1], { x: c.x }, `${c.q > 0 ? '+' : '−'}${Math.abs(c.q)}`);
    });
    // All three arrows are shortened alike when one of them would be too long, or would leave the drawing.
    const fits = ([u, v]) => Math.min(u > 0 ? (W - SIDE - x) / u : u < 0 ? (SIDE - x) / u : Infinity, v > 0 ? (H - SIDE - y) / v : v < 0 ? (SIDE - y) / v : Infinity);
    const list = charges().map((c) => one(c, x, y)), all = field(x, y), most = Math.max(...[...list, all].map((v) => Math.hypot(...v))) * probe;
    const k = Math.min(probe * Math.min(0.026, LONGEST / most), ...[...list, all].map(fits)), ends = list.map(([u, v]) => [x + u * k, y + v * k]), end = [x + all[0] * k, y + all[1] * k];
    ends.forEach((e, i) => parts[i].to(x, y, ...e));
    svg.set(side, { d: `M${ends[0].map((n) => round(n)).join(' ')}L${end.map((n) => round(n)).join(' ')}L${ends[1].map((n) => round(n)).join(' ')}` });
    sum.to(x, y, ...end, 13);
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
    svg.set(plus, { d: `M${x - 4} ${y}h8M${x} ${y - 4}v8` });
  }
  function move(px, py) {
    const nx = 180 + snap(limit(px, EDGE, W - EDGE) - 180, STEP), ny = MID + snap(limit(py, EDGE + 1, H - EDGE - 1) - MID, STEP);
    if (charges().every((c) => Math.hypot(nx - c.x, ny - MID) >= NEAR)) [x, y] = [nx, ny];
    see();
  }
  /** The place between the charges where the field is 0. With +4 and −4 there is none. */
  const still = () => [180, 210, null][right];
  /** By a finger: close to that place it is put exactly there. */
  const carry = (px, py) => (still() && Math.hypot(px - still(), py - MID) < 6 ? move(still(), MID) : move(px, py));
  see();
  stage.drawn(draw);
  stage.numbers(() => `Field here ≈ ${say(Math.round(strength() / 10) * 10)} N/C | [d:Force] on the probe ≈ ${say(strength() * probe / 1000, 1)} µN`);
  stage.handle({
    at: () => [x, y], to: carry,
    axes: [
      { label: 'The probe, across', min: EDGE, max: W - EDGE, step: STEP, get: () => x, set: (v) => move(v, y), say: (v) => `${round((v - 180) / CM, 1)} cm from the middle` },
      { label: 'The probe, up and down', min: EDGE + 1, max: H - EDGE - 1, step: STEP, get: () => y, set: (v) => move(x, v), say: (v) => `${round((MID - v) / CM, 1)} cm above the middle` },
    ],
  });
  stage.stepper({ label: 'Charge of the probe', color: 'e', min: 1, max: 3, get: () => probe, set: (n) => { probe = n; }, say: (n) => `+${n} nC` });
  stage.choice({ label: 'The charge on the right', options: ['Right +4', '+1', '−4'], get: () => right, set: (n) => { right = n; } });
  const set = (px, py, n, r) => () => { [right, probe] = [r, n]; move(px, py); stage.update(); };
  return {
    checks: {
      nothing: () => right === 0 && strength() < 1,
      double: () => probe === 2 && strength() > 300,
      uneven: () => right === 1 && strength() < 1,
    },
    solve: { nothing: set(180, MID, 1, 0), double: set(180, 70, 2, 0), uneven: set(210, MID, 2, 1) },
  };
});
