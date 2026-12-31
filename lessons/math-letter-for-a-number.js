// A letter for a number: a row of squares from matches. The rule (some for each square, some to start) lays its own matches,
// so a wrong rule shows as doubled matches or gaps, and a longer row shows more of them.
visual('math-letter-for-a-number', (stage) => {
  const S = 42, X = 22, Y = 40, MOST = 7;
  let n = 3, each = 4, start = 0;
  const needed = (squares) => 3 * squares + 1, laid = () => each * n + start;

  const svg = stage.svg(360, 138, 'A row of squares laid from matches');
  const row = svg.group(), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  const name = svg.add('text', { y: 20, class: 'e strong middle' });

  /** A match from one place to another, a little shorter than the side it lies on, so that corners stay clear. */
  function match(x1, y1, x2, y2, color) {
    const long = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / long * 4, uy = (y2 - y1) / long * 4;
    row.add('line', { x1: x1 + ux, y1: y1 + uy, x2: x2 - ux, y2: y2 - uy, class: `${color} heavy` });
    row.add('circle', { cx: x2 - ux, cy: y2 - uy, r: 3.6, class: `${color} solid plain` });
  }
  const wall = (i, color, aside = 0) => match(X + i * S + aside, Y + S, X + i * S + aside, Y, color);
  function draw() {
    row.clear();
    // Which walls have a match: number i is left of square i.
    const walls = Array(n + 1).fill(false);
    let spare = start;
    if (spare) { walls[0] = true; spare--; wall(0, 'b'); }
    for (let i = 0; i < n; i++) {
      const left = X + i * S;
      match(left, Y, left + S, Y, 'a');
      match(left, Y + S, left + S, Y + S, 'a');
      if (each >= 3) { walls[i + 1] = true; wall(i + 1, 'a'); }
      if (each >= 4) {
        if (walls[i]) wall(i, 'c', 9);
        else { walls[i] = true; wall(i, 'a'); }
      }
      if (each >= 5) match(left + 14, Y + S - 4, left + S - 4, Y + 6, 'c');
    }
    // What is left of the ones to start fills gaps from the left. The rest lies below.
    walls.forEach((there, i) => {
      if (there) return;
      if (spare) { spare--; wall(i, 'b'); } else row.add('line', { x1: X + i * S, x2: X + i * S, y1: Y + 6, y2: Y + S - 6, class: 'f dashed' });
    });
    for (let i = 0; i < spare; i++) match(X + i * S, Y + S + 32, X + (i + 1) * S - 4, Y + S + 32, 'c');
    grip.set(grip.root, { transform: `translate(${X + n * S + 20} ${Y + S / 2})` });
    svg.set(name, { x: X + n * S / 2 }, `n = ${n}`);
  }
  stage.drawn(draw);
  const pull = (v) => { n = limit(Math.round(v), 1, MOST); };
  stage.handle({
    at: () => [X + n * S + 20, Y + S / 2], to: (x) => pull((x - 20 - X) / S), way: 'sideways',
    axes: [{ label: 'Squares in the row', min: 1, max: MOST, step: 1, get: () => n, set: pull }],
  });
  stage.numbers(() => {
    const more = laid() - needed(n), rule = `$\\a{${each}} \\cdot \\e{${n}} + \\b{${start}} = ${laid()}$`;
    const verdict = each === 3 && start === 1 ? 'fits every row' : more === 0 ? 'fits this row' : `${Math.abs(more)} too ${more > 0 ? 'many' : 'few'}`;
    return `${rule} | ${needed(n)} needed: ${verdict}`;
  });
  stage.stepper({ label: 'Matches for each square', color: 'a', min: 2, max: 5, get: () => each, set: (v) => { each = v; } });
  stage.stepper({ label: 'Matches to start', color: 'b', min: 0, max: 4, get: () => start, set: (v) => { start = v; } });
  const set = (...to) => () => { [n, each, start] = to; stage.update(); };
  return {
    checks: { five: () => n === 5 && each === 4 && start === 0, rule: () => each === 3 && start === 1, nineteen: () => n === 6 && each === 3 && start === 1 },
    solve: { five: set(5, 4, 0), rule: set(5, 3, 1), nineteen: set(6, 3, 1) },
  };
});
