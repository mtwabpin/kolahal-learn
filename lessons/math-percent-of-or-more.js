// Water in a tank, and two rulers for it. One starts at the bottom and says how much there is, the other starts at yesterday's line and says how much was added.
visual('math-percent-of-or-more', (stage) => {
  const BEFORE = 20, FLOOR = 288, UNIT = 0.6, LEFT = 62, RIGHT = 290, IN = 84, OUT = 268, MOST = 400; // liters; and units of the drawing for 1%
  let share = 160; // percent of yesterday's water
  const Y = (p) => FLOOR - p * UNIT, signed = (p) => `${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p)}%`, MID = (IN + OUT) / 2;

  const svg = stage.svg(360, 304, 'A tank with water, a line for yesterday, and a ruler on each side');
  svg.add('text', { x: 8, y: 18, class: 'a' }, 'of yesterday');
  svg.add('text', { x: 352, y: 18, class: 'b end' }, 'more or less');
  const water = svg.add('rect', { x: IN, width: OUT - IN, class: 'a area plain' }), added = svg.add('rect', { x: IN, width: OUT - IN, class: 'plain' });
  const top = svg.add('line', { x1: LEFT, x2: RIGHT, class: 'dashed' });
  svg.add('path', { d: `M${IN} ${Y(MOST) - 8}V${FLOOR - 8}q0 8 8 8H${OUT - 8}q8 0 8 -8V${Y(MOST) - 8}`, class: 'f bold' });
  for (const [x, way, color, name] of [[LEFT, -1, 'a', (p) => `${p}%`], [RIGHT, 1, 'b', (p) => signed(p - 100)]]) {
    svg.add('line', { x1: x, x2: x, y1: Y(0), y2: Y(MOST), class: 'axis' });
    for (let p = 0; p <= MOST; p += 50) {
      svg.add('line', { x1: x, x2: x + way * (p % 100 ? 4 : 8), y1: Y(p), y2: Y(p), class: 'axis' });
      if (p % 100 === 0) svg.add('text', { x: x + way * 12, y: Y(p) + 5, class: `${color}${way < 0 ? ' end' : ''}` }, name(p));
    }
  }
  const whole = svg.add('line', { x1: LEFT, x2: LEFT, y1: Y(0), class: 'a', style: 'stroke-width:6' }), change = svg.add('line', { x1: RIGHT, x2: RIGHT, y1: Y(100), class: 'b', style: 'stroke-width:6' });
  svg.add('line', { x1: IN, x2: RIGHT, y1: Y(100), y2: Y(100), class: 'bold', style: 'stroke:var(--text)' });
  svg.add('text', { x: IN + 8, y: Y(100) + 17, style: 'fill:var(--text)' }, 'yesterday');
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const y = Y(share), less = share < 100;
    svg.set(water, { y: less ? y : Y(100), height: (less ? share : 100) * UNIT });
    svg.set(added, { y: less ? Y(100) : y, height: Math.abs(share - 100) * UNIT, class: less ? 'plain' : 'b area plain' });
    svg.set(top, { y1: y, y2: y });
    svg.set(whole, { y2: y });
    svg.set(change, { y2: y });
    svg.show(change, share !== 100);
    svg.show(whole, share > 0);
    svg.set(grip.root, { transform: `translate(${MID + 30} ${y})` });
  });
  stage.numbers(() => `yesterday ${BEFORE} L, now **${say(BEFORE * share / 100)} L** | [a:${share}% of yesterday] | [b:${share === 100 ? 'no change' : `${Math.abs(share - 100)}% ${share > 100 ? 'more' : 'less'}`}]`);
  const set = (v) => { share = limit(snap(v, 10), 0, MOST); };
  stage.handle({ at: () => [MID + 30, Y(share)], to: (x, y) => set((FLOOR - y) / UNIT), way: 'upright', axes: [{ label: 'The water, in percent of yesterday', min: 0, max: MOST, step: 10, get: () => share, set, say: (v) => `${v}% of yesterday, ${signed(v - 100)}` }] });
  const is_ = (v) => () => !stage.held && share === v, go = (v) => () => { share = v; stage.update(); };
  return { checks: { triple: is_(300), less: is_(50), more: is_(250) }, solve: { triple: go(300), less: go(50), more: go(250) } };
});
