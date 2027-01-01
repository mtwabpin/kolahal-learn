// A price over one year, and five old orders that look it up. Kept once, the price moves the past with it. With the day it began, only what comes after it.
visual('programming-design-past', (stage) => {
  const W = 360, H = 272, L = 30, R = 320, BASE = 214, X = (m) => L + (m - 1) * (R - L) / 11, Y = (p) => BASE - p * 22, OLD = 3, ORDERS = [2, 4, 5, 8, 10], MONTHS = ['Jan', '', '', 'Apr', '', '', 'Jul', '', '', 'Oct', '', 'Dec'], INK = 'stroke:none;fill:var(--text)';
  let price = 3, from = 6.5, dated = 0; // from: where the new price begins, in months
  const at = (m) => (dated && m < from ? OLD : price), sum = () => ORDERS.reduce((s, m) => s + at(m), 0);
  const svg = stage.svg(W, H, 'The price of a bread over the months of a year, and five orders under it'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    for (let p = 0; p <= 8; p += 2) { g.add('line', { x1: L, x2: R + 8, y1: Y(p), y2: Y(p), class: p ? 'grid' : 'axis' }); g.add('text', { x: L - 10, y: Y(p) + 5, class: 'end' }, p); }
    g.add('text', { x: L - 22, y: 16 }, 'price in coins');
    MONTHS.forEach((m, i) => { if (m) g.add('text', { x: X(i + 1), y: BASE + 46, class: 'middle' }, m); });
    const d = dated ? `M${X(1)} ${Y(OLD)}H${X(from)}V${Y(price)}H${R}` : `M${X(1)} ${Y(price)}H${R}`;
    if (!dated && price !== OLD) g.add('path', { d: `M${X(1)} ${Y(OLD)}H${R}`, class: 'f dashed' });
    if (dated) g.add('line', { x1: X(from), x2: X(from), y1: BASE, y2: Y(Math.max(price, OLD)), class: 'b dashed' });
    for (const m of ORDERS) {
      const v = at(m), wrong = !dated && v !== OLD, c = wrong ? 'c' : 'a';
      g.add('rect', { x: X(m) - 9, y: Y(v), width: 18, height: BASE - Y(v), rx: 3, class: `${c} area` });
      g.add('text', { x: X(m), y: BASE - 8, class: 'middle', style: `${INK};font-weight:600` }, v);
    }
    g.add('path', { d, class: 'e heavy' });
    if (dated) { g.add('circle', { cx: X(from), cy: BASE + 16, r: 14, class: 'b halo' }); g.add('circle', { cx: X(from), cy: BASE + 16, r: 8, class: 'b grip' }); }
    g.add('circle', { cx: R + 14, cy: Y(price), r: 14, class: 'e halo' });
    g.add('circle', { cx: R + 14, cy: Y(price), r: 8, class: 'e grip' });
  });
  const cost = (v) => { price = limit(Math.round(v), 3, 8); }, begin = (v) => { from = limit(Math.round(v - 0.5) + 0.5, 1.5, 10.5); };
  stage.handle({ at: () => [R + 14, Y(price)], way: 'upright', to: (x, y) => cost((BASE - y) / 22), axes: [{ label: 'Price today', min: 3, max: 8, step: 1, get: () => price, set: cost, say: (v) => `${say(v)} coins` }] });
  const day = stage.handle({ at: () => [X(from), BASE + 16], way: 'sideways', to: (x) => begin((x - L) / (R - L) * 11 + 1), axes: [{ label: 'Month after which the new price begins', min: 1.5, max: 10.5, step: 1, get: () => from, set: begin, say: (v) => say(Math.floor(v)) }] });
  const again = () => day.show(dated === 1);
  stage.again.push(again);
  again();
  stage.numbers(() => `The five orders add up to ${!dated && price !== OLD ? `[c:${sum()}]` : `**${sum()}**`} coins${dated ? '' : ' | really paid: **15**'}`);
  stage.choice({ label: 'How the price is kept', options: ['One price', 'Each price with its day'], get: () => dated, set: (v) => { dated = v; } });
  const go = (p, f, d) => () => { [price, from, dated] = [p, f, d]; stage.update(); };
  const later = () => ORDERS.filter((m) => m > from).length, still = () => !stage.held;
  return {
    checks: { past: () => still() && !dated && price === 5, split: () => still() && dated === 1 && price > OLD && later() === 1, three: () => still() && dated === 1 && price > OLD && later() === 3 },
    solve: { past: go(5, 6.5, 0), split: go(5, 9.5, 1), three: go(5, 4.5, 1) },
  };
});
