// From the second hand to the hour hand: two small gears that each turn a large one. A finger turns either hand, and changes the wheels.
visual('things-clock-train', (stage) => {
  const SMALL = 8, MIDDLE = [48, 56, 64, 72, 80], LARGE = [60, 70, 80], U = 1.25; // teeth, and the radius for each tooth
  let middle = 64, large = 60, turns = 0; // turns of the second hand
  /** Turns of the second hand for one of the minute hand. */
  const ratio = () => middle / SMALL * (large / SMALL);
  const minutes = () => turns / ratio() * 60;

  const W = 360, H = 268, S = [68, 76], C = [236, 100], RS = 60, RC = 92, TS = 40, TC = 66;
  const svg = stage.svg(W, H, 'Two dials, one with a second hand and one with a minute hand and an hour hand, and the wheels that join them');
  const gear = (n) => {
    const part = TAU / n, r = n * U, p = (k, a) => `${round(k * Math.cos(a))} ${round(k * Math.sin(a))}`;
    return `M${Array.from({ length: n }, (_, i) => [[r - 3, -0.32], [r + 2.5, -0.13], [r + 2.5, 0.13], [r - 3, 0.32]].map(([k, o]) => p(k, (i + o) * part)).join('L')).join('L')}Z`;
  };
  const spokes = (r) => [0, 1, 2, 3].map((k) => `M0 0L${round(r * Math.cos(k * TAU / 4))} ${round(r * Math.sin(k * TAU / 4))}`).join('');
  const wheel = (cls) => { const g = svg.group(); return { g, body: g.add('path', { class: `${cls} area` }), arms: g.add('path', { class: cls, style: 'stroke-opacity:.6' }) }; };
  const big = wheel('d'), mid = wheel('b'), pin2 = wheel('b'), pin1 = wheel('a');
  svg.set(pin1.body, { d: gear(SMALL) });
  svg.set(pin2.body, { d: gear(SMALL) });
  for (const p of [pin1, pin2]) p.body.style.fillOpacity = 0.75;
  for (const [[x, y], r, n] of [[S, RS, 60], [C, RC, 60]]) {
    svg.add('circle', { cx: x, cy: y, r, class: 'f bold' });
    svg.add('path', { class: 'f', d: Array.from({ length: n }, (_, k) => { const a = k * TAU / n, l = k % 5 ? 4 : 8; return `M${round(x + (r - 2) * Math.sin(a))} ${round(y - (r - 2) * Math.cos(a))}L${round(x + (r - 2 - l) * Math.sin(a))} ${round(y - (r - 2 - l) * Math.cos(a))}`; }).join('') });
  }
  const hour = svg.add('path', { class: 'e', style: 'stroke-width:6' }), minute = svg.add('path', { class: 'd heavy' }), second = svg.add('path', { class: 'a bold' });
  svg.add('circle', { cx: C[0], cy: C[1], r: 5, class: 'd dot' });
  svg.add('circle', { cx: S[0], cy: S[1], r: 4, class: 'a dot' });
  const ends = [['a', () => tip(S, TS, turns)], ['d', () => tip(C, TC, turns / ratio())]].map(([c, at]) => ({ at, halo: svg.add('circle', { r: 14, class: `${c} halo` }), grip: svg.add('circle', { r: 8, class: `${c} grip` }) }));
  const teeth = [svg.add('text', { class: 'b strong middle' }), svg.add('text', { class: 'd strong end' })];
  const tip = ([x, y], r, t) => [x + r * Math.sin(t * TAU), y - r * Math.cos(t * TAU)];

  function draw() {
    // The middle axis is where both pairs of gears meet: as far from each dial as their radii together.
    const [d1, d2] = [(middle + SMALL) * U, (large + SMALL) * U], [dx, dy] = [C[0] - S[0], C[1] - S[1]], far = Math.hypot(dx, dy);
    const along = (d1 * d1 - d2 * d2 + far * far) / (2 * far), off = Math.sqrt(Math.max(0, d1 * d1 - along * along));
    const T = [S[0] + (dx * along - dy * off) / far, S[1] + (dy * along + dx * off) / far];
    /** The angle of a gear of n2 teeth at q, so that a gap of it meets the tooth of its neighbor at p. */
    const meets = (p, a1, n1, q, n2) => { const way = Math.atan2(q[1] - p[1], q[0] - p[0]); return way + Math.PI - TAU / n2 * (0.5 - (way - a1) * n1 / TAU); };
    const a1 = turns * TAU, a2 = meets(S, a1, SMALL, T, middle), a3 = meets(T, a2, SMALL, C, large);
    const put = (w, [x, y], a) => svg.set(w.g.root, { transform: `translate(${round(x)} ${round(y)}) rotate(${round(a / TAU * 360 % 360)})` });
    svg.set(big.body, { d: gear(large) });
    svg.set(big.arms, { d: spokes(large * U - 5) });
    svg.set(mid.body, { d: gear(middle) });
    svg.set(mid.arms, { d: spokes(middle * U - 5) });
    put(pin1, S, a1);
    put(mid, T, a2);
    put(pin2, T, a2);
    put(big, C, a3);
    svg.set(second, { d: `M${S.join(' ')}L${tip(S, TS, turns).map((v) => round(v)).join(' ')}` });
    svg.set(minute, { d: `M${C.join(' ')}L${tip(C, TC, turns / ratio()).map((v) => round(v)).join(' ')}` });
    svg.set(hour, { d: `M${C.join(' ')}L${tip(C, 42, turns / ratio() / 12).map((v) => round(v)).join(' ')}` });
    for (const e of ends) { const [cx, cy] = e.at(); svg.set(e.halo, { cx, cy }); svg.set(e.grip, { cx, cy }); }
    svg.set(teeth[0], { x: T[0], y: T[1] + middle * U - 12 }, `${middle} teeth`);
    svg.set(teeth[1], { x: W - 4, y: 216 }, `${large} teeth`);
  }
  const most = () => ratio() * 12;
  const setTurns = (v) => { const near = Math.round(v); turns = limit(Math.abs(v - near) < 0.015 ? near : v, 0, most()); };
  const setMinutes = (m) => { const near = Math.round(m); turns = limit((Math.abs(m - near) < 0.12 ? near : m) / 60 * ratio(), 0, most()); };
  /** How far a finger went around a dial since the last time, as a part of a turn. */
  const around = ([cx, cy], x, y, now) => { const by = Math.atan2(x - cx, cy - y) / TAU - now; return by - Math.round(by); };
  stage.drawn(draw);
  stage.numbers(() => `One hour: [a:second hand] ${is(ratio())} turns | ${Math.abs(ratio() - 60) < 1e-9 ? 'right' : ratio() < 60 ? 'too fast' : 'too slow'}`);
  stage.handle({
    at: () => ends[0].at(), to: (x, y) => setTurns(turns + around(S, x, y, turns)),
    axes: [{ label: 'Second hand', min: 0, max: 60, step: 0.25, get: () => turns, set: setTurns, say: (v) => `${say(v)} turns` }],
  });
  stage.handle({
    at: () => ends[1].at(), to: (x, y) => setMinutes(minutes() + 60 * around(C, x, y, turns / ratio())),
    axes: [{ label: 'Minute hand', min: 0, max: 60, step: 1, get: minutes, set: setMinutes, say: (v) => `${say(v, 1)} minutes` }],
  });
  stage.stepper({ label: 'Middle wheel', color: 'b', min: 0, max: 4, get: () => MIDDLE.indexOf(middle), set: (i) => { if (MIDDLE[i] !== middle) { middle = MIDDLE[i]; turns = 0; } }, say: (i) => `${MIDDLE[i]}` });
  stage.stepper({ label: 'Large wheel', color: 'd', min: 0, max: 2, get: () => LARGE.indexOf(large), set: (i) => { if (LARGE[i] !== large) { large = LARGE[i]; turns = 0; } }, say: (i) => `${LARGE[i]}` });
  const right = () => middle === 64 && large === 60;
  return {
    checks: { once: () => right() && Math.abs(turns - 1) < 0.02, quarter: () => right() && Math.abs(minutes() - 15) < 0.2, fit: () => middle === 48 && large === 80 },
    solve: {
      once() { [middle, large, turns] = [64, 60, 1]; stage.update(); },
      quarter() { [middle, large, turns] = [64, 60, 15]; stage.update(); },
      fit() { [middle, large, turns] = [48, 80, 0]; stage.update(); },
    },
    film: { once: async (f) => { await f.set(0, 0.5); await f.set(0, 1); }, quarter: async (f) => { await f.set(1, 15); }, fit: async (f) => { await f.set(2, 0); await f.set(3, 2); } },
  };
});
