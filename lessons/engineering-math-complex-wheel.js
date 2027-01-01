// Once around 0 on the unit circle, counterclockwise. At each place an arrow shows what the next piece adds to the integral of f: f(z) dz. On the right these arrows hang on
// each other. For a power of z the chain closes, and only for 1/z do all arrows point the same way.
visual('engineering-math-complex-wheel', (stage) => {
  const CX = 108, CY = 134, RAD = 62, N = 24, RX = 222, RW = 134, DX = RX + 70, UR = 29, BASE = 226;
  // Each function as its powers of z: [power, factor].
  const KINDS = [[[1, 1]], [[-2, 1]], [[-1, 1]], [[-2, 1], [-1, 0.5], [1, 1]]];
  let which = 0, turn = 0.9;
  // ---- The numbers ----
  /** The integral from z = 1 to the angle t. */
  const sum = (t) => KINDS[which].reduce(([a, b], [n, c]) => (n === -1 ? [a, b + c * t] : [a + c * (Math.cos((n + 1) * t) - 1) / (n + 1), b + c * Math.sin((n + 1) * t) / (n + 1)]), [0, 0]);
  const full = () => turn > TAU - 1e-6;

  const svg = stage.svg(360, 266, 'A circle around 0 with an arrow at each place, and the same arrows hung on each other');
  [[4, 208, 'around 0'], [RX, RW, 'added up']].forEach(([x, w, t]) => { svg.add('rect', { x, y: 22, width: w, height: 240, rx: 10, class: 'f area plain', style: 'fill-opacity:.1' }); svg.add('text', { x: x + w / 2, y: 14, class: 'middle' }, t); });
  svg.add('path', { d: `M4 ${CY}H212M${CX} 22V262M${RX} ${BASE}H${RX + RW}M${DX} 22V262`, class: 'axis', style: 'stroke-opacity:.4' });
  for (const v of [2, 4, 6]) svg.add('text', { x: RX + 8, y: BASE - v * UR + 5 }, `${v}i`);
  svg.add('circle', { cx: CX, cy: CY, r: RAD, class: 'f' });
  const done = svg.add('path', { class: 'a heavy' });
  const hole = svg.group();
  hole.add('circle', { cx: CX, cy: CY, r: 6, class: 'c bold', style: 'fill:var(--card)' });
  const arrows = Array.from({ length: N }, () => svg.arrow('b bold')), chain = Array.from({ length: N }, () => svg.arrow('b bold'));
  svg.add('circle', { cx: DX, cy: BASE, r: 4, class: 'b dot' });
  const end = svg.add('circle', { r: 6, class: 'd dot' }), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const P = (t, r = RAD) => [CX + r * Math.cos(t), CY - r * Math.sin(t)], Q = ([x, y]) => [DX + x * UR, BASE - y * UR];
  stage.drawn(() => {
    svg.show(hole, which > 0);
    let d = `M${P(0).join(' ')}`;
    for (let k = 1; k <= 60; k++) d += `L${P(turn * k / 60).map((v) => v.toFixed(1)).join(' ')}`;
    svg.set(done, { d });
    for (let k = 0; k < N; k++) {
      const from = k / N * TAU, to = Math.min(turn, (k + 1) / N * TAU);
      if (to <= from + 1e-9) { arrows[k].show(false); chain[k].show(false); continue; }
      const a = Q(sum(from)), b = Q(sum(to)), mid = P((k + 0.5) / N * TAU, RAD + (k % 2 ? 31 : 20)), [u, v] = [b[0] - a[0], b[1] - a[1]];
      chain[k].to(...a, ...b, 5);
      arrows[k].to(mid[0] - u, mid[1] - v, mid[0] + u, mid[1] + v, 7); // twice as long as in the chain, to be seen
    }
    const e = Q(sum(turn)), p = P(turn);
    svg.set(end, { cx: e[0], cy: e[1] });
    for (const g of [halo, grip]) svg.set(g, { cx: p[0], cy: p[1] });
  });
  const number = () => { const [a, b] = sum(turn).map((v) => round(v)); return b === 0 || a === 0 ? (b === 0 ? say(a) : `${say(b)}i`) : `${say(a)} ${b < 0 ? '−' : '+'} ${say(Math.abs(b))}i`; };
  stage.numbers(() => `[a:${full() ? 'once around' : `${Math.round(turn / TAU * 360)}° around`}] | [d:sum] ≈ ${number()}`);
  const put = (t) => { turn = limit(t, 0.1, TAU); if (TAU - turn < 0.12) turn = TAU; };
  stage.choice({ label: 'The function', options: ['$z$', '$\\frac{1}{z^2}$', '$\\frac{1}{z}$', '$\\frac{1}{z^2} + \\frac{1}{2z} + z$'], get: () => which, set: (i) => { if (i !== which) turn = 0.9; which = i; } });
  stage.handle({ at: () => P(turn), to: (x, y) => {
    const a = Math.atan2(CY - y, x - CX), by = ((a - turn) % TAU + TAU * 1.5) % TAU - Math.PI; // the short way from where it is
    if (Math.abs(by) < 2.4) put(turn + by);
  }, axes: [{ label: 'How far around', min: 0.1, max: TAU, step: TAU / 72, get: () => turn, set: put, say: () => `${Math.round(turn / TAU * 360)} degrees, sum ${number()}` }] });
  const go = (i) => () => { which = i; turn = TAU; stage.update(); }, film = (i) => async (f) => { if (which !== i) await f.set(0, i); await f.set(1, TAU); await f.wait(0.4); }, check = (i) => () => !stage.held && which === i && full();
  return {
    checks: { plain: check(0), square: check(1), one: check(2), mix: check(3) },
    solve: { plain: go(0), square: go(1), one: go(2), mix: go(3) },
    film: { plain: film(0), square: film(1), one: film(2), mix: film(3) },
  };
});
