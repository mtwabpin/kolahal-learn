// A circuit with two sources, and under it the same circuit twice, each time with one source only. What flows above is the sum of what flows below.
visual('engineering-circuits-one-at-a-time', (stage) => {
  // V, Ω and A. The voltage source with 4 Ω and the current source both feed the 2 Ω in the middle.
  const R1 = 4, R2 = 2, MOST = [12, 3], STEP = [3, 1.5];
  const now = [6, 1.5];
  /** The current down through the 2 Ω: first the voltage of the upper node, from its node equation. */
  const middle = (v, i) => (v / R1 + i) / (1 / R1 + 1 / R2) / R2;

  const W = 360, H = 318, svg = stage.svg(W, H, 'A circuit with a voltage source and a current source. Under it the same circuit with only one of them at work, and then with only the other');
  /** The circuit between two corners, with these sources: one at 0 V is a wire, one at 0 A a gap. */
  function circuit(g, [x1, y1, x2, y2], v, i, big) {
    const xm = (x1 + x2) / 2, ym = (y1 + y2) / 2, k = big ? 1 : 0.8, rad = 16 * k, half = 20 * k, wide = 8 * k, flow = middle(v, i);
    g.add('path', { d: `M${x1} ${y1}H${x2}M${x1} ${y2}H${x2}M${x1} ${y1}V${y2}M${xm} ${y1}V${y2}${i ? `M${x2} ${y1}V${y2}` : `M${x2} ${y1}V${ym - rad}M${x2} ${y2}V${ym + rad}`}`, class: 'f bold' });
    const box = (x, y, w, h) => g.add('rect', { x: x - w, y: y - h, width: 2 * w, height: 2 * h, rx: 2, class: 'b bold', style: 'fill:var(--card)' });
    box((x1 + xm) / 2, y1, half, wide);
    box(xm, ym, wide, half);
    if (big) { g.add('text', { x: (x1 + xm) / 2, y: y1 + 23, class: 'b middle' }, '4 Ω'); g.add('text', { x: xm + 14, y: ym + 5, class: 'b' }, '2 Ω'); }
    if (v) {
      g.add('circle', { cx: x1, cy: ym, r: rad, class: 'a bold', style: 'fill:var(--card)' });
      g.add('text', { x: x1, y: ym - 2, class: 'middle a' }, v > 0 ? '+' : '−');
      g.add('text', { x: x1, y: ym + 12, class: 'middle a' }, v > 0 ? '−' : '+');
    }
    if (i) {
      g.add('circle', { cx: x2, cy: ym, r: rad, class: 'd bold', style: 'fill:var(--card)' });
      g.arrow('d bold').to(x2, ym + Math.sign(i) * rad * 0.65, x2, ym - Math.sign(i) * rad * 0.65, 9);
    } else for (const s of [-1, 1]) g.add('circle', { cx: x2, cy: ym + s * rad, r: 3.5, class: 'f dot' });
    const t = big ? 21 : 17;
    g.add('text', { x: x1 + (v || big ? t : 6), y: ym + 5, class: 'a' }, v ? `${say(Math.abs(v))} V` : 'a wire');
    g.add('text', { x: x2 - t, y: ym + 5, class: 'd end' }, i ? `${say(Math.abs(i))} A` : 'a gap');
    // The current through the middle, beside it.
    const long = flow * (big ? 13 : 11), x = xm - (big ? 19 : 14);
    if (Math.abs(flow) > 0.01) g.arrow(big ? 'c heavy' : 'c bold').to(x, ym - long / 2, x, ym + long / 2, big ? 13 : 10);
    g.add('text', { x: xm, y: y2 + (big ? 20 : 19), class: 'c strong middle' }, Math.abs(flow) < 0.01 ? '0 A' : `${say(Math.abs(flow))} A ${flow > 0 ? 'down' : 'up'}`);
  }
  const BIG = [64, 20, 296, 134], all = svg.group();
  // Two rails to set the sources by, at the sides.
  const RAIL = [[20, 77, 4], [340, 77, 16]];
  RAIL.forEach(([x, y, px], k) => svg.add('path', { d: `M${x} ${y - px * MOST[k]}V${y + px * MOST[k]}M${x - 7} ${y}h14`, class: 'f' }));
  const grips = RAIL.map(([x], k) => [14, 8].map((r) => svg.add('circle', { cx: x, r, class: `${k ? 'd' : 'a'} ${r > 9 ? 'halo' : 'grip'}` })));
  svg.add('text', { x: 180, y: 180, class: 'strong middle' }, '=');
  svg.add('text', { x: 180, y: 250, class: 'strong middle' }, '+');
  const place = (k) => [RAIL[k][0], RAIL[k][1] - now[k] * RAIL[k][2]];
  function draw() {
    all.clear();
    circuit(all, BIG, now[0], now[1], true);
    circuit(all, [20, 200, 160, 284], now[0], 0);
    circuit(all, [200, 200, 340, 284], 0, now[1]);
    grips.forEach((pair, k) => { for (const e of pair) svg.set(e, { cy: place(k)[1] }); });
  }
  stage.drawn(draw);
  const put = (k, v) => { now[k] = snap(limit(v, -MOST[k], MOST[k]), STEP[k]); };
  RAIL.forEach(([, y, px], k) => stage.handle({
    at: () => place(k), way: 'upright', to: (_, to) => put(k, (y - to) / px),
    axes: [{ label: k ? 'Current source, in amperes' : 'Voltage source, in volts', min: -MOST[k], max: MOST[k], step: STEP[k], get: () => now[k], set: (v) => put(k, v), say: (v) => `${say(v)} ${k ? 'A' : 'V'}` }],
  }));
  const solve = (v, i) => () => { put(0, v); put(1, i); stage.update(); };
  return {
    checks: { gap: () => now[0] === 12 && now[1] === 0, wire: () => now[0] === 0 && now[1] === 3, none: () => now[0] !== 0 && now[1] !== 0 && Math.abs(middle(...now)) < 1e-6 },
    solve: { gap: solve(12, 0), wire: solve(0, 3), none: solve(12, -3) },
  };
});
