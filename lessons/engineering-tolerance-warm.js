// The end of a bar on a scale, greatly magnified, and two thermometers to pull at. Ten readings lie close together, but not always where the truth is.
visual('engineering-tolerance-warm', (stage) => {
  // The bar is 100 mm long at 20 °C. Growth in thousandths of a mm for each degree: steel 11.5 and aluminum 23 for each meter and degree, in millionths.
  const LONG = 0.1, METALS = [['Steel part', 11.5], ['Aluminum part', 23]], STEEL = 11.5, SCATTER = [0.6, -1.4, 1.8, -0.5, 0.2, -1.9, 1.1, 0.9, -1.1, 0.3];
  let metal = 0, part = 20, scale = 20;
  const grown = () => METALS[metal][1] * LONG * (part - 20), moved = () => STEEL * LONG * (scale - 20), off = () => grown() - moved();
  const svg = stage.svg(360, 282, 'Two thermometers, and beside them the end of a metal bar on a scale and ten readings');
  const TY = (v) => 206 - (v - 10) * 5.2, X = (v) => 212 + v * 2.1;
  const tubes = [['part', 34, 'b'], ['scale', 96, 'a']].map(([t, x, c]) => {
    svg.add('path', { d: `M${x} ${TY(40)}V${TY(10) + 20}`, class: 'f', style: 'stroke-width:15;stroke-opacity:.25' });
    const fill = svg.add('path', { class: c, style: 'stroke-width:8' });
    svg.add('circle', { cx: x, cy: TY(10) + 24, r: 11, class: `${c} solid plain` });
    svg.add('path', { d: `M${x - 13} ${TY(20)}h26`, class: 'd bold' });
    svg.add('text', { x, y: 262, class: `${c} strong middle` }, t);
    return { x, fill, says: svg.add('text', { x, y: 20, class: `${c} strong middle` }), halo: svg.add('circle', { cx: x, r: 14, class: 'e halo' }), grip: svg.add('circle', { cx: x, r: 8, class: 'e grip' }) };
  });
  const LEFT = 140, RIGHT = 354, bar = svg.add('path', { class: 'b bold', style: 'fill:var(--c);fill-opacity:.4' });
  svg.add('rect', { x: LEFT, y: 92, width: RIGHT - LEFT, height: 44, class: 'a area plain' });
  const ticks = svg.add('path', { class: 'a' }), hundred = svg.add('path', { class: 'a heavy' }), label = svg.add('text', { y: 130, class: 'a strong middle' }, '100');
  svg.add('text', { x: LEFT, y: 34 }, 'the end, magnified');
  const gap = svg.add('path', { class: 'c heavy' });
  const BASE = 208;
  svg.add('path', { d: `M${LEFT} ${BASE}H${RIGHT}`, class: 'axis' });
  svg.add('path', { d: `M${X(0)} 166V${BASE + 7}`, class: 'd bold' });
  svg.add('text', { x: LEFT, y: 162 }, 'ten readings');
  for (const v of [-20, 0, 20, 40]) svg.add('text', { x: X(v), y: BASE + 22, class: 'middle' }, v > 0 ? `+${v}` : say(v));
  svg.add('text', { x: RIGHT, y: BASE + 42, class: 'end' }, 'µm from the truth');
  const dots = SCATTER.map((_, i) => svg.add('circle', { r: 4, cy: BASE - 8 - (i % 4) * 8, class: 'e dot', style: 'stroke-width:1' }));
  function draw() {
    [part, scale].forEach((v, i) => {
      const t = tubes[i];
      svg.set(t.fill, { d: `M${t.x} ${TY(v)}V${TY(10) + 20}` });
      svg.set(t.says, {}, `${v} °C`);
      for (const e of [t.halo, t.grip]) svg.set(e, { cy: TY(v) });
    });
    svg.set(bar, { d: `M${LEFT} 48H${X(grown())}V92H${LEFT}` });
    const s = moved();
    let d = '';
    for (let v = -60; v <= 90; v += 10) { const x = X(v + s); if (v && x > LEFT + 1 && x < RIGHT - 1) d += `M${round(x, 1)} 92v${v % 50 ? 10 : 16}`; }
    svg.set(ticks, { d });
    svg.set(hundred, { d: `M${X(s)} 92v22` }); svg.set(label, { x: X(s) });
    svg.show(gap, Math.abs(off()) > 1);
    svg.set(gap, { d: `M${X(s)} 92H${X(grown())}` });
    dots.forEach((e, i) => svg.set(e, { cx: X(off() + SCATTER[i]) }));
  }
  stage.drawn(draw);
  stage.numbers(() => `Mean of ten: ${(100 + off() / 1000).toFixed(3)} mm | true at 20 °C: 100.000 mm`);
  const fit = (v) => limit(Math.round(v), 10, 40), at = (y) => 10 + (206 - y) / 5.2;
  stage.handle({ at: () => [34, TY(part)], way: 'upright', to: (x, y) => { part = fit(at(y)); }, axes: [{ label: 'Temperature of the part', min: 10, max: 40, step: 1, get: () => part, set: (v) => { part = fit(v); }, say: (v) => `${v} °C` }] });
  stage.handle({ at: () => [96, TY(scale)], way: 'upright', to: (x, y) => { scale = fit(at(y)); }, axes: [{ label: 'Temperature of the scale', min: 10, max: 40, step: 1, get: () => scale, set: (v) => { scale = fit(v); }, say: (v) => `${v} °C` }] });
  stage.choice({ label: 'Metal of the part', options: METALS.map((m) => m[0]), get: () => metal, set: (i) => { metal = i; } });
  const go = (m, p, s) => () => { metal = m; part = p; scale = s; stage.update(); };
  return {
    checks: {
      warm: () => !stage.held && metal === 0 && part >= 30 && off() >= 10,
      both: () => !stage.held && metal === 0 && part >= 30 && Math.abs(off()) <= 1.2,
      other: () => !stage.held && metal === 1 && part >= 28 && Math.abs(part - scale) <= 1,
    },
    solve: { warm: go(0, 32, 20), both: go(0, 32, 32), other: go(1, 32, 32) },
  };
});
