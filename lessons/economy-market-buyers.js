// Demand: eight people, each with a column as high as the most they would pay. A price is pulled across them, and put in order they make the demand curve.
visual('economy-market-buyers', (stage) => {
  const PEOPLE = [['Ana', 5], ['Raj', 9], ['Mei', 4], ['Leo', 7], ['Ife', 2], ['Kai', 8], ['Zoe', 4], ['Tom', 7]], ALL = PEOPLE.length;
  const BASE = 212, UNIT = 19, MOST = 10, X0 = 74, STEP = 37, WIDE = 30;
  let price = 8, sorted = false, way = 0; // way: 0 as they came, 1 in order, and between them while they walk
  const buys = ([, most]) => most >= price;
  const count = () => PEOPLE.filter(buys).length, kept = () => PEOPLE.filter(buys).reduce((sum, [, most]) => sum + most - price, 0);
  /** The place of each person when they stand in order, the one who would pay most first. */
  const ORDER = PEOPLE.map((_, i) => i).sort((a, b) => PEOPLE[b][1] - PEOPLE[a][1] || a - b), place = PEOPLE.map((_, i) => ORDER.indexOf(i));
  const Y = (coins) => BASE - coins * UNIT;

  const svg = stage.svg(360, 292, 'Eight people with columns as high as the most each would pay, and a line for the price across them');
  for (let c = 2; c <= MOST; c += 2) {
    svg.add('line', { x1: 52, x2: 352, y1: Y(c), y2: Y(c), class: 'grid' });
    svg.add('text', { x: 24, y: Y(c) + 4, class: 'end' }, c);
  }
  svg.add('line', { x1: 52, x2: 352, y1: BASE, y2: BASE, class: 'axis' });
  const stairs = svg.add('path', { class: 'a heavy' });
  const all = PEOPLE.map(([name, most]) => {
    const g = svg.group(), whole = g.add('rect', { x: -WIDE / 2, y: Y(most), width: WIDE, height: most * UNIT, rx: 3 }), over = g.add('rect', { x: -WIDE / 2, y: Y(most), width: WIDE, rx: 3, class: 'd solid' });
    const body = g.add('path', { d: `M-11 ${BASE + 42}v-7a11 11 0 0 1 22 0v7z` }), head = g.add('circle', { cx: 0, cy: BASE + 16, r: 7 });
    // What they bought: a jar.
    const jar = g.group();
    jar.add('rect', { x: 3, y: BASE + 30, width: 12, height: 13, rx: 3, class: 'b dot' });
    const text = g.add('text', { x: 0, y: BASE + 60, class: 'middle' }, name);
    return { g, whole, over, body, head, jar, text };
  });
  const line = svg.add('line', { x1: 40, x2: 352, class: 'c heavy' });
  const halo = svg.add('circle', { cx: 40, r: 14, class: 'c halo' }), grip = svg.add('circle', { cx: 40, r: 8, class: 'c grip' });

  stage.drawn(() => {
    const walk = way * way * (3 - 2 * way);
    all.forEach((p, i) => {
      const yes = buys(PEOPLE[i]), most = PEOPLE[i][1], color = yes ? 'a' : 'f';
      svg.set(p.g.root, { transform: `translate(${round(X0 + STEP * (i + (place[i] - i) * walk), 1)} 0)` });
      svg.set(p.whole, { class: `${color} area` });
      svg.set(p.over, { height: yes ? (most - price) * UNIT : 0 });
      svg.show(p.over, yes && most > price);
      for (const e of [p.body, p.head]) svg.set(e, { class: yes ? 'a solid' : 'f' });
      svg.show(p.jar, yes);
      svg.set(p.text, { class: `${color} middle` });
    });
    svg.show(stairs, way === 1);
    svg.set(stairs, { d: ORDER.map((i, k) => `${k ? 'V' : 'M'}${k ? Y(PEOPLE[i][1]) : `${X0 - STEP / 2} ${Y(PEOPLE[i][1])}`}H${X0 + STEP * (k + 0.5)}`).join('') + `V${BASE}` });
    for (const e of [line]) svg.set(e, { y1: Y(price), y2: Y(price) });
    for (const e of [halo, grip]) svg.set(e, { cy: Y(price) });
  });
  stage.numbers(() => `[c:price ${price}] | [a:${count()} ${count() === 1 ? 'buys' : 'buy'}] | [d:they keep ${kept()}]`);
  const walking = stage.motion((s) => {
    way = limit(way + (sorted ? s : -s) / 0.8, 0, 1);
    if (way === (sorted ? 1 : 0)) walking.rest();
    stage.update();
  }, { go: false });
  const stand = (on) => { sorted = on; if (stage.calm) way = on ? 1 : 0; else walking.go(); };
  const setPrice = (v) => { price = limit(Math.round(v), 1, MOST); };
  stage.handle({
    at: () => [40, Y(price)], to: (x, y) => setPrice((BASE - y) / UNIT), way: 'upright',
    axes: [{ label: 'Price of a jar', min: 1, max: MOST, step: 1, get: () => price, set: setPrice, say: (v) => `${v} coins` }],
  });
  stage.buttons([[() => (sorted ? 'As they came' : 'Put them in order'), () => stand(!sorted)]]);
  const put = (v, on) => () => { price = v; sorted = on; way = on ? 1 : 0; walking.rest(); stage.update(); };
  return {
    checks: { five: () => count() === 5, order: () => way === 1 && count() === 4, keep: () => kept() > 12 },
    solve: { five: put(5, false), order: put(6, true), keep: put(4, true) },
    film: { order: async (film) => { await film.press('Put them in order', 1.2); await film.set(0, 6); await film.wait(0.6); } },
  };
});
