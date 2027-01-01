// Fixed and variable costs: the rent of the table is a block with an area of 12 coins that lies on all cups together. Pulling its edge to more cups makes it
// wider and flatter. Under it lies the layer of goods, as thick for every cup. Width is cups, height is coins for each cup, so an area is coins.
visual('economy-stall-costs', (stage) => {
  const RENT = 12, LEAST = 2, MOST = 24, LEFT = 30, STEP = 13, BASE = 236, UNIT = 22.5;
  let cups = 6, goods = 1;
  const share = () => RENT / cups, each = () => share() + goods;
  const X = (n) => LEFT + n * STEP, Y = (v) => BASE - v * UNIT;

  const svg = stage.svg(360, 298, 'A block for the rent lies on a layer of goods, over a row of cups. The more cups, the flatter the block');
  for (const v of [3, 6, 9]) {
    svg.add('line', { x1: LEFT, x2: X(MOST), y1: Y(v), y2: Y(v), class: 'grid' });
    svg.add('text', { x: LEFT - 8, y: Y(v) + 4, class: 'end' }, v);
  }
  svg.add('text', { x: 4, y: 14 }, 'coins for each cup');
  const layer = svg.add('rect', { class: 'c area' }), block = svg.add('rect', { class: 'b area bold', style: 'fill-opacity:.5' }), cuts = svg.add('path', { class: 'f', style: 'stroke-opacity:.45;stroke-width:1' });
  const row = Array.from({ length: MOST }, (_, i) => svg.add('path', { d: `M${X(i) + 1.8} ${BASE + 5}h9l-1.5 12h-6Z` }));
  svg.add('line', { x1: LEFT, x2: X(MOST), y1: BASE, y2: BASE, class: 'axis' });
  const top = svg.add('line', { class: 'e bold' }), total = svg.add('text', { class: 'e strong' }), rent = svg.add('text', { class: 'b strong' }), stuff = svg.add('text', { class: 'c strong' });
  const edge = svg.add('line', { class: 'a bold' }), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });

  stage.drawn(() => {
    const right = X(cups), wide = cups * STEP;
    svg.set(layer, { x: LEFT, y: Y(goods), width: wide, height: goods * UNIT });
    svg.set(block, { x: LEFT, y: Y(each()), width: wide, height: share() * UNIT });
    svg.set(cuts, { d: Array.from({ length: cups - 1 }, (_, i) => `M${X(i + 1)} ${BASE}V${Y(each())}`).join('') });
    row.forEach((c, i) => svg.set(c, { class: i < cups ? 'a area' : 'f', style: i < cups ? 'fill-opacity:.6' : 'stroke-opacity:.35' }));
    svg.set(top, { x1: LEFT, x2: right, y1: Y(each()), y2: Y(each()) });
    // The names stand beside the block, and over it when it is as wide as the drawing.
    const beside = cups <= 14, x = right + 10, high = Y(each());
    svg.set(total, { x: beside ? x : LEFT + 6, y: beside ? Math.min(high + 5, BASE - 45) : high - 30 }, `one cup ${is(each(), 2)}`);
    svg.set(rent, { x: beside ? x : LEFT + 6, y: beside ? limit(Y(goods) - share() * UNIT / 2 + 5, high + 24, BASE - 25) : high - 11 }, `rent ${is(share(), 2)}`);
    svg.set(stuff, { x: beside ? x : LEFT + 130, y: beside ? Math.min(Y(goods / 2) + 5, BASE - 5) : high - 11 }, `goods ${is(goods, 1)}`);
    svg.set(edge, { x1: right, x2: right, y1: high, y2: BASE + 38 });
    for (const g of [halo, grip]) svg.set(g, { cx: right, cy: BASE + 42 });
  });
  stage.numbers(() => `[a:${cups} cups] | [b:rent ${RENT}] + [c:goods ${say(cups * goods)}] = **${say(RENT + cups * goods)} coins**`);
  const set = (v) => { cups = limit(Math.round(v), LEAST, MOST); };
  stage.handle({
    at: () => [X(cups), BASE + 42], way: 'sideways', to: (x) => set((x - LEFT) / STEP),
    axes: [{ label: 'Cups sold', min: LEAST, max: MOST, step: 1, get: () => cups, set }],
  });
  stage.slider({ label: 'Goods for one cup, in coins', color: 'c', min: 0.5, max: 3, step: 0.5, get: () => goods, set: (v) => { goods = v; } });
  const put = (n, g) => () => { cups = n; goods = g; stage.update(); };
  return {
    checks: { rain: () => !stage.held && cups === 3 && goods === 1, two: () => !stage.held && cups === 12 && goods === 1, dear: () => !stage.held && goods === 2 && cups === MOST },
    solve: { rain: put(3, 1), two: put(12, 1), dear: put(MOST, 2) },
  };
});
