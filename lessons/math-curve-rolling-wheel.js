// A point moved by two rules: a pen on a rolling wheel. Its shadow on the lower line goes by one rule, its shadow on the left line by the other.
visual('math-curve-rolling-wheel', (stage) => {
  const W = 360, H = 266, U = 38, X0 = 54, GROUND = 148, WALL = 15, BELOW = 190, SCALE = 238, LAST = 1.125 * TAU; // the wheel's radius is 1, which is U
  let t = TAU / 8, d = 1; // how far the wheel has turned, and how far the pen is from its middle
  const at = (s = t) => [s - d * Math.sin(s), 1 - d * Math.cos(s)], sideways = (s = t) => 1 - d * Math.cos(s);
  const see = ([x, y]) => [X0 + U * x, GROUND - U * y];

  const svg = stage.svg(W, H, 'A wheel on the ground with a pen on it, and the line that the pen draws');
  svg.add('path', { d: `M${WALL} 34V${GROUND + 24}`, class: 'b' });
  svg.add('path', { d: `M34 ${BELOW}H${W - 4}`, class: 'a' });
  svg.add('text', { x: WALL + 9, y: 40, class: 'b strong' }, 'y');
  svg.add('text', { x: W - 14, y: BELOW - 9, class: 'a strong middle' }, 'x');
  svg.add('path', { d: `M34 ${GROUND}H${W}`, class: 'axis' });
  const wheel = svg.group(), way = svg.add('path', { class: 'e dashed bold' }), drawn = svg.add('path', { class: 'e heavy' });
  const rim = wheel.add('circle', { cy: GROUND - U, r: U, class: 'f area', style: 'fill-opacity:.14' }), hub = wheel.add('circle', { cy: GROUND - U, r: 3, class: 'f solid' });
  const spokes = [0, 1, 2, 3].map((k) => wheel.add('path', { class: k ? 'grid' : 'f bold' }));
  const down = svg.add('path', { class: 'a dashed' }), across = svg.add('path', { class: 'b dashed' });
  const shadows = [svg.add('circle', { r: 6, cy: BELOW, class: 'a dot' }), svg.add('circle', { r: 6, cx: WALL, class: 'b dot' })];
  const speed = svg.arrow('a heavy');
  // The scale of turns, under the wheel.
  svg.add('path', { d: `M${X0} ${SCALE}H${X0 + U * LAST}`, class: 'f' });
  for (const [k, name] of [[0, '0'], [0.5, 'half a turn'], [1, '1 turn']]) {
    svg.add('path', { d: `M${X0 + U * TAU * k} ${SCALE - 5}v10`, class: 'f' });
    svg.add('text', { x: X0 + U * TAU * k, y: SCALE + 24, class: 'middle' }, name);
  }
  const grips = ['f', 'e'].map((color) => [svg.add('circle', { r: 14, class: `${color} halo` }), svg.add('circle', { r: 8, class: `${color} grip` })]);

  /** The way of the pen, from the start to [end], as one path of about 30 smooth pieces. */
  function curve(end) {
    const n = Math.max(1, Math.round(end / (TAU / 28))), h = end / n, p = (v) => see(v).map((w) => w.toFixed(1)).join(' ');
    let path = `M${p(at(0))}`;
    for (let k = 0; k < n; k++) {
      const [a, b] = [k * h, (k + 1) * h], [ax, ay] = at(a), [bx, by] = at(b);
      path += `C${p([ax + sideways(a) * h / 3, ay + d * Math.sin(a) * h / 3])} ${p([bx - sideways(b) * h / 3, by - d * Math.sin(b) * h / 3])} ${p([bx, by])}`;
    }
    return path;
  }
  function draw() {
    const [px, py] = see(at()), cx = X0 + U * t;
    for (const e of [rim, hub]) svg.set(e, { cx });
    spokes.forEach((e, k) => { const a = t + k * TAU / 4, l = k ? 1 : Math.max(1, d); svg.set(e, { d: `M${cx} ${GROUND - U}l${(-U * l * Math.sin(a)).toFixed(1)} ${(U * l * Math.cos(a)).toFixed(1)}` }); });
    svg.set(way, { d: curve(LAST) });
    svg.set(drawn, { d: curve(Math.max(t, 0.001)) });
    svg.set(down, { d: `M${px} ${py}V${BELOW}` });
    svg.set(across, { d: `M${px} ${py}H${WALL}` });
    svg.set(shadows[0], { cx: px });
    svg.set(shadows[1], { cy: py });
    // How fast the lower shadow goes: longer to the right is faster, to the left is backward.
    speed.to(px, BELOW + 14, px + 26 * sideways(), BELOW + 14, 9);
    grips[0].forEach((e) => svg.set(e, { cx, cy: SCALE }));
    grips[1].forEach((e) => svg.set(e, { cx: px, cy: py }));
  }
  stage.drawn(draw);
  stage.numbers(() => { const v = round(sideways()); return `turned by ${say(t / TAU * 360, 0)}° | pen at ${say(d)} radius | sideways: ${v < 0 ? '[c:backward]' : v === 0 ? 'at rest' : '[a:forward]'}`; });
  const STEP = TAU / 48;
  const roll = (v) => { t = limit(Math.round(v / STEP), 0, LAST / STEP) * STEP; }, move = (v) => { d = limit(snap(v, 0.1), 0, 1.5); };
  stage.handle({
    at: () => [X0 + U * t, SCALE], way: 'sideways', to: (x) => roll((x - X0) / U),
    axes: [{ label: 'Turns of the wheel', min: 0, max: LAST / TAU, step: 1 / 48, get: () => t / TAU, set: (v) => roll(v * TAU) }],
  });
  stage.handle({
    at: () => see(at()), to: (x, y) => move((-(x - X0 - U * t) * Math.sin(t) + (y - GROUND + U) * Math.cos(t)) / U),
    axes: [{ label: 'How far the pen is from the middle, in radii', min: 0, max: 1.5, step: 0.1, get: () => d, set: move }],
  });
  const go = (turns, far) => () => { roll(turns * TAU); move(far); stage.update(); };
  return {
    checks: { arch: () => d === 1 && t > TAU - 0.01, line: () => d === 0, back: () => sideways() < -0.1 },
    solve: { arch: go(1, 1), line: go(1, 0), back: go(1, 1.5) },
  };
});
