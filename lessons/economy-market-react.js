// How strongly buyers react: the line of demand turns about the old price, and the price is pulled. What is taken in is a rectangle that gains a strip and loses one.
visual('economy-market-react', (stage) => {
  const P0 = 10, Q0 = 100, ARM = 96;
  let price = 10, e = 0.5; // e: percent sold less for each percent of a higher price, counted from the old price
  const sold = (p = price) => Q0 * (1 - e * (p - P0) / P0), taken = () => price * sold();
  const percent = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(round(v, 1))}%`;

  const svg = stage.svg(360, 292, 'A graph of price and amount sold. A rectangle under the line of demand is the money taken in');
  const plot = stage.plot({ svg, x: [0, 180], y: [0, 15], box: [46, 22, 348, 254], xStep: 50, yStep: 5, ySay: () => '' }), { X, Y } = plot;
  for (const p of [5, 10, 15]) svg.add('text', { x: 24, y: Y(p) + 4, class: 'end' }, p);
  svg.add('text', { x: 46, y: 13 }, 'price');
  svg.add('text', { x: 348, y: 288, class: 'end' }, 'sold in a week');
  const box = (c) => plot.inside.add('rect', { class: c });
  const stay = box('a area plain'), gain = box('d solid plain'), lose = box('c solid plain'), old = svg.add('rect', { x: X(0), y: Y(P0), width: X(Q0) - X(0), height: Y(0) - Y(P0), class: 'f dashed bold' });
  const line = plot.curve(() => 0, 'b heavy');
  const level = svg.add('line', { class: 'e dashed bold' }), pivot = svg.add('circle', { cx: X(Q0), cy: Y(P0), r: 5, class: 'f dot' }), now = svg.add('circle', { r: 6, class: 'e dot' });
  const grips = ['b', 'e'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const signs = ['d', 'c'].map((c) => svg.add('text', { class: `${c} on middle`, style: 'font-size:22px' })), name = svg.add('text', { class: 'b' });
  const put = (r, x1, x2, y1, y2) => { svg.show(r, x2 - x1 > 0.01 && y2 - y1 > 0.001); svg.set(r, { x: X(x1), y: Y(y2), width: Math.max(0, X(x2) - X(x1)), height: Math.max(0, Y(y1) - Y(y2)) }); };
  /** The handle on the line: always as far from the point about which it turns. */
  const arm = () => { const dx = e * (X(Q0) - X(0)) / P0, dy = Y(0) - Y(1), l = Math.hypot(dx, dy); return [X(Q0) + dx / l * ARM, Y(P0) + dy / l * ARM]; };

  stage.drawn(() => {
    const q = sold(), up = price > P0, [both, low] = [Math.min(q, Q0), Math.min(price, P0)];
    put(stay, 0, both, 0, low);
    // Dearer: a strip on top is gained and one at the side is lost. Cheaper: the other way around.
    put(up ? gain : lose, 0, both, low, Math.max(price, P0));
    put(up ? lose : gain, both, Math.max(q, Q0), 0, low);
    line.redo(e > 0 ? (x) => P0 + (1 - x / Q0) * P0 / e : () => NaN);
    if (!e) svg.set(line.e, { d: `M${X(Q0)} ${Y(0)}V${Y(15)}` });
    svg.set(level, { x1: X(0), x2: X(q), y1: Y(price), y2: Y(price) });
    svg.set(now, { cx: X(q), cy: Y(price) });
    svg.show(now, price !== P0);
    [arm(), [X(0), Y(price)]].forEach(([x, y], i) => grips[i].forEach((g) => svg.set(g, { cx: x, cy: y })));
    const [ax, ay] = arm();
    svg.set(name, e < 1 ? { x: ax + 20, y: ay + 5, class: 'b' } : { x: 350, y: ay - 16, class: 'b end' }, e <= 0.3 ? 'hardly' : e < 1 ? 'weakly' : e > 1 ? 'strongly' : 'one to one');
    // A + and a − in the strips, where there is room.
    const strips = [[both / 2, (low + Math.max(price, P0)) / 2, Math.abs(price - P0) >= 1], [(both + Math.max(q, Q0)) / 2, low * 0.28, Math.abs(q - Q0) >= 8]];
    signs.forEach((s, i) => {
      const [x, y, on] = strips[up === (i === 0) ? 0 : 1];
      svg.show(s, on && price !== P0);
      svg.set(s, { x: X(x), y: Y(y) + 7 }, i ? '−' : '+');
    });
  });
  stage.numbers(() => (price === P0 ? `[e:price ${P0}] | [b:sold ${Q0}] | **taken in ${P0 * Q0}**`
    : `[e:price ${percent((price / P0 - 1) * 100)}] | [b:sold ${percent(sold() - Q0)}] | **taken in ${say(taken(), 0)}** (was 1000)`));
  const setE = (v) => { e = limit(snap(v, 0.1), 0, 2); }, setPrice = (v) => { price = limit(Math.round(v), 7, 13); };
  stage.handle({
    at: arm, way: 'sideways',
    // By how far it is to the side of the point, on a circle around it.
    to: (x) => { const s = limit((x - X(Q0)) / ARM, 0, 0.99); setE(s / Math.sqrt(1 - s * s) * (Y(0) - Y(1)) * P0 / (X(Q0) - X(0))); },
    axes: [{ label: 'How strongly buyers react', min: 0, max: 2, step: 0.1, get: () => e, set: setE, say: (v) => `${say(v, 1)}% for each percent` }],
  });
  stage.handle({
    at: () => [X(0), Y(price)], to: (x, y) => setPrice(plot.yAt(y)), way: 'upright',
    axes: [{ label: 'Price', min: 7, max: 13, step: 1, get: () => price, set: setPrice, say: (v) => `${v} coins` }],
  });
  const put2 = (p, v) => () => { price = p; e = v; stage.update(); };
  return {
    checks: { raise: () => price === 12 && taken() > 1000.5, turn: () => price > P0 && taken() < 999.5, cheap: () => price < P0 && taken() > 1000.5 },
    solve: { raise: put2(12, 0.5), turn: put2(12, 1.6), cheap: put2(8, 1.6) },
  };
});
