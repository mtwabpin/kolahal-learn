// Friction: a rope pulls at a crate. Friction grows with the pull up to a limit, then the crate slides and friction is smaller.
visual('physics-crate-friction', (stage) => {
  // Friction for each newton that presses the crate down: the most before it slides, and while it slides.
  const GROUNDS = [['Tiles', 0.3, 0.2], ['Wood', 0.5, 0.3], ['Rubber', 0.8, 0.6]], MOST = 180, WALK = 4;
  let ground = 1, crates = 1, pull = 20, slides = false, speed = 0, far = 0;
  const kilos = () => crates * 10, weight = () => kilos() * 10;
  const holds = () => round(GROUNDS[ground][1] * weight()), sliding = () => round(GROUNDS[ground][2] * weight());
  const friction = () => (slides ? sliding() : pull);

  const W = 360, H = 224, LEFT = 150, WIDE = 78, RIGHT = LEFT + WIDE, FLOOR = 158, N = 0.56;
  const svg = stage.svg(W, H, 'A crate on the ground. A rope pulls it to the right, friction pulls it to the left');
  const floor = svg.add('rect', { x: 1, y: FLOOR, width: W - 2, height: 16, rx: 4 }), marks = svg.add('path', { class: 'axis' });
  const crate = (y, h) => {
    const g = svg.group();
    g.add('rect', { x: LEFT, y, width: WIDE, height: h, rx: 4, class: 'b area' });
    g.add('path', { d: `M${LEFT + 9} ${y + 9}H${RIGHT - 9}M${LEFT + 9} ${y + h - 9}H${RIGHT - 9}`, class: 'b' });
    g.add('text', { x: LEFT + WIDE / 2, y: y + h / 2 + 5, class: 'b strong middle' }, '10 kg');
    return g;
  };
  crate(FLOOR - 58, 57);
  const second = crate(FLOOR - 116, 57), state = svg.add('text', { x: LEFT + WIDE / 2, class: 'strong middle' });
  const most = svg.add('line', { y1: 96, y2: FLOOR, class: 'c dashed' }), mostText = svg.add('text', { y: 88, class: 'c end' });
  const less = svg.add('line', { y1: FLOOR - 24, y2: FLOOR + 26, class: 'c dashed' }), lessText = svg.add('text', { y: FLOOR + 42, class: 'c middle' });
  const rubs = svg.add('path', { class: 'c heavy' }), rubsText = svg.add('text', { y: FLOOR - 4, class: 'c strong end' });
  const rope = svg.add('path', { class: 'a heavy' }), ropeText = svg.add('text', { x: RIGHT + 8, y: FLOOR - 50, class: 'a strong' });
  const grip = svg.add('circle', { cy: FLOOR - 30, r: 8, class: 'a grip' }), halo = svg.add('circle', { cy: FLOOR - 30, r: 14, class: 'a halo' });
  const hand = () => RIGHT + 14 + pull * N;

  function draw() {
    svg.show(second, crates > 1);
    svg.set(state, { y: FLOOR - 58 * crates - 10 }, slides ? 'slides' : 'holds still');
    svg.set(floor, { class: `${'fbf'[ground]} area plain`, style: `fill-opacity:${[0.2, 0.35, 0.6][ground]}` });
    // The crate stays in the picture and the ground goes by: 30 units for a meter.
    const step = [30, 60, 12][ground];
    let d = '';
    for (let x = step - far * 30 % step; x < W - 4; x += step) if (x > 4) d += ground === 2 ? `M${round(x)} ${FLOOR + 6}v4` : `M${round(x)} ${FLOOR + 1}v14`;
    svg.set(marks, { d });
    const at = LEFT - holds() * N, low = LEFT - sliding() * N;
    svg.set(most, { x1: at, x2: at });
    svg.set(mostText, { x: limit(at + 34, 84, LEFT - 8) }, `at most ${say(holds())} N`);
    svg.set(less, { x1: low, x2: low });
    svg.set(lessText, { x: limit(low, 50, W) }, `sliding: ${say(sliding())} N`);
    const f = friction(), l = f * N, h = Math.min(10, l * 0.6), y = FLOOR - 8;
    svg.set(rubs, { d: l < 1 ? '' : `M${LEFT} ${y}h${-l}M${LEFT - l + h} ${y - h * 0.6}l${-h} ${h * 0.6}l${h} ${h * 0.6}` });
    // Beyond the dashed lines, so that they don't cross it.
    svg.set(rubsText, { x: at - 8 }, `${say(f)} N`);
    svg.set(rope, { d: `M${RIGHT} ${FLOOR - 30}H${hand()}` });
    svg.set(ropeText, {}, `${say(pull)} N`);
    for (const e of [grip, halo]) svg.set(e, { cx: hand() });
  }
  // How long it has gone on without a change: after a while the picture rests, though the crate would slide on.
  let since = 0;
  const motion = stage.motion((s) => {
    since += s;
    speed = Math.min(WALK, speed + (pull - sliding()) / kilos() * s);
    if (speed <= 0) [slides, speed] = [false, 0];
    far += speed * s;
    if (!slides || (since > 8 && pull >= sliding())) motion.rest();
    stage.update();
  }, { go: false, held: false });
  function look() {
    since = 0;
    if (pull > holds()) slides = true;
    // Without animations it stops at once when the pull is too small.
    if (stage.calm && pull < sliding()) slides = false;
    if (slides && !stage.calm) motion.go();
  }
  const pulled = (n) => { n = limit(snap(n, 5), 0, MOST); if (n !== pull) { pull = n; look(); } };
  const other = () => { [slides, speed] = [false, 0]; motion.rest(); look(); };
  stage.drawn(draw);
  stage.numbers(() => `[c:Friction] ${say(friction())} N | Weight ${say(weight())} N`);
  stage.handle({
    at: () => [hand(), FLOOR - 30], way: 'sideways', to: (x) => pulled((x - RIGHT - 14) / N),
    axes: [{ label: 'Pull', min: 0, max: MOST, step: 5, get: () => pull, set: pulled, say: (n) => `${say(n)} N` }],
  });
  stage.choice({ label: 'Ground', options: GROUNDS.map(([name]) => name), get: () => ground, set: (i) => { ground = i; other(); } });
  stage.stepper({ label: 'Crates', color: 'b', min: 1, max: 2, get: () => crates, set: (n) => { crates = n; other(); } });
  const set = (on, many, ...pulls) => () => { [ground, crates] = [on, many]; other(); pulls.forEach(pulled); stage.update(); };
  return {
    checks: {
      slides: () => slides && ground === 1 && crates === 1,
      keep: () => slides && pull >= sliding() && pull < holds(),
      holds: () => !slides && pull >= 150,
    },
    solve: { slides: set(1, 1, 0, 55), keep: set(1, 1, 0, 55, 35), holds: set(2, 2, 0, 150) },
  };
});
