// Break-even: the rent is a pit in the ground. Each cup sold puts in what its price leaves after the goods. Once the pit is full, the pile over the ground is profit.
visual('economy-stall-pit', (stage) => {
  const RENT = 24, GOODS = 1, MOST = 14, U = 4.4, GROUND = 138, FLOOR = GROUND + RENT * U, [LEFT, RIGHT] = [188, 312], TALL = 44, FOOT = 240;
  let price = 3, cups = 3;
  const leaves = () => price - GOODS, filled = () => cups * leaves();

  const svg = stage.svg(360, 272, 'Left the price of a cup, in two parts. Right a pit that the cups fill, and a pile over the ground');
  svg.add('path', { d: `M128 ${GROUND}H${LEFT}V${FLOOR}H${RIGHT}V${GROUND}H356V268H128Z`, class: 'f area plain' });
  svg.add('path', { d: `M128 ${GROUND}H${LEFT}V${FLOOR}H${RIGHT}V${GROUND}H356`, class: 'f bold' });
  svg.add('text', { x: 158, y: GROUND + 42, class: 'middle', style: 'stroke:none;fill:var(--text)' }, 'rent');
  svg.add('text', { x: 158, y: GROUND + 60, class: 'strong middle', style: 'stroke:none' }, RENT);
  // The cup's price, much larger than in the pit.
  const X0 = 14, W = 44, Y = (v) => FOOT - v * TALL;
  const goods = svg.add('rect', { x: X0, y: Y(GOODS), width: W, height: GOODS * TALL, class: 'c area' }), rest = svg.add('rect', { x: X0, width: W, class: 'b area', style: 'fill-opacity:.5' });
  svg.add('text', { x: 4, y: 263 }, 'one cup');
  svg.add('text', { x: X0 + W + 8, y: Y(0.5) + 5, class: 'c' }, `goods ${GOODS}`);
  const left = svg.add('text', { class: 'b' }), tag = svg.add('text', { class: 'e strong' });
  const under = svg.add('rect', { x: LEFT, width: RIGHT - LEFT, class: 'b area plain', style: 'fill-opacity:.5' }), over = svg.add('rect', { x: LEFT, width: RIGHT - LEFT, class: 'd area plain', style: 'fill-opacity:.55' });
  const slabs = svg.add('path', { class: 'f', style: 'stroke:var(--card);stroke-width:1.5' }), level = svg.add('line', { x1: LEFT, x2: RIGHT, y1: GROUND, y2: GROUND, class: 'f dashed bold' });
  const top = svg.add('line', { class: 'a bold' }), word = svg.add('text', { x: (LEFT + RIGHT) / 2, class: 'strong middle' });
  const grips = ['e', 'a'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const pile = () => FLOOR - filled() * U;
  const at = [() => [X0 + W / 2, Y(price)], () => [RIGHT + 22, pile()]];

  stage.drawn(() => {
    const y = pile(), more = filled() - RENT;
    svg.set(rest, { y: Y(price), height: leaves() * TALL });
    svg.set(left, { x: X0 + W + 8, y: Y(GOODS + leaves() / 2) + 5 }, `leaves ${say(leaves(), 1)}`);
    svg.set(tag, { x: X0 + W + 8, y: Math.min(Y(price) + 5, Y(GOODS + leaves() / 2) - 14) }, `price ${say(price, 1)}`);
    svg.set(under, { y: Math.max(y, GROUND), height: FLOOR - Math.max(y, GROUND) });
    svg.set(over, { y: Math.min(y, GROUND), height: Math.max(0, GROUND - y) });
    svg.set(slabs, { d: Array.from({ length: Math.max(0, cups - 1) }, (_, i) => `M${LEFT + 1} ${FLOOR - (i + 1) * leaves() * U}H${RIGHT - 1}`).join('') });
    svg.show(level, more < 0);
    svg.set(top, { x1: LEFT, x2: RIGHT + 22, y1: y, y2: y });
    svg.set(word, { y: more < 0 && y < GROUND + 23 ? Math.min(y, GROUND) - 9 : y - 9, // clear of the dashed line
      class: `${more > 0 ? 'd' : more < 0 ? 'c' : ''} strong middle` }, more > 0 ? `profit ${say(more, 1)}` : more < 0 ? `${say(-more, 1)} still missing` : 'exactly full');
    grips.forEach((g, i) => { const [x, h] = at[i](); g.forEach((c) => svg.set(c, { cx: x, cy: h })); });
  });
  stage.numbers(() => `[a:${cups} cup${cups === 1 ? '' : 's'}] · [b:${say(leaves(), 1)}] = ${say(filled(), 1)} | − rent ${RENT} = **${say(filled() - RENT, 1)}**`);
  const setPrice = (v) => { price = limit(snap(v, 0.5), 1.5, 4.5); }, setCups = (v) => { cups = limit(Math.round(v), 0, MOST); };
  stage.handle({ at: at[0], way: 'upright', to: (x, y) => setPrice((FOOT - y) / TALL), axes: [{ label: 'Price of a cup', min: 1.5, max: 4.5, step: 0.5, get: () => price, set: setPrice }] });
  stage.handle({ at: at[1], way: 'upright', to: (x, y) => setCups((FLOOR - y) / U / leaves()), axes: [{ label: 'Cups sold', min: 0, max: MOST, step: 1, get: () => cups, set: setCups }] });
  const put = (p, n) => () => { price = p; cups = n; stage.update(); };
  return {
    checks: { fill: () => !stage.held && price === 3 && cups === 12, eight: () => !stage.held && cups === 8 && price === 4, cheap: () => !stage.held && price === 2 && cups === MOST },
    solve: { fill: put(3, 12), eight: put(4, 8), cheap: put(2, MOST) },
  };
});
