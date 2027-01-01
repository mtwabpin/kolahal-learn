// Air through an air conditioner: a cold coil, then a heater. The lines below are its temperature and its dew point on the way. Where they meet, water drips.
visual('engineering-moist-coil', (stage) => {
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
  const IN = 30, WIN = grams(30, 0.5);
  let cold = 26, rise = 0; // after the coil in °C, and how much the heater adds
  /** Enthalpy in kJ of 1 kg of dry air and the w grams of vapor beside it, from 0 °C and liquid water. */
  const heat = (t, w) => 1.006 * t + w / 1000 * (2501 + 1.86 * t);
  function air() {
    const w = Math.min(WIN, grams(cold)), out = cold + rise, gone = WIN - w;
    const all = heat(IN, WIN) - heat(cold, w), wet = gone / 1000 * (2501 + 1.86 * IN);
    return { w, out, gone, dry: all - wet, wet, back: heat(out, w) - heat(cold, w), rh: share(out, w) };
  }
  const W = 360, H = 328, svg = stage.svg(W, H, 'A duct with a cold coil and a heater, and below it the temperature and the dew point of the air on its way');
  svg.add('path', { d: 'M4 12H356M4 62H112M150 62H356', class: 'f heavy' });
  svg.add('path', { d: 'M112 62L124 74H138L150 62', class: 'f heavy' });
  for (const y of [22, 32, 42, 52]) { svg.add('circle', { cx: 120, cy: y, r: 4.5, class: 'a solid plain' }); svg.add('circle', { cx: 142, cy: y, r: 4.5, class: 'a solid plain' }); }
  for (let i = 0; i < 6; i++) svg.add('path', { d: `M${113 + i * 7.2} 16V58`, class: 'a' });
  const coil = svg.add('path', { d: 'M238 20h22l-22 11h22l-22 11h22l-22 11h22', class: 'c heavy', style: 'stroke-linejoin:round' });
  for (const [x, t] of [[16, 'in'], [326, 'out']]) { svg.arrow('e bold').to(x - 6, 44, x + 26, 44); svg.add('text', { x: x + 9, y: 34, class: 'middle' }, t); }
  const drops = [0, 1, 2, 3, 4].map(() => svg.add('path', { d: 'M0 -5C3 -1 3.6 1 3.6 2.4A3.6 3.6 0 0 1 -3.6 2.4C-3.6 1 -3 -1 0 -5Z', class: 'a solid plain' })), fell = svg.add('text', { x: 158, y: 78, class: 'a strong' });
  const Y = (t) => 232 - t * 3.9, A0 = 30, A1 = 110, A2 = 152, A3 = 184, A4 = 234, A5 = 264, A6 = 318;
  for (const t of [0, 10, 20, 30]) { svg.add('line', { x1: 24, x2: 334, y1: Y(t), y2: Y(t), class: 'grid' }); svg.add('text', { x: 20, y: Y(t) + 4, class: 'end' }, t); }
  const dew = svg.add('path', { class: 'a bold dashed' }), temp = svg.add('path', { class: 'c heavy', style: 'stroke-linejoin:round' });
  svg.add('text', { x: 36, y: Y(30) - 8, class: 'c' }, 'air in °C'); svg.add('text', { x: 36, y: Y(dewPoint(WIN)) + 17, class: 'a' }, 'dew point');
  const grips = ['a', 'c'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]), says = ['a', 'c'].map((c) => svg.add('text', { class: `${c} strong middle` }));
  // The energy, in kJ for 1 kg of air: cooling down, turning vapor into water, warming again.
  const B0 = 12, PER = 6, bars = ['e', 'a', 'c'].map((c) => [svg.add('rect', { height: 18, class: `${c} area bold` }), svg.add('text', { class: 'middle' })]);
  svg.add('text', { x: B0, y: 262, class: 'e' }, 'taken out to cool'); svg.add('text', { x: 136, y: 262, class: 'a' }, 'to condense'); svg.add('text', { x: 348, y: 262, class: 'c end' }, 'put back in');

  function draw() {
    const s = air(), d = dewPoint(WIN), meet = cold < d ? A1 + (A2 - A1) * (IN - d) / (IN - cold) : A2;
    svg.set(temp, { d: `M${A0} ${Y(IN)}H${A1}L${A2} ${Y(cold)}H${A4}L${A5} ${Y(s.out)}H${A6}` });
    svg.set(dew, { d: cold < d ? `M${A0} ${Y(d)}H${meet}L${A2} ${Y(cold)}H${A6}` : `M${A0} ${Y(d)}H${A6}` });
    svg.set(coil, { style: `stroke-linejoin:round;stroke-opacity:${round(0.3 + Math.min(0.7, rise / 12), 2)}` });
    [[A3, cold], [A6 - 18, s.out]].forEach(([x, t], i) => { for (const e of grips[i]) svg.set(e, { cx: x, cy: Y(t) }); svg.set(says[i], { x, y: Y(t) + -19 }, `${say(t, 1)} °C`); });
    const n = s.gone > 0.02 ? limit(Math.ceil(s.gone / 1.6), 1, 5) : 0;
    drops.forEach((e, i) => { svg.show(e, i < n); svg.set(e, { transform: `translate(${131 + (i % 2 ? 8 : 0)} ${80 + i * 7})` }); });
    svg.set(fell, {}, n ? `${say(s.gone, 1)} g of water` : 'no water drips');
    const put = ([r, t], x, y, q) => { svg.show(r, q > 0.15); svg.show(t, q > 3.4); svg.set(r, { x, y, width: q * PER }); svg.set(t, { x: x + q * PER / 2, y: y + 14 }, Math.round(q)); };
    put(bars[0], B0, 270, s.dry); put(bars[1], B0 + s.dry * PER, 270, s.wet); put(bars[2], B0, 294, s.back);
  }
  stage.drawn(draw);
  stage.numbers(() => { const s = air(); return `comes out at **${say(s.out, 1)} °C** | humidity **${Math.round(s.rh * 100)}%**`; });
  const setCold = (v) => { cold = limit(snap(v, 0.5), 5, IN); rise = Math.min(rise, IN + 2 - cold); }, setRise = (v) => { rise = limit(snap(v, 0.5), 0, IN + 2 - cold); };
  stage.handle({ at: () => [A3, Y(cold)], to: (x, y) => setCold((232 - y) / 3.9), way: 'upright', axes: [{ label: 'Temperature after the coil', min: 5, max: IN, step: 0.5, get: () => cold, set: setCold, say: (v) => `${v} °C` }] });
  stage.handle({ at: () => [A6 - 18, Y(cold + rise)], to: (x, y) => setRise((232 - y) / 3.9 - cold), way: 'upright', axes: [{ label: 'Degrees that the heater adds', min: 0, max: 27, step: 0.5, get: () => rise, set: setRise, say: (v) => `${v} degrees` }] });
  const free = (f) => () => !stage.held && f(air()), go = (a, b) => () => { cold = a; rise = b; stage.update(); };
  return {
    checks: { cool: free((s) => Math.abs(s.out - 20) <= 0.5 && rise <= 0.5), drip: free((s) => s.gone >= 5), fresh: free((s) => Math.abs(s.out - 22) <= 1 && Math.abs(s.rh - 0.5) <= 0.035) },
    solve: { cool: go(20, 0), drip: go(10, 0), fresh: go(11, 11) },
  };
});
