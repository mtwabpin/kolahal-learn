// From the river to the tap: water runs down through four stations, and the finger puts them in order. Each takes out one kind of thing,
// and most of them only work when another one has been there before.
visual('chemistry-river-stations', (stage) => {
  const CARDS = [
    { id: 'clump', name: 'Clumping agent', does: 'clay sticks together' },
    { id: 'sand', name: 'Sand', does: 'holds clumps back' },
    { id: 'carbon', name: 'Activated carbon', does: 'binds taste and smell' },
    { id: 'light', name: 'UV light', does: 'stops germs' },
  ];
  const X = 8, WIDE = 212, CARD = 40, STEP = 70, FIRST = 44, GRIP = X + WIDE - 22;
  // The stations from above to below. drag: the one under the finger, and its height.
  let order = [2, 3, 1, 0], drag = null;

  // ---- The water ----

  /** What is in the water before the first station and after each: a list of five. */
  function run(list) {
    let water = { clay: 'fine', germs: 5, dead: 0, taste: true }, clogged = false;
    const all = [water];
    for (const i of list) {
      water = { ...water };
      const { id } = CARDS[i];
      if (id === 'clump' && water.clay === 'fine') water.clay = 'clumps';
      if (id === 'sand' && water.clay === 'clumps') water.clay = null;
      if (id === 'carbon') { clogged = water.clay !== null; if (!clogged) water.taste = false; }
      // Clay throws a shadow, and some of the germs are in it.
      if (id === 'light') { const left = water.clay ? 3 : 0; water.dead += water.germs - left; water.germs = left; }
      all.push(water);
    }
    return { all, end: all.at(-1), clogged };
  }
  function place(i, slot) { order = order.filter((k) => k !== i); order.splice(limit(Math.round(slot), 0, 3), 0, i); }

  // ---- The drawing ----

  const svg = stage.svg(360, 328, 'Water runs down through four stations');
  svg.add('rect', { x: X + 8, y: 2, width: WIDE - 16, height: 324, rx: 8, class: 'a plain', style: 'fill:var(--info);fill-opacity:.13' });
  const things = svg.group(), cards = svg.group();
  const clayDot = (g, x, y) => g.add('circle', { cx: x, cy: y, r: 2.3, class: 'b solid plain' });
  const clump = (g, x, y) => { for (const [dx, dy] of [[0, 0], [5, 1], [-5, 1], [2, 5], [-3, -4], [4, -4]]) clayDot(g, x + dx, y + dy); };
  const germ = (g, x, y, dead) => g.add('path', { d: `M${x - 5} ${y}h10`, class: dead ? 'f' : 'd', style: `stroke-width:${dead ? 3 : 8}` });
  const taste = (g, x, y) => g.add('path', { d: `M${x} ${y - 5}l4.5 5l-4.5 5l-4.5 -5Z`, class: 'c solid plain' });
  const salt = (g, x, y) => g.add('path', { d: `M${x - 3.5} ${y}h7M${x} ${y - 3.5}v7`, class: 'a bold' });
  svg.add('text', { x: 236, y: 22, class: 'strong' }, 'from the river');
  svg.add('text', { x: 236, y: 318, class: 'strong' }, 'to the tap');
  [['clay', (x, y) => { for (const d of [-5, 0, 5]) clayDot(svg, x + d, y + (d ? 2 : -2)); }, 'b'], ['germs', (x, y) => germ(svg, x, y), 'd'], ['stopped germs', (x, y) => germ(svg, x, y, true), 'f'], ['taste, smell', (x, y) => taste(svg, x, y), 'c'], ['salts', (x, y) => salt(svg, x, y), 'a']]
    .forEach(([words, make_, c], i) => { make_(246, 92 + i * 34); svg.add('text', { x: 262, y: 97 + i * 34, class: c }, words); });
  /** Germs, taste and salts take turns from left to right: 13 places. */
  const SLOT = (i) => X + 20 + i * (WIDE - 40) / 12;
  const cardY = (i) => (drag?.i === i ? drag.y : FIRST + order.indexOf(i) * STEP);
  function draw() {
    if (!stage.held) drag = null;
    const { all, clogged } = run(order);
    things.clear();
    all.forEach((w, k) => {
      const y = k ? FIRST + CARD + (k - 1) * STEP + 15 : 21;
      if (w.clay === 'fine') for (let i = 0; i < 24; i++) clayDot(things, X + 16 + i * 7.8, y + ((i * 7) % 5 - 2) * 4.5);
      if (w.clay === 'clumps') for (let i = 0; i < 4; i++) clump(things, SLOT(i * 3 + 1.5), y + (i % 2 ? -5 : 6));
      for (let i = 0; i < 5; i++) if (i < w.germs + w.dead) germ(things, SLOT(i * 3), y + (i % 2 ? 5 : -5), i >= w.germs);
      if (w.taste) for (let i = 0; i < 4; i++) taste(things, SLOT(i * 3 + 1), y + (i % 2 ? 6 : -4));
      for (let i = 0; i < 4; i++) salt(things, SLOT(i * 3 + 2), y + (i % 2 ? 2 : -6));
    });
    cards.clear();
    // The one under the finger lies on top.
    for (const i of [...order].sort((a, b) => (drag?.i === a) - (drag?.i === b))) {
      const y = cardY(i), { id, name, does } = CARDS[i], stuck = id === 'carbon' && clogged;
      cards.add('rect', { x: X, y, width: WIDE, height: CARD, rx: 12, style: 'fill:var(--card)' });
      cards.add('rect', { x: X, y, width: WIDE, height: CARD, rx: 12, class: `${stuck ? 'f' : 'e'} area` });
      cards.add('text', { x: X + 12, y: y + 17, style: 'stroke:none;fill:var(--text);font-weight:600' }, name);
      cards.add('text', { x: X + 12, y: y + 33, style: 'stroke:none;fill:var(--text)' }, stuck ? 'clogged with clay' : does);
      cards.add('circle', { cx: GRIP, cy: y + CARD / 2, r: 13, class: 'e halo' });
      cards.add('circle', { cx: GRIP, cy: y + CARD / 2, r: 8, class: 'e grip' });
    }
  }
  stage.drawn(draw);
  CARDS.forEach((card, i) => stage.handle({
    at: () => [GRIP, cardY(i) + CARD / 2], way: 'upright',
    to: (x, y) => { drag = { i, y: limit(y - CARD / 2, 30, FIRST + 3 * STEP + 8) }; place(i, (drag.y - FIRST) / STEP); },
    axes: [{ label: `${card.name}: place from above`, min: 1, max: 4, step: 1, get: () => order.indexOf(i) + 1, set: (v) => { drag = null; place(i, v - 1); } }],
  }));
  stage.numbers(() => {
    const { end } = run(order);
    return `To the tap: ${end.clay ? '[b:cloudy]' : '**clear**'} | ${end.germs ? `[d:${end.germs} live germs]` : '**no live germs**'} | ${end.taste ? '[c:tastes]' : '**no taste**'}`;
  });
  const at = (check) => () => !drag && check(run(order).end), go = (list) => () => { drag = null; order = list; stage.update(); };
  return {
    checks: { clear: at((w) => !w.clay), germs: at((w) => !w.clay && !w.germs), taste: at((w) => !w.clay && !w.germs && !w.taste) },
    solve: { clear: go([0, 2, 3, 1]), germs: go([0, 2, 1, 3]), taste: go([0, 1, 2, 3]) },
    film: {
      clear: async (film) => { await film.move([GRIP, cardY(0) + 20], [GRIP, FIRST + 20], 1.4); await film.wait(0.6); },
      germs: async (film) => { await film.move([GRIP, cardY(3) + 20], [GRIP, FIRST + 3 * STEP + 20], 1.3); await film.wait(0.6); },
      taste: async (film) => { await film.move([GRIP, cardY(2) + 20], [GRIP, FIRST + 2 * STEP + 20], 1.2); await film.wait(0.6); },
    },
  };
});
