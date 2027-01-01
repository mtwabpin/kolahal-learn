// A highest price: a lid that is pulled down on the price of a room. Above the price where both agree it does nothing. Below it, some live for less and some find no room.
visual('economy-market-lid', (stage) => {
  const AGREED = 6, HOUSE = 12, LOW = 2, TOP = 10, BASE = 266, UNIT = 24, TUBE = 62;
  let lid = TOP, later = 0;
  const rent = () => Math.min(AGREED, lid), seek = () => 24 - 2 * rent();
  /** Soon after, the houses stand as they are. In the long run fewer rooms are let, built and looked after for a lower rent. */
  const rooms = () => (later ? 2 * rent() : HOUSE), live = () => Math.min(rooms(), seek());
  const Y = (v) => BASE - v * UNIT;

  const svg = stage.svg(360, 292, 'A scale with the rent as a ball under a lid, a house with twelve rooms, and people in front of it who look for one');
  // The scale: a tube in which the price rises like a ball in water, up to where both agree.
  for (let v = 0; v <= TOP; v += 2) svg.add('text', { x: TUBE - 32, y: Y(v) + 4, class: 'end' }, v);
  svg.add('path', { d: `M${TUBE - 16} ${Y(TOP) - 4}V${BASE + 4}a8 8 0 0 0 8 8h16a8 8 0 0 0 8 -8V${Y(TOP) - 4}`, class: 'f' });
  const water = svg.add('rect', { x: TUBE - 15, width: 30, class: 'e area plain' });
  const free = svg.add('line', { x1: TUBE - 26, x2: TUBE + 26, y1: Y(AGREED), y2: Y(AGREED), class: 'e dashed bold' });
  const ball = svg.add('circle', { cx: TUBE, r: 12, class: 'e solid' }), plank = svg.add('rect', { x: TUBE - 26, width: 56, height: 9, rx: 3, class: 'c solid' });
  const halo = svg.add('circle', { cx: TUBE + 30, r: 14, class: 'c halo' }), grip = svg.add('circle', { cx: TUBE + 30, r: 8, class: 'c grip' });
  const word = svg.add('text', { x: TUBE + 50, class: 'c strong' }, 'lid');
  // The house.
  const LEFT = 148, W = 50, H = 50, FLOOR = 30;
  svg.add('path', { d: `M${LEFT - 8} ${FLOOR}L${LEFT + 2 * W} 4L${LEFT + 4 * W + 8} ${FLOOR}z`, class: 'f area' });
  svg.add('rect', { x: LEFT, y: FLOOR, width: 4 * W, height: 3 * H + 6, class: 'f' });
  const person = (g, x, y, k) => [g.add('path', { d: `M${x - 9 * k} ${y + 22 * k}v-5a${9 * k} ${9 * k} 0 0 1 ${18 * k} 0v5z` }), g.add('circle', { cx: x, cy: y, r: 6 * k })];
  const windows = Array.from({ length: HOUSE }, (_, i) => {
    const x = LEFT + (i % 4) * W + 6, y = FLOOR + Math.floor(i / 4) * H + 7, g = svg.group();
    const pane = g.add('rect', { x, y, width: W - 12, height: H - 10, rx: 4 }), who = person(g, x + 19, y + 14, 1);
    const shut = g.add('path', { d: `M${x + 5} ${y + 9}l28 22M${x + 33} ${y + 9}l-28 22`, class: 'f bold' });
    return { pane, who, shut };
  });
  const street = Array.from({ length: 16 }, (_, i) => { const g = svg.group(); person(g, LEFT + 12 + (i % 8) * 25.2, 212 + Math.floor(i / 8) * 38, 1).forEach((e) => svg.set(e, { class: 'c solid' })); return g; });
  const nobody = svg.add('text', { x: LEFT + 2 * W, y: 232, class: 'd middle' }, 'nobody looks in vain');

  stage.drawn(() => {
    const r = rent(), less = r < AGREED, left = seek() - live();
    svg.set(water, { y: Y(r), height: BASE + 10 - Y(r) });
    svg.set(ball, { cy: Y(r) + 12 });
    svg.set(plank, { y: Y(lid) - 9 });
    for (const e of [halo, grip]) svg.set(e, { cy: Y(lid) - 5 });
    svg.set(word, { y: Y(lid) + 1 });
    svg.show(free, less);
    windows.forEach((w, i) => {
      const let_ = i < live();
      svg.set(w.pane, { class: let_ ? 'b area' : 'f' });
      for (const e of w.who) { svg.set(e, { class: less ? 'd solid' : 'a solid' }); svg.show(e, let_); }
      svg.show(w.shut, !let_);
    });
    street.forEach((g, i) => svg.show(g, i < left));
    svg.show(nobody, left === 0);
  });
  stage.numbers(() => {
    const r = rent(), left = seek() - live();
    return `[e:rent ${r}] | ${r < AGREED ? `[d:${live()} pay ${AGREED - r} less]` : `[a:${live()} have a room]`}${left ? ` | [c:${left} find none]` : ''}`;
  });
  const setLid = (v) => { lid = limit(Math.round(v), LOW, TOP); };
  stage.handle({
    at: () => [TUBE + 30, Y(lid) - 5], to: (x, y) => setLid((BASE - 5 - y) / UNIT), way: 'upright',
    axes: [{ label: 'Highest rent that is allowed', min: LOW, max: TOP, step: 1, get: () => lid, set: setLid, say: (v) => `${v} coins` }],
  });
  stage.choice({ label: 'When', options: ['In the first month', 'Years later'], get: () => later, set: (i) => { later = i; } });
  const put = (v, when) => () => { lid = v; later = when; stage.update(); };
  return {
    checks: { loose: () => lid === AGREED, tight: () => lid === 4 && !later, years: () => lid === 4 && later === 1 },
    solve: { loose: put(6, 0), tight: put(4, 0), years: put(4, 1) },
  };
});
