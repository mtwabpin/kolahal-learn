// By heart, or by a rule: a table of sums, of which the machine is shown some answers. One machine has a number for each of the 25 fields, the other a number
// for each row and each column, which it adds. Both learn from the same examples by going downhill on their error, from 0. The numbers of the columns are
// chosen so that no 8 examples are enough by luck: two parts of the table without a link always come out different by 0.125 or more.
visual('learning-machines-by-heart', (stage) => {
  const W = 360, H = 296, N = 5, CELL = 48, LEFT = 86, TOP = 44, ROUNDS = 1500, RATE = 0.1;
  const START = [[0, 1], [0, 3], [1, 0], [1, 3], [2, 1], [2, 2], [3, 0], [3, 2]];
  let given = Array(N * N).fill(false), kind = 0, model = null;
  for (const [r, c] of START) given[r * N + c] = true;
  const ROWS = [1, 2, 3, 4, 5], COLS = [2, 3, 4, 7, 8], truth = (r, c) => ROWS[r] + COLS[c];
  /** Trains the machine from 0 with the examples there are, and gives its answer for each field. */
  function train() {
    const rows = Array(N).fill(0), cols = Array(N).fill(0), cells = Array(N * N).fill(0), seen = given.flatMap((on, i) => (on ? [[Math.floor(i / N), i % N]] : []));
    for (let k = 0; k < ROUNDS; k++) {
      if (!kind) { for (const [r, c] of seen) cells[r * N + c] -= RATE * (cells[r * N + c] - truth(r, c)); continue; }
      const gr = Array(N).fill(0), gc = Array(N).fill(0);
      for (const [r, c] of seen) { const off = rows[r] + cols[c] - truth(r, c); gr[r] += off; gc[c] += off; }
      for (let i = 0; i < N; i++) { rows[i] -= RATE * gr[i]; cols[i] -= RATE * gc[i]; }
    }
    model = { rows, cols, answers: cells.map((v, i) => (kind ? rows[Math.floor(i / N)] + cols[i % N] : v)) };
  }
  train();
  const right = (i) => Math.abs(model.answers[i] - truth(Math.floor(i / N), i % N)) < 0.05, count = () => given.filter(Boolean).length, good = () => given.filter((_, i) => right(i)).length;

  const svg = stage.svg(W, H, 'A table of sums with the answers of the machine. Framed fields are its examples');
  svg.add('text', { x: LEFT - 36, y: TOP - 14, class: 'middle strong', style: 'font-size:18px' }, '+');
  const head = (x, y, n) => svg.add('text', { x, y, class: 'middle strong', style: 'font-size:18px' }, n);
  const rows = [], cols = [];
  for (let i = 0; i < N; i++) {
    head(LEFT - 36, TOP + i * CELL + 22, ROWS[i]);
    head(LEFT + (i + 0.5) * CELL, 16, COLS[i]);
    rows.push(svg.add('text', { x: LEFT - 36, y: TOP + i * CELL + 39, class: 'e middle', style: 'stroke:none;fill:var(--c)' }));
    cols.push(svg.add('text', { x: LEFT + (i + 0.5) * CELL, y: 34, class: 'e middle', style: 'stroke:none;fill:var(--c)' }));
  }
  const fields = given.map((_, i) => {
    const x = LEFT + (i % N) * CELL, y = TOP + Math.floor(i / N) * CELL;
    return { box: svg.add('rect', { x: x + 2, y: y + 2, width: CELL - 4, height: CELL - 4, rx: 9 }), word: svg.add('text', { x: x + CELL / 2, y: y + 30, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:18px;font-weight:600' }),
      cross: svg.add('path', { d: `M${x + 34} ${y + 8}l6 6m0 -6l-6 6`, class: 'c bold' }) };
  });
  stage.drawn(() => {
    fields.forEach((f, i) => {
      svg.set(f.box, { class: `${right(i) ? 'd' : 'c'} area ${given[i] ? '' : 'plain'}`, style: given[i] ? 'stroke:var(--text);stroke-width:2.5' : 'fill-opacity:.2' });
      svg.set(f.word, {}, say(model.answers[i], right(i) ? 0 : 1));
      svg.show(f.cross, !right(i));
    });
    rows.forEach((t, i) => svg.set(t, {}, kind ? say(model.rows[i], 1) : ''));
    cols.forEach((t, i) => svg.set(t, {}, kind ? say(model.cols[i], 1) : ''));
  });
  const flip = (i) => { given[i] = !given[i]; train(); };
  const zones = given.map((_, i) => {
    const e = svg.add('rect', { x: LEFT + (i % N) * CELL, y: TOP + Math.floor(i / N) * CELL, width: CELL, height: CELL, class: 'plain', role: 'button', tabindex: 0, style: 'pointer-events:all;cursor:pointer;fill:none' });
    e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); flip(i); stage.update(); } });
    return e;
  });
  const again = () => zones.forEach((e, i) => { const r = Math.floor(i / N), c = i % N; e.setAttribute('aria-pressed', given[i]); e.setAttribute('aria-label', `${ROWS[r]} + ${COLS[c]}, the machine says ${say(model.answers[i], 1)}`); });
  stage.again.push(again);
  again();
  stage.tap((x, y) => {
    const [r, c] = [Math.floor((y - TOP) / CELL), Math.floor((x - LEFT) / CELL)];
    if (r >= 0 && r < N && c >= 0 && c < N) { flip(r * N + c); stage.update(); }
  });
  stage.numbers(() => `examples: **${count()}** | right: **${good()}** of 25 | never shown, and right: **${given.filter((on, i) => !on && right(i)).length}**`);
  stage.choice({ label: 'The machine', options: ['25 numbers: by heart', '10 numbers: a rule'], get: () => kind, set: (v) => { kind = v; train(); } });
  const pick = (k, list) => () => { kind = k; given = given.map((_, i) => list.some(([r, c]) => r * N + c === i)); train(); stage.update(); };
  const MORE = [[4, 0], [4, 4], [0, 0], [1, 1]], NINE = [[0, 1], [0, 3], [1, 0], [1, 3], [2, 1], [2, 2], [3, 0], [4, 0], [4, 4]];
  const press = async (film, r, c) => { await film.tap(LEFT + (c + 0.5) * CELL, TOP + (r + 0.5) * CELL); await film.wait(0.3); };
  return {
    checks: { heart: () => kind === 0 && count() >= 12, rule: () => kind === 1 && good() === N * N && count() < N * N, nine: () => kind === 1 && good() === N * N && count() <= 9 },
    solve: { heart: pick(0, [...START, ...MORE]), rule: pick(1, [...START, ...MORE]), nine: pick(1, NINE) },
    film: {
      heart: async (film) => { for (const [r, c] of MORE) if (!given[r * N + c]) await press(film, r, c); },
      nine: async (film) => { for (const i of given.keys()) { const r = Math.floor(i / N), c = i % N; if (given[i] !== NINE.some(([a, b]) => a === r && b === c)) await press(film, r, c); } },
    },
  };
});
