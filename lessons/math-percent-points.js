// A share of a hundred people before and after. The difference is counted in the hundred, and then measured with the share before as the ruler.
visual('math-percent-points', (stage) => {
  const CELL = 14, TOP = 34, LEFT = [14, 206], BAR = 196, UNIT = 100, END = 338; // UNIT: how long the share before is drawn in the lower part
  let before = 4, after = 9;
  const grow = () => (after / before - 1) * 100, points = () => after - before;
  const signed = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${say(Math.abs(v), 1)}`;
  const spot = (side, n) => [LEFT[side] + ((n - 1) % 10 + 0.5) * CELL, TOP + (Math.floor((n - 1) / 10) + 0.5) * CELL];
  const count = (side, x, y) => limit(Math.floor((y - TOP) / CELL), 0, 9) * 10 + limit(Math.floor((x - LEFT[side]) / CELL), 0, 9) + 1;

  const svg = stage.svg(360, 262, 'Two fields of a hundred people, before and after, and two bars that compare them');
  const INK = 'fill:var(--text)', names = [0, 1].map((side) => svg.add('text', { x: LEFT[side], y: 20, class: 'strong' }));
  const cells = [0, 1].map((side) => Array.from({ length: 100 }, (_, i) => { const [x, y] = spot(side, i + 1); return svg.add('circle', { cx: x, cy: y, r: 5.2 }); }));
  const grips = [0, 1].map(() => { const g = svg.group(); g.add('circle', { r: 15, class: 'e halo' }); g.add('circle', { r: 8, class: 'e grip' }); return g; });
  const bars = [0, 1].map((k) => svg.add('rect', { x: LEFT[0], y: BAR + k * 20, height: 16, rx: 2 }));
  const extra = svg.add('rect', { y: BAR + 20, height: 16, rx: 2, class: 'b area' }), goes = svg.arrow('b bold');
  for (let p = 0; p <= 300; p += 100) {
    svg.add('line', { x1: LEFT[0] + p * UNIT / 100, x2: LEFT[0] + p * UNIT / 100, y1: BAR - 4, y2: BAR + 42, class: p === 100 ? 'a dashed bold' : 'grid' });
    svg.add('text', { x: LEFT[0] + p * UNIT / 100, y: BAR + 58, class: p === 100 ? 'a strong middle' : 'middle', style: p === 100 ? null : INK }, `${p}%`);
  }
  stage.drawn(() => {
    svg.set(names[0], {}, `before: ${before}%`);
    svg.set(names[1], {}, `after: ${after}%`);
    cells[0].forEach((c, i) => svg.set(c, { class: i < before ? 'a solid' : 'f', style: i < before ? null : 'stroke-width:1;stroke-opacity:.5' }));
    cells[1].forEach((c, i) => svg.set(c, { class: i < Math.min(before, after) ? 'a solid' : i < after ? 'b solid' : i < before ? 'c' : 'f', style: i < Math.max(before, after) ? null : 'stroke-width:1;stroke-opacity:.5' }));
    grips.forEach((g, side) => svg.set(g.root, { transform: `translate(${spot(side, side ? after : before).join(' ')})` }));
    const long = after / before * UNIT, seen = Math.min(long, END - LEFT[0]);
    svg.set(bars[0], { width: UNIT, class: 'a area' });
    svg.set(bars[1], { width: Math.min(seen, UNIT), class: 'a area' });
    svg.set(extra, { x: LEFT[0] + UNIT, width: Math.max(seen - UNIT, 0) });
    svg.show(extra, seen > UNIT);
    // Longer than there is room for.
    if (long > seen + 0.5) goes.to(END - 4, BAR + 28, END + 16, BAR + 28, 10); else goes.show(false);
  });
  stage.numbers(() => `${before}% → ${after}% | [b:${signed(points())} percentage ${Math.abs(points()) === 1 ? 'point' : 'points'}] | [e:${Math.abs(grow() * 10 - Math.round(grow() * 10)) > 1e-6 ? '≈ ' : ''}${signed(grow())}%] of the share before`);
  const axis = (label, get, set) => [{ label, min: 1, max: 100, step: 1, get, set, say: (v) => `${v}%` }];
  const setBefore = (v) => { before = limit(Math.round(v), 1, 100); }, setAfter = (v) => { after = limit(Math.round(v), 1, 100); };
  stage.handle({ at: () => spot(0, before), to: (x, y) => setBefore(count(0, x, y)), axes: axis('Share before', () => before, setBefore) });
  stage.handle({ at: () => spot(1, after), to: (x, y) => setAfter(count(1, x, y)), axes: axis('Share after', () => after, setAfter) });
  const is_ = (b, a) => () => !stage.held && before === b && after === a, go = (b, a) => () => { before = b; after = a; stage.update(); };
  return { checks: { few: is_(4, 6), many: is_(40, 42), double: is_(10, 20) }, solve: { few: go(4, 6), many: go(40, 42), double: go(10, 20) } };
});
