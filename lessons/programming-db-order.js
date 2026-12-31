// ORDER BY: the rows of a table on the left, the same rows in the order that was asked for on the right, with a line for each. A tap on a column sorts by it.
visual('programming-db-order', (stage) => {
  const W = 360, H = 318, TOP = 94, ROW = 31, X = [10, 84, 122, 160], RIGHT = 254, GRIP = 344;
  const COLUMNS = ['team', 'gold', 'silver', 'bronze'], HEAD = ['team', 'gold', 'silv.', 'bron.'];
  const TEAMS = [['Foxes', 3, 1, 2], ['Owls', 2, 5, 4], ['Bears', 3, 4, 0], ['Hawks', 1, 2, 5], ['Wolves', 4, 0, 1], ['Seals', 2, 2, 2]], N = TEAMS.length;
  let keys = [], first = N; // keys: [column, whether from high to low], the first one counts most
  const compare = (a, b) => { for (const [c, down] of keys) if (a[c] !== b[c]) return (a[c] < b[c] ? -1 : 1) * (down ? -1 : 1); return 0; };
  // Ties keep the order of the table here. A database promises no order for them.
  const sorted = () => [...TEAMS].sort(compare);
  /** One tap sorts by a column, the next turns it round, a third takes it out. */
  function tapped(c) {
    const i = keys.findIndex((k) => k[0] === c), down = c > 0;
    if (i < 0) keys.push([c, down]);
    else if (keys[i][1] === down) keys[i][1] = !down;
    else keys.splice(i, 1);
  }
  const svg = stage.svg(W, H, 'Six teams with their medals as they are stored, and lines to the same teams in the order of the answer');
  const shapes = svg.group(), Y = (r) => TOP + r * ROW + ROW / 2;
  const sql = (y, text, c) => shapes.add('text', { x: 8, y, class: c, style: `font-family:var(--mono);fill:var(--c,var(--text));white-space:pre${text.length > 43 ? ';font-size:11px' : ''}` }, text);
  stage.drawn(() => {
    shapes.clear();
    sql(14, 'SELECT * FROM medals');
    if (keys.length) sql(33, `ORDER BY ${keys.map(([c, down]) => `${COLUMNS[c]}${down ? ' DESC' : ''}`).join(keys.length > 2 ? ',' : ', ')}`, 'a');
    if (first < N) sql(52, `LIMIT ${first}`, 'e');
    HEAD.forEach((name, c) => {
      const k = keys.findIndex((x) => x[0] === c), wide = c ? 36 : 58;
      shapes.add('rect', { x: X[c] - (c ? 18 : 6), y: 62, width: wide, height: 26, rx: 8, class: k < 0 ? 'f' : 'a area bold' });
      shapes.add('text', { x: c ? X[c] : X[c], y: 80, class: `${k < 0 ? 'f' : 'a'}${c ? ' middle' : ''}`, style: 'stroke:none;font-weight:600' }, name);
    });
    shapes.add('text', { x: RIGHT - 6, y: 80, class: 'strong' }, 'Answer');
    const list = sorted();
    TEAMS.forEach((t, r) => {
      const to = list.indexOf(t), on = to < first, c = on ? 'd' : 'f', y = Y(r), y2 = Y(to), a = X[3] + 20, b = RIGHT - 10;
      t.forEach((v, i) => shapes.add('text', { x: X[i], y: y + 5, class: i ? 'middle' : '', style: `stroke:none;fill:var(--text);${keys.some((k) => k[0] === i) ? 'font-weight:700' : ''}` }, v));
      shapes.add('path', { d: `M${a} ${y}C${a + 34} ${y} ${b - 34} ${y2} ${b} ${y2}`, class: on ? 'd bold' : 'grid' });
      if (on) shapes.add('rect', { x: RIGHT - 6, y: y2 - 13, width: W - RIGHT + 2, height: 26, rx: 7, class: 'd area' });
      shapes.add('text', { x: RIGHT + 4, y: y2 + 5, class: c, style: `stroke:none;fill:var(--${on ? 'text' : 'muted'});${on ? '' : 'opacity:.7'}` }, `${to + 1}  ${t[0]}`);
    });
    // A tie: nothing in the question says who comes first.
    if (keys.length) list.forEach((t, i) => {
      if (i + 1 === N || compare(t, list[i + 1])) return;
      shapes.add('circle', { cx: 324, cy: TOP + (i + 1) * ROW, r: 9, class: 'c', style: 'fill:var(--card)' });
      shapes.add('path', { d: `M319 ${TOP + (i + 1) * ROW - 2.5}h10m-10 5h10`, class: 'c bold' });
    });
    const y = TOP + first * ROW, x = GRIP;
    shapes.add('line', { x1: RIGHT - 8, x2: W - 2, y1: y, y2: y, class: 'e bold' });
    shapes.add('circle', { cx: x, cy: y + 14, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: y + 14, r: 8, class: 'e grip' });
  });
  COLUMNS.forEach((name, c) => {
    const e = svg.add('rect', { x: X[c] - (c ? 19 : 6), y: 54, width: c ? 38 : 60, height: 40, class: 'plain', role: 'button', tabindex: 0, 'aria-label': `Sort by ${name}`, style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); tapped(c); stage.update(); } });
  });
  stage.tap((x, y) => {
    if (y < 52 || y > 96 || x > 182) return;
    tapped(x < 65 ? 0 : x < 103 ? 1 : x < 141 ? 2 : 3);
    stage.update();
  });
  stage.handle({
    at: () => [GRIP, TOP + first * ROW + 14], way: 'upright', to: (x, y) => { first = limit(Math.round((y - 14 - TOP) / ROW), 1, N); },
    axes: [{ label: 'How many rows of the answer', min: 1, max: N, step: 1, get: () => first, set: (v) => { first = v; } }],
  });
  const ties = () => { const l = sorted(); return keys.length ? l.filter((t, i) => i && compare(l[i - 1], t) === 0).length : 0; };
  stage.numbers(() => (!keys.length ? (first < N ? `No order asked for: any ${first === 1 ? 'row is' : `${first} rows are`} right` : 'No order asked for: any order is right') : ties() ? `[c:=] ${ties() === 1 ? 'a tie' : `${ties()} ties`}: which comes first isn't settled` : 'Each place is settled'));
  stage.buttons([['Clear the order', () => { keys = []; }]]);
  const by = (...cols) => keys.length === cols.length && cols.every((c, i) => keys[i][0] === c && keys[i][1]);
  const set = (list, n) => () => { keys = list.map((k) => [...k]); first = n; stage.update(); };
  return {
    checks: { gold: () => by(1), tie: () => by(1, 2), three: () => by(1, 2) && first === 3, name: () => keys[0]?.[0] === 0 && !keys[0][1] },
    solve: { gold: set([[1, true]], N), tie: set([[1, true], [2, true]], N), three: set([[1, true], [2, true]], 3), name: set([[0, false]], 3) },
    film: {
      gold: async (film) => { await film.tap(84, 76); },
      tie: async (film) => { await film.tap(122, 76); },
      name: async (film) => { await film.press('Clear the order'); await film.wait(0.5); await film.tap(34, 76); },
    },
  };
});
