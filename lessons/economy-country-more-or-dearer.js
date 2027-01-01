// Nominal and real GDP as an area: what is made along the bottom, the price up the side. Pull the corner: the green part is what is made at last year's price,
// and the yellow part on top is only dearer.
visual('economy-country-more-or-dearer', (stage) => {
  const AMOUNT = 100, PRICE = 10, AT = [60, 268], UX = 1.86, UY = 16; // last year, where the corner at the bottom left is, and the units of a loaf and of a coin
  let made = 100, price = 10;
  const value = () => made * price, real = () => made * PRICE;
  const X = (q) => AT[0] + q * UX, Y = (p) => AT[1] - p * UY;

  const svg = stage.svg(360, 324, 'A rectangle as wide as the number of loaves and as tall as the price of a loaf. Its area is the value of all loaves');
  const back = svg.group(), signs = svg.group(), grip = svg.group();
  const loaf = (x, y) => `M${x - 8} ${y + 6}v-4a8 7 0 0 1 16 0v4z`;

  function draw() {
    for (const g of [back, signs, grip]) g.clear();
    const low = Math.min(price, PRICE);
    back.add('rect', { x: X(0), y: Y(low), width: made * UX, height: low * UY, class: 'd area plain', style: 'fill-opacity:.42' });
    if (price > PRICE) back.add('rect', { x: X(0), y: Y(price), width: made * UX, height: (price - PRICE) * UY, class: 'b area plain', style: 'fill-opacity:.5' });
    for (let q = 10; q < made; q += 10) back.add('line', { x1: X(q), x2: X(q), y1: Y(0), y2: Y(price), class: 'grid', style: 'stroke-opacity:.7' });
    for (let p = 1; p < price; p++) back.add('line', { x1: X(0), x2: X(made), y1: Y(p), y2: Y(p), class: 'grid', style: 'stroke-opacity:.7' });
    back.add('rect', { x: X(0), y: Y(PRICE), width: AMOUNT * UX, height: PRICE * UY, class: 'f dashed bold' });
    for (let q = 0; q < made; q += 10) back.add('path', { d: loaf(X(q + 5), AT[1] + 14), class: 'd area' });
    for (let p = 0; p < price; p++) back.add('ellipse', { cx: 42, cy: Y(p + 0.5), rx: 11, ry: 5.5, class: 'b area' });
    back.add('rect', { x: X(0), y: Y(price), width: made * UX, height: price * UY, class: 'e bold' });
    signs.add('text', { x: X(made / 2), y: Y(low / 2) + 5, class: 'middle strong e' }, `${made} × ${price} = ${value()}`);
    signs.add('text', { x: 4, y: 321 }, 'last year: 100 loaves at 10');
    signs.add('text', { x: X(made), y: AT[1] + 35, class: 'middle strong d' }, String(made));
    signs.add('text', { x: 25, y: Y(price) + 5, class: 'end strong b' }, String(price));
    grip.add('circle', { cx: X(made), cy: Y(price), r: 14, class: 'e halo' });
    grip.add('circle', { cx: X(made), cy: Y(price), r: 8, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:at today's price ${value()}] | [d:at last year's price ${real()}]`);
  const setMade = (v) => { made = limit(snap(v, 10), 60, 150); }, setPrice = (v) => { price = limit(Math.round(v), 6, 15); };
  stage.handle({
    at: () => [X(made), Y(price)], to: (x, y) => { setMade((x - AT[0]) / UX); setPrice((AT[1] - y) / UY); },
    axes: [
      { label: 'Loaves made', min: 60, max: 150, step: 10, get: () => made, set: setMade, say: (v) => `${v} loaves` },
      { label: 'Price of a loaf', min: 6, max: 15, step: 1, get: () => price, set: setPrice, say: (v) => `${v} coins` },
    ],
  });
  const go = (q, p) => () => { made = q; price = p; stage.update(); }, free = () => !stage.held;
  return {
    checks: { dearer: () => free() && made === 100 && price === 12, more: () => free() && made === 120 && price === 10, hidden: () => free() && made < 100 && value() > 1000 },
    solve: { dearer: go(100, 12), more: go(120, 10), hidden: go(90, 13) },
  };
});
