// A model boat crosses a stream. Each second it makes its own step a, and the water carries it by b: together a + b.
// After t seconds it is at t times (a + b). Pull both arrows, and send it off.
visual('math-vector-boat', (stage) => {
  const U = 27, WIDE = 8, START = 94, BANK = 258, FAR = BANK - WIDE * U, FLAG = 4, LAST = 9;
  let a = [0, 2], b = 2, t = 0;
  const sum = () => [a[0] + b, a[1]];
  /** When it is at the other bank, or carried out of the picture. */
  const end = () => Math.min(WIDE / a[1], sum()[0] > 0 ? LAST / sum()[0] : Infinity);
  const across = () => t * a[1] > WIDE - 1e-6;
  const X = (x) => START + x * U, Y = (y) => BANK - y * U;

  const svg = stage.svg(360, 292, 'A stream seen from above, with a boat, its own velocity, the velocity of the water and their sum');
  svg.add('rect', { x: 0, y: FAR, width: 360, height: BANK - FAR, class: 'plain', style: 'fill:color-mix(in srgb, var(--info) 9%, var(--card))' });
  for (let x = -3; x <= LAST; x++) svg.add('line', { x1: X(x), x2: X(x), y1: FAR, y2: BANK, class: 'grid' });
  for (let y = 1; y < WIDE; y++) svg.add('line', { x1: 0, x2: 360, y1: Y(y), y2: Y(y), class: 'grid' });
  for (const y of [0, BANK]) svg.add('rect', { x: 0, y, width: 360, height: y ? 292 - BANK : FAR, class: 'f area plain' });
  for (const x of [0, FLAG, 8]) {
    svg.add('line', { x1: X(x), x2: X(x), y1: FAR - 6, y2: FAR, class: 'axis' });
    if (x !== FLAG) svg.add('text', { x: X(x), y: 15, class: 'middle' }, `${x} m`);
  }
  svg.add('path', { d: `M${X(FLAG)} ${FAR}V5L${X(FLAG) + 15} 11L${X(FLAG)} 17`, class: 'c solid', style: 'stroke-width:2' });
  svg.add('text', { x: X(FLAG) + 20, y: 15, class: 'c' }, '4 m');
  // The way through still water can lead out of the picture.
  svg.root.style.overflow = 'hidden';
  const g = svg.group();

  function arrow(x1, y1, x2, y2, name) {
    const l = Math.hypot(x2 - x1, y2 - y1) || 1, [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l], [bx, by] = [x2 - ux * 13, y2 - uy * 13];
    g.add('line', { x1, y1, x2: bx, y2: by, class: `${name} bold` });
    g.add('path', { d: `M${x2} ${y2}L${bx - uy * 6} ${by + ux * 6}L${bx + uy * 6} ${by - ux * 6}Z`, class: `${name} solid plain` });
  }
  function draw() {
    g.clear();
    const [sx, sy] = sum(), at = [X(t * sx), Y(t * sy)];
    // The way of the boat: its own part first, then what the water adds.
    if (t > 0) {
      g.add('line', { x1: X(0), y1: Y(0), x2: X(t * a[0]), y2: Y(t * a[1]), class: 'a dashed' });
      g.add('line', { x1: X(t * a[0]), y1: Y(t * a[1]), x2: at[0], y2: at[1], class: 'b dashed' });
      g.add('line', { x1: X(0), y1: Y(0), x2: at[0], y2: at[1], class: 'd', style: 'stroke-width:7;stroke-opacity:.3' });
    }
    for (const [x, y, name] of [[X(a[0]), Y(a[1]), 'a'], [X(sx), Y(sy), 'b']]) g.add('circle', { cx: x, cy: y, r: 14, class: `${name} area`, style: 'stroke-opacity:.5' });
    arrow(X(0), Y(0), X(sx), Y(sy), 'd');
    arrow(X(0), Y(0), X(a[0]), Y(a[1]), 'a');
    arrow(X(a[0]), Y(a[1]), X(sx), Y(sy), 'b');
    const la = Math.hypot(...a), ls = Math.hypot(sx, sy);
    g.add('text', { x: X(a[0] / 2) - a[1] / la * 14, y: Y(a[1] / 2) - a[0] / la * 14 + 5, class: 'a strong middle' }, 'a');
    g.add('text', { x: X(a[0] + b / 2), y: Y(a[1]) - 9, class: 'b strong middle' }, 'b');
    g.add('text', { x: X(sx * 0.6) + sy / ls * 13, y: Y(sy * 0.6) + Math.max(0, sx) / ls * 15 + 5, class: 'd strong' }, 'a + b');
    // It points where it steers, and goes where the sum goes.
    const turn = Math.atan2(a[0], a[1]) * 360 / TAU;
    g.add('path', { d: 'M0 -15C8 -7 8 4 6 12H-6C-8 4 -8 -7 0 -15Z', class: 'dot', transform: `translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) rotate(${turn.toFixed(1)})` });
  }
  stage.drawn(draw);
  const column = (color, x, y) => `\\${color}{\\matrix{${x} \\\\ ${y}}}`;
  stage.numbers(() => {
    const [sx, sy] = sum();
    return `$${column('a', ...a)} + ${column('b', b, 0)} = ${column('d', sx, sy)}$ m/s`;
  });
  stage.numbers(() => {
    const [sx, sy] = sum();
    return `After ${say(t, 1)} s: ${say(t * sx, 1)} m along, ${say(t * sy, 1)} m across`;
  });
  // New arrows are a new trip.
  const setA = (x, y) => { const v = [limit(Math.round(x), -3, 4), limit(Math.round(y), 1, 4)]; if (v[0] !== a[0] || v[1] !== a[1]) { a = v; t = 0; } };
  const setB = (x) => { const v = limit(Math.round(x), 2, 4); if (v !== b) { b = v; t = 0; } };
  stage.handle({
    at: () => [X(a[0]), Y(a[1])], to: (x, y) => setA((x - START) / U, (BANK - y) / U),
    axes: [
      { label: 'Boat, along the stream', min: -3, max: 4, step: 1, get: () => a[0], set: (v) => setA(v, a[1]) },
      { label: 'Boat, across the stream', min: 1, max: 4, step: 1, get: () => a[1], set: (v) => setA(a[0], v) },
    ],
  });
  stage.handle({
    at: () => [X(sum()[0]), Y(sum()[1])], way: 'sideways', to: (x) => setB((x - START) / U - a[0]),
    axes: [{ label: 'Current', min: 2, max: 4, step: 1, get: () => b, set: setB }],
  });
  const motion = stage.motion((s) => { t = Math.min(end(), t + s * 1.6); if (t >= end()) motion.rest(); stage.update(); }, { go: false });
  stage.slider({ label: 'Time', letter: 't', color: 'd', min: 0, max: 8, step: 0.25, get: () => t, set: (v) => { motion.rest(); t = Math.min(v, end()); }, say: (v) => `${say(v, 1)} s` });
  stage.buttons([['Send it off', () => { if (stage.calm) t = end(); else { if (t >= end()) t = 0; motion.go(); } }]]);
  const go = (v, w) => () => { motion.rest(); [a, b] = [v, w]; t = end(); stage.update(); };
  return {
    checks: { cross: () => across(), straight: () => across() && sum()[0] === 0, flag: () => across() && Math.abs(t * sum()[0] - FLAG) < 1e-6 },
    solve: { cross: go([0, 2], 2), straight: go([-2, 2], 2), flag: go([-1, 2], 2) },
  };
});
