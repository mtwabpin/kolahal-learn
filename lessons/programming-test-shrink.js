// Making a failing input smaller: a finger wipes over numbers to take them out, and the program runs without them. If it then no longer fails, they come back.
visual('programming-test-shrink', (stage) => {
  const W = 360, CW = 90, CH = 60, COLS = 4, ROWS = 4, H = ROWS * CH + 34;
  const LISTS = [[52, 18, 77, 31, 64, 9, 45, 83, 26, 70, 31, 12, 95, 58, 3, 39], [14, 66, 27, 90, 48, 5, 73, 48, 81, 36, 22, 99, 61, 8, 55, 40]];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px';
  let which = 0, left, runs, last, mark, smallest, at = [0, 0]; // left: the places still in. mark: those under the finger. at: the cell of the keyboard
  const start = () => { [left, runs, last, mark, smallest] = [LISTS[0].map((_, i) => i), 0, '', new Set(), false]; };
  start();
  /** The program of the lesson: 10 m from each time to the next, and the fastest stretch. Two equal times are a division by zero, which Python refuses. */
  function fails(list) { const s = [...list].sort((a, b) => a - b); return s.some((v, i) => i && v === s[i - 1]); }
  const values = (places) => places.map((i) => LISTS[which][i]);
  function run() {
    const out = [...mark].filter((i) => left.includes(i));
    mark = new Set();
    if (!out.length) return;
    const rest = left.filter((i) => !out.includes(i)), what = out.length === 1 ? 'it' : 'they';
    runs++;
    if (fails(values(rest))) { left = rest; last = 'still fails'; } else { last = `no error, so ${what} came back`; if (left.length === 2 && out.length === 1) smallest = true; }
  }
  const svg = stage.svg(W, H, 'Sixteen numbers in four rows. A program that reads them stops with an error'), shapes = svg.group();
  const board = make('div');
  board.tabIndex = 0;
  board.setAttribute('role', 'button');
  board.style.cssText = `position:absolute;touch-action:none;cursor:pointer;left:0;top:0;width:100%;height:${ROWS * CH / H * 100}%`;
  stage.box.append(board);
  const cell = ([x, y]) => (x < 0 || y < 0 || x >= W || y >= ROWS * CH ? null : [Math.floor(x / CW), Math.floor(y / CH)]);
  let finger = null, before = null;
  function wipe(e) {
    const p = stage.place(e), from = before ?? p, n = Math.max(1, Math.ceil(Math.hypot(p[0] - from[0], p[1] - from[1]) / 12));
    for (let k = 0; k <= n; k++) { const c = cell([0, 1].map((i) => from[i] + (p[i] - from[i]) * k / n)); if (c) { const i = c[1] * COLS + c[0]; if (left.includes(i)) mark.add(i); at = c; } }
    before = p;
    stage.update();
  }
  board.addEventListener('pointerdown', (e) => { if (finger !== null) return; finger = e.pointerId; try { board.setPointerCapture(finger); } catch { /* a finger that is gone already */ } stage.held = true; before = null; wipe(e); });
  board.addEventListener('pointermove', (e) => { if (e.pointerId === finger) wipe(e); });
  for (const end of ['pointerup', 'pointercancel']) board.addEventListener(end, (e) => { if (e.pointerId !== finger) return; finger = null; stage.held = false; if (end === 'pointerup') run(); else mark = new Set(); stage.update(); });
  board.addEventListener('keydown', (e) => {
    const way = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (way) at = [limit(at[0] + way[0], 0, COLS - 1), limit(at[1] + way[1], 0, ROWS - 1)];
    else if (e.key === 'Enter' || e.key === ' ') { mark = new Set([at[1] * COLS + at[0]]); run(); } else return;
    e.preventDefault();
    stage.update();
  });
  for (const e of ['focus', 'blur']) board.addEventListener(e, () => stage.draw?.());
  const mid = (i) => [(i % COLS + 0.5) * CW, (Math.floor(i / COLS) + 0.5) * CH];
  stage.drawn(() => {
    shapes.clear();
    LISTS[which].forEach((v, i) => {
      const [x, y] = mid(i), on = left.includes(i), held = mark.has(i);
      shapes.add('rect', { x: x - 40, y: y - 24, width: 80, height: 48, rx: 12, class: held ? 'e dashed bold' : on ? 'a' : 'f dashed', style: on && !held ? 'fill:color-mix(in srgb, var(--c) 26%, var(--card))' : 'stroke-opacity:.5' });
      if (on) shapes.add('text', { x, y: y + 7, class: 'middle', style: `stroke:none;fill:var(--${held ? 'muted' : 'text'});font-size:19px;font-weight:600` }, v);
    });
    if (board.matches(':focus-visible')) shapes.add('rect', { x: at[0] * CW + 2, y: at[1] * CH + 3, width: CW - 4, height: CH - 6, rx: 14, style: 'stroke:var(--text);stroke-width:2' });
    shapes.add('text', { x: W / 2, y: ROWS * CH + 23, class: 'middle', style: `${MONO};fill:var(--bad);font-weight:700` }, 'ZeroDivisionError');
  });
  stage.numbers(() => `numbers left: **${left.length}** | runs: **${runs}**`);
  stage.numbers(() => (last ? `last run: ${last.startsWith('still') ? `[c:${last}]` : `[d:${last}]`}` : 'with all 16 it fails'));
  const list = (i) => { start(); which = i; };
  stage.choice({ label: 'Which numbers', options: ['First list', 'Second list'], get: () => which, set: list });
  stage.buttons([['Put all back', start]]);
  const take = (...places) => { mark = new Set(places); run(); }, pair = () => LISTS[which].flatMap((v, i, l) => (l.indexOf(v) !== l.lastIndexOf(v) ? [i] : []));
  const two = () => { take(...left.filter((i) => !pair().includes(i))); };
  const line = (film, a, b) => film.move(mid(a), mid(b), 0.8);
  const wipes = async (film) => { await line(film, 12, 15); await line(film, 0, 2); await line(film, 8, 9); if (left.includes(11)) await film.move(mid(11), mid(11), 0.3); await film.wait(0.4); };
  return {
    checks: { some: () => !stage.held && left.length <= 12, two: () => !stage.held && left.length === 2, last: () => !stage.held && smallest },
    solve: { some: () => { take(4, 5, 6, 7); stage.update(); }, two: () => { two(); stage.update(); }, last: () => { two(); take(pair()[0]); stage.update(); } },
    film: {
      some: (film) => line(film, 4, 7),
      two: wipes,
      last: async (film) => { if (left.length > 2) await wipes(film); await film.move(mid(pair()[0]), mid(pair()[0]), 0.4); await film.wait(0.5); },
    },
  };
});
