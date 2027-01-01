// How a price index is made: three things a household pays for. The width of a column is its share of the spending, the height its price, with 100 for last year.
// The index is the height of a column of the same area over all of them: what sticks out over the line fills the gaps under it.
visual('economy-money-basket', (stage) => {
  const NAMES = ['food', 'rent', 'travel'], COLORS = ['b', 'a', 'd'], LEFT = 34, WIDE = 300, BASE = 232, U = 1.28, LOW = 60, HIGH = 155, LEAST = 20;
  const price = [120, 100, 100], share = [30, 50, 20];
  const index = () => price.reduce((s, p, i) => s + p * share[i], 0) / 100;
  const X = (percent) => LEFT + percent / 100 * WIDE, Y = (v) => BASE - v * U, from = (i) => share.slice(0, i).reduce((a, b) => a + b, 0);

  const svg = stage.svg(360, 306, 'Three columns for food, rent and travel: as wide as their share of the spending, as tall as their price. A line over all of them is the index');
  svg.add('text', { x: 4, y: 14 }, 'price, last year = 100');
  const cols = NAMES.map((_, i) => svg.add('rect', { class: `${COLORS[i]} area`, style: 'fill-opacity:.35' })), out = NAMES.map((_, i) => svg.add('rect', { class: `${COLORS[i]} solid plain`, style: 'fill-opacity:.55' })), gaps = NAMES.map(() => svg.add('rect', { class: 'e dashed' }));
  svg.add('line', { x1: LEFT - 6, x2: X(100), y1: Y(100), y2: Y(100), class: 'f dashed bold' });
  svg.add('text', { x: LEFT - 9, y: Y(100) + 4, class: 'end' }, 100);
  svg.add('line', { x1: LEFT - 6, x2: X(100), y1: BASE, y2: BASE, class: 'axis' });
  const words = NAMES.map((n, i) => [svg.add('text', { y: BASE - 30, class: 'middle', style: 'stroke:none;fill:var(--text)' }, n), svg.add('text', { y: BASE - 12, class: 'strong middle', style: 'stroke:none' }), svg.add('text', { y: BASE + 17, class: 'middle' })]);
  const level = svg.add('line', { x1: LEFT - 6, x2: X(100) + 6, class: 'e heavy' }), tag = svg.add('text', { x: 356, class: 'e strong end' });
  const tops = NAMES.map((_, i) => [svg.add('circle', { r: 14, class: `${COLORS[i]} halo` }), svg.add('circle', { r: 8, class: `${COLORS[i]} grip` })]);
  const edges = [0, 1].map(() => [svg.add('line', { y1: BASE, y2: BASE + 42, class: 'f bold' }), svg.add('circle', { r: 14, cy: BASE + 44, class: 'f halo' }), svg.add('circle', { r: 8, cy: BASE + 44, class: 'f grip' })]);
  svg.add('text', { x: LEFT, y: BASE + 70 }, 'share of the spending');
  const top = (i) => [X(from(i) + share[i] / 2), Y(price[i])], edge = (i) => [X(from(i + 1)), BASE + 44];

  stage.drawn(() => {
    const now = index();
    NAMES.forEach((_, i) => {
      const [x, y] = top(i), x0 = X(from(i)), width = share[i] / 100 * WIDE, p = price[i];
      svg.set(cols[i], { x: x0, width, y: Y(p), height: p * U });
      svg.set(out[i], { x: x0, width, y: Y(p), height: Math.max(0, p - now) * U });
      svg.show(gaps[i], now - p > 0.5);
      svg.set(gaps[i], { x: x0 + 2, width: width - 4, y: Y(now), height: Math.max(0, now - p) * U });
      for (const c of tops[i]) svg.set(c, { cx: x, cy: y });
      const [name, value, part] = words[i];
      svg.set(name, { x });
      svg.set(value, { x }, p);
      svg.set(part, { x }, `${share[i]}%`);
    });
    edges.forEach(([l, h, g], i) => { const [x] = edge(i); svg.set(l, { x1: x, x2: x }); svg.set(h, { cx: x }); svg.set(g, { cx: x }); });
    svg.set(level, { y1: Y(now), y2: Y(now) });
    svg.set(tag, { y: 14 }, `index ${round(now, 1)}`);
  });
  stage.numbers(() => `${NAMES.map((_, i) => `[${COLORS[i]}:${say(share[i] / 100, 2)} · ${price[i]}]`).join(' + ')} = **${say(index(), 1)}**`);
  NAMES.forEach((n, i) => {
    const set = (v) => { price[i] = limit(snap(v, 5), LOW, HIGH); };
    stage.handle({ at: () => top(i), way: 'upright', to: (x, y) => set((BASE - y) / U), axes: [{ label: `Price of ${n}`, min: LOW, max: HIGH, step: 5, get: () => price[i], set }] });
  });
  [0, 1].forEach((i) => {
    // The border between two things: what one gets, the other loses.
    const both = () => share[i] + share[i + 1], set = (v) => { const sum = both(), a = limit(snap(v - from(i), 5), LEAST, sum - LEAST); share[i] = a; share[i + 1] = sum - a; };
    stage.handle({ at: () => edge(i), way: 'sideways', to: (x) => set((x - LEFT) / WIDE * 100), axes: [{ label: `Border between ${NAMES[i]} and ${NAMES[i + 1]}`, min: LEAST, max: 100 - LEAST, step: 5, get: () => from(i + 1), set, say: (v) => `${v}%` }] });
  });
  const put = (p, s) => () => { p.forEach((v, i) => { price[i] = v; share[i] = s[i]; }); stage.update(); };
  const prices = (...p) => p.every((v, i) => price[i] === v), usual = () => share[0] === 30 && share[1] === 50;
  return {
    checks: { rent: () => !stage.held && usual() && prices(100, 120, 100), travel: () => !stage.held && usual() && prices(100, 100, 150), other: () => !stage.held && prices(100, 100, 150) && index() >= 120 },
    solve: { rent: put([100, 120, 100], [30, 50, 20]), travel: put([100, 100, 150], [30, 50, 20]), other: put([100, 100, 150], [20, 40, 40]) },
  };
});
