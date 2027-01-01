// A closed jar of one cubic meter with 30 g of water. It warms and cools, and its air can be pumped out: how much of the water is vapor depends on the temperature alone.
visual('engineering-moist-jar', (stage) => {
  /** The pressure of water vapor in Pa where it is in balance with water at t °C, below 0 °C with ice. IAPWS: SR1-86(1992) and R14-08(2011). */
  function vapor(t) {
    if (t < 0.01) { const h = (t + 273.15) / 273.16; return 611.657 * Math.exp((-21.2144006 * h ** 0.00333333333 + 27.3203819 * h ** 1.20666667 - 6.1059813 * h ** 1.70333333) / h); }
    const r = (t + 273.15) / 647.096, k = 1 - r;
    return 22.064e6 * Math.exp((-7.85951783 * k + 1.84408259 * k ** 1.5 - 11.7866497 * k ** 3 + 22.6807411 * k ** 3.5 - 15.9618719 * k ** 4 + 1.80122502 * k ** 7.5) / r);
  }
  const WATER = 30, AIR = 1000, K = 273.15; // grams in the jar, and the pressure of its dry air at 20 °C in hPa
  let t = 12, left = 1; // °C, and the share of the air that is still in
  function jar() {
    const most = vapor(t) / (461.52 * (t + K)) * 1000, gas = Math.min(WATER, most), rh = gas / most; // 461.52 J for 1 kg and 1 K: the gas constant of water
    return { most, gas, rh, liquid: WATER - gas, wet: rh * vapor(t) / 100, air: AIR * left * (t + K) / (20 + K) };
  }

  const W = 360, H = 318, svg = stage.svg(W, H, 'A closed jar with water at its bottom, vapor and air as dots above it, a thermometer, and a bar for the pressure');
  const L = 12, R = 224, T = 18, B = 226;
  const pool = svg.add('path', { class: 'a solid plain', style: 'fill-opacity:.7' });
  // A blue dot is half a gram of vapor. A gray one is 10 g of air: with half a gram each there would be thousands.
  const seat = (i, a, b) => ({ x: ((i * a + 0.37) % 1) * (R - L - 16) + L + 8, y: ((i * b + 0.61) % 1) * (B - T - 34) + T + 10, vx: Math.cos(i * 2.4) * 16, vy: Math.sin(i * 2.4) * 16 });
  const airs = Array.from({ length: 119 }, (_, i) => ({ ...seat(i, 0.7548777, 0.5698403), e: svg.add('circle', { r: 1.7, class: 'f solid plain' }) }));
  const wets = Array.from({ length: 60 }, (_, i) => ({ ...seat(i, 0.6180340, 0.7861514), e: svg.add('circle', { r: 3, class: 'a solid plain' }) }));
  svg.add('rect', { x: L, y: T, width: R - L, height: B - T, rx: 14, class: 'f heavy' });
  const pond = svg.add('text', { x: (L + R) / 2, y: B - 7, class: 'strong middle' });
  const Y = (v) => 206 - v / 60 * 168, TX = 278;
  svg.add('path', { d: `M${TX} ${Y(60)}V${Y(0) + 8}`, class: 'f', style: 'stroke-width:3' });
  for (const v of [0, 20, 40, 60]) { svg.add('path', { d: `M${TX - 6} ${Y(v)}h12`, class: 'f' }); svg.add('text', { x: TX - 19, y: Y(v) + 4, class: 'end' }, v); }
  const red = svg.add('path', { class: 'c', style: 'stroke-width:5;stroke-linecap:round' }), grip = [svg.add('circle', { cx: TX, r: 14, class: 'c halo' }), svg.add('circle', { cx: TX, r: 8, class: 'c grip' })], deg = svg.add('text', { x: TX + 19, class: 'c strong' });
  const P0 = 12, PER = 336 / 1160, PY = 262, parts = ['f', 'a'].map((c) => svg.add('rect', { y: PY, height: 22, class: `${c} area bold` })), sum = svg.add('text', { x: P0, y: PY - 8 }), who = svg.add('text', { x: P0, y: PY + 40, class: 'a strong' });

  function draw() {
    const s = jar(), deep = s.liquid > 0.05 ? 4 + s.liquid * 0.75 : 0, top = B - deep;
    svg.set(pool, { d: deep ? `M${L + 1} ${top}H${R - 1}V${B - 13}Q${R - 1} ${B - 1} ${R - 14} ${B - 1}H${L + 14}Q${L + 1} ${B - 1} ${L + 1} ${B - 13}Z` : '' });
    airs.forEach((d, i) => { svg.show(d.e, i < Math.round(airs.length * left)); svg.set(d.e, { cx: d.x, cy: d.y }); });
    wets.forEach((d, i) => { svg.show(d.e, i < Math.round(s.gas * 2)); svg.set(d.e, { cx: d.x, cy: d.y }); });
    svg.set(pond, {}, s.liquid > 0.05 ? `${say(s.liquid, 1)} g of water` : 'no liquid left');
    for (const e of grip) svg.set(e, { cy: Y(t) });
    svg.set(red, { d: `M${TX} ${Y(0) + 8}V${Y(t)}` });
    svg.set(deg, { y: Y(t) + 5 }, `${say(t, 1)} °C`);
    svg.set(parts[0], { x: P0, width: s.air * PER }); svg.set(parts[1], { x: P0 + s.air * PER, width: s.wet * PER });
    svg.set(sum, {}, `pressure in the jar: ${Math.round(s.air + s.wet)} hPa`);
    svg.set(who, {}, `${Math.round(s.wet)} hPa of it is vapor`);
  }
  stage.drawn(draw);
  stage.numbers(() => { const s = jar(); return `[a:vapor: **${say(s.gas, 1)} g**] | ${Math.round(s.rh * 100)}% of the most there can be`; });
  const setT = (v) => { t = limit(snap(v, 0.5), 0, 60); };
  stage.handle({ at: () => [TX, Y(t)], to: (x, y) => setT((206 - y) / 168 * 60), way: 'upright', axes: [{ label: 'Temperature', min: 0, max: 60, step: 0.5, get: () => t, set: setT, say: (v) => `${v} °C` }] });
  stage.slider({ label: 'Air in the jar', color: 'f', min: 0, max: 100, step: 5, get: () => Math.round(left * 100), set: (v) => { left = v / 100; }, say: (v) => `${v}%` });
  stage.motion((dt) => {
    const low = B - 16 - jar().liquid * 0.75;
    for (const d of [...airs, ...wets]) {
      const k = dt * Math.sqrt((t + K) / 293);
      d.x += d.vx * k; d.y += d.vy * k;
      if (d.x < L + 6 || d.x > R - 6) { d.vx = Math.abs(d.vx) * (d.x < L + 6 ? 1 : -1); d.x = limit(d.x, L + 6, R - 6); }
      if (d.y < T + 6 || d.y > low) { d.vy = Math.abs(d.vy) * (d.y < T + 6 ? 1 : -1); d.y = limit(d.y, T + 6, low); }
    }
    draw();
  });
  const free = (f) => () => !stage.held && f();
  return {
    checks: { gone: free(() => t >= 30 && t <= 35), half: free(() => Math.abs(jar().rh - 0.5) <= 0.035), empty: free(() => left <= 0.02 && Math.abs(t - 20) <= 1) },
    solve: { gone: () => { t = 30.5; stage.update(); }, half: () => { t = 43; stage.update(); }, empty: () => { t = 20; left = 0; stage.update(); } },
  };
});
