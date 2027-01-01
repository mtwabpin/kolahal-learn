// A paper giraffe between a lamp and a wall: pulled toward the lamp, its shadow grows. The wall is turned to us on the right, so the same lines lead to it.
visual('primary-shadow-giraffe', (stage) => {
  // In steps from the lamp. The giraffe is 10 cm tall.
  const STEPS = 12, NEAR = 3, TALL = 10;
  let at = 8;
  const times = (k = at) => STEPS / k, shadow = () => TALL * times();

  const W = 360, H = 306, LAMP = 20, MID = 142, STEP = 18, WALL = LAMP + STEPS * STEP, CM = 6, TOP = 14, LOW = 270, FRONT = (WALL + 8 + W) / 2;
  const X = (k) => LAMP + k * STEP;
  const svg = stage.svg(W, H, 'A lamp on the left shines on a paper giraffe. Its shadow falls on a wall on the right');
  const light = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.25', d: `M${LAMP} ${MID}L${WALL} ${TOP}V${LOW}Z` }), dark = svg.add('path', { class: 'plain', style: 'fill:var(--card)' }), dim = svg.add('path', { class: 'f area plain' });
  const rays = [0, 1].map(() => svg.add('path', { class: 'b bold' }));
  svg.add('rect', { x: WALL + 4, y: TOP, width: W - WALL - 6, height: LOW - TOP, rx: 6, class: 'b area plain', style: 'fill-opacity:.3' });
  const cast = svg.add('path', { class: 'f solid plain' });
  svg.add('rect', { x: WALL - 2, y: TOP - 4, width: 6, height: LOW - TOP + 8, rx: 3, class: 'f solid plain' });
  // The steps on the floor.
  svg.add('line', { x1: LAMP, x2: WALL, y1: LOW + 10, y2: LOW + 10, class: 'axis' });
  for (let k = 0; k <= STEPS; k++) {
    svg.add('line', { x1: X(k), x2: X(k), y1: LOW + 6, y2: LOW + 14, class: 'axis' });
    if (k % 2 === 0) svg.add('text', { x: X(k), y: LOW + 30, class: 'middle' }, k);
  }
  svg.add('text', { x: WALL + 14, y: LOW + 30 }, 'steps');
  const down = svg.add('line', { y2: LOW + 10, class: 'a dashed' });
  // Around its middle, 40 tall.
  const GIRAFFE = [['M', -7, 20], ['L', -7, 5], ['Q', -7, 1, -3, 1], ['L', 1.5, 0], ['L', 3.6, -14], ['L', 3.2, -20], ['L', 5, -17.4], ['L', 6, -20], ['L', 6.6, -16.6], ['L', 9.6, -14.6], ['Q', 9.6, -12.4, 6.8, -12.6], ['L', 5.4, 2], ['Q', 5.6, 5, 5, 8], ['L', 5, 20], ['L', 2.6, 20], ['L', 2, 9.5], ['L', -4, 9.5], ['L', -4.6, 20], ['Z']];
  const shape = (x, y, k) => GIRAFFE.map(([c, ...n]) => c + n.map((v, i) => round((i % 2 ? y : x) + v * k)).join(' ')).join('');
  const puppet = svg.add('path', { class: 'a solid', style: 'stroke:var(--card)' }), halo = svg.add('circle', { cy: MID, r: 36, class: 'a halo' });
  svg.add('circle', { cx: LAMP, cy: MID, r: 15, class: 'b area plain' });
  svg.add('circle', { cx: LAMP, cy: MID, r: 8, class: 'b solid plain' });

  function draw() {
    const half = TALL * CM / 2, far = half * times(), x = X(at);
    svg.set(dark, { d: `M${x} ${MID - half}L${WALL} ${MID - far}V${MID + far}L${x} ${MID + half}Z` });
    svg.set(dim, { d: dark.getAttribute('d') });
    rays.forEach((e, i) => svg.set(e, { d: `M${LAMP} ${MID}L${WALL} ${MID + (i ? far : -far)}` }));
    svg.set(cast, { d: shape(FRONT - 2 * times(), MID, 1.5 * times()) });
    svg.set(puppet, { d: shape(x - 2, MID, 1.5) });
    svg.set(halo, { cx: x });
    svg.set(down, { x1: x, x2: x, y1: MID + 38 });
  }
  stage.drawn(draw);
  stage.numbers(() => `From the lamp: **${at} steps** | Shadow: **${exact(shadow(), 0) ? '' : '≈ '}${Math.round(shadow())} cm** tall`);
  const put = (k) => { at = limit(Math.round(k), NEAR, STEPS); };
  stage.handle({
    at: () => [X(at), MID], way: 'sideways', to: (x) => put((x - LAMP) / STEP),
    axes: [{ label: 'Steps from the lamp to the giraffe', min: NEAR, max: STEPS, step: 1, get: () => at, set: put, say: (n) => `${n} steps` }],
  });
  const solve = (k) => () => { put(k); stage.update(); };
  return { checks: { near: () => at <= 4, twice: () => !stage.held && at === 6, small: () => at === STEPS }, solve: { near: solve(3), twice: solve(6), small: solve(STEPS) } };
});
