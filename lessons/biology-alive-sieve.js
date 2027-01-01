// What is alive? Eight things fall through four plates. Each plate is a sign of life, with holes only for what has it.
visual('biology-alive-sieve', (stage) => {
  const SIGNS = ['Moves from place to place', 'Can grow', 'Takes matter in, gives waste off', 'Made of cells'];
  // has: one for each sign. Each shape stands on 0, is 30 high and 30 wide at most: [class, path] from the back to the front.
  const THINGS = [
    { name: 'Cat', alive: true, has: [1, 1, 1, 1], shape: [['f', 'M8 -2c8 0 7 -9 3 -11'], ['f area', 'M-9 0C-10 -9 -6 -14 0 -14S10 -9 9 0Z'], ['f area', 'M-7 -19L-7 -29L-2 -25H2L7 -29V-19C7 -14 4 -12 0 -12S-7 -14 -7 -19Z'], ['f', 'M-3 -20v.1M3 -20v.1M-2 -16h4']] },
    { name: 'Tree', alive: true, has: [0, 1, 1, 1], shape: [['b solid', 'M-2 0V-12H2V0Z'], ['d area', 'M0 -30C7 -30 9 -25 9 -23C14 -21 13 -11 6 -11H-6C-13 -11 -14 -21 -9 -23C-9 -25 -7 -30 0 -30Z']] },
    { name: 'Mushroom', alive: true, has: [0, 1, 1, 1], shape: [['f area', 'M-4 0C-3 -5 -3 -9 -4 -13H4C3 -9 3 -5 4 0Z'], ['c area', 'M-13 -13C-13 -24 -6 -28 0 -28S13 -24 13 -13Z']] },
    { name: 'Bean', alive: true, has: [0, 1, 1, 1], shape: [['b area', 'M-12 -8C-13 -17 -3 -20 5 -17C13 -14 14 -4 8 -1C3 1 1 -6 -4 -4C-8 -2 -11 -3 -12 -8Z'], ['b', 'M-3 -8q4 -2 6 1']] },
    { name: 'Flame', has: [1, 1, 1, 0], shape: [['b area', 'M1 -30C9 -20 11 -14 11 -10A11 10 0 0 1 -11 -10C-11 -16 -4 -19 1 -30Z'], ['c area', 'M1 -15C5 -10 5 -8 5 -5A5 5 0 0 1 -5 -5C-5 -9 -1 -10 1 -15Z']] },
    { name: 'Crystal', has: [0, 1, 0, 0], shape: [['a area', 'M-13 0V-12L-8 -18L-3 -12V0Z'], ['a area', 'M-3 0V-22L4 -29L11 -22V0Z'], ['a', 'M4 -29V0M-8 -18V0']] },
    { name: 'Robot', has: [1, 0, 0, 0], shape: [['f area', 'M-6 -28H6V-19H-6Z'], ['f area', 'M-11 -19H11V-4H-11Z'], ['f', 'M-2 -24v.1M2 -24v.1M-6 -12H6'], ['f solid', 'M-10 -3a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M4 -3a3 3 0 1 0 6 0a3 3 0 1 0 -6 0']] },
    { name: 'Chair', has: [0, 0, 0, 1], shape: [['b area', 'M-9 -16H9V-12H-9Z'], ['b bold', 'M-8 0V-29M8 0V-12M-8 -24H-5']] },
  ];
  const OUT = 344, IN = 13, FIRST = 70, ROW = 54, FLOOR = FIRST + ROW * SIGNS.length, X = (i) => 36 + 40.5 * i, Y = (j) => FIRST + ROW * j;
  const pulled = SIGNS.map(() => OUT); // where the front end of each plate is
  let moved = -1;

  /** The plate that stops thing i, or the number of plates when none does. */
  const stop = (i) => { const j = SIGNS.findIndex((_, k) => pulled[k] < X(i) && !THINGS[i].has[k]); return j < 0 ? SIGNS.length : j; };
  const through = () => THINGS.filter((_, i) => stop(i) === SIGNS.length);

  const svg = stage.svg(360, 312, 'Eight things fall through plates with holes. Each plate is a sign of life');
  THINGS.forEach(({ name }, i) => svg.add('text', { x: X(i), y: i % 2 ? 28 : 12, class: 'middle', style: 'fill:var(--text)' }, name));
  SIGNS.forEach((sign, j) => {
    svg.add('path', { d: `M4 ${Y(j)}H356`, class: 'f dashed' });
    svg.add('text', { x: 32, y: Y(j) + 17 }, sign);
  });
  svg.add('path', { d: `M4 ${FLOOR}H356`, class: 'axis bold' });
  svg.add('text', { x: 180, y: FLOOR + 18, class: 'middle' }, 'Came through');
  const plates = SIGNS.map(() => svg.add('path', { class: 'e', style: 'stroke-width:7;stroke-linecap:butt' }));
  const shapes = THINGS.map(({ shape }) => { const g = svg.group(); for (const [c, d] of shape) g.add('path', { d, class: c }); return g; });
  const grips = SIGNS.map((_, j) => [svg.add('circle', { cy: Y(j), r: 14, class: 'e halo' }), svg.add('circle', { cy: Y(j), r: 8, class: 'e grip' })]);

  const at = THINGS.map(() => FLOOR), speed = THINGS.map(() => 0), goal = (i) => Y(stop(i)) - (stop(i) < SIGNS.length ? 4 : 1);
  const put = () => shapes.forEach((g, i) => svg.set(g.root, { transform: `translate(${X(i)} ${at[i]})` }));
  const fall = stage.motion((s) => {
    let still = true;
    THINGS.forEach((_, i) => {
      if (at[i] >= goal(i)) return;
      speed[i] += 900 * s;
      at[i] = Math.min(goal(i), at[i] + speed[i] * s);
      if (at[i] < goal(i)) still = false; else speed[i] = 0;
    });
    put();
    if (still) fall.rest();
  }, { go: false, held: false });

  function draw() {
    // A plate that was let go on its way goes to the nearer side.
    if (!stage.held && moved >= 0) { pulled[moved] = pulled[moved] < (OUT + IN) / 2 ? IN : OUT; moved = -1; }
    pulled.forEach((x, j) => {
      let d = '', from = x;
      THINGS.forEach(({ has }, i) => {
        if (!has[j] || X(i) + 16 < x) return;
        if (X(i) - 16 > from) d += `M${from} ${Y(j)}H${X(i) - 16}`;
        from = Math.max(from, X(i) + 16);
      });
      svg.set(plates[j], { d: `${d}M${from} ${Y(j)}H${Math.max(from, 360)}` });
      for (const c of grips[j]) svg.set(c, { cx: x });
    });
    THINGS.forEach((_, i) => {
      if (stage.calm) at[i] = goal(i);
      else if (at[i] > goal(i)) [at[i], speed[i]] = [FIRST - 4, 0]; // once more from the top
      if (at[i] < goal(i)) fall.go();
    });
    put();
  }
  stage.drawn(draw);
  stage.numbers(() => { const all = through(); return all.length ? `Through: **${all.map((t) => t.name.toLowerCase()).join(', ')}**` : 'Nothing comes through'; });
  SIGNS.forEach((sign, j) => stage.handle({
    way: 'sideways', at: () => [pulled[j], Y(j)], to: (x) => { pulled[j] = limit(x, IN, OUT); moved = j; },
    axes: [{ label: sign, min: 0, max: 1, step: 1, get: () => Number(pulled[j] === IN), set: (v) => { pulled[j] = v >= 0.5 ? IN : OUT; }, say: (v) => (v ? 'pulled in' : 'out') }],
  }));
  const is = (...want) => want.every((w, j) => pulled[j] === (w ? IN : OUT));
  const pull = (...want) => () => { want.forEach((w, j) => { pulled[j] = w ? IN : OUT; }); stage.update(); };
  return {
    checks: { grow: () => is(0, 1, 0, 0), stays: () => is(1, 0, 0, 0), alive: () => pulled.every((x) => x === IN || x === OUT) && through().length === 4 && through().every((t) => t.alive) },
    solve: { grow: pull(0, 1, 0, 0), stays: pull(1, 0, 0, 0), alive: pull(0, 1, 0, 1) },
  };
});
