// The chart of moist air: temperature to the right, grams of water beside each kilogram of dry air upward. A finger moves the air, and the window in the corner fogs when it has to.
visual('engineering-moist-chart', (stage) => {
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
  const GLASS = 8; // the window is this cold on its inside, in °C
  const START = grams(0, 0.9);
  let t = 0, w = START, from = null;

  const W = 360, H = 318, MOST = 24, svg = stage.svg(W, H, 'The chart of moist air with lines of relative humidity, a point to carry, and a window that fogs');
  const plot = stage.plot({ svg, x: [-5, 40], y: [0, MOST], box: [30, 14, 326, 284], xStep: 10, yStep: 5, numbers: false }), { X, Y } = plot;
  for (const v of [0, 10, 20, 30, 40]) svg.add('text', { x: X(v), y: 301, class: 'middle' }, v === 40 ? '40 °C' : v);
  for (const v of [5, 10, 15, 20]) svg.add('text', { x: 25, y: Y(v) + 4, class: 'end' }, v);
  svg.add('text', { x: 2, y: 11 }, 'grams of water for 1 kg of dry air');
  for (const q of [0.2, 0.4, 0.6, 0.8]) plot.curve((v) => grams(v, q), 'f');
  plot.curve((v) => grams(v), 'a heavy');
  // The names of the lines stand outside, where they leave the chart.
  const leaves = (q) => { let a = 0, b = 60; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (grams(m, q) < MOST) a = m; else b = m; } return a; };
  for (const q of [0.2, 0.4, 0.6, 0.8, 1]) { const x = leaves(q), up = x < 40; svg.add('text', { x: up ? X(x) + (q === 1 ? 0 : 4) : 330, y: up ? 11 : Y(grams(40, q)) + 4, class: q === 1 ? 'a strong end' : up ? 'middle' : '' }, `${q * 100}%`); }
  // The window: a pane with the dark outside behind it, and drops on it.
  const PX = 70, PY = 32, PW = 92, PH = 104;
  svg.add('rect', { x: PX, y: PY, width: PW, height: PH, rx: 6, class: 'f heavy', style: 'fill:var(--card)' });
  const fog = svg.add('rect', { x: PX + 4, y: PY + 4, width: PW - 8, height: PH - 8, rx: 3, class: 'a solid plain' });
  svg.add('path', { d: `M${PX + PW / 2} ${PY}V${PY + PH}`, class: 'f bold' });
  const drops = Array.from({ length: 36 }, (_, i) => svg.add('path', { d: 'M0 -4C2.6 -0.6 3 0.8 3 2A3 3 0 0 1 -3 2C-3 0.8 -2.6 -0.6 0 -4Z', transform: `translate(${round(PX + 9 + (i * 0.618034 % 1) * (PW - 18), 1)} ${round(PY + 11 + (i * 0.754878 % 1) * (PH - 20), 1)})`, class: 'a solid plain' }));
  const pane = svg.add('text', { x: PX + PW / 2, y: PY + PH + 16, class: 'middle' });
  const level = svg.add('path', { class: 'd dashed' }), foot = svg.add('circle', { r: 4.5, class: 'd dot' });
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];

  function draw() {
    const dew = dewPoint(w), wet = dew > GLASS + 0.01, n = wet ? limit(Math.round((w - grams(GLASS)) * 6) + 6, 6, 36) : 0;
    for (const e of grip) svg.set(e, { cx: X(t), cy: Y(w) });
    svg.set(level, { d: dew < t - 0.5 ? `M${X(t)} ${Y(w)}H${X(Math.max(-5, dew))}` : '' });
    svg.show(foot, dew >= -5); svg.set(foot, { cx: X(dew), cy: Y(w) });
    svg.set(fog, { style: `fill-opacity:${wet ? 0.28 : 0.05}` });
    drops.forEach((e, i) => svg.show(e, i < n));
    svg.set(pane, {}, `glass 8 °C: ${wet ? 'wet' : 'dry'}`);
  }
  stage.drawn(draw);
  stage.numbers(() => `**${say(t, 1)} °C** | ${say(w, 1)} g | humidity **${Math.round(share(t, w) * 100)}%** | [d:dew point ${say(Math.round(dewPoint(w)))} °C]`);
  const put = (a, b) => { t = limit(snap(a, 0.5), -5, 40); w = limit(b, 0.3, Math.min(MOST, grams(t))); };
  stage.handle({
    at: () => [X(t), Y(w)],
    to: (x, y) => { from ??= [t, w]; const a = plot.xAt(x), b = plot.yAt(y); put(Math.abs(x - X(from[0])) < 9 ? from[0] : a, Math.abs(y - Y(from[1])) < 9 ? from[1] : b); }, // straight up or to the side is easy to hold
    axes: [
      { label: 'Temperature', min: -5, max: 40, step: 0.5, get: () => t, set: (v) => put(v, w), say: (v) => `${v} °C` },
      { label: 'Water', min: 0, max: MOST, step: 0.1, get: () => w, set: (v) => put(t, v), say: (v) => `${round(v, 1)} grams` },
    ],
  });
  stage.again.push(() => { if (!stage.held) from = null; });
  const free = (f) => () => !stage.held && f(), room = () => Math.abs(t - 21) <= 1, go = (a, b) => () => { put(a, b); stage.update(); };
  return {
    checks: { warm: free(() => room() && Math.abs(w - START) <= 0.3), moist: free(() => room() && Math.abs(share(t, w) - 0.5) <= 0.03), edge: free(() => room() && w <= grams(GLASS) && w >= 5.9) },
    solve: { warm: go(21, START), moist: go(21, grams(21, 0.5)), edge: go(21, 6.4) },
  };
});
