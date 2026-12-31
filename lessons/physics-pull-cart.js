// Force, mass and acceleration: a finger pulls a cart by a rope, and below it the speed is drawn as it grows.
visual('physics-pull-cart', (stage) => {
  const LAST = 5, MOST = 8, has = { force: 2, blocks: 0 };
  const mass = () => 2 + 2 * has.blocks, acceleration = () => has.force / mass();
  // The run: its time, its speed and how far it went, with the speed at each moment. before is the run before it.
  let t = LAST, v = LAST, far = 0, trail = [[0, 0], [LAST, LAST]], before = [];

  const W = 360, H = 284, FLOOR = 86, HOOK = 126, N = 25;
  const svg = stage.svg(W, H, 'A cart pulled to the right by a rope, and below it a curve of its speed over time');
  svg.add('line', { x1: 4, x2: W - 4, y1: FLOOR, y2: FLOOR, class: 'axis' });
  const ground = svg.add('path', { class: 'axis' });
  const blocks = [0, 1, 2].map((i) => svg.add('rect', { x: 33 + i * 29, y: 12, width: 27, height: 30, rx: 4, class: 'b area' }));
  svg.add('rect', { x: 28, y: 43, width: 96, height: 26, rx: 6, class: 'b solid' });
  const weight = svg.add('text', { x: 76, y: 61, class: 'middle on' });
  const wheels = [50, 102].map((x) => [x, svg.add('circle', { cx: x, cy: FLOOR - 11, r: 10, class: 'f dot' }), svg.add('path', { style: 'stroke:var(--card);stroke-width:2' })]);
  const rope = svg.add('path', { class: 'a heavy' }), pull = svg.add('text', { x: HOOK + 8, y: 36, class: 'a strong' });
  const grip = svg.add('circle', { cy: 56, r: 8, class: 'a grip' }), halo = svg.add('circle', { cy: 56, r: 14, class: 'a halo' });
  const plot = stage.plot({ svg, x: [0, LAST], y: [0, 20], box: [30, 116, 348, 260], xStep: 1, xName: 'time in s', yName: 'speed in m/s' });
  const old = plot.points([], 'f bold dashed'), now = plot.points(trail, 'e heavy'), dot = plot.inside.add('circle', { r: 6, class: 'e dot' });
  const hand = () => HOOK + 12 + has.force * N;

  function draw() {
    blocks.forEach((b, i) => svg.show(b, i < has.blocks));
    svg.set(weight, {}, `${mass()} kg`);
    const x = hand();
    svg.set(rope, { d: `M${HOOK} 56H${x}` });
    svg.set(pull, {}, `F = ${say(has.force)} N`);
    for (const e of [grip, halo]) svg.set(e, { cx: x });
    // The cart stays in the picture, and the ground goes by: 20 units for a meter, a mark each 2 m.
    let d = '';
    for (let g = 44 - far * 20 % 40; g < W - 4; g += 40) d += `M${g} ${FLOOR + 1}l-6 8`;
    svg.set(ground, { d });
    for (const [wx, , spoke] of wheels) {
      const a = far * 2, c = 7 * Math.cos(a), s = 7 * Math.sin(a);
      svg.set(spoke, { d: `M${wx - c} ${FLOOR - 11 - s}L${wx + c} ${FLOOR - 11 + s}` });
    }
    old.redo(before);
    now.redo(trail);
    svg.set(dot, { cx: plot.X(t), cy: plot.Y(v) });
  }
  const motion = stage.motion((s) => {
    s = Math.min(s, LAST - t);
    t += s;
    far += v * s + acceleration() * s * s / 2;
    v += acceleration() * s;
    trail.push([t, v]);
    if (t >= LAST - 1e-9) motion.rest();
    stage.update();
  }, { go: false, held: false });
  /** From rest, with the pull and the load as they are. */
  function start() {
    if (t > 1) before = trail;
    [t, v, far, trail] = [0, 0, 0, [[0, 0]]];
    if (stage.calm) finish(); else motion.go();
  }
  function finish() {
    motion.rest();
    [t, v] = [LAST, acceleration() * LAST];
    trail = [[0, 0], [t, v]];
  }
  function pulled(force) {
    force = limit(Math.round(force), 0, MOST);
    if (force === has.force) return;
    has.force = force;
    // While it rolls, the pull changes under way and the curve bends.
    if (!motion.on) start();
  }
  stage.drawn(draw);
  stage.numbers(() => `Speed: ${say(v, 1)} m/s | Grows by **${say(acceleration())} m/s** each second`);
  stage.handle({
    at: () => [hand(), 56], way: 'sideways', to: (x) => pulled((x - HOOK - 12) / N),
    axes: [{ label: 'Pull', min: 0, max: MOST, step: 1, get: () => has.force, set: pulled, say: (n) => `${say(n)} N` }],
  });
  stage.stepper({ label: 'Blocks of 2 kg', color: 'b', min: 0, max: 3, get: () => has.blocks, set: (n) => { has.blocks = n; start(); } });
  stage.buttons([['Again from rest', start]]);
  const set = (force, load) => () => { [has.force, has.blocks] = [force, load]; before = trail; finish(); stage.update(); };
  return {
    checks: {
      // Not on the way past it, while the finger still pulls.
      two: () => !stage.held && has.blocks === 0 && acceleration() === 2,
      loaded: () => !stage.held && has.blocks > 0 && acceleration() === 2,
      load: () => !stage.held && has.force === 6 && acceleration() === 1,
    },
    solve: { two: set(4, 0), loaded: set(8, 1), load: set(6, 2) },
  };
});
