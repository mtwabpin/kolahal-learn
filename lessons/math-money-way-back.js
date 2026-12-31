// A price goes up or down by a percent, and then again. Each column is cut into ten slices of 10% of its own, so the slices of a taller one are thicker.
visual('math-money-way-back', (stage) => {
  const START = 200, BASE = 246, UNIT = 0.52, WIDE = 62, XS = [34, 149, 264], LEAST = -60, MOST = 100, TALL = 400;
  let one = 20, two = -20; // the two changes, in percent
  const first = () => START * (1 + one / 100), last = () => first() * (1 + two / 100);
  const top = (v) => BASE - v * UNIT;
  const percent = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}%`;
  const back = () => Math.abs(last() - START) < 0.6;

  const svg = stage.svg(360, 292, 'Three columns: a price, the price after one change, and after a second change');
  const columns = XS.map((x, i) => {
    const color = ['a', 'b', 'd'][i], body = svg.add('rect', { x, width: WIDE, rx: 3, class: `${color} area bold` }), cuts = svg.add('path', { class: color, style: 'stroke-width:1;stroke-opacity:.7' });
    const change = svg.add('rect', { x, width: WIDE, rx: 3, class: 'c', style: 'stroke-dasharray:3 4' });
    svg.add('text', { x: x + WIDE / 2, y: BASE + 20, class: `${color} middle` }, ['start', 'then', 'at the end'][i]);
    const slice = i < 2 ? svg.add('text', { x: x + WIDE / 2, y: BASE + 38, class: 'middle' }) : null;
    const value = svg.add('text', { x: x + WIDE / 2, class: `${color} strong middle` });
    return { x, body, cuts, change, value, slice };
  });
  const level = svg.add('line', { x1: XS[0], x2: XS[2] + WIDE, y1: top(START), y2: top(START), class: 'a dashed bold' });
  svg.add('line', { x1: 20, x2: 340, y1: BASE, y2: BASE, class: 'axis' });
  const signs = [0, 1].map((i) => ({ arrow: svg.arrow('c bold'), text: svg.add('text', { x: (XS[i] + WIDE + XS[i + 1]) / 2, class: 'c strong middle' }) }));
  const grips = [1, 2].map((i) => { const g = svg.group(); g.add('circle', { r: 14, class: `${'abd'[i]} halo` }); g.add('circle', { r: 8, class: `${'abd'[i]} grip` }); return g; });
  stage.drawn(() => {
    const values = [START, first(), last()];
    columns.forEach((c, i) => {
      const v = values[i], before = i ? values[i - 1] : v, high = v * UNIT;
      svg.set(c.body, { y: top(v), height: high });
      svg.set(c.cuts, { d: i < 2 ? Array.from({ length: 9 }, (_, k) => `M${c.x} ${round(BASE - high * (k + 1) / 10, 1)}h${WIDE}`).join('') : '' });
      svg.set(c.change, { y: top(Math.max(v, before)), height: Math.abs(v - before) * UNIT });
      svg.show(c.change, v < before);
      // Over the column. After a fall it is under the top, away from the dashed piece that was taken away, if there is room.
      svg.set(c.value, { y: v < before && high > 44 ? top(v) + 33 : top(Math.max(v, before)) - (i ? 20 : 8) }, say(v, 1));
      if (c.slice) svg.set(c.slice, {}, `10% is ${say(v / 10, 1)}`);
    });
    signs.forEach(({ arrow, text }, i) => {
      const x = (XS[i] + WIDE + XS[i + 1]) / 2, [a, b] = [top(values[i]), top(values[i + 1])];
      arrow.to(x, a, x, b, 10);
      svg.set(text, { y: Math.min(a, b) - 10 }, percent(i ? two : one));
    });
    grips.forEach((g, i) => svg.set(g.root, { transform: `translate(${XS[i + 1] + WIDE / 2} ${round(top(values[i + 1]), 1)})` }));
    svg.set(level, { class: `${back() ? 'd' : 'a'} dashed bold` });
  });
  stage.numbers(() => `${START} · [b:${say(1 + one / 100)}] · [d:${say(1 + two / 100)}] ${is(last(), 1)}`);
  const setTwo = (v) => { two = limit(Math.round(v), LEAST, Math.min(MOST, Math.floor((TALL / first() - 1) * 100 + 1e-6))); };
  const setOne = (v) => { one = limit(snap(v, 5), LEAST, MOST); setTwo(two); };
  // The last column catches at the level of the first.
  for (const [i, label, get, set, before] of [[1, 'First change, in percent', () => one, setOne, () => START], [2, 'Second change, in percent', () => two, setTwo, first]]) {
    stage.handle({
      at: () => [XS[i] + WIDE / 2, top(i === 1 ? first() : last())], to: (x, y) => set(((i === 2 && Math.abs(y - top(START)) < 4 ? START : (BASE - y) / UNIT) / before() - 1) * 100), way: 'upright',
      axes: [{ label, min: LEAST, max: MOST, step: i === 1 ? 5 : 1, get, set, say: percent }],
    });
  }
  const set = (a, b) => () => { setOne(a); setTwo(b); stage.update(); }, done = (a) => () => one === a && back();
  return { checks: { quarter: done(25), double: done(100), half: done(-50) }, solve: { quarter: set(25, -20), double: set(100, -50), half: set(-50, 100) } };
});
