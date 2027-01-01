// Turn it: a tray of dots that a finger turns. Its rows become columns, and no dot is lost.
visual('primary-times-turned', (stage) => {
  const U = 26, X = 180, Y = 158, MOST = 8;
  // The tray as it lies at 0°: [rows] rows with [wide] dots. turn is in degrees, clockwise.
  let rows = 3, wide = 7, turn = 0, was = false;
  // Whether this tray has lain as 5 rows of 2: then it was turned into 2 rows of 5, and not made so.
  let stood = false;
  const svg = stage.svg(360, 316, 'A tray with rows of dots. It can be turned');
  const tray = svg.group(), board = tray.add('rect', { rx: 12, class: 'f area' });
  const dots = [];
  for (let r = 0; r < MOST; r++) for (let c = 0; c < MOST; c++) dots.push([r, c, tray.add('circle', { r: 9.5, class: `${r ? 'e' : 'd'} solid plain` })]);
  const across = svg.add('text', { y: 0, class: 'b strong middle', style: 'font-size:22px' });
  const down = svg.add('text', { class: 'a strong middle', style: 'font-size:22px' });
  const stem = svg.add('line', { class: 'e bold' }), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 9, class: 'e grip' });
  const quarter = () => Math.round(turn / 90) % 4, lies = () => Math.abs(turn - Math.round(turn / 90) * 90) < 0.5;
  /** Rows and dots in a row as they are seen now. */
  const seen = () => (quarter() % 2 ? [wide, rows] : [rows, wide]);
  const place = (far) => [X + far * Math.cos(turn / 360 * TAU), Y + far * Math.sin(turn / 360 * TAU)];
  const edge = () => wide * U / 2 + 5;
  stage.drawn(() => {
    // Let go between two places, the tray turns to the nearer one.
    if (was && !stage.held) turn = quarter() * 90;
    was = stage.held;
    svg.set(tray.root, { transform: `translate(${X} ${Y}) rotate(${turn})` });
    svg.set(board, { x: -wide * U / 2 - 5, y: -rows * U / 2 - 5, width: wide * U + 10, height: rows * U + 10 });
    for (const [r, c, dot] of dots) { svg.show(dot, r < rows && c < wide); svg.set(dot, { cx: (c + 0.5 - wide / 2) * U, cy: (r + 0.5 - rows / 2) * U }); }
    const [r, c] = seen(), on = lies();
    if (on && r === 5 && c === 2) stood = true;
    svg.show(across, on);
    svg.show(down, on);
    svg.set(across, { x: quarter() === 3 ? X + 30 : X, y: Y - r * U / 2 - 15 }, c);
    svg.set(down, { x: X - c * U / 2 - 22, y: quarter() === 2 ? Y - 20 : Y + 8 }, r);
    const [x1, y1] = place(edge()), [x2, y2] = place(edge() + 20);
    svg.set(stem, { x1, y1, x2, y2 });
    svg.set(grip.root, { transform: `translate(${x2} ${y2})` });
  });
  const setTurn = (v) => { turn = v; };
  stage.handle({
    at: () => place(edge() + 20),
    to: (px, py) => { turn = (Math.atan2(py - Y, px - X) / TAU * 360 + 360) % 360; },
    axes: [{ label: 'Turn the tray', min: 0, max: 270, step: 90, get: () => turn, set: setTurn, say: (v) => `${say(v, 0)}°` }],
  });
  stage.numbers(() => {
    const [r, c] = seen();
    return lies() ? `$\\a{${r}} \\times \\b{${c}} = ${r * c}$` : `still ${rows * wide} dots`;
  });
  /** The steppers change what is seen, however the tray lies. */
  const setSeen = (i) => (v) => { turn = quarter() * 90; stood = false; if ((quarter() % 2 === 1) === (i === 0)) wide = v; else rows = v; };
  stage.stepper({ label: 'Rows', color: 'a', min: 2, max: MOST, get: () => seen()[0], set: setSeen(0) });
  stage.stepper({ label: 'In a row', color: 'b', min: 2, max: MOST, get: () => seen()[1], set: setSeen(1) });
  const is_ = (r, c) => lies() && seen()[0] === r && seen()[1] === c;
  const set = (...to) => () => { [rows, wide, turn, stood = false] = to; stage.update(); };
  const smooth = async (film, v) => { film.stage.parts[0].axes[0].step = 'any'; await film.set(0, v); };
  return {
    checks: { quarter: () => is_(7, 3), ten: () => is_(2, 5) && stood, square: () => lies() && rows === wide },
    solve: { quarter: set(3, 7, 90), ten: set(5, 2, 90, true), square: set(4, 4, 0) },
    film: {
      quarter: async (film) => { await smooth(film, 90); await film.wait(0.5); },
      // It lies turned from the task before: first 5 rows of 2, then back.
      ten: async (film) => { await film.set(1, 5); await film.set(2, 2); await smooth(film, 0); },
      square: async (film) => { await film.set(1, 4); await film.set(2, 4); await smooth(film, 90); },
    },
  };
});
