// Integration by parts: a point on a curve makes a rectangle u · v. The curve cuts it in two areas, one of upright strips and one of level ones.
visual('math-integral-by-parts', (stage) => {
  const W = 360, H = 312, BOX = [34, 12, 340, 286], HALF = Math.PI / 2;
  // u is x itself. below is the area under the curve, and low the v at which the curve starts.
  const KINDS = [
    { name: '$\\int x \\, e^x \\, dx$', v: (x) => Math.exp(x), below: (x) => Math.exp(x) - 1, back: (v) => Math.log(v), low: 1, end: 1.7, x: [0, 1.8], y: [0, 5.6], start: 0.6, steps: [0.5, 1] },
    { name: '$\\int x \\cos x \\, dx$', v: (x) => Math.sin(x), below: (x) => 1 - Math.cos(x), back: (v) => Math.asin(Math.min(v, 1)), low: 0, end: HALF, x: [0, 1.7], y: [0, 1.15], start: 0.9, steps: [0.5, 0.5] },
  ];
  let which = 0;
  const at = KINDS.map((k) => k.start), kind = () => KINDS[which], x = () => at[which];

  const svg = stage.svg(W, H, 'A curve from the left to the corner of a rectangle. It divides the rectangle in an area under it and an area beside it');
  const planes = KINDS.map((k) => {
    const g = svg.group(), plot = stage.plot({ svg: g, x: k.x, y: k.y, box: BOX, xStep: k.steps[0], yStep: k.steps[1], xName: 'u', yName: 'v' });
    const fields = plot.inside.group();
    plot.curve(k.v, 'e bold', 0, k.end);
    return { g, plot, fields };
  });
  const frame = svg.add('rect', { class: 'e bold' }), names = { under: svg.add('text', { class: 'b strong middle', style: 'stroke:none' }, '∫ v du'), beside: svg.add('text', { class: 'a strong middle', style: 'stroke:none' }, '∫ u dv') };
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];

  function draw() {
    const k = kind(), { plot, fields } = planes[which], b = x(), high = k.v(b), { X, Y } = plot;
    planes.forEach(({ g }, i) => svg.show(g, i === which));
    fields.clear();
    const line = Array.from({ length: 31 }, (_, i) => `L${X(b * i / 30).toFixed(1)} ${Y(k.v(b * i / 30)).toFixed(1)}`).join('');
    fields.add('path', { class: 'b area plain', d: `M${X(0)} ${Y(0)}${line}L${X(b)} ${Y(0)}Z` });
    fields.add('path', { class: 'a area plain', d: `M${X(0)} ${Y(high)}${line}Z` });
    for (let i = 1; i < 12; i++) {
      const u = b * i / 12, v = k.low + (high - k.low) * i / 12;
      fields.add('line', { x1: X(u), x2: X(u), y1: Y(0), y2: Y(k.v(u)), class: 'b', style: 'stroke-opacity:.5' });
      fields.add('line', { x1: X(0), x2: X(k.back(v)), y1: Y(v), y2: Y(v), class: 'a', style: 'stroke-opacity:.5' });
    }
    svg.set(frame, { x: X(0), y: Y(high), width: X(b) - X(0), height: Y(0) - Y(high) });
    const wide = X(b) - X(0), tall = Y(k.low) - Y(high);
    svg.show(names.under, wide > 80 && Y(0) - Y(high) > 60);
    svg.show(names.beside, wide > 110 && tall > 90);
    svg.set(names.under, { x: X(b * 0.66), y: Y(k.v(b * 0.66) * 0.4) });
    svg.set(names.beside, { x: X(b * 0.3), y: Y(high) + tall * 0.28 });
    for (const g of grip) svg.set(g, { cx: X(b), cy: Y(high) });
  }
  stage.drawn(draw);
  const parts = () => { const k = kind(), all = x() * k.v(x()), under = k.below(x()); return { all, under, beside: all - under }; };
  stage.numbers(() => { const p = parts(); return `[e:u · v] ${is(p.all)} | [b:under] ${is(p.under)} | [a:beside] ${is(round(p.beside, 9))}`; });
  stage.choice({ label: 'Integral', options: KINDS.map((k) => k.name), get: () => which, set: (i) => { which = i; } });
  const set = (v) => { at[which] = which && v > 1.56 ? HALF : limit(snap(v, 0.05), 0.2, kind().end); };
  stage.handle({
    at: () => { const { X, Y } = planes[which].plot; return [X(x()), Y(kind().v(x()))]; }, to: (px) => set(planes[which].plot.xAt(px)),
    axes: [{ label: 'u, where the rectangle ends', min: 0.2, max: 1.7, step: 0.05, get: x, set }],
  });
  const go = (i, v) => () => { which = i; set(v); stage.update(); };
  return {
    checks: { one: () => which === 0 && Math.abs(x() - 1) < 0.01, equal: () => which === 0 && Math.abs(parts().under - parts().beside) < 0.06, quarter: () => which === 1 && x() === HALF },
    solve: { one: go(0, 1), equal: go(0, 1.6), quarter: go(1, 1.6) },
  };
});
