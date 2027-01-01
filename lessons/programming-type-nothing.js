// A value that may be nothing, on its way through a program. A finger carries a name down the lines, and pulls the question "is it None?" to the place where it helps.
visual('programming-type-nothing', (stage) => {
  const W = 360, H = 294, Y = [26, 82, 138, 194, 250], LANE = 30, GATE = [110, 166, 222, 280], GX = 334, HIT = 174;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px;white-space:pre';
  const ROWS = ['seats = {"Ben": "B4"}', 'seat = seats.get(name)', 'seen.append(seat)', 'text = seat.lower()', 'print(text)'];
  let who = 0, y = Y[0], gate = 3, pullGate = null; // who: Ben or Zoe. gate: after which line the question stands, 3 for below the program
  const NAMES = ['Ben', 'Zoe'], covered = () => gate < 2, halted = () => who === 1 && !covered();
  const lowest = () => (halted() ? HIT : Y[4]), shown = (v) => (v === null ? 'None' : `"${v}"`);
  function value() {
    if (y < Y[1] - 4) return NAMES[who];
    let v = who ? null : 'B4';
    if (v === null && y > GATE[gate]) v = 'ANY';
    return y >= Y[3] - 4 && v !== null ? v.toLowerCase() : v;
  }
  const nearest = (q) => GATE.reduce((best, g, k) => (Math.abs(g - q) < Math.abs(GATE[best] - q) ? k : best), 0);
  const svg = stage.svg(W, H, 'Five lines of a program, a name on its way down beside them, and a question that can stand between two lines'), shapes = svg.group();
  stage.drawn(() => {
    if (pullGate !== null && !stage.held) pullGate = null;
    y = Math.min(y, lowest());
    shapes.clear();
    const gy = pullGate ?? GATE[gate], open = Math.min(GATE[gate], Y[4]);
    shapes.add('path', { d: `M${LANE} ${Y[0]}V${Y[1]}`, class: 'f heavy' });
    shapes.add('path', { d: `M${LANE} ${Y[1]}V${open}`, class: 'b heavy' });
    if (open < Y[4]) shapes.add('path', { d: `M${LANE} ${open}V${Y[4]}`, class: 'a heavy' });
    ROWS.forEach((t, k) => {
      const risky = k === 3 && !covered(), hit = risky && halted() && y >= HIT - 1;
      shapes.add('rect', { x: 62, y: Y[k] - 17, width: 244, height: 34, rx: 9, class: risky ? `c ${hit ? 'area heavy' : 'bold'}` : 'f', style: k || hit ? null : 'fill:var(--tile)' });
      shapes.add('text', { x: 72, y: Y[k] + 5, style: MONO }, t);
      if (risky) shapes.add('text', { x: 298, y: Y[k] + 5, class: 'c end strong', style: 'stroke:none' }, 'None?');
    });
    shapes.add('rect', { x: 62, y: gy - 9, width: GX - 62, height: 18, rx: 6, class: 'e', style: `fill:color-mix(in srgb, var(--c) 24%, var(--card))` });
    shapes.add('text', { x: 72, y: gy + 4, style: MONO }, 'if seat is None: seat = "ANY"');
    shapes.add('circle', { cx: GX, cy: gy, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: GX, cy: gy, r: 8, class: 'e grip' });
    const v = value(), c = v === null ? 'c' : 'd';
    shapes.add('rect', { x: LANE - 27, y: y - 15, width: 54, height: 30, rx: 15, class: `${c} bold`, style: 'fill:color-mix(in srgb, var(--c) 26%, var(--card))' });
    shapes.add('text', { x: LANE, y: y + 5, class: 'middle', style: `${MONO};font-weight:700` }, shown(v));
  });
  stage.handle({
    at: () => [LANE, y], way: 'upright', to: (x, q) => { y = limit(q, Y[0], lowest()); },
    axes: [{ label: 'How far the name has come, in lines', min: 0, max: 4, step: 1, get: () => (y >= HIT - 1 && y < Y[3] ? 3 : Math.round((y - Y[0]) / 56)), set: (v) => { y = Math.min(Y[0] + v * 56, lowest()); }, say: (v) => `line ${round(v + 1, 0)}` }],
  });
  stage.handle({
    at: () => [GX, pullGate ?? GATE[gate]], way: 'upright', to: (x, q) => { pullGate = limit(q, GATE[0], GATE[3]); gate = nearest(pullGate); },
    axes: [{ label: 'After which line the question stands', min: 0, max: 3, step: 1, get: () => gate, set: (v) => { gate = Math.round(v); }, say: (v) => (v > 2 ? 'below the program' : `after line ${round(v + 2, 0)}`) }],
  });
  stage.numbers(() => (halted() && y >= HIT - 1 ? '[c:AttributeError]: None has no lower' : y >= Y[4] - 3 ? `printed: [d:${value()}]` : covered() ? '`seat` in line 4 is a [a:str]' : '`seat` in line 4 is [b:str or None]'));
  stage.choice({ label: 'The name', options: ['Ben', 'Zoe'], get: () => who, set: (v) => { who = v; y = Y[0]; } });
  const end = () => !stage.held && y >= Y[4] - 3, set = (w, g, to) => () => { who = w; gate = g; y = Math.min(to, lowest()); stage.update(); };
  const down = (film) => film.move([LANE, y], [LANE, lowest()], 1.6);
  return {
    checks: { ben: () => who === 0 && end(), zoe: () => !stage.held && halted() && y >= HIT - 1, both: () => who === 1 && end() },
    solve: { ben: set(0, 3, 250), zoe: set(1, 3, 250), both: set(1, 1, 250) },
    film: {
      ben: down,
      zoe: async (film) => { await film.press('Zoe'); await down(film); await film.wait(0.5); },
      // A film that leaves out the task before shows here that the program stops without the question.
      both: async (film) => { if (!(halted() && y >= HIT - 1)) { await film.press('Zoe'); await down(film); await film.wait(0.6); } await film.move([GX, GATE[gate]], [GX, GATE[1]], 1); await down(film); },
    },
  };
});
