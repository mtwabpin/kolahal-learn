// A dough in a glass. How fast the yeast works at a temperature is the cardinal temperature model with the values for baker's yeast (Salvadó and others, 2011).
// That a dough doubles in 2 hours at 25 °C, and where it falls, was chosen.
visual('things-bread-yeast', (stage) => {
  const LOW = 2.84, BEST = 32.27, HIGH = 45.39, HOURS = 16;
  /** The speed at [t] °C, 1 at the best temperature (Rosso's model with inflection). */
  function speed(t) {
    if (t <= LOW || t >= HIGH) return 0;
    return (t - HIGH) * (t - LOW) ** 2 / ((BEST - LOW) * ((BEST - LOW) * (t - BEST) - (BEST - HIGH) * (BEST + LOW - 2 * t)));
  }
  const gas = (t, h) => speed(t) / speed(25) * h / 2; // 1 when as much gas as dough has formed
  const PEAK = 1.7, FLAT = 2.7;
  /** How high the dough stands, 1 at the start: it grows with the gas, then the walls of the bubbles tear and it sinks. */
  const high = (g) => { if (g <= PEAK) return 1 + g; const p = Math.min(1, (g - PEAK) / (FLAT - PEAK)), q = p * p * (3 - 2 * p); return 1 + PEAK - q * 1.1; };
  let temp = 25, hours = 0;
  const W = 360, H = 322, svg = stage.svg(W, H, 'Dough in a glass, a thermometer, and a curve of how high the dough stands');
  // Thermometer.
  const TX = 30, tY = (v) => 246 - v / 50 * 206;
  svg.add('path', { d: `M${TX - 7} 36A7 7 0 0 1 ${TX + 7} 36V252A13 13 0 1 1 ${TX - 7} 252Z`, class: 'f bold' });
  svg.add('circle', { cx: TX, cy: 263, r: 8, class: 'c solid' });
  const red = svg.add('path', { class: 'c', style: 'stroke-width:7;stroke-linecap:butt' });
  for (const v of [0, 10, 20, 30, 40]) { svg.add('path', { d: `M${TX + 8} ${tY(v)}h6`, class: 'f' }); svg.add('text', { x: TX + 18, y: tY(v) + 5 }, v ? `${v}` : '0 °C'); }
  const halo = svg.add('circle', { cx: TX, r: 15, class: 'c halo' }), grip = svg.add('circle', { cx: TX, r: 9, class: 'c grip' });
  // The glass.
  const L = 84, R = 168, FOOT = 262, UNIT = 74, top = (h) => FOOT - h * UNIT;
  const dough = svg.add('path', { class: 'e area bold' }), holes = Array.from({ length: 26 }, (_, i) => ({ u: Math.abs(Math.sin(i * 12.9898 + 2) * 43758.5453) % 1, v: (i + 0.5) / 26, r: 0.6 + (i * 0.618) % 1, e: svg.add('circle', { style: 'fill:var(--card);stroke:none' }) }));
  svg.add('path', { d: `M${L} 46V${FOOT + 2}Q${L} ${FOOT + 8} ${L + 8} ${FOOT + 8}H${R - 8}Q${R} ${FOOT + 8} ${R} ${FOOT + 2}V46`, class: 'f heavy' });
  svg.add('path', { d: `M${L - 3} ${top(1)}H${R + 3}M${L - 3} ${top(2)}H${R + 3}`, class: 'b bold dashed' });
  // The curve.
  const plot = stage.plot({ svg, x: [0, HOURS], y: [0, 3], box: [212, top(3), 346, FOOT], xStep: 4, yStep: 1, xSay: (v) => (v === 0 ? '0' : v === 16 ? '16 h' : `${v}`), ySay: (v) => (v ? `${v}×` : '') });
  const path = (from, to) => Array.from({ length: 61 }, (_, i) => { const h = from + (to - from) * i / 60; return [h, high(gas(temp, h))]; });
  const ahead = plot.points(path(0, HOURS), 'e dashed'), behind = plot.points(path(0, 0.01), 'e heavy'), dot = svg.add('circle', { r: 5, class: 'e solid' });
  // Time.
  const T0 = 84, T1 = 336, TY = 302, X = (h) => T0 + h / HOURS * (T1 - T0);
  svg.add('path', { d: `M${T0} ${TY}H${T1}`, class: 'f heavy' });
  svg.add('text', { x: 18, y: TY + 5 }, 'time');
  const gone = svg.add('path', { class: 'd heavy' }), grip2 = [svg.add('circle', { cy: TY, r: 15, class: 'd halo' }), svg.add('circle', { cy: TY, r: 9, class: 'd grip' })];
  const word = svg.add('text', { x: (L + R) / 2, y: 34, class: 'middle strong' });
  const state = () => { const g = gas(temp, hours); return speed(temp) === 0 ? 'no gas' : g > PEAK + 0.15 ? 'it sinks' : g > 0.02 ? 'it rises' : ''; };

  function draw() {
    const g = gas(temp, hours), h = high(g), y = top(h), sink = g > PEAK ? Math.min(1, (g - PEAK) / (FLAT - PEAK)) : 0, bow = h > 1.02 ? 14 * (1 - 2 * sink) : 3;
    svg.set(red, { d: `M${TX} 260V${round(tY(temp), 1)}` });
    for (const e of [halo, grip]) svg.set(e, { cy: tY(temp) });
    svg.set(dough, { d: `M${L + 3} ${FOOT + 5}V${round(y + 4, 1)}Q${(L + R) / 2} ${round(y + 4 - bow, 1)} ${R - 3} ${round(y + 4, 1)}V${FOOT + 5}Z` });
    holes.forEach(({ u, v, r, e }) => svg.set(e, { cx: L + 12 + u * (R - L - 24), cy: FOOT - 2 - v * (FOOT - y - 12), r: r * (1 + Math.min(g, PEAK) * 3.4) * (1 - sink * 0.4) }));
    ahead.redo(path(0, HOURS));
    behind.redo(path(0, Math.max(hours, 0.01)));
    svg.set(dot, { cx: plot.X(hours), cy: plot.Y(h) });
    svg.set(gone, { d: `M${T0} ${TY}H${round(X(hours), 1)}` });
    for (const e of grip2) svg.set(e, { cx: X(hours) });
    svg.set(word, {}, state());
  }
  stage.drawn(draw);
  const setT = (v) => { temp = limit(Math.round(v), 0, 50); }, setH = (v) => { hours = limit(Math.round(v * 4) / 4, 0, HOURS); };
  stage.numbers(() => `[c:${temp} °C] | [d:${say(hours, 2)} hours] | Height: **${say(high(gas(temp, hours)), 1)} times** the start`);
  stage.handle({ at: () => [TX, tY(temp)], way: 'upright', to: (x, y) => setT((246 - y) / 206 * 50), axes: [{ label: 'Warmth of the dough', min: 0, max: 50, step: 1, get: () => temp, set: setT, say: (v) => `${v} °C` }] });
  stage.handle({ at: () => [X(hours), TY], way: 'sideways', to: (x) => setH((x - T0) / (T1 - T0) * HOURS), axes: [{ label: 'Time', min: 0, max: HOURS, step: 0.25, get: () => hours, set: setH, say: (v) => `${say(v, 2)} hours, ${say(high(gas(temp, v)), 1)} times as high` }] });
  const twice = () => { const g = gas(temp, hours); return g >= 0.85 && g <= 1.2; }, go = (t, h) => () => { setT(t); setH(h); stage.update(); };
  return {
    checks: { double: () => !stage.held && twice() && temp >= 20, fall: () => !stage.held && gas(temp, hours) > PEAK + 0.6, night: () => !stage.held && twice() && hours >= 12 },
    solve: { double: go(25, 2), fall: go(30, 6), night: go(10, 12) },
  };
});
