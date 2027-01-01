// A thin wall with a notch across a stream. A gauge goes down to the water, and from one height comes the flow.
visual('engineering-channel-weir', (stage) => {
  const G = 9.81, FLOWS = [1.24, 7, 39.6], DAYS = ['Dry day', 'Most days', 'After rain'], V = 0.578, R = 0.6, SLOT = 0.3; // L/s, the coefficients of both notches, m
  let day = 1, kind = 0, gx = 0.3, gy = 0.22; // the tip: m upstream of the wall, m above the lowest point of the notch
  const flowOf = (h, k = kind) => 1000 * (k ? R * 2 / 3 * Math.sqrt(2 * G) * SLOT * h ** 1.5 : V * 8 / 15 * Math.sqrt(2 * G) * h ** 2.5);
  const headOf = (q, k = kind) => (k ? (q / flowOf(1, 1)) ** (2 / 3) : (q / flowOf(1, 0)) ** 0.4), head = () => headOf(FLOWS[day]);
  /** The surface bends down toward the notch: a curve drawn like those in books, not calculated. */
  const surface = (d, h = head()) => h * (1 - 0.15 * Math.exp(-1.6 * d / h));
  const touches = () => Math.abs(gy - surface(gx)) < 0.012, far = () => gx >= 3 * head();

  const W = 360, H = 318, M = 218, WALL = 246, ZERO = 124, FLOOR = 166, X = (d) => WALL - d * M, Y = (m) => ZERO - m * M;
  const svg = stage.svg(W, H, 'Above, a stream from the side: it backs up behind a wall and falls through a notch. Below, the wall with its notch, seen from the front');
  const water = svg.add('path', { class: 'a area plain' }), top = svg.add('path', { class: 'a bold' }), falls = svg.add('path', { class: 'a area plain' });
  svg.add('path', { d: `M0 ${FLOOR}H${W}`, class: 'f heavy' });
  svg.add('path', { d: `M${WALL} ${ZERO}V${FLOOR}`, class: 'f', style: 'stroke-width:5;stroke-linecap:butt' });
  const zero = svg.add('path', { d: `M4 ${ZERO}H${WALL}`, class: 'e dashed' }), span = svg.add('path', { class: 'd bold' }), spanText = svg.add('text', { class: 'd middle' }, '3 times h');
  const rod = svg.add('path', { class: 'b bold' }), tall = svg.add('path', { class: 'b heavy' }), halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  const FY = 302, FX = 100, F = 218, front = svg.add('path', { class: 'f area' }), through = svg.add('path', { class: 'a area bold' });
  const names = [212, 236, 260, 280].map((y, i) => svg.add('text', { x: 206, y, class: i < 2 ? 'strong' : '' }));
  const GRIP = 34; // the grip sits this far above the tip, so that the finger doesn't cover it
  function draw() {
    const h = head(), list = Array.from({ length: 40 }, (_, i) => { const d = 1.13 * (1 - i / 39); return `${round(X(d), 1)} ${round(Y(surface(d)), 1)}`; }).join('L');
    const e = surface(0), y0 = Y(e), drop = (x) => 0.0045 * x * x;
    svg.set(water, { d: `M${list}V${ZERO}V${FLOOR}H0Z` });
    const out = Array.from({ length: 12 }, (_, i) => i * 7), upper = out.map((x) => [WALL + x, Math.min(FLOOR, y0 + drop(x))]), lower = out.map((x) => [WALL + x * 0.75, Math.min(FLOOR, ZERO + drop(x) * 1.25)]), text = (l) => l.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L');
    svg.set(falls, { d: `M${text(upper)}L${text(lower.reverse())}Z` });
    svg.set(top, { d: `M${list}L${text(upper)}` });
    const s = X(3 * h);
    svg.set(span, { d: `M${s} ${FLOOR - 12}H${WALL - 4}M${s} ${FLOOR - 17}v10M${WALL - 4} ${FLOOR - 17}v10` });
    svg.show(spanText, day > 0 && !(kind && day < 2));
    svg.set(spanText, { x: (s + WALL) / 2, y: FLOOR - 18 });
    const px = X(gx), py = Y(gy), t = touches();
    svg.set(rod, { d: `M${px} ${py - GRIP}V${py}` });
    svg.set(tall, { d: t ? `M${px} ${ZERO}V${py}` : '' });
    for (const g of [halo, grip]) svg.set(g, { cx: px, cy: py - GRIP });
    // The wall from the front: 0.8 m of it.
    const top2 = FY - 0.34 * F, half = kind ? SLOT / 2 * F : 0.34 * F, foot = kind ? half : 0, low = FY - 8;
    svg.set(front, { d: `M8 ${top2 - 6}H${FX - half}L${FX - foot} ${low}H${FX + foot}L${FX + half} ${top2 - 6}H192V${FY + 10}H8Z` });
    const wl = low - h * F, wide = kind ? half : h * F;
    svg.set(through, { d: `M${FX - wide} ${round(wl, 1)}H${FX + wide}L${FX + foot} ${low}H${FX - foot}Z` });
    const read = surface(gx);
    svg.set(names[0], { class: 'strong b' }, t ? `h ≈ ${say(read * 100, 1)} cm` : gy > read ? 'above the water' : 'under water');
    svg.set(names[1], { class: 'strong a' }, t ? `Q ≈ ${say(flowOf(read), 1)} L/s` : '');
    svg.set(names[2], { class: '' }, t ? 'really' : '');
    svg.set(names[3], { class: '' }, t ? `${say(FLOWS[day], 1)} L/s` : '');
  }
  stage.drawn(draw);
  stage.numbers(() => (touches() ? (far() ? '[b:The tip] touches, far enough from the wall' : '[b:The tip] touches, but the surface bends down here') : '[b:The tip] has to touch the surface'));
  const setX = (d) => { gx = limit(snap(d, 0.01), 0.04, 1.06); }, setY = (m) => { gy = limit(m, -0.05, 0.3); if (Math.abs(gy - surface(gx)) < 0.02) gy = surface(gx); };
  stage.handle({
    at: () => [X(gx), Y(gy) - GRIP], to: (x, y) => { setX((WALL - x) / M); setY((ZERO - y - GRIP) / M); },
    axes: [{ label: 'The gauge, distance from the wall', min: 0.04, max: 1.06, step: 0.01, get: () => gx, set: (d) => { const t = touches(); setX(d); if (t) gy = surface(gx); }, say: (m) => `${say(m)} meters` },
      { label: 'The tip of the gauge, height above the notch', min: -0.05, max: 0.3, step: 0.01, get: () => gy, set: (m) => { const s = surface(gx), up = m > gy; if (touches()) gy = s + (up ? 0.03 : -0.03); else setY(m); }, say: (m) => (touches() ? 'touches the water' : `${say(m)} meters`) }],
  });
  stage.choice({ label: 'The stream', options: DAYS, get: () => day, set: (i) => { day = i; } });
  stage.choice({ label: 'The notch', options: ['Notch like a V', 'Slot, 30 cm wide'], get: () => kind, set: (i) => { kind = i; } });
  const go = (d, k, x) => () => { day = d; kind = k; gx = x; gy = surface(x); stage.update(); }, read = () => !stage.held && touches();
  return {
    checks: {
      read: () => read() && !kind && day === 1 && far(),
      near: () => read() && !kind && day === 1 && gx <= 0.06,
      rain: () => read() && !kind && day === 2 && far(),
      slot: () => read() && !!kind && day === 0 && far(),
    },
    solve: { read: go(1, 0, 0.5), near: go(1, 0, 0.04), rain: go(2, 0, 0.9), slot: go(0, 1, 0.4) },
  };
});
