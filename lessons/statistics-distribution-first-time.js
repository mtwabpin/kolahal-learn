// Waiting for the first time: 50 people throw until it happens, and each is a row as long as the throws it took. A finger pulls a line across
// the rows: who is through by then, and who still waits? Sorted by length the rows are a staircase, and each throw takes the same share of it away.
visual('statistics-distribution-first-time', (stage) => {
  // Draws with a fixed start, so that a task and its words fit what is seen.
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const KINDS = [['Heads', 1 / 2], ['5 or 6', 1 / 3], ['A six', 1 / 6]], ROWS = 50, MOST = 30;
  const W = 360, H = 318, TOP = 26, EACH = 4.5, FLOOR = TOP + ROWS * EACH, GRIP = FLOOR + 42, X = (n) => 16 + n * 11;
  let kind = 2, line = 3, sorted = false, seed = 58, waits = [];
  const chance = () => KINDS[kind][1], left = (n) => (1 - chance()) ** n;
  /** How many throws each person needs. The draws are the same for the coin and the die: only what counts as a hit differs. */
  function play() {
    const random = draws(seed);
    waits = Array.from({ length: ROWS }, () => { let n = 0, hit = 0; for (let k = 1; k <= 200; k++) if (random() < chance() && !hit) hit = k; n = hit || 200; return n; });
  }
  play();
  const waiting = () => waits.filter((n) => n > line).length;

  const svg = stage.svg(W, H, '50 rows, one for each person, as long as the number of throws until the first hit, and a line to pull across them');
  for (let n = 0; n <= MOST; n += 5) {
    svg.add('line', { x1: X(n), x2: X(n), y1: TOP, y2: FLOOR, class: 'grid' });
    svg.add('text', { x: X(n), y: FLOOR + 19, class: 'middle' }, n);
  }
  svg.add('text', { x: W - 8, y: GRIP + 22, class: 'end' }, 'throws');
  const through = svg.add('path', { class: 'a', style: 'stroke-width:3;stroke-linecap:butt;stroke-opacity:.75' }), still = svg.add('path', { class: 'b', style: 'stroke-width:3;stroke-linecap:butt' });
  const ends = [svg.add('path', { class: 'a', style: 'stroke-width:5.5' }), svg.add('path', { class: 'b', style: 'stroke-width:5.5' })];
  svg.add('line', { x1: X(0), x2: X(MOST), y1: FLOOR, y2: FLOOR, class: 'axis' });
  const expected = svg.add('path', { class: 'd bold dashed' });
  const average = svg.add('line', { y1: TOP - 8, y2: TOP + 1, class: 'd bold' }), averageName = svg.add('text', { y: 13, class: 'd strong middle' });
  const bar = svg.add('line', { y1: TOP - 6, y2: GRIP, class: 'e bold' }), halo = svg.add('circle', { cy: GRIP, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: GRIP, r: 8, class: 'e grip' });

  function draw() {
    const rows = sorted ? [...waits].sort((p, q) => p - q) : waits, y = (i) => round(TOP + (i + 0.5) * EACH, 1);
    const bars = (on) => rows.map((n, i) => (n > line === on ? `M${X(0)} ${y(i)}H${X(Math.min(n, MOST))}` : '')).join('') || null;
    svg.set(through, { d: bars(false) });
    svg.set(still, { d: bars(true) });
    ends.forEach((e, k) => svg.set(e, { d: rows.map((n, i) => (n <= MOST && n > line === !!k ? `M${X(n)} ${y(i)}h0` : '')).join('') || null }));
    // How many of 50 still wait after each throw, as it is worked out. It lies along the rows once they are sorted.
    svg.show(expected, sorted);
    svg.set(expected, { d: `M${X(0)} ${TOP}${Array.from({ length: MOST }, (_, n) => `L${X(n + 1)} ${round(FLOOR - ROWS * EACH * left(n + 1), 1)}`).join('')}` });
    const mean = X(1 / chance());
    svg.set(average, { x1: mean, x2: mean });
    svg.set(averageName, { x: Math.max(mean, 44) }, `average ${say(1 / chance(), 0)}`);
    for (const e of [bar]) svg.set(e, { x1: X(line), x2: X(line) });
    for (const e of [halo, grip]) svg.set(e, { cx: X(line) });
  }
  stage.drawn(draw);
  stage.numbers(() => `After [e:${line}] ${line === 1 ? 'throw' : 'throws'}: | [b:${waiting()}] of ${ROWS} still wait | to expect: [d:${say(left(line) * 100, 1)}%]`);
  const pull = (n) => { line = limit(Math.round(n), 0, MOST); };
  stage.handle({ at: () => [X(line), GRIP], way: 'sideways', to: (x) => pull((x - X(0)) / 11), axes: [{ label: 'The line: number of throws', min: 0, max: MOST, step: 1, get: () => line, set: pull }] });
  stage.choice({ label: 'What is waited for', options: KINDS.map(([name]) => name), get: () => kind, set: (v) => { kind = v; play(); } });
  stage.buttons([[() => (sorted ? 'Mix the rows' : 'Sort the rows'), () => { sorted = !sorted; }], ['Throw again', () => { seed++; play(); }]]);
  return {
    checks: { sorted: () => sorted, average: () => kind === 2 && line === 6, sure: () => kind === 2 && line === 17 },
    solve: {
      sorted: () => { sorted = true; stage.update(); },
      average: () => { kind = 2; play(); pull(6); stage.update(); },
      sure: () => { kind = 2; play(); pull(17); stage.update(); },
    },
  };
});
