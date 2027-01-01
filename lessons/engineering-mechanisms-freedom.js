// Bars joined with pins, to be pulled at. Three bars hold, four move in one way, five need two fingers, and one set moves though the count says it can't.
visual('engineering-mechanisms-freedom', (stage) => {
  // Units of the drawing. The ground counts as a bar. Each set starts from the two cranks' angles, in degrees from the right, counterclockwise.
  const Y = 226, rad = (d) => d * TAU / 360;
  const sets = [
    { name: '3 bars', bars: 3, pins: 3 },
    { name: '4 bars', bars: 4, pins: 4 },
    { name: '5 bars', bars: 5, pins: 5 },
    { name: '3 cranks', bars: 5, pins: 6 },
  ];
  const A = [90, Y], D = [250, Y], END = [110, 115, 110]; // the cranks at the two rings
  let set = 0, one = 62, left = 75, right = 95, slant = 90, pull = null;
  const end = (p, l, d) => [p[0] + l * Math.cos(rad(d)), p[1] - l * Math.sin(rad(d))];
  /** The point at the distance r from p and s from q, on the upper side. */
  function meet(p, r, q, s) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (l * l + r * r - s * s) / (2 * l), h = Math.sqrt(Math.max(0, r * r - x * x)), [u, v] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return [[p[0] + u * x + v * h, p[1] + v * x - u * h], [p[0] + u * x - v * h, p[1] + v * x + u * h]].sort((a, b) => a[1] - b[1])[0];
  }
  const E5 = [80, Y], F5 = [280, Y], CRANK = 90, ROD = 128;
  /** The pins that move, for the chosen set: the handles first. */
  function pins() {
    if (set === 0) return [meet(A, 130, D, 140)];
    if (set === 1) { const b = end(A, 70, one); return [b, meet(b, 130, D, 110)]; }
    if (set === 2) { const b = end(E5, CRANK, left), d = end(F5, CRANK, right); return [b, d, meet(b, ROD, d, ROD)]; }
    return [80, 180, 280].map((x) => end([x, Y], 90, slant));
  }
  const GOAL = [meet(end(A, 70, END[0]), 130, D, 110), meet(end(E5, CRANK, END[1]), ROD, end(F5, CRANK, END[2]), ROD)];
  const freedom = () => 3 * (sets[set].bars - 1) - 2 * sets[set].pins;

  const svg = stage.svg(360, 268, 'Bars joined with pins at their ends, on a fixed ground');
  const base = svg.add('path', { class: 'f heavy' }), ways = svg.add('path', { class: 'f dashed' }), goal = svg.add('circle', { r: 13, class: 'd bold', style: 'fill:none' });
  const bars = Array.from({ length: 4 }, () => svg.add('path', { class: 'a', style: 'stroke-width:9;stroke-linecap:round' })), dots = Array.from({ length: 6 }, () => svg.add('circle', { r: 5, class: 'f dot' }));
  const grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]), arrow = svg.arrow('c heavy'), says = svg.add('text', { x: 180, y: 262, class: 'strong middle' });
  const show = (e, on, a) => { svg.show(e, on); if (on) svg.set(e, a); }, d = (...list) => list.map((p, i) => `${i ? 'L' : 'M'}${round(p[0], 1)} ${round(p[1], 1)}`).join('');

  function draw() {
    const p = pins(), feet = [[A, D], [A, D], [E5, F5], [[80, Y], [180, Y], [280, Y]]][set];
    const rows = [[[A, p[0]], [p[0], D]], [[A, p[0]], [p[0], p[1]], [p[1], D]], [[E5, p[0]], [p[0], p[2]], [p[2], p[1]], [p[1], F5]], [[feet[0], p[0]], [feet[1], p[1]], [feet[2], p[2]], [p[0], p[2]]]][set];
    svg.set(base, { d: `${d(feet[0], feet.at(-1))}${feet.map(([x]) => `M${x - 11} ${Y + 15}L${x} ${Y}L${x + 11} ${Y + 15}Z`).join('')}` });
    bars.forEach((b, i) => show(b, !!rows[i], rows[i] && { d: d(...rows[i]), class: set === 3 && i === 1 ? 'b' : 'a' }));
    const all = [...feet, ...p];
    dots.forEach((e, i) => show(e, !!all[i], all[i] && { cx: all[i][0], cy: all[i][1] }));
    const hold = [[p[0]], [p[0]], [p[0], p[1]], [p[2]]][set];
    grips.forEach((g, i) => g.forEach((e) => show(e, !!hold[i], hold[i] && { cx: hold[i][0], cy: hold[i][1] })));
    const target = { 1: GOAL[0], 2: GOAL[1] }[set];
    show(goal, !!target, target && { cx: target[0], cy: target[1] });
    svg.show(ways, set === 1);
    if (set === 1) { const list = []; for (let v = 20; v <= 160; v += 5) { const b = end(A, 70, v); list.push(meet(b, 130, D, 110)); } svg.set(ways, { d: d(...list) }); }
    arrow.show(false);
    if (set === 0 && pull) arrow.to(p[0][0], p[0][1], p[0][0] + pull[0], p[0][1] + pull[1]);
    svg.set(says, {}, ['It holds its shape', 'One pin moved, and all is set', 'Two pins to place', `Count says ${freedom()}, and it moves`][set]);
  }
  stage.drawn(draw);
  stage.numbers(() => `${sets[set].bars} bars with the ground, ${sets[set].pins} pins | $F = 3 \\cdot ${sets[set].bars - 1} - 2 \\cdot ${sets[set].pins} = ${freedom()}$`);
  const turn = (from, x, y) => { const v = Math.atan2(from[1] - y, x - from[0]) * 360 / TAU; return v < -90 ? v + 360 : v; };
  const setOne = (v) => { one = limit(Math.round(v), 20, 160); }, setSlant = (v) => { slant = limit(Math.round(v), 50, 130); };
  // The two cranks of the five bars stay where the middle pin can reach both, and a finger has room for each.
  const fine = (l, r) => { const b = end(E5, CRANK, l), e = end(F5, CRANK, r), w = Math.hypot(b[0] - e[0], b[1] - e[1]); return w <= 2 * ROD - 2 && w >= 120; };
  const setLeft = (v) => { const l = limit(Math.round(v), 30, 150); if (fine(l, right)) left = l; }, setRight = (v) => { const r = limit(Math.round(v), 30, 150); if (fine(left, r)) right = r; };
  const first = stage.handle({
    at: () => { const p = pins(); return p[set === 3 ? 2 : 0]; },
    to: (x, y) => {
      if (set === 0) { const [p] = pins(), l = Math.hypot(x - p[0], y - p[1]), k = l > 46 ? 46 / l : 1; pull = [(x - p[0]) * k, (y - p[1]) * k]; }
      if (set === 1) setOne(turn(A, x, y));
      if (set === 2) setLeft(turn(E5, x, y));
      if (set === 3) setSlant(turn([280, Y], x, y));
    },
    axes: [{ label: 'The pin to pull', min: 20, max: 160, step: 1, get: () => [90, one, left, slant][set], set: (v) => [() => {}, setOne, setLeft, setSlant][set](v), say: (v) => (set ? `crank at ${v}°` : 'it does not move') }],
  });
  const second = stage.handle({ at: () => (set === 2 ? pins()[1] : [300, 120]), to: (x, y) => setRight(turn(F5, x, y)), axes: [{ label: 'The second pin', min: 30, max: 150, step: 1, get: () => right, set: setRight, say: (v) => `crank at ${v}°` }] });
  const choose = (i) => { set = i; pull = null; second.show(i === 2); };
  choose(0);
  stage.choice({ label: 'Which bars', options: sets.map((s) => s.name), get: () => set, set: choose });
  stage.again.push(() => { if (pull && !stage.held) { pull = null; draw(); } }); // the arrow of a pull is gone when the finger is
  const near = (p, g, r) => Math.hypot(p[0] - g[0], p[1] - g[1]) <= r;
  return {
    checks: {
      four: () => !stage.held && set === 1 && near(pins()[1], GOAL[0], 7),
      five: () => !stage.held && set === 2 && near(pins()[2], GOAL[1], 9),
      three: () => !stage.held && set === 3 && Math.abs(slant - 90) >= 20,
    },
    solve: {
      four: () => { choose(1); one = END[0]; stage.update(); },
      five: () => { choose(2); [, left, right] = END; stage.update(); },
      three: () => { choose(3); slant = 60; stage.update(); },
    },
  };
});
