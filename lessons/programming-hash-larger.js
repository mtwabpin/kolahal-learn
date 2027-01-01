// A table that doubles: a finger pulls its floor down, and each key stays in its column. One more binary digit says whether it goes down.
visual('programming-hash-larger', (stage) => {
  const W = 360, H = 318, WIDE = 41, HIGH = 44, LEFT = 24, TOP = 88, INK = 'stroke:none;fill:var(--text)', MONO = `${INK};font-family:var(--mono);font-size:11.5px;font-weight:600`;
  const KEYS = [17, 0, 9, 23, 15, 11, 22, 18, 25, 26, 13, 7, 1, 28, 2, 3], bits = (n, k) => n.toString(2).padStart(k, '0');
  let rows = 1, put = 3, again = 0, floor = null, before = null, grew = 0, shrank = false, said = '', slow = null; // again: keys that were handled once more. floor: where the finger has it. before: rows when it was taken
  const size = () => rows * 8, most = (r = rows) => r * 6, room = () => put < most();
  const begin = () => { [rows, put, again, floor, before, grew, shrank, said] = [1, 3, 0, null, null, 0, false, '']; };
  const row = (key) => Math.floor((key % size()) / 8), below = (r) => TOP + r * HIGH;
  /** Where each key is in the picture: its cell, and the second one in a cell under the first. */
  function spots() {
    const out = [], used = {};
    for (const key of KEYS.slice(0, put)) { const p = key % size(), k = used[p] = (used[p] ?? 0) + 1; out.push([LEFT + (key % 8 + 0.5) * WIDE, below(row(key)) + (k === 1 ? 12.5 : 31.5)]); }
    return out;
  }
  const svg = stage.svg(W, H, 'A table with eight columns, keys written in binary in its cells, and a floor that can be pulled down');
  const g = svg.group(), edge = () => floor ?? below(rows);
  const draw = () => {
    if (before !== null && !stage.held) {
      if (rows !== before) { again += put; if (rows > before) grew = Math.max(grew, rows); else shrank = true; said = ''; }
      floor = before = null;
    }
    g.clear();
    const y = edge(), names = rows === 1 ? 0 : rows === 2 ? 1 : 2;
    g.add('text', { x: 4, y: 15 }, room() && put < KEYS.length ? 'Next key:' : put < KEYS.length ? 'More than three quarters would be full' : 'All 16 keys are in');
    if (room() && put < KEYS.length) g.add('text', { x: 70, y: 15, style: `${MONO};font-size:13px` }, `${bits(KEYS[put], 5)} = ${KEYS[put]}`);
    g.add('text', { x: 4, y: 46 }, 'last three digits');
    for (let c = 0; c < 8; c++) g.add('text', { x: LEFT + (c + 0.5) * WIDE, y: 72, class: 'middle a', style: 'font-family:var(--mono);stroke:none;fill:var(--c);font-weight:600' }, bits(c, 3));
    for (let r = 0; r < 4; r++) {
      const top = below(r);
      if (top >= y - 1) break;
      if (names) g.add('text', { x: 2, y: top + 27, class: 'b', style: 'font-family:var(--mono);stroke:none;fill:var(--c);font-weight:600' }, r < rows ? bits(r, names) : '');
      for (let c = 0; c < 8; c++) g.add('rect', { x: LEFT + c * WIDE + 1, y: top + 1, width: WIDE - 2, height: Math.max(0, Math.min(HIGH, y - top) - 2), rx: 5, class: r < rows ? 'f' : 'grid' });
    }
    spots().forEach(([x, to], i) => {
      const from = slow?.at[i], p = slow ? 1 - (1 - Math.min(slow.t / 0.5, 1)) ** 3 : 1, yy = from ? from[1] * (1 - p) + to * p : to, key = KEYS[i], text = bits(key, 5);
      g.add('rect', { x: x - 19, y: yy - 9, width: 38, height: 18, rx: 4, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x: x - 19, y: yy - 9, width: 38, height: 18, rx: 4, class: `${row(key) ? 'b' : 'a'} area ${i === put - 1 ? 'bold' : ''}` });
      g.add('text', { x, y: yy + 4, class: 'middle', style: MONO }, text);
    });
    g.add('line', { x1: LEFT - 4, x2: LEFT + 8 * WIDE + 4, y1: y, y2: y, class: 'e heavy' });
    g.add('circle', { cx: 188, cy: y + 14, r: 14, class: 'e halo' });
    g.add('circle', { cx: 188, cy: y + 14, r: 8, class: 'e grip' });
  };
  const run = stage.motion((t) => { if (!slow) { run.rest(); return; } slow.t += t; if (slow.t > 0.5) { slow = null; run.rest(); } draw(); }, { go: false, held: false });
  stage.drawn(draw);
  /** Another number of rows: 1, 2 or 4, as long as each key finds a place. */
  function open(r) {
    if (r === rows) return;
    const at = spots();
    rows = r;
    if (!stage.calm) { slow = { t: 0, at }; run.go(); }
  }
  const least = () => (put > 16 ? 4 : put > 8 ? 2 : 1);
  function pull(y) {
    before ??= rows;
    floor = limit(y, below(least()), below(4));
    const r = (floor - TOP) / HIGH;
    open(Math.max(least(), r < 1.5 ? 1 : r < 3 ? 2 : 4));
  }
  stage.handle({
    at: () => [188, edge() + 14], way: 'upright', to: (_, y) => pull(y - 14),
    axes: [{ label: 'Rows of eight places', min: 1, max: 4, step: 1, get: () => rows, set: (v) => pull(below(v > rows ? (rows === 1 ? 2 : 4) : v < rows ? (rows === 4 ? 2 : 1) : rows)) }],
  });
  const add = () => { if (put >= KEYS.length) return; if (!room()) said = 'Pull the floor down first'; else { put++; said = ''; } };
  stage.numbers(() => said || `${put} keys in ${size()} places | handled again: ${again}`);
  stage.buttons([['Put the next one in', add], ['Start again', begin]]);
  const grow = (r, n) => { while (rows < r) { put = most(); before = rows; open(rows * 2); before = null; again += put; grew = rows; } put = n; };
  const solve = (f) => () => { f(); floor = before = null; stage.update(); };
  const fill = async (film) => { while (room()) await film.press('Put the next one in', 0.15); };
  const down = (film, from, to) => film.move([188, below(from) + 14], [188, below(to) + 14], 1.3);
  return {
    checks: { two: () => !stage.held && rows === 2 && put >= 6, four: () => !stage.held && rows === 4 && put >= 12, back: () => !stage.held && shrank && rows < grew },
    solve: { two: solve(() => { begin(); grow(2, 6); }), four: solve(() => { begin(); grow(4, 12); }), back: solve(() => { begin(); grow(4, 12); rows = 2; again += put; shrank = true; }) },
    film: {
      two: async (film) => { await fill(film); await down(film, 1, 2); },
      four: async (film) => { await fill(film); await down(film, 2, 4); },
      back: (film) => down(film, 4, 2),
    },
  };
});
