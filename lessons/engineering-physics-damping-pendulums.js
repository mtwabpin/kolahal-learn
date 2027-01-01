// Two equal pendulums joined by a weak spring. Each ball is pulled to where it starts: the energy wanders from one to the other, or it doesn't.
visual('engineering-physics-damping-pendulums', (stage) => {
  // The two normal modes: both together, and against each other, in hertz. Their difference gives one beat in 10 s.
  const SAME = 0.5, AGAINST = 0.6, END = 20, MOST = 10;
  const start = [4, 0], found = new Set();
  let t = 0, going = false;
  /** Where ball i is, in cm: the sum of the two modes, each at its own frequency. */
  function at(i, s = t) {
    const p = (start[0] + start[1]) / 2, q = (start[0] - start[1]) / 2;
    return p * Math.cos(TAU * SAME * s) + (i ? -1 : 1) * q * Math.cos(TAU * AGAINST * s);
  }
  /** The energy of ball i as a part of 10 cm pulled: the square of how wide it swings at this time. */
  function energy(i) {
    const p = (start[0] + start[1]) / 2, q = (start[0] - start[1]) / 2;
    return (p * p + q * q + (i ? -2 : 2) * p * q * Math.cos(TAU * (AGAINST - SAME) * t)) / MOST ** 2;
  }

  const W = 360, H = 312, PX = [112, 248], TOP = 14, LONG = 124, CM = 4, JOIN = 0.62, NAMES = ['A', 'B'], COLORS = ['a', 'b'];
  const svg = stage.svg(W, H, 'Two pendulums with a spring between them, a bar for the energy of each, and below how each swings over time');
  svg.add('path', { d: `M60 ${TOP}H300`, class: 'f heavy' });
  const spring = svg.add('path', { class: 'f' });
  const rods = COLORS.map(() => svg.add('line', { class: 'f bold' }));
  const balls = COLORS.map((c) => [svg.add('circle', { r: 11, class: `${c} grip` }), svg.add('circle', { r: 17, class: `${c} halo` })]);
  const names = NAMES.map((n) => svg.add('text', { class: 'on middle' }, n));
  const tanks = COLORS.map((c, i) => {
    const x = i ? 326 : 14;
    svg.add('rect', { x, y: 34, width: 20, height: 100, rx: 4, class: `${c}` });
    svg.add('text', { x: i ? W : 0, y: 24, class: i ? 'end' : '' }, 'energy');
    return svg.add('rect', { x, width: 20, rx: 4, class: `${c} area plain` });
  });
  const X = (s) => 24 + s / END * 322, ROWS = [198, 256], UNIT = 2.3;
  ROWS.forEach((y, i) => { svg.add('line', { x1: X(0), x2: X(END), y1: y, y2: y, class: 'axis' }); svg.add('text', { x: 4, y: y + 5, class: `${COLORS[i]} strong` }, NAMES[i]); });
  for (const s of [0, 5, 10, 15, 20]) { svg.add('line', { x1: X(s), x2: X(s), y1: 174, y2: 284, class: 'grid' }); svg.add('text', { x: X(s), y: 301, class: 'middle' }, s === END ? '20 s' : s); }
  const lines = COLORS.map((c) => svg.add('path', { class: c }));

  /** How ball i swung up to now, in smooth pieces. */
  function path(i) {
    const n = Math.max(1, Math.ceil(t / 0.25)), h = t / n, e = 1e-3, p = (s, v) => `${round(X(s), 1)} ${round(ROWS[i] - v * UNIT, 1)}`, slope = (s) => (at(i, s + e) - at(i, s - e)) / (2 * e);
    let d = `M${p(0, at(i, 0))}`;
    for (let k = 0; k < n; k++) { const a = k * h, b = a + h; d += `C${p(a + h / 3, at(i, a) + slope(a) * h / 3)} ${p(b - h / 3, at(i, b) - slope(b) * h / 3)} ${p(b, at(i, b))}`; }
    return d;
  }
  const ball = (i) => { const x = at(i) * CM; return [PX[i] + x, TOP + Math.sqrt(LONG ** 2 - x * x)]; };
  function draw() {
    const joints = [0, 1].map((i) => { const [x, y] = ball(i); return [PX[i] + (x - PX[i]) * JOIN, TOP + (y - TOP) * JOIN]; });
    const [[x1, y1], [x2, y2]] = joints;
    let d = `M${round(x1, 1)} ${round(y1, 1)}`;
    for (let k = 0; k < 16; k++) { const p = (k + 0.5) / 16; d += `L${round(x1 + (x2 - x1) * p, 1)} ${round(y1 + (y2 - y1) * p + (k % 2 ? -6 : 6), 1)}`; }
    svg.set(spring, { d: `${d}L${round(x2, 1)} ${round(y2, 1)}` });
    for (const i of [0, 1]) {
      const [x, y] = ball(i), e = limit(energy(i), 0, 1) * 100;
      svg.set(rods[i], { x1: PX[i], y1: TOP, x2: x, y2: y });
      for (const c of balls[i]) svg.set(c, { cx: x, cy: y });
      svg.set(names[i], { x, y: y + 5 });
      svg.set(tanks[i], { y: 134 - e, height: e });
      svg.set(lines[i], { d: path(i) });
    }
  }
  const mode = () => (start[0] === start[1] ? 'same' : start[0] === -start[1] ? 'against' : '');
  const clock = stage.motion((s) => {
    t = Math.min(t + s, END);
    if (t >= END) { clock.rest(); going = false; }
    stage.update();
  }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => `Start: [a:A] ${say(start[0])} cm, [b:B] ${say(start[1])} cm | ${say(t, 0)} s`);
  const pull = (i) => (cm) => { clock.rest(); [t, going] = [0, false]; start[i] = Math.round(limit(cm, -MOST, MOST)); };
  for (const i of [0, 1]) {
    stage.handle({
      at: () => ball(i), way: 'sideways', to: (x) => pull(i)((x - PX[i]) / CM),
      axes: [{ label: `Where ball ${NAMES[i]} starts, in centimeters to the right`, min: -MOST, max: MOST, step: 1, get: () => start[i], set: pull(i), say: (n) => `${say(n)} cm` }],
    });
  }
  stage.buttons([['Let go', () => { t = stage.calm ? END : 0; going = !stage.calm; if (going) clock.go(); }]]);
  const swung = (s) => t >= s && (start[0] !== 0 || start[1] !== 0);
  /** A start that keeps the energy where it is, seen for 2 s. It is remembered which one it was. */
  function still() { if (swung(2) && mode() && Math.abs(start[0]) >= 3) found.add(mode()); return found.size; }
  const solve = (a, b, s) => () => { clock.rest(); [start[0], start[1], t, going] = [a, b, s, false]; stage.update(); };
  const show = (a, b, s) => async (film) => {
    if (start[0] !== a) await film.set(0, a);
    if (start[1] !== b) await film.set(1, b);
    await film.press('Let go', s);
  };
  return {
    checks: { over: () => swung(5) && Math.abs(start[0]) >= 6 && start[1] === 0, keeps: () => still() >= 1, second: () => still() >= 2 },
    solve: { over: solve(8, 0, 5), keeps: solve(8, 8, 5), second: solve(8, -8, 5) },
    film: { over: show(8, 0, 5.1), keeps: show(8, 8, 2.1), second: show(8, -8, 2.1) },
  };
});
