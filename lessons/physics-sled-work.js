// Work: a sled is pulled by a rope at any angle. Only the part of the pull along the way counts, and part times distance is an area.
visual('physics-sled-work', (stage) => {
  const MOST = 5, UNIT = 10, LONG = 10; // squares of 10 N, and meters
  let pull = [3, 2], way = 6;
  const size = () => Math.hypot(...pull) * UNIT, part = () => pull[0] * UNIT, work = () => part() * way;

  const W = 360, H = 306, HX = 158, HY = 116, N = 21, SNOW = 136;
  const svg = stage.svg(W, H, 'A sled pulled by a rope, and below it the force along the way over the way');
  for (let k = -5; k <= 5; k++) svg.add('line', { x1: HX + k * N, x2: HX + k * N, y1: HY - MOST * N, y2: HY, class: 'grid' });
  for (let k = 0; k <= 5; k++) svg.add('line', { x1: HX - MOST * N, x2: HX + MOST * N, y1: HY - k * N, y2: HY - k * N, class: 'grid' });
  svg.add('text', { x: 348, y: 20, class: 'end' }, '1 square: 10 N');
  svg.add('line', { x1: 4, x2: W - 4, y1: SNOW, y2: SNOW, class: 'axis' });
  const ground = svg.add('path', { class: 'axis' });
  svg.add('path', { d: `M${HX - 78} ${SNOW - 2}H${HX - 8}Q${HX + 2} ${SNOW - 3} ${HX} ${HY}M${HX - 66} ${SNOW - 2}V${SNOW - 14}M${HX - 16} ${SNOW - 2}V${SNOW - 14}`, class: 'f heavy' });
  svg.add('rect', { x: HX - 76, y: SNOW - 20, width: 68, height: 7, rx: 3, class: 'f solid plain' });
  const drop = svg.add('line', { class: 'b dashed' }), along = svg.arrow('b heavy'), rope = svg.arrow('a heavy');
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' }), name = svg.add('text', { class: 'a strong middle' });

  const plot = stage.plot({ svg, x: [0, LONG], y: [-50, 50], box: [40, 184, 340, 284], xStep: 1, yStep: UNIT, numbers: false });
  for (const v of [-50, 0, 50]) svg.add('text', { x: 28, y: plot.Y(v) + 4, class: 'end' }, say(v));
  for (const m of [0, 5, 10]) svg.add('text', { x: plot.X(m), y: 301, class: 'middle' }, m ? `${m} m` : 0);
  svg.add('text', { x: 44, y: 176 }, 'force along the way, in N');
  const area = plot.inside.add('rect', { x: plot.X(0) }), sum = svg.add('text', { class: 'middle strong' });
  const end = svg.add('line', { class: 'd bold' }), endHalo = svg.add('circle', { r: 14, class: 'd halo' }), endGrip = svg.add('circle', { r: 8, class: 'd grip' });
  const hand = () => [HX + pull[0] * N, HY - pull[1] * N];

  function draw() {
    const [x, y] = hand(), px = plot.X(way), zero = plot.Y(0), top = plot.Y(part());
    let d = '';
    for (let g = 340 - way * 30 % 30; g > 4; g -= 30) d += `M${g} ${SNOW + 1}l-6 7`;
    svg.set(ground, { d });
    rope.to(HX, HY, x, y);
    along.to(HX, SNOW + 14, x, SNOW + 14);
    svg.set(drop, { x1: x, x2: x, y1: y, y2: SNOW + 14 });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    // Beside the point, on the side away from the sled.
    svg.set(name, { x: x + (pull[0] < 0 ? -42 : 42), y: y + 5 }, `${is(size(), 0).replace('= ', '')} N`);
    svg.set(area, { width: Math.max(px - plot.X(0), 0), y: Math.min(zero, top), height: Math.abs(zero - top), class: `${part() < 0 ? 'c' : 'd'} area` });
    const room = Math.abs(work()) >= 60 && way >= 3;
    svg.show(sum, room);
    svg.set(sum, { x: (px + plot.X(0)) / 2, y: (zero + top) / 2 + 5 }, `${say(work())} J`);
    svg.set(end, { x1: px, x2: px, y1: zero, y2: top });
    for (const e of [endHalo, endGrip]) svg.set(e, { cx: px, cy: zero });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Along the way] ${say(part())} N, for ${say(way)} m | Work = **${say(work())} J**`);
  const set = (x, y) => {
    [x, y] = [Math.round(x), Math.max(0, Math.round(y))];
    const l = Math.hypot(x, y);
    if (l > MOST) [x, y] = [Math.trunc(x / l * MOST), Math.trunc(y / l * MOST)];
    if (x || y) pull = [x, y];
  };
  const axis = (label, min, get, to) => ({ label, min, max: MOST, step: 1, get, set: to, say: (n) => `${say(n * UNIT)} N` });
  stage.handle({ at: hand, to: (x, y) => set((x - HX) / N, (HY - y) / N), axes: [axis('Pull forward', -MOST, () => pull[0], (n) => set(n, pull[1])), axis('Pull upward', 0, () => pull[1], (n) => set(pull[0], n))] });
  const go = (m) => { way = limit(Math.round(m), 0, LONG); };
  stage.handle({ at: () => [plot.X(way), plot.Y(0)], way: 'sideways', to: (x) => go(plot.xAt(x)), axes: [{ label: 'Way', min: 0, max: LONG, step: 1, get: () => way, set: go, say: (m) => `${m} m` }] });
  const put = (x, y, m) => () => { [pull, way] = [[x, y], m]; stage.update(); };
  const whole = () => size() === 50 && way === LONG;
  return {
    checks: { most: () => work() === 500, part: () => whole() && work() === 300, none: () => whole() && work() === 0, minus: () => work() <= -200 },
    solve: { most: put(5, 0, 10), part: put(3, 4, 10), none: put(0, 5, 10), minus: put(-4, 0, 10) },
  };
});
