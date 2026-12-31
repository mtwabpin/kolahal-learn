// Newton's third law: two carts squeeze a spring between them. It pushes both with the same force, and the lighter one gets faster.
visual('physics-push-apart', (stage) => {
  const STIFF = 20, MOST = 0.4, REST = 0.6; // N/m, and in m: the most it is squeezed, and its length
  const mass = [2, 2];
  let squeezed = 0.2, away = false, t = 0;
  /** The way to a wall, in m: the less the spring is squeezed, the nearer to it a cart starts. */
  const room = () => 1 + squeezed / 2;

  // The two of them seen from one another: a swing of the spring until it is slack, then an even speed. Then each gets its share.
  const together = () => mass[0] + mass[1];
  const swing = () => Math.sqrt(STIFF * together() / (mass[0] * mass[1])), slack = () => Math.PI / 2 / swing();
  const apart = (s) => (s < slack() ? squeezed * (1 - Math.cos(swing() * s)) : squeezed * (1 + swing() * (s - slack())));
  const gone = (i) => (away ? apart(t) * mass[1 - i] / together() : 0);
  const speed = (i) => squeezed * swing() * mass[1 - i] / together();
  const force = () => STIFF * (away ? Math.max(0, squeezed - apart(t)) : squeezed);
  /** When the first of them is at its wall. */
  const end = () => slack() + (room() * together() / Math.max(...mass) / squeezed - 1) / swing();
  const ended = () => away && t >= end() - 1e-9;

  const W = 360, H = 206, M = 100, WIDE = 40, FLOOR = 122, MID = W / 2;
  const svg = stage.svg(W, H, 'Two carts with a spring squeezed between them, and an arrow for the force on each');
  svg.add('line', { x1: 2, x2: W - 2, y1: FLOOR, y2: FLOOR, class: 'axis' });
  for (const x of [7, W - 7]) svg.add('line', { x1: x, x2: x, y1: 30, y2: FLOOR, class: 'f heavy' });
  const spring = svg.add('path', { class: 'f bold' });
  const carts = [0, 1].map((i) => {
    const color = 'bd'[i], g = svg.group();
    return { color, g, load: g.group(), wheels: [10, WIDE - 10].map((x) => g.add('circle', { cx: x, cy: FLOOR - 7, r: 6, class: 'f dot' })),
      halo: g.add('circle', { cx: WIDE / 2, cy: FLOOR - 24, r: 14, class: 'a halo' }), grip: g.add('circle', { cx: WIDE / 2, cy: FLOOR - 24, r: 8, class: 'a grip' }),
      push: svg.add('path', { class: 'a heavy' }), way: svg.add('path', { class: `${color} bold` }), first: svg.add('text', { class: 'strong middle' }), second: svg.add('text', { class: 'middle' }) };
  });
  /** The left edge of a cart. */
  const edge = (i) => { const from = (REST - squeezed) / 2 * M; return i ? MID + from + gone(1) * M : MID - from - WIDE - gone(0) * M; };
  const arrow = (x, y, to) => {
    const l = Math.abs(to - x), h = Math.min(10, l * 0.6), s = Math.sign(to - x);
    return l < 1 ? '' : `M${x} ${y}H${to}M${to - s * h} ${y - h * 0.6}L${to} ${y}L${to - s * h} ${y + h * 0.6}`;
  };
  let grips = [];

  function draw() {
    const F = force();
    carts.forEach((c, i) => {
      const x = edge(i), out = i ? 1 : -1, middle = x + WIDE / 2, start = middle - out * gone(i) * M;
      svg.set(c.g.root, { transform: `translate(${round(x)} 0)` });
      c.load.clear();
      // A flat cart of 1 kg, and a block for each more.
      for (let k = 0; k < mass[i]; k++) c.load.add('rect', { x: 1, y: FLOOR - (k ? 36 + k * 16 : 36), width: WIDE - 2, height: k ? 15 : 24, rx: 4, class: `${c.color} area` });
      for (const e of [c.grip, c.halo]) svg.show(e, !away);
      // The force starts where the spring touches the cart.
      const from = i ? x : x + WIDE;
      svg.set(c.push, { d: arrow(from, FLOOR + 18, from + out * F * 12) });
      svg.set(c.way, { d: away && F === 0 ? `M${start} ${FLOOR + 18}H${middle}M${start} ${FLOOR + 12}v12M${middle} ${FLOOR + 12}v12` : '' });
      const at = away && F === 0 ? limit((start + middle) / 2, 42, W - 42) : limit(from + out * Math.max(F * 6, 24), 30, W - 30);
      svg.set(c.first, { x: at, y: FLOOR + 44, class: `${away && F === 0 ? c.color : 'a'} strong middle` }, away && F === 0 ? `${is(speed(i), 1).replace('= ', '')} m/s` : `${say(F, 1)} N`);
      svg.set(c.second, { x: at, y: FLOOR + 64 }, away && F === 0 ? `${is(gone(i)).replace('= ', '')} m` : '');
    });
    // The spring stays between them until it is slack, then with the left cart.
    const from = edge(0) + WIDE, to = Math.min(edge(1), from + REST * M), y = FLOOR - 24;
    let d = `M${from} ${y}`;
    for (let k = 1; k < 12; k++) d += `L${round(from + (to - from) * k / 12)} ${y + (k % 2 ? -9 : 9)}`;
    svg.set(spring, { d: `${d}L${round(to)} ${y}` });
    grips.forEach((g) => g.show(!away));
  }
  const motion = stage.motion((s) => {
    t = Math.min(t + s / 2, end());
    if (ended()) motion.rest();
    stage.update();
  }, { go: false });
  const back = () => { motion.rest(); [away, t] = [false, 0]; };
  function release() {
    [away, t] = [true, 0];
    if (stage.calm) t = end(); else motion.go();
  }
  stage.drawn(draw);
  const squeeze = (m) => { squeezed = snap(limit(m, 0.05, MOST), 0.05); };
  grips = [0, 1].map((i) => stage.handle({
    at: () => [edge(i) + WIDE / 2, FLOOR - 24], way: 'sideways',
    to: (x) => squeeze(REST - (i ? x - WIDE / 2 - MID : MID - x - WIDE / 2) * 2 / M),
    axes: [{ label: `Squeeze the spring with the ${i ? 'right' : 'left'} cart`, min: 0.05, max: MOST, step: 0.05, get: () => squeezed, set: squeeze, say: () => `${say(force())} N on each` }],
  }));
  ['Left cart', 'Right cart'].forEach((label, i) => stage.stepper({ label, color: 'bd'[i], min: 1, max: 4, get: () => mass[i], set: (n) => { mass[i] = n; back(); }, say: (n) => `${n} kg` }));
  stage.buttons([[() => (away ? 'Put them back' : 'Let go'), () => (away ? back() : release())]]);
  const set = (left, right) => () => { [mass[0], mass[1], squeezed] = [left, right, MOST]; release(); motion.rest(); t = end(); stage.update(); };
  return {
    checks: {
      same: () => ended() && mass[0] === mass[1] && squeezed === MOST,
      twice: () => ended() && mass[0] === 2 * mass[1],
      quarter: () => ended() && Math.max(...mass) === 4 * Math.min(...mass),
    },
    solve: { same: set(2, 2), twice: set(4, 2), quarter: set(1, 4) },
  };
});
