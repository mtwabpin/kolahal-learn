// The expected value as a balance: ten tickets lie on a beam, each at what it pays. The beam is level when its support stands at
// the average, so a game is fair when its price is there.
visual('math-balance-of-a-game', (stage) => {
  const GROUPS = [{ count: 6, color: 'a' }, { count: 3, color: 'b' }, { count: 1, color: 'c' }], END = 12, APART = 2;
  const LEFT = 24, UNIT = 26, BEAM = 146, BLOCK = 15, STAND = 62, MOST = 8; // MOST: how far it tips, in degrees
  let pays = [0, 3, 11], price = 5;
  const mean = () => GROUPS.reduce((s, g, i) => s + g.count * pays[i], 0) / 10;
  const level = () => Math.abs(mean() - price) < 0.001;
  const X = (v) => LEFT + v * UNIT;
  const tip = () => limit((mean() - price) * 5, -MOST, MOST);
  /** Where a point of the beam is, as it tips about its support. */
  const turned = (x, y, way = 1) => { const a = way * tip() * TAU / 360, u = x - X(price), v = y - BEAM; return [X(price) + u * Math.cos(a) - v * Math.sin(a), BEAM + u * Math.sin(a) + v * Math.cos(a)]; };
  const top = (i) => BEAM - 12 - (GROUPS[i].count - 0.5) * BLOCK;

  const svg = stage.svg(360, 226, 'A beam with a scale from 0 to 12. Ten tickets lie on it, each at what it pays, and a support stands under it');
  const stand = svg.group(), beam = svg.group();
  function draw() {
    stand.clear();
    beam.clear();
    const x = X(price), y = BEAM + STAND;
    stand.add('path', { d: `M${x} ${BEAM + 13}L${x + 26} ${y}H${x - 26}Z`, class: `${level() ? 'd' : 'e'} area` });
    stand.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    stand.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
    const right = price < 8;
    stand.add('text', { x: x + (right ? 36 : -36), y: y - 4, class: `e strong${right ? '' : ' end'}` }, `Price ${say(price, 1)}`);
    svg.set(beam.root, { transform: `rotate(${round(tip())} ${x} ${BEAM})` });
    beam.add('rect', { x: X(0) - 18, y: BEAM - 12, width: END * UNIT + 36, height: 24, rx: 8, class: 'f area', style: 'fill-opacity:.18' });
    for (let v = 0; v <= END; v++) beam.add('text', { x: X(v), y: BEAM + 5, class: 'middle' }, v);
    GROUPS.forEach(({ count, color }, i) => {
      for (let k = 0; k < count; k++) beam.add('rect', { x: X(pays[i]) - 17, y: BEAM - 12 - (k + 1) * BLOCK, width: 34, height: BLOCK - 2, rx: 3, class: `${color} area` });
      beam.add('circle', { cx: X(pays[i]), cy: top(i), r: 14, class: `${color} halo` });
      beam.add('circle', { cx: X(pays[i]), cy: top(i), r: 8, class: `${color} grip` });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `All ten pay ${round(mean() * 10)} | average ${say(mean(), 1)} | ${level() ? '[d:level: a fair price]' : mean() < price ? `the stall earns ${say(price - mean(), 1)}` : `the stall loses ${say(mean() - price, 1)}`}`);
  // The groups keep their order and some distance, so that a finger can tell them apart.
  const pull = (i) => (v) => { pays[i] = limit(Math.round(v), i ? pays[i - 1] + APART : 0, i < 2 ? pays[i + 1] - APART : END); };
  GROUPS.forEach(({ count }, i) => stage.handle({
    at: () => turned(X(pays[i]), top(i)), way: 'sideways', to: (x) => pull(i)((x - turned(X(pays[i]), top(i))[0]) / UNIT + pays[i]),
    axes: [{ label: `What ${count === 1 ? 'one ticket pays' : `${count} tickets pay`}`, min: 0, max: END, step: 1, get: () => pays[i], set: pull(i) }],
  }));
  const move = (v) => { v = limit(snap(v, 0.1), 0, END); price = Math.abs(v - mean()) < 0.16 ? round(mean()) : v; };
  stage.handle({ at: () => [X(price), BEAM + STAND], way: 'sideways', to: (x) => move((x - LEFT) / UNIT), axes: [{ label: 'Price', min: 0, max: END, step: 0.5, get: () => price, set: move }] });
  const near = (v) => Math.abs(price - v) < 0.051, go = (list, v) => () => { [pays, price] = [[...list], v]; stage.update(); };
  return {
    checks: {
      level: () => !stage.held && level(),
      three: () => level() && near(3),
      earns: () => near(3) && pays[2] === END && mean() <= 2.001,
    },
    solve: { level: go([0, 3, 11], 2), three: go([0, 6, 12], 3), earns: go([0, 2, 12], 3) },
  };
});
