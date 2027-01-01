// One to four cylinders on one crankshaft, how strongly they turn it, and how evenly it runs. A finger walks along two turns of the crank.
visual('things-engine-cylinders', (stage) => {
  // Where each cylinder fires, in degrees of the crank. The engine as a whole is equally large in each case. RATIO: how far the gas is squeezed.
  const FIRE = [[0], [0, 360], [0, 480, 240], [0, 540, 180, 360]], RATIO = 9, N = 360, D = 720 / N;
  let count = 1, at = 30, mass = 1;
  const cos = (deg) => Math.cos(deg / 360 * TAU), sin = (deg) => Math.sin(deg / 360 * TAU);
  /** How far the piston is from the top, 0 to 1, for a rod of three times the crank. */
  const way = (v) => (1 - cos(v) + 3 - Math.sqrt(9 - sin(v) ** 2)) / 2;
  /** The pressure over that of the air outside. [v] counts from the spark. Burning lifts it 3.5 times over what squeezing gives. */
  function pressure(v) {
    v = ((v % 720) + 720) % 720;
    const room = (1 + way(v) * (RATIO - 1)) / RATIO, squeezed = room ** -1.3;
    return v < 180 ? squeezed * 3.5 * Math.min(1, 0.3 + v / 20) - 1 : v >= 540 ? squeezed - 1 : 0;
  }
  const torque = (v) => pressure(v) * (way(v + 0.5) - way(v - 0.5));
  const MEAN = Array.from({ length: N }, (_, k) => torque(k * D)).reduce((a, b) => a + b) / N;
  /** All cylinders together, as a multiple of the average. */
  const push = (v, n = count) => FIRE[n - 1].reduce((s, f) => s + torque(v - f), 0) / MEAN / n;
  /** The speed over two turns, in percent off the average: what is pushed beyond the average makes the wheel faster. */
  function speeds(n = count, m = mass) {
    let s = 0;
    const list = Array.from({ length: N + 1 }, (_, k) => (s += (push(k * D, n) - 1) * D)), mid = (Math.max(...list) + Math.min(...list)) / 2;
    return list.map((v) => (v - mid) * 0.055 / m);
  }
  const swing = (n = count, m = mass) => { const s = speeds(n, m); return Math.max(...s) - Math.min(...s); };

  const W = 360, H = 322, AXIS = 100, ARM = 17, svg = stage.svg(W, H, 'Pistons on a crankshaft with a flywheel, and two curves below: the push on the crank, and its speed');
  const X = (i) => 42 + i * 64, machine = svg.group(), L = 34, Q = 352, PX = (v) => L + v / 720 * (Q - L), ZERO = 220, UNIT = 4.6, MID = 284;
  const shaft = machine.add('path', { class: 'f', style: 'stroke-width:7;stroke-linejoin:round' });
  const sets = FIRE[3].map((_, i) => ({ gas: machine.add('rect', { x: X(i) - 20, y: 10, width: 40 }), wall: machine.add('path', { d: `M${X(i) - 21} 76V8H${X(i) + 21}V76`, class: 'f bold' }), rod: machine.add('path', { class: 'f', style: 'stroke-width:5' }), head: machine.add('rect', { x: X(i) - 19, width: 38, height: 17, rx: 2, class: 'f solid', style: 'stroke:var(--card)' }) }));
  const wheel = machine.add('rect', { rx: 3, class: 'd area bold' });
  svg.add('text', { x: Q, y: 147, class: 'c end' }, 'push on the crank, over two turns');
  svg.add('path', { d: `M${L} ${ZERO}H${Q}`, class: 'axis' });
  for (let k = 0; k <= 4; k++) svg.add('path', { d: `M${PX(k * 180)} 150V314`, class: 'grid' });
  svg.add('text', { x: L - 6, y: ZERO + 4, class: 'end' }, '0');
  const area = svg.add('path', { class: 'c area bold' });
  svg.add('path', { d: `M${L} ${ZERO - UNIT}H${Q}`, class: 'f dashed' });
  svg.add('text', { x: L, y: 256, class: 'd' }, 'speed');
  svg.add('path', { d: `M${L} ${MID}H${Q}`, class: 'f dashed' });
  const pace = svg.add('path', { class: 'd bold' }), line = svg.add('path', { class: 'e bold' }), dots = [svg.add('circle', { r: 4, class: 'd dot' })];
  const grip = [svg.add('circle', { r: 9, class: 'e grip' }), svg.add('circle', { r: 15, class: 'e halo' })];

  function draw() {
    const fire = FIRE[count - 1], shift = (4 - count) * 32;
    svg.set(machine.root, { transform: `translate(${shift} 0)` });
    let d = `M${X(0) - 34} ${AXIS}`;
    sets.forEach((s, i) => {
      for (const e of Object.values(s)) svg.show(e, i < count);
      if (i >= count) return;
      const v = (((at - fire[i]) % 720) + 720) % 720, y = AXIS - ARM * cos(v), top = 14 + way(v) * 2 * ARM, n = Math.floor(v / 180);
      d += `H${X(i) - 13}V${round(y, 1)}H${X(i) + 13}V${AXIS}`;
      svg.set(s.head, { y: top });
      svg.set(s.rod, { d: `M${X(i)} ${round(top + 10, 1)}V${round(y, 1)}` });
      svg.set(s.gas, { height: top - 10, class: `${['c', 'f', 'a', 'a'][n]} plain`, style: `fill:var(--c);fill-opacity:${[0.8, 0.25, 0.2, 0.55][n]}` });
    });
    const end = X(count - 1) + 34, half = 11 + mass * 2.2;
    svg.set(shaft, { d: `${d}H${end}` });
    svg.set(wheel, { x: end, y: AXIS - half, width: 7 + mass * 0.9, height: half * 2 });
    const k = Array.from({ length: N + 1 }, (_, j) => `${round(PX(j * D), 1)} ${round(ZERO - push(j * D) * UNIT, 1)}`);
    svg.set(area, { d: `M${L} ${ZERO}L${k.join('L')}L${Q} ${ZERO}Z` });
    const s = speeds(), y = (v) => round(MID - limit(v, -32, 32) * 0.9, 1);
    svg.set(pace, { d: `M${s.map((v, j) => `${round(PX(j * D), 1)} ${y(v)}`).join('L')}` });
    svg.set(line, { d: `M${PX(at)} 150V314` });
    svg.set(dots[0], { cx: PX(at), cy: y(s[Math.round(at / D)]) });
    for (const g of grip) svg.set(g, { cx: PX(at), cy: ZERO - push(at) * UNIT });
  }
  stage.drawn(draw);
  const goto = (v) => { at = limit(snap(v, 5), 0, 720); };
  stage.handle({
    at: () => [PX(at), ZERO - push(at) * UNIT], to: (x) => goto((x - L) / (Q - L) * 720), way: 'sideways',
    axes: [{ label: 'Turn of the crank', min: 0, max: 720, step: 5, get: () => at, set: goto, say: (v) => `${Math.round(v)}°, push ${say(push(v), 1)} times the average` }],
  });
  stage.numbers(() => `[c:push] ${say(push(at), 1)} × the average | [d:speed] swings by ${say(swing(), swing() < 10 ? 1 : 0)}%`);
  stage.stepper({ label: 'Cylinders', min: 1, max: 4, get: () => count, set: (v) => { count = v; } });
  stage.slider({ label: 'Mass of the flywheel', color: 'd', min: 1, max: 10, get: () => mass, set: (v) => { mass = v; }, say: (v) => `${v} ×` });
  const set = (n, v, m) => () => { [count, at, mass] = [n, v, m]; stage.update(); };
  return {
    checks: { back: () => count === 1 && push(at) < -3.1, four: () => count === 4, wheel: () => count === 1 && swing() < 5 },
    solve: { back: set(1, 690, 1), four: set(4, 690, 1), wheel: set(1, 690, 9) },
  };
});
