// One formula, copied into 16 cells. Dollar signs hold parts of its addresses, and a ring shows which two cells a copy reads.
visual('programming-sheet-dollar', (stage) => {
  const W = 360, TOP = 24, ROW = 36, LEFT = 28, COL = 66, N = 5, LETTERS = 'ABCDE';
  const pins = [false, false, false, false]; // column and row of the first address, column and row of the second
  let r = 2, c = 1; // the copy in the ring. Columns count from 0, rows as in the sheet
  /** The two cells that the copy in column c, row r reads: what isn't held has moved as far as the copy. */
  const first = (c, r) => [pins[0] ? 0 : c - 1, pins[1] ? 2 : r], second = (c, r) => [pins[2] ? 1 : c, pins[3] ? 1 : r - 1];
  const value = (c, r) => (c === 0 ? r : r === 1 ? c + 1 : value(...first(c, r)) * value(...second(c, r))); // the edges have the numbers 2 to 5
  const shown = (v) => (v > 9999 ? '###' : String(v)), name = ([c, r], col, row) => `${col ? '$' : ''}${LETTERS[c]}${row ? '$' : ''}${r}`;
  const x = (c) => LEFT + c * COL, y = (r) => TOP + (r - 1) * ROW;

  const svg = stage.svg(W, 326, 'A sheet of 16 cells that all have a copy of one formula, and under it the four parts of its two addresses, to hold or to let go');
  const cells = [];
  for (let i = 0; i < N; i++) {
    svg.add('text', { x: x(i) + COL / 2, y: TOP - 8, class: 'f middle' }, LETTERS[i]);
    svg.add('text', { x: 14, y: y(i + 1) + ROW / 2 + 5, class: 'f middle' }, i + 1);
  }
  for (let j = 1; j <= N; j++) for (let i = 0; i < N; i++) svg.add('rect', { x: x(i), y: y(j), width: COL, height: ROW, class: 'grid' });
  svg.add('rect', { x: x(1), y: y(2), width: COL * 4, height: ROW * 4, class: 'e area plain', style: 'fill-opacity:.08' });
  const frames = ['a', 'b'].map((k) => svg.add('rect', { width: COL - 4, height: ROW - 4, rx: 4, class: `${k} area bold`, style: 'stroke-width:3' }));
  const ring = svg.add('rect', { width: COL - 2, height: ROW - 2, rx: 4, class: 'e bold' });
  for (let j = 1; j <= N; j++) for (let i = 0; i < N; i++) if (i || j > 1) cells.push([i, j, svg.add('text', { x: x(i) + COL - 7, y: y(j) + ROW / 2 + 5, class: 'end', style: `stroke:none;fill:var(--text)${i && j > 1 ? '' : ';font-weight:700'}` })]);
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // The formula as it was written into B2, in four parts that are tapped.
  const TILE = 238, WIDE = 62, PARTS = [['A', 'a', 62, 'column A of the first address'], ['2', 'a', 128, 'row 2 of the first address'], ['B', 'b', 222, 'column B of the second address'], ['1', 'b', 288, 'row 1 of the second address']];
  svg.add('text', { x: 4, y: 225, style: 'stroke:none' }, 'Written into B2. Tap a part to hold it:');
  svg.add('text', { x: 46, y: TILE + 36, class: 'strong middle', style: 'stroke:none;font-size:20px' }, '=');
  svg.add('text', { x: 206, y: TILE + 38, class: 'strong middle', style: 'stroke:none;font-size:20px' }, '*');
  const tiles = PARTS.map(([t, k, at, label], i) => {
    const box = svg.add('rect', { x: at, y: TILE, width: WIDE, height: 58, rx: 12, role: 'switch', tabindex: 0, 'aria-label': `Hold ${label}`, style: 'pointer-events:all;cursor:pointer' });
    box.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pins[i] = !pins[i]; stage.update(); } });
    return { box, k, t, text: svg.add('text', { x: at + WIDE / 2, y: TILE + 37, class: 'middle', style: 'stroke:none;fill:var(--text);font-family:var(--mono);font-size:22px;font-weight:700;pointer-events:none' }) };
  });
  const copy = svg.add('text', { x: 4, y: 318, style: 'stroke:none;fill:var(--text)' }), part = (k) => copy.appendChild(svg.add('tspan', { class: k, style: `font-family:var(--mono)${k ? ';fill:var(--c);font-weight:700' : ''}` }));
  const where = copy.appendChild(svg.add('tspan')), eq = part(''), one = part('a'), star = part(''), two = part('b');
  eq.textContent = '='; star.textContent = '*';
  stage.drawn(() => {
    for (const [i, j, e] of cells) svg.set(e, {}, shown(value(i, j)));
    [first(c, r), second(c, r)].forEach(([i, j], k) => svg.set(frames[k], { x: x(i) + 2, y: y(j) + 2 }));
    svg.set(ring, { x: x(c) + 1, y: y(r) + 1 });
    for (const e of [halo, grip]) svg.set(e, { cx: x(c) + 16, cy: y(r) + ROW / 2 });
    tiles.forEach(({ box, k, t, text }, i) => { svg.set(box, { class: pins[i] ? `${k} area bold` : `${k} dashed`, 'aria-checked': pins[i] }); svg.set(text, {}, `${pins[i] ? '$' : ''}${t}`); });
    svg.set(where, {}, `The copy in ${LETTERS[c]}${r} says `);
    svg.set(one, {}, name(first(c, r), pins[0], pins[1]));
    svg.set(two, {}, name(second(c, r), pins[2], pins[3]));
  });
  stage.tap((px, py) => {
    const i = py >= TILE - 4 && py <= TILE + 62 ? PARTS.findIndex(([, , at]) => px >= at - 2 && px <= at + WIDE + 2) : -1;
    if (i >= 0) { pins[i] = !pins[i]; stage.update(); }
  });
  const col = (v) => { c = limit(Math.round(v), 1, 4); }, row = (v) => { r = limit(Math.round(v), 2, 5); };
  stage.handle({
    at: () => [x(c) + 16, y(r) + ROW / 2], to: (px, py) => { col((px - 16 - LEFT) / COL); row((py - TOP) / ROW + 0.5); },
    axes: [{ label: 'Column of the copy', min: 1, max: 4, step: 1, get: () => c, set: col, say: (v) => LETTERS[v] }, { label: 'Row of the copy', min: 2, max: 5, step: 1, get: () => r, set: row }],
  });
  const held = (s) => pins.every((p, i) => p === (s[i] === '1')), set = (s, at) => () => { [...s].forEach((p, i) => { pins[i] = p === '1'; }); if (at) [c, r] = at; stage.update(); };
  const tapTo = (s) => async (film) => { for (const i of [0, 1, 2, 3]) if (pins[i] !== (s[i] === '1')) { await film.tap(PARTS[i][2] + WIDE / 2, TILE + 29); await film.wait(0.3); } };
  return {
    checks: { loose: () => !stage.held && held('0000') && c === 3 && r === 4, table: () => !stage.held && held('1001'), all: () => !stage.held && held('1111') },
    solve: { loose: set('0000', [3, 4]), table: set('1001'), all: set('1111') },
    film: { table: tapTo('1001'), all: tapTo('1111') },
  };
});
