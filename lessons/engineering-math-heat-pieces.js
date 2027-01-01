// Three pieces of a steel rod side by side. The finger pulls the temperature of each. Heat runs from warm to cold between neighbors, and what stays in the middle one is what
// comes in less what goes out: that is how far it lies below the mean of its neighbors, and so how much the curve through the three is bent.
visual('engineering-math-heat-pieces', (stage) => {
  const W = 360, H = 330, XS = [68, 186, 304], WIDE = 62, TOP = 22, LOW = 232, ROD = 270, A = 0.117; // A in cm²/s: steel with 1% carbon. The pieces are 1 cm long
  const u = [80, 74, 20];

  // ---- The numbers ----
  const mean = () => (u[0] + u[2]) / 2;
  /** How fast the middle piece gets warmer, in °C per second. */
  const rate = () => A * (u[0] - 2 * u[1] + u[2]);
  function set(i, v, finger) {
    v = limit(Math.round(v), 0, 100);
    // Close to where the middle one stays as it is, the finger is led there.
    const even = i === 1 ? mean() : 2 * u[1] - u[2 - i];
    if (finger && Math.abs(v - even) <= (i === 1 ? 2 : 3) && even >= 0 && even <= 100) v = even;
    u[i] = v;
  }

  // ---- The drawing ----
  const Y = (v) => LOW - v / 100 * (LOW - TOP), svg = stage.svg(W, H, 'Three pieces of a rod with their temperatures as columns, a curve through them and the heat that flows between them');
  for (const v of [0, 50, 100]) { svg.add('path', { d: `M34 ${Y(v)}H${W - 6}`, class: v ? 'grid' : 'axis' }); svg.add('text', { x: 28, y: Y(v) + 5, class: 'end' }, v ? v : '0°'); }
  const cols = XS.map((x, i) => svg.add('rect', { x: x - WIDE / 2, width: WIDE, class: `${i === 1 ? 'e' : 'f'} area plain`, rx: 6 }));
  const curve = svg.add('path', { class: 'f bold' }), chord = svg.add('path', { class: 'd bold dashed' }), level = svg.add('path', { class: 'd heavy' }), gap = svg.arrow('c heavy');
  const grips = XS.map((x, i) => [svg.add('circle', { cx: x, r: 14, class: `${i === 1 ? 'e' : 'f'} halo` }), svg.add('circle', { cx: x, r: 8, class: `${i === 1 ? 'e' : 'f'} grip` })]);
  const names = XS.map((x, i) => svg.add('text', { x, y: LOW - 8, class: `middle strong ${i === 1 ? 'e' : ''}` }));
  XS.forEach((x, i) => { svg.add('rect', { x: x - 50, y: ROD, width: 100, height: 34, rx: 8, class: `${i === 1 ? 'e' : 'f'} area` }); svg.add('text', { x: x + (i - 1) * 24, y: ROD + 23, class: 'middle strong' }, 'ABC'[i]); });
  const flows = [0, 1].map(() => svg.add('path', { class: 'b solid', style: 'stroke:var(--card);stroke-width:1' }));
  svg.add('text', { x: 127, y: ROD + 54, class: 'middle b strong' }, 'heat');
  svg.add('text', { x: 245, y: ROD + 54, class: 'middle b strong' }, 'heat');
  stage.drawn(() => {
    u.forEach((v, i) => {
      svg.set(cols[i], { y: Y(v), height: Math.max(0.5, LOW - Y(v)) });
      for (const e of grips[i]) svg.set(e, { cy: Y(v) });
      svg.set(names[i], { y: LOW + 25 }, `${say(v, 1)}°`);
    });
    // The parabola through the three: its second derivative is exactly A - 2B + C, for pieces of 1 cm.
    const s = (x) => { const k = (x - XS[1]) / 118; return u[1] + (u[2] - u[0]) / 2 * k + (u[0] - 2 * u[1] + u[2]) / 2 * k * k; };
    let d = '';
    for (let k = 0; k <= 30; k++) { const x = XS[0] + (XS[2] - XS[0]) * k / 30; d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${Y(s(x)).toFixed(1)}`; }
    svg.set(curve, { d });
    svg.set(chord, { d: `M${XS[0]} ${Y(u[0])}L${XS[2]} ${Y(u[2])}` });
    svg.set(level, { d: `M${XS[1] - 20} ${Y(mean())}h40` });
    gap.to(XS[1] + 23, Y(u[1]), XS[1] + 23, Y(mean()), 12);
    gap.show(Math.abs(Y(u[1]) - Y(mean())) > 5);
    // The heat between two neighbors: an arrow as thick as the difference is large.
    flows.forEach((f, i) => {
      const D = u[i] - u[i + 1], t = Math.abs(D) / 100 * 15, g = Math.sign(D), x = (XS[i] + XS[i + 1]) / 2, y = ROD + 17, h = t + 5;
      svg.show(f, D !== 0);
      svg.set(f, { d: `M${x - g * 26} ${y - t}H${x + g * 8}V${y - h}L${x + g * 26} ${y}L${x + g * 8} ${y + h}V${y + t}H${x - g * 26}Z` });
    });
  });
  const word = () => (Math.abs(rate()) < 0.005 ? 'B stays as it is' : `B gets ${rate() > 0 ? 'warmer' : 'colder'}, ${say(Math.abs(rate()), 1)} °C per second`);
  stage.numbers(() => `[d:mean of A and C] ${is(mean(), 1)}° | [c:${word()}]`);
  XS.forEach((x, i) => stage.handle({ at: () => [x, Y(u[i])], way: 'upright', to: (_, y) => set(i, (LOW - y) / (LOW - TOP) * 100, true), axes: [{ label: `Temperature of piece ${'ABC'[i]}`, min: 0, max: 100, step: 1, get: () => u[i], set: (v) => set(i, v), say: (v) => `${say(v, 1)} degrees, ${word()}` }] }));
  const go = (...v) => () => { v.forEach((x, i) => { u[i] = x; }); stage.update(); };
  return {
    checks: {
      through: () => !stage.held && Math.abs(rate()) < 0.005 && Math.abs(u[0] - u[2]) >= 20,
      hot: () => !stage.held && u[1] >= 70 && rate() >= 0.05,
      cold: () => !stage.held && u[1] <= 30 && rate() <= -0.05,
    },
    solve: { through: go(80, 50, 20), hot: () => { u[1] = 70; u[0] = 96; u[2] = 70; stage.update(); }, cold: go(20, 28, 10) },
  };
});
