// Try, and take it back: queens on a small board, row by row, and under it the tree of all boards. A square that is attacked takes a whole piece of the tree away.
visual('programming-cut-queens', (stage) => {
  const W = 360, H = 302, SIZE = 248, X0 = (W - SIZE) / 2, TREE = 260, TALL = 40;
  let n = 4, put = [], over = new Map(), placed = 0, back = 0, going = false, hover = 0, hand = null; // hover: the column of the queen that waits. hand: the finger's place while it holds her.
  // over: starts of a board that are finished, 'c' without a solution below, 'd' with one
  const hits = (list, c) => list.some((x, r) => x === c || Math.abs(x - c) === list.length - r);
  const key = (list) => list.join(), columns = () => Array.from({ length: n }, (_, c) => c);
  const full = () => put.length === n, open = (c) => !full() && !hits(put, c), free = () => columns().filter(open);
  const start = () => { [put, over, placed, back, going, hover] = [[], new Map(), 0, 0, false, 0]; };
  const set = (c) => { if (open(c)) { put.push(c); placed++; hover = Math.max(0, columns().findIndex(open)); } };
  function takeBack() {
    if (!put.length) return;
    // All below is known if each square of the next row is attacked or was tried to its end.
    const kids = columns().filter((c) => !hits(put, c));
    if (full()) over.set(key(put), 'd');
    else if (kids.every((c) => over.has(key([...put, c])))) over.set(key(put), kids.some((c) => over.get(key([...put, c])) === 'd') ? 'd' : 'c');
    put.pop();
    back++;
    hover = Math.max(0, columns().findIndex((c) => open(c) && !over.has(key([...put, c]))));
  }
  const next = () => free().find((c) => !over.has(key([...put, c])));
  /** One step of the rule: the next free square of the row, or else take the last queen back. */
  function step() { const c = next(); if (c !== undefined) set(c); else if (put.length) takeBack(); else going = false; if (full()) going = false; }

  const svg = stage.svg(W, H, 'A board with queens, one in a row, and a strip that stands for all boards'), shapes = svg.group();
  stage.drawn(() => {
    shapes.clear();
    const u = SIZE / n, r0 = put.length;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const x = X0 + c * u, y = r * u + 4, hit = r >= r0 && put.some((q, i) => q === c || Math.abs(q - c) === r - i);
      shapes.add('rect', { x: x + 1, y: y + 1, width: u - 2, height: u - 2, rx: 5, class: r === r0 && !hit ? 'e area' : 'f area', style: r === r0 && !hit ? null : `stroke:none;fill-opacity:${(r + c) % 2 ? 0.1 : 0.2}` });
      const was = r === r0 && !hit && over.get(key([...put, c]));
      if (hit || was) { const k = u * 0.14, [a, b] = [x + u / 2, y + u / 2]; shapes.add('path', { d: `M${a - k} ${b - k}L${a + k} ${b + k}M${a + k} ${b - k}L${a - k} ${b + k}`, class: was === 'd' ? 'd bold' : 'c bold', style: was ? null : `stroke-opacity:${r === r0 ? 1 : 0.5}` }); }
    }
    if (r0 < n) shapes.add('path', { d: `M${X0 - 20} ${r0 * u + 4 + u / 2 - 8}l12 8l-12 8z`, class: 'e solid' });
    const crown = (c, r, kind) => {
      const s = u / 44, P = (x, y) => `${round(X0 + (c + 0.5) * u + x * s, 1)} ${round((r + 0.5) * u + 4 + y * s, 1)}`;
      shapes.add('path', { d: `M${P(-13, 13)}L${P(-16, -8)}L${P(-7, 1)}L${P(0, -14)}L${P(7, 1)}L${P(16, -8)}L${P(13, 13)}Z`, class: kind, style: 'stroke-linejoin:round' });
    };
    put.forEach((c, r) => crown(c, r, `${full() ? 'd' : 'b'} solid`));
    if (open(hover)) crown(hover, r0, hand === null ? 'e dashed' : 'e area bold');
    // The tree, as a strip: each row of it cuts every piece of the row above into n.
    const high = TALL / n, piece = (list) => { let x = 0, w = W - 8; for (const c of list) { w /= n; x += c * w; } return [4 + x, w]; };
    const block = (list, kind, whole) => { const [x, w] = piece(list); shapes.add('rect', { x: round(x, 2), y: TREE + (list.length - 1) * high, width: round(Math.max(w, 1.2), 2), height: whole ? TALL - (list.length - 1) * high : high, class: kind, style: w < 6 ? 'stroke:none;fill-opacity:.7' : 'stroke-width:1' }); };
    shapes.add('rect', { x: 4, y: TREE, width: W - 8, height: TALL, class: 'grid' });
    for (const [k, kind] of over) block(k.split(',').map(Number), `${kind} area`, true);
    for (let r = 0; r <= r0 && r < n; r++) {
      const above = put.slice(0, r);
      for (const c of columns()) {
        const list = [...above, c];
        if (hits(above, c)) block(list, 'c area', true);
        else if (r < r0 && c === put[r]) block(list, `${full() ? 'd' : 'b'} solid`, false);
        else if (r === r0 && !over.has(key(list))) block(list, 'e area', false);
      }
    }
  });
  // A tap anywhere in a column puts the queen of this row there. She can be pulled to it too, or moved with the arrow keys and put with Enter.
  const column = (x) => limit(Math.floor((x - X0) / SIZE * n), 0, n - 1), drop = (c) => { going = false; set(c); };
  stage.tap((x, y) => { if (y < SIZE + 8 && x > X0 - 8 && x < X0 + SIZE + 8) { drop(column(x)); stage.update(); } });
  const waiting = stage.handle({
    at: () => [X0 + (hover + 0.5) * SIZE / n, 4 + (Math.min(put.length, n - 1) + 0.5) * SIZE / n], way: 'sideways', to: () => {},
    axes: [{ label: 'Column of the next queen', min: 1, max: 6, step: 1, get: () => hover + 1, set: (v) => { hover = limit(v, 1, n) - 1; }, say: (v) => `column ${v}, ${open(v - 1) ? 'free' : 'attacked'}` }],
  });
  const { box } = stage.parts.at(-1);
  for (const type of ['pointerdown', 'pointermove']) box.addEventListener(type, (e) => { if (stage.held) { hand = column(stage.place(e)[0]); hover = hand; stage.update(); } });
  // Let go over a square that is attacked, she goes back to a free one.
  const rest = () => { hand = null; if (!open(hover)) hover = Math.max(0, next() ?? columns().findIndex(open)); stage.update(); };
  box.addEventListener('pointerup', () => { if (hand !== null) { drop(hand); rest(); } });
  box.addEventListener('pointercancel', rest);
  box.addEventListener('keydown', (e) => { if (e.key === 'Enter') { drop(hover); stage.update(); } });
  const show = () => waiting.show(!full());
  stage.again.push(show);
  show();
  stage.numbers(() => `${full() ? '[d:all queens stand]' : free().length ? `row ${put.length + 1} of ${n}: ${free().length} free` : `[c:row ${put.length + 1}: no free square]`} | placed: ${placed}, taken back: ${back}`);
  stage.choice({ label: 'Size of the board', options: ['4 queens', '6 queens'], get: () => (n - 4) / 2, set: (i) => { n = 4 + i * 2; start(); } });
  let wait = 0;
  const clock = stage.motion((s) => { if (!going) { clock.rest(); return; } wait += s; if (wait > 0.09) { wait = 0; step(); stage.update(); } }, { go: false });
  const run = () => { if (full()) takeBack(); going = true; if (stage.calm) { while (going) step(); } else clock.go(); };
  stage.buttons([['Take back', () => { going = false; takeBack(); }], [() => (going ? 'Stop' : 'By the rule'), () => { if (going) going = false; else run(); }], ['Start again', start]]);
  const GOAL = { stuck: [4, [0, 2]], four: [4, [1, 3, 0, 2]] };
  const solve = (name) => () => { const [k, list] = GOAL[name]; if (n !== k) n = k; start(); list.forEach(set); stage.update(); };
  const play = (name) => async (film) => {
    const [, list] = GOAL[name];
    while (put.some((c, r) => c !== list[r])) await film.press('Take back', 0.3);
    for (const c of list.slice(put.length)) await film.tap(X0 + (c + 0.5) * SIZE / n, 4 + (put.length + 0.5) * SIZE / n);
  };
  return {
    checks: { stuck: () => n === 4 && put[0] === 0 && !full() && !free().length, four: () => n === 4 && full(), six: () => n === 6 && full() },
    solve: { stuck: solve('stuck'), four: solve('four'), six: () => { n = 6; start(); going = true; while (going) step(); stage.update(); } },
    film: { stuck: play('stuck'), four: play('four'), six: async (film) => { await film.press('6 queens'); await film.press('By the rule', 6); } },
  };
});
