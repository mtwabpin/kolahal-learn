// Time as a length: the right edge is today. A finger squeezes ten years, then a hundred, then a thousand, and what is longer ago comes into view.
visual('people-ago-steps', (stage) => {
  const W = 360, H = 306, L = 14, R = 348, LONG = R - L, MOST = 12000, TOP = 78, ROW = 29;
  // Years before 2025. All but the Moon and the railway are rounded.
  const THINGS = [[10, 'You, 10 years old', 'c'], [56, 'people on the Moon', 'a'], [200, 'first public steam railway', 'a'], [735, 'first eyeglasses', 'a'], [4600, 'the Great Pyramid', 'a'], [5200, 'first known writing', 'a'], [9100, 'a town of mud brick', 'a'], [11500, 'first known farms', 'a']];
  let years = 10, unit = 10;
  const big = (n) => String(Math.round(n)).replace(/(\d)(?=(\d{3})+$)/g, (m) => (n >= 10000 ? `${m}\u00a0` : m)), X = (ago) => R - ago / years * LONG;
  const show = (t) => { years = limit(t, 10, MOST); unit = Math.min(1000, 10 ** Math.floor(Math.log10(years) + 1e-9)); };

  const svg = stage.svg(W, H, 'Lines that end at today. The longer ago something was, the longer is its line');
  svg.add('path', { d: `M${R} 52V${H - 4}`, class: 'f' });
  svg.add('text', { x: R + 6, y: 16, class: 'end' }, 'today');
  const bar = svg.add('path', { class: 'e', style: 'stroke-width:12;stroke-opacity:.35;stroke-linecap:butt' });
  const halo = svg.add('circle', { cy: 36, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 36, r: 9, class: 'e grip' }), name = svg.add('text', { class: 'e strong' });
  const rows = THINGS.map(([ago, words, c], i) => ({ ago, line: svg.add('path', { class: c }), dot: svg.add('circle', { cy: TOP + i * ROW + 9, r: 4.5, class: `${c} solid plain` }), text: svg.add('text', {}, words), y: TOP + i * ROW, c }));

  function draw() {
    // When ten of the unit fit, they become the next unit, and the squeezing starts again.
    if (!stage.held && unit < 1000 && years >= unit * 9.6) { unit *= 10; years = unit; }
    const x = X(unit), wide = R - x;
    svg.set(bar, { d: `M${x} 36H${R}` });
    svg.set(halo, { cx: x }); svg.set(grip, { cx: x });
    svg.set(name, wide > 130 ? { x: x + 22, y: 20, class: 'e strong' } : { x: x - 22, y: 41, class: 'e strong end' }, `${big(unit)} years`);
    for (const r of rows) {
      const on = r.ago <= years * 1.0001, at = on ? X(r.ago) : L;
      svg.set(r.line, { d: on ? `M${at} ${r.y + 9}H${R}` : `M${L + 6} ${r.y + 4}L${L} ${r.y + 9}L${L + 6} ${r.y + 14}M${L} ${r.y + 9}H${R}`, class: on ? `${r.c} bold` : 'f dashed', style: on ? null : 'stroke-opacity:.6' });
      svg.show(r.dot, on);
      svg.set(r.dot, { cx: at });
      const right = on && at > R - 190;
      svg.set(r.text, { x: right ? R - 6 : Math.max(at, L) + 2, y: r.y, class: right ? 'end' : '', style: on ? 'fill:var(--text)' : null });
    }
  }
  stage.drawn(draw);
  stage.numbers(() => `In view: the last ${big(years < 100 ? years : years < 1000 ? Math.round(years / 10) * 10 : Math.round(years / 100) * 100)} years`);
  stage.handle({
    at: () => [X(unit), 36], to: (x) => { years = limit(LONG * unit / Math.max(R - x, 1), unit, unit < 1000 ? unit * 10 : MOST); }, way: 'sideways',
    axes: [{ label: 'How many years are in view', min: 1, max: 4.08, step: 0.02, get: () => Math.log10(years), set: (v) => show(10 ** v), say: () => `${big(years)} years` }],
  });
  stage.buttons([['Start again', () => show(10)]]);
  const sees = (ago) => () => !stage.held && years >= ago, go = (t) => () => { show(t); stage.update(); };
  return { checks: { rail: sees(200), write: sees(5200), farm: sees(11500) }, solve: { rail: go(300), write: go(6000), farm: go(12000) } };
});
