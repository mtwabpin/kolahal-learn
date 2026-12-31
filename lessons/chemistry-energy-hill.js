// The energy of a reaction as a hill between two valleys. A finger lifts the ball, and once let go it rolls: over the
// hill if it was lifted high enough, else back.
visual('chemistry-energy-hill', (stage) => {
  // In kJ for each mole: the hill without and with a catalyst, and where it ends. The first is hydrogen peroxide, as
  // measured. The second is made up, with round numbers.
  const KINDS = [
    { hill: [75, 23], end: -98, from: 'hydrogen peroxide', into: 'water and oxygen' },
    { hill: [90, 55], end: 40, from: 'at the start', into: 'products' },
  ];
  const W = 360, H = 284, ZERO = 150, SCALE = 1.05, WALL = 22, START = 84, TOP = 190, END = 292, LAST = 346, HIGHEST = 120;
  let kind = 0, helped = 0, x = START, speed = 0, rub = false, given = 0, push = 0;

  const hill = (h = helped) => KINDS[kind].hill[h], end = () => KINDS[kind].end;
  /** The energy at a place: from one point to the next in a smooth bend. */
  function energy(p, h = helped) {
    const points = [[WALL, 128], [START, 0], [TOP, hill(h)], [END, end()], [LAST + 8, end() + 60]];
    const i = limit(points.findIndex(([q]) => q >= p), 1, points.length - 1), [[a, from], [b, to]] = [points[i - 1], points[i]];
    return from + (to - from) * (1 - Math.cos(Math.PI * limit((p - a) / (b - a), 0, 1))) / 2;
  }
  const slope = (p) => (energy(p + 0.5) - energy(p - 0.5));
  const over = () => x === END;
  const still = () => speed === 0 && (x === START || x === END);
  const lift = () => { given = Math.max(given, energy(x)); };
  /** Where it comes to rest. */
  const settle = () => { x = x > TOP || given >= hill() ? END : START; speed = 0; };

  const svg = stage.svg(W, H, 'A curve with a valley, a hill and another valley, and a ball on it');
  const Y = (e) => ZERO - e * SCALE;
  const path = (h) => Array.from({ length: 163 }, (_, k) => WALL + k * 2).map((p, k) => `${k ? 'L' : 'M'}${p} ${round(Y(energy(p, h)), 1)}`).join('');
  svg.add('line', { x1: START, x2: W - 6, y1: ZERO, y2: ZERO, class: 'dashed' });
  const before = svg.add('path', { class: 'f dashed' }), curve = svg.add('path', { class: 'heavy' });
  const level = svg.add('line', { class: 'e dashed' });
  const up = svg.arrow('b bold'), down = svg.arrow('c bold');
  const need = svg.add('text', { class: 'b strong middle' }), change = svg.add('text', { class: 'strong end' });
  const from = svg.add('text', { class: 'middle', x: START }), into = svg.add('text', { class: 'middle', x: END - 6 });
  const halo = svg.add('circle', { r: 16, class: 'e halo' }), ball = svg.add('circle', { r: 10, class: 'e grip' });

  let motion = null;
  function draw() {
    if (stage.held) { speed = 0; rub = false; } else if (!still()) {
      if (stage.calm) settle(); else if (motion && !motion.on) motion.go();
    }
    svg.set(curve, { d: path(helped) });
    svg.set(before, { d: helped ? path(0) : '' });
    up.to(TOP, ZERO - 2, TOP, Y(hill()) + 5);
    svg.set(need, { x: TOP, y: Y(hill()) - 11 }, `${hill()} kJ needed`);
    down.to(END + 46, ZERO, END + 46, Y(end()));
    down.show(over());
    svg.set(change, { x: W - 4, y: end() < 0 ? ZERO - 9 : ZERO + 20 }, over() ? `${Math.abs(end())} kJ ${end() < 0 ? 'given off' : 'taken in'}` : '');
    // Red for warmth that goes out, blue for warmth that is taken in.
    svg.set(down.line, { class: `${end() < 0 ? 'c' : 'a'} bold` });
    svg.set(down.head, { class: `${end() < 0 ? 'c' : 'a'} bold solid` });
    svg.set(change, { class: `${end() < 0 ? 'c' : 'a'} strong end` });
    svg.set(from, { y: ZERO + 25 }, KINDS[kind].from);
    svg.set(into, { y: Y(end()) + 25 }, KINDS[kind].into);
    for (const e of [halo, ball]) svg.set(e, { cx: x, cy: Y(energy(x)) - 9 });
    svg.set(level, { x1: x, x2: TOP + 40, y1: Y(energy(x)), y2: Y(energy(x)) });
    svg.show(level, stage.held && x < TOP);
  }
  motion = stage.motion((s) => {
    for (let i = 0; i < 8; i++) {
      const t = s / 8;
      speed += (-260 * slope(x) - (rub ? 2.6 * speed : 0)) * t;
      // Lifted high enough, it never stops on the top by a rounding.
      if (!rub && given >= hill() && x > START && x < TOP) speed = Math.max(speed, 25);
      x += speed * t;
      if (x > TOP || (speed < 0 && x > START)) rub = true;
      if (x < WALL + 2 || x > LAST) { x = limit(x, WALL + 2, LAST); speed = 0; }
    }
    for (const rest of [START, END]) if (rub && Math.abs(x - rest) < 1 && Math.abs(speed) < 8) { [x, speed] = [rest, 0]; motion.rest(); }
    stage.update();
  }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => `Given to it: **${Math.round(given)} kJ** | needed: ${hill()} kJ`);
  /** The ball on the wall at the left, at an energy, where it starts to roll. */
  function place(e) {
    let [a, b] = [WALL, START];
    for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (energy(m) > e) a = m; else b = m; }
    [x, speed, rub, given, push] = [e ? b : START, 0, false, e, e];
  }
  stage.handle({
    at: () => [x, Y(energy(x)) - 9],
    to: (px, py) => {
      // From rest, what was given before doesn't count any more.
      if (still()) given = 0;
      let best = x, far = Infinity;
      for (let p = WALL + 4; p <= LAST; p += 1) {
        const d = Math.hypot(p - px, Y(energy(p)) - 9 - py);
        if (d < far && energy(p) <= HIGHEST) [best, far] = [p, d];
      }
      // A finger may carry it over the top between two of its moves: that took as much as the hill is high.
      if ((x < TOP) !== (best < TOP)) given = Math.max(given, hill());
      x = best;
      lift();
    },
    axes: [{ label: 'Energy given to the ball, which then rolls', min: 0, max: HIGHEST, step: 5, get: () => push, set: place, say: (v) => `${v} kJ` }],
  });
  const reset = () => { [x, speed, given, push, rub] = [START, 0, 0, 0, false]; motion.rest(); };
  stage.choice({ label: 'Which reaction', options: ['A warm reaction', 'A cold one'], get: () => kind, set: (i) => { kind = i; reset(); } });
  stage.choice({ label: 'Catalyst', options: ['No catalyst', 'With a catalyst'], get: () => helped, set: (i) => { helped = i; reset(); } });
  const go = (k, h, e) => () => { [kind, helped] = [k, h]; reset(); place(e); settle(); stage.update(); };
  const arrived = (k) => kind === k && over() && !stage.held;
  return {
    checks: { over: () => arrived(0) && !helped, catalyst: () => arrived(0) && helped === 1 && given < 37.5, cold: () => arrived(1) },
    solve: { over: go(0, 0, 85), catalyst: go(0, 1, 30), cold: go(1, 0, 100) },
  };
});
