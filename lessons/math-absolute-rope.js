// The absolute value as a distance: a rope from a stake to a walker x, swung upright at x. The tops of all ropes make a V. A level
// marks how long the rope may be, and with it a piece of the road.
visual('math-absolute-rope', (stage) => {
  const U = 27, CX = 172, ROAD = 218, STEM = 58, END = 6, WALK = 5, REACH = 7;
  let x = 3, a = 2, r = 3;
  const X = (v) => CX + v * U, far = () => Math.abs(x - a);

  const svg = stage.svg(360, 300, 'A road with a stake and a walker, the rope between them swung upright, and a level');
  for (let v = 1; v <= REACH; v++) svg.add('line', { x1: X(-END), x2: X(END), y1: ROAD - v * U, y2: ROAD - v * U, class: 'grid' });
  const clip = svg.add('clipPath', { id: 'rope-clip' });
  clip.append(svg.add('rect', { x: X(-END), y: ROAD - (REACH + 0.4) * U, width: 2 * END * U, height: (REACH + 0.4) * U + 4 }));
  const inside = svg.group({ 'clip-path': 'url(#rope-clip)' });
  const vee = inside.add('path', { class: 'e bold' });
  const level = svg.add('line', { x1: X(-END), x2: X(END) + 14, class: 'd dashed bold' });
  svg.add('line', { x1: X(-END), x2: X(END), y1: ROAD, y2: ROAD, class: 'axis' });
  const sides = [0, 1].map(() => inside.add('line', { y2: ROAD, class: 'd dashed' }));
  const piece = inside.add('line', { y1: ROAD, y2: ROAD, class: 'd heavy', style: 'stroke-width:9;stroke-opacity:.45' });
  for (let v = -END; v <= END; v++) svg.add('text', { x: X(v), y: ROAD + 27, class: 'middle' }, say(v));
  const swing = inside.add('path', { class: 'c dashed' }), rope = svg.add('line', { y1: ROAD, y2: ROAD, class: 'c heavy' }), upright = svg.add('line', { y1: ROAD, class: 'c heavy' });
  const length = svg.add('text', { class: 'c strong' });
  const stem = svg.add('line', { y1: ROAD, y2: ROAD + STEM, class: 'b heavy' });
  const grip = (color) => [svg.add('circle', { r: 14, class: `${color} halo` }), svg.add('circle', { r: 8, class: `${color} grip` })];
  const stake = grip('b'), high = grip('d'), walker = grip('a');
  const names = [svg.add('text', { y: ROAD + STEM + 5, class: 'b strong' }, 'stake'), svg.add('text', { x: X(END) + 14, class: 'd strong middle' })];

  stage.drawn(() => {
    const d = far();
    svg.set(vee, { d: `M${X(a - 14)} ${ROAD - 14 * U}L${X(a)} ${ROAD}L${X(a + 14)} ${ROAD - 14 * U}` });
    svg.set(level, { y1: ROAD - r * U, y2: ROAD - r * U });
    [a - r, a + r].forEach((v, i) => svg.set(sides[i], { x1: X(v), x2: X(v), y1: ROAD - r * U }));
    svg.set(piece, { x1: X(a - r), x2: X(a + r) });
    svg.set(rope, { x1: X(a), x2: X(x) });
    svg.set(upright, { x1: X(x), x2: X(x), y2: ROAD - d * U });
    svg.set(swing, { d: d ? `M${X(a)} ${ROAD}A${d * U} ${d * U} 0 0 ${x > a ? 1 : 0} ${X(x)} ${ROAD - d * U}` : '' });
    svg.show(length, d > 0);
    svg.set(length, { x: X(x) + (x > a ? 9 : -9), y: ROAD - d * U / 2 - 4, class: `c strong${x > a ? '' : ' end'}` }, d);
    svg.set(stem, { x1: X(a), x2: X(a) });
    for (const e of stake) svg.set(e, { cx: X(a), cy: ROAD + STEM });
    for (const e of high) svg.set(e, { cx: X(END) + 14, cy: ROAD - r * U });
    for (const e of walker) svg.set(e, { cx: X(x), cy: ROAD });
    svg.set(names[0], { x: X(a) + 21 });
    svg.set(names[1], { y: ROAD - r * U - 20 }, r);
  });
  const less = () => (a ? `x ${a < 0 ? '+' : '-'} \\b{${Math.abs(a)}}` : 'x');
  stage.numbers(() => `[a:x] = ${say(x)}, [b:stake] at ${say(a)}: [c:distance] ${far()} | [d:marked]: $\\left|${less()}\\right| \\le \\d{${r}}$`);
  // The walker stays within reach of the stake, so that the rope fits into the picture.
  const setX = (v) => { x = limit(limit(Math.round(v), -WALK, WALK), a - REACH, a + REACH); };
  const setA = (v) => { a = limit(Math.round(v), -4, 4); setX(x); };
  const setR = (v) => { r = limit(Math.round(v), 1, 5); };
  stage.handle({ at: () => [X(x), ROAD], to: (px) => setX((px - CX) / U), way: 'sideways', axes: [{ label: 'x on the road', min: -WALK, max: WALK, step: 1, get: () => x, set: setX }] });
  stage.handle({ at: () => [X(a), ROAD + STEM], to: (px) => setA((px - CX) / U), way: 'sideways', axes: [{ label: 'The stake', min: -4, max: 4, step: 1, get: () => a, set: setA }] });
  stage.handle({ at: () => [X(END) + 14, ROAD - r * U], to: (px, py) => setR((ROAD - py) / U), way: 'upright', axes: [{ label: 'The level: the longest distance', min: 1, max: 5, step: 1, get: () => r, set: setR }] });
  const go = (...v) => () => { [x, a, r] = v; stage.update(); };
  return {
    checks: { right: () => x - a === 3, left: () => x - a === -3, piece: () => a === -3 && r === 2 },
    solve: { right: go(5, 2, 3), left: go(-1, 2, 3), piece: go(-1, -3, 2) },
  };
});
