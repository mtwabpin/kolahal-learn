// Two thermometers in the same wind, one of them in a wet cloth. The cloth gets heat from the air and loses heat by evaporation. A finger finds the temperature at which both are equal.
visual('engineering-moist-wet-cloth', (stage) => {
  const FULL = 101325; // the pressure of the air outside, in Pa
  /** The pressure of water vapor in Pa where it is in balance with water at t °C, below 0 °C with ice. IAPWS: SR1-86(1992) and R14-08(2011). */
  function vapor(t) {
    if (t < 0.01) { const h = (t + 273.15) / 273.16; return 611.657 * Math.exp((-21.2144006 * h ** 0.00333333333 + 27.3203819 * h ** 1.20666667 - 6.1059813 * h ** 1.70333333) / h); }
    const r = (t + 273.15) / 647.096, k = 1 - r;
    return 22.064e6 * Math.exp((-7.85951783 * k + 1.84408259 * k ** 1.5 - 11.7866497 * k ** 3 + 22.6807411 * k ** 3.5 - 15.9618719 * k ** 4 + 1.80122502 * k ** 7.5) / r);
  }
  /** Grams of vapor beside 1 kg of dry air at t °C, when the air has the share rh of the most there can be. */
  const grams = (t, rh = 1) => { const e = rh * vapor(t); return 621.945 * e / (FULL - e); };
  /** The share of the most there can be at t °C, for w grams beside 1 kg of dry air. */
  const share = (t, w) => w * FULL / (621.945 + w) / vapor(t);
  /** The temperature at which w grams are the most there can be. */
  const dewPoint = (w) => { let a = -40, b = 60; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (grams(m) < w) a = m; else b = m; } return a; };
  const AIR = 30, FLOW = 25, K = 1.02; // °C, W for a degree and m², and kJ for 1 kg of moist air and a degree
  let rh = 0.3, wet = 27;
  /** What the cloth gets from the air, and what evaporation takes, in W for each m². For water in air both go the same way through the thin layer of air at the cloth (Lewis). */
  const gets = (t) => FLOW * (AIR - t), takes = (t) => FLOW / K * (2501 - 2.36 * t) * (grams(t) - grams(AIR, rh)) / 1000;
  const balance = () => { let a = -5, b = AIR; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (takes(m) < gets(m)) a = m; else b = m; } return a; };
  const even = () => Math.abs(wet - balance()) < 0.26;

  const W = 360, H = 318, svg = stage.svg(W, H, 'A fan, a dry thermometer, and one in a wet cloth whose temperature can be pulled, with two bars for the heat that the cloth gets and loses');
  const Y = (t) => 196 - t * 4.7, DX = 130, CX = 236;
  // The fan and its wind.
  svg.add('circle', { cx: 42, cy: 118, r: 32, class: 'f bold' });
  for (let i = 0; i < 4; i++) svg.add('path', { d: 'M0 0C-8 -12 -6 -24 4 -28C12 -22 10 -10 0 0Z', transform: `translate(42 118) rotate(${i * 90})`, class: 'f solid plain' });
  svg.add('path', { d: 'M42 150V206M24 208H60', class: 'f heavy' });
  const winds = [70, 118, 166].map((y) => { const a = svg.arrow('f'); a.to(80, y, 106, y); return a; }), more = [70, 118].map((y) => { const a = svg.arrow('f'); a.to(168, y, 204, y); return a; });
  const tube = (x) => { svg.add('rect', { x: x - 8, y: Y(36), width: 16, height: Y(0) - Y(36) + 6, rx: 8, class: 'f bold', style: 'fill:var(--card)' }); svg.add('circle', { cx: x, cy: 212, r: 14, class: 'f bold', style: 'fill:var(--card)' }); svg.add('circle', { cx: x, cy: 212, r: 9, class: 'c solid plain' }); return svg.add('path', { class: 'c', style: 'stroke-width:7' }); };
  const dry = tube(DX), damp = tube(CX);
  svg.set(dry, { d: `M${DX} 212V${Y(AIR)}` });
  for (const t of [0, 10, 20, 30]) { svg.add('path', { d: `M${DX + 10} ${Y(t)}h7M${CX - 10} ${Y(t)}h-7`, class: 'f' }); if (t < 30) svg.add('text', { x: (DX + CX) / 2, y: Y(t) + 4, class: 'middle' }, t); }
  svg.add('text', { x: DX, y: Y(36) - 8, class: 'middle' }, 'dry'); svg.add('text', { x: CX, y: Y(36) - 8, class: 'middle' }, 'wet cloth');
  svg.add('text', { x: (DX + CX) / 2, y: Y(30) + 5, class: 'c strong middle' }, '30 °C');
  svg.add('path', { d: `M${CX - 17} 188Q${CX} 180 ${CX + 17} 188L${CX + 19} 226Q${CX} 238 ${CX - 19} 226Z`, class: 'a area bold' });
  const mist = [0, 1, 2, 3, 4, 5].map((i) => svg.add('circle', { cx: CX + 28 + i * 15, cy: 206 - (i * 17) % 34, r: 2.8, class: 'a solid plain' }));
  const grip = [svg.add('circle', { cx: CX, r: 14, class: 'e halo' }), svg.add('circle', { cx: CX, r: 8, class: 'e grip' })], deg = svg.add('text', { x: CX + 20, class: 'e strong' }), verdict = svg.add('text', { x: 356, y: 150, class: 'middle' });
  const B0 = 12, PER = 336 / 1500, rows = [['c', 250], ['a', 290]].map(([c, y]) => ({ bar: svg.add('rect', { x: B0, y, height: 16, class: `${c} area bold` }), more: svg.add('rect', { y, height: 16, class: 'a area bold' }), text: svg.add('text', { x: B0, y: y - 5, class: c }) }));

  function draw() {
    const a = gets(wet), b = takes(wet), y = Y(wet);
    svg.set(damp, { d: `M${CX} 212V${y}` });
    for (const e of grip) svg.set(e, { cy: y });
    svg.set(deg, { y: y + 5 }, `${say(wet, 1)} °C`);
    svg.set(verdict, { x: 312, y: y > 120 ? y - 20 : y + 27, class: even() ? 'd strong middle' : 'middle' }, even() ? 'it stays' : b > a ? 'it cools' : 'it warms up');
    mist.forEach((e, i) => svg.show(e, b > 15 + i * 190));
    svg.set(rows[0].bar, { width: a * PER }); svg.set(rows[1].bar, { width: Math.max(0, b) * PER });
    svg.show(rows[0].more, b < -1); svg.set(rows[0].more, { x: B0 + a * PER, width: Math.max(0, -b) * PER });
    svg.set(rows[0].text, {}, `heat to the cloth: ${Math.round(a)} W/m²${b < -1 ? ` from the air, ${Math.round(-b)} from dew` : ''}`);
    svg.set(rows[1].text, {}, b < -1 ? 'nothing evaporates: vapor condenses on it' : `evaporation takes: ${Math.round(Math.max(0, b))} W/m²`);
  }
  stage.drawn(draw);
  const set = (v) => { wet = limit(v, 5, AIR); }, near = (v) => (Math.abs(v - balance()) < 0.5 ? balance() : v);
  stage.handle({ at: () => [CX, Y(wet)], to: (x, y) => set(near((196 - y) / 4.7)), way: 'upright', axes: [{ label: 'Temperature of the wet cloth', min: 5, max: AIR, step: 0.5, get: () => wet, set, say: (v) => `${round(v, 1)} °C` }] });
  stage.slider({ label: 'Humidity of the air', color: 'a', min: 10, max: 100, step: 5, get: () => Math.round(rh * 100), set: (v) => { rh = v / 100; }, say: (v) => `${v}%` });
  const free = (f) => () => !stage.held && f(), go = (q, t) => () => { rh = q ?? rh; wet = t ?? balance(); stage.update(); };
  return {
    checks: { even: free(() => even()), damp: free(() => rh >= 0.795 && rh < 0.995 && even()), read: free(() => Math.abs(rh - 0.4) < 0.01 && even()) },
    solve: { even: go(), damp: go(0.8), read: go(0.4) },
  };
});
