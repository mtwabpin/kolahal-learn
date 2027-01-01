// Haga's fold: a corner of a square sheet is brought to the opposite edge. The crease is the line halfway between the two places, and the
// part below it is mirrored. Where the lower edge then crosses the side, it divides the side in a fraction.
visual('things-fold-thirds', (stage) => {
  const S = 216, X = 34, Y = 46, W = 360, H = 284, PARTS = 24;
  let k = 5; // the corner is at k/24 of the upper edge
  const x = () => k / PARTS, px = (u, v) => [X + u * S, Y + (1 - v) * S];
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), part = (a, b) => { const g = gcd(a, b); return `${a / g}/${b / g}`; };
  const svg = stage.svg(W, H, 'A square sheet whose lower left corner is folded to the upper edge');
  const path = (list, shut = true) => `M${list.map((p) => px(...p).map((v) => round(v, 1)).join(' ')).join('L')}${shut ? 'Z' : ''}`;
  svg.add('path', { d: path([[0, 0], [1, 0], [1, 1], [0, 1]]), class: 'f dashed' });
  const sheet = svg.add('path', { class: 'f area' }), flap = svg.add('path', { class: 'e area bold', style: 'fill-opacity:.35' });
  const left = svg.add('path', { class: 'a area' }), right = svg.add('path', { class: 'd area' }), crease = svg.add('path', { class: 'e dashed' });
  const way = svg.add('path', { class: 'e', style: 'stroke-dasharray:2 5' });
  const M = X + S + 46, upper = svg.add('path', { class: 'b heavy' }), lower = svg.add('path', { class: 'c heavy' }), guide = svg.add('path', { class: 'grid' });
  const upperText = svg.add('text', { x: M + 9, class: 'b strong' }), lowerText = svg.add('text', { x: M + 9, class: 'c strong' });
  const top = svg.add('path', { class: 'f bold' }), topText = svg.add('text', { y: 16, class: 'middle strong' });
  const mark = svg.add('circle', { r: 5, class: 'b dot' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    const p = x(), r1 = (1 + p * p) / 2, r2 = (1 - p) ** 2 / 2, q = 1 - 2 * p / (1 + p), c = Math.hypot(1, p);
    // The lower right corner, mirrored at the crease.
    const n = [p / c, 1 / c], d = (1 - p / 2) * n[0] - 0.5 * n[1], far = [1 - 2 * d * n[0], -2 * d * n[1]];
    svg.set(sheet, { d: path([[0, r1], [1, r2], [1, 1], [0, 1]]) });
    svg.set(flap, { d: path([[0, r1], [1, r2], far, [p, 1]]) });
    svg.set(crease, { d: path([[0, r1], [1, r2]], false) });
    svg.set(left, { d: path([[0, 1], [p, 1], [0, r1]]) });
    svg.set(right, { d: path([[p, 1], [1, 1], [1, q]]) });
    svg.set(way, { d: path([[0, 0], [p, 1]], false) });
    const [gx, gy] = px(p, 1), [mx, my] = px(1, q);
    svg.set(mark, { cx: mx, cy: my });
    svg.set(guide, { d: `M${mx + 6} ${my}H${M + 4}` });
    svg.set(upper, { d: `M${M} ${Y}V${round(my - 1.5, 1)}` });
    svg.set(lower, { d: `M${M} ${round(my + 1.5, 1)}V${Y + S}` });
    svg.set(upperText, { y: (Y + my) / 2 + 5 }, part(2 * k, PARTS + k));
    svg.set(lowerText, { y: (my + Y + S) / 2 + 5 }, part(PARTS - k, PARTS + k));
    svg.set(top, { d: `M${X} ${Y - 22}H${round(gx, 1)}M${X} ${Y - 26}v8M${round(gx, 1)} ${Y - 26}v8` });
    svg.set(topText, { x: (X + gx) / 2 }, part(k, PARTS));
    for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
  }
  const to = (v) => { k = limit(Math.round(v), 2, 22); };
  stage.drawn(draw);
  stage.numbers(() => `Above the mark [b:${part(2 * k, PARTS + k)}] of the side | below it [c:${part(PARTS - k, PARTS + k)}]`);
  stage.handle({ way: 'sideways', at: () => px(x(), 1), to: (a) => to((a - X) / S * PARTS), axes: [{ label: 'Where the corner lies on the upper edge', min: 2, max: 22, step: 1, get: () => k, set: to, say: (v) => `${part(v, PARTS)} of the edge` }] });
  const set = (v) => () => { k = v; stage.update(); };
  return { checks: { third: () => k === 12 && !stage.held, quarter: () => k === 6 && !stage.held, fifth: () => k === 16 && !stage.held }, solve: { third: set(12), quarter: set(6), fifth: set(16) } };
});
