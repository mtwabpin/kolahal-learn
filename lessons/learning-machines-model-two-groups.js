// Two groups, one test. 20 made-up people from each of two towns took a short swimming test, and later it is known who can really do it. A finger pulls a limit
// for each town. In both towns those who can, and those who can't, got points in exactly the same way; only how many can differs. So with one limit the two
// error rates are equal and the shares are not, and with equal shares it is the other way round.
visual('learning-machines-model-two-groups', (stage) => {
  const CAN = [9, 7, 6, 4], CANT = [9, 5, 4, 4, 3, 2, 1, 0], TOP_LIMIT = 10; // points of every fourth who can, and of every eighth who can't
  const times = (list, n) => list.flatMap((v) => Array(n).fill(v));
  const TOWNS = [{ name: 'Lake', color: 'a', can: times(CAN, 3), cant: times(CANT, 1) }, { name: 'Hill', color: 'b', can: times(CAN, 1), cant: times(CANT, 2) }];
  const limits = [5, 7];
  const over = (list, l) => list.filter((v) => v >= l).length;
  /** The four shares for a town: let in of all, of those who can, of those who can't, and how many of those let in can. The last has none if nobody is in. */
  function rates(t, l = limits[t]) {
    const { can, cant } = TOWNS[t], a = over(can, l), b = over(cant, l);
    return [(a + b) / (can.length + cant.length), a / can.length, b / cant.length, a + b ? a / (a + b) : null];
  }
  const same = (k) => Math.abs(rates(0)[k] - rates(1)[k]) < 1e-9;

  const svg = stage.svg(360, 330, 'People of two towns by their points in a test, each town with a limit, and four pairs of bars that compare the towns');
  const LEFT = 52, EACH = 29, X = (v) => LEFT + v * EACH, FLOORS = [84, 180], UP = 66, R = 4.9;
  const lanes = TOWNS.map((town, t) => {
    const floor = FLOORS[t], stacks = Array(TOP_LIMIT).fill(0), zone = svg.add('rect', { y: floor - 66, height: 68, rx: 6, class: 'e area plain', style: 'fill-opacity:.16' });
    svg.add('line', { x1: LEFT - 4, x2: 348, y1: floor, y2: floor, class: 'axis' });
    svg.add('text', { x: 4, y: floor - 18, class: `${town.color} strong` }, town.name);
    for (const [list, full] of [[town.can, true], [town.cant, false]]) for (const v of list) svg.add('circle', { cx: X(v) + EACH / 2, cy: floor - 7 - 11 * stacks[v]++, r: R, class: `${town.color} ${full ? 'solid' : ''}` });
    for (const v of [0, 3, 6, 9]) svg.add('text', { x: X(v) + EACH / 2, y: floor + 15, class: 'middle' }, v);
    return { zone, line: svg.add('path', { class: 'e heavy' }), halo: svg.add('circle', { cy: floor - UP, r: 14, class: 'e halo' }), grip: svg.add('circle', { cy: floor - UP, r: 8, class: 'e grip' }) };
  });
  const ROWS = ['in, of all', 'in, of those who can', 'in, of those who can\'t', 'can, of those in'], BAR = [150, 158], rows = ROWS.map((name, k) => {
    const y = 206 + k * 31;
    svg.add('text', { x: 142, y: y + 17, class: 'end' }, name);
    return TOWNS.map(({ color }, t) => {
      svg.add('rect', { x: BAR[0], y: y + t * 13, width: BAR[1], height: 10, rx: 3, class: 'f area plain', style: 'fill-opacity:.12' });
      return { bar: svg.add('rect', { x: BAR[0], y: y + t * 13, height: 10, rx: 3, class: `${color} solid plain` }), words: svg.add('text', { x: 354, y: y + 10 + t * 13, class: `${color} end`, style: 'font-size:12px' }) };
    });
  });
  stage.drawn(() => TOWNS.forEach((_, t) => {
    const { zone, line, halo, grip } = lanes[t], x = X(limits[t]), list = rates(t);
    svg.set(zone, { x, width: X(TOP_LIMIT) - x });
    svg.show(zone, limits[t] < TOP_LIMIT);
    svg.set(line, { d: `M${x} ${FLOORS[t] - UP}V${FLOORS[t]}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    rows.forEach((row, k) => { svg.set(row[t].bar, { width: (list[k] ?? 0) * BAR[1] }); svg.set(row[t].words, null, list[k] === null ? 'none' : `${say(list[k] * 100, k === 2 ? 1 : 0)}%`); });
  }));
  stage.numbers(() => `Limit in points: | [a:${limits[0]} in Lake] | [b:${limits[1]} in Hill]`);
  TOWNS.forEach(({ name }, t) => {
    const put = (v) => { limits[t] = limit(Math.round(v), 0, TOP_LIMIT); };
    stage.handle({ at: () => [X(limits[t]), FLOORS[t] - UP], way: 'sideways', to: (x) => put((x - LEFT) / EACH), axes: [{ label: `Limit for ${name}`, min: 0, max: TOP_LIMIT, step: 1, get: () => limits[t], set: put, say: (v) => `${v} points` }] });
  });
  const still = (test) => () => !stage.held && test(), set = (a, b) => () => { limits[0] = a; limits[1] = b; stage.update(); }, inside = () => limits.every((l) => l > 0 && l < TOP_LIMIT);
  return {
    checks: { six: still(() => limits[0] === 6 && limits[1] === 6), other: still(() => limits[0] === limits[1] && limits[0] !== 6 && inside()), share: still(() => same(0) && inside()) },
    solve: { six: set(6, 6), other: set(4, 4), share: set(7, 5) },
  };
});
