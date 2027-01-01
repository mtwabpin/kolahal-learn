// One question to three tables, in six orders. A table is pulled to another place, and every row that is then read is counted. Counts and plans are those of SQLite (see the lesson).
visual('programming-query-order', (stage) => {
  const W = 360, H = 318, X = [62, 180, 298], HEAD = 24, TOP = 54, PITCH = 8.2, ROWS = 15, MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px';
  const NAMES = ['readers', 'loans', 'books'], COLORS = ['a', 'b', 'e'], MIA = 5;
  const loans = Array.from({ length: 60 }, (_, k) => ({ reader: (k + 1) * 7 % 12 + 1, book: (k + 1) * 11 % 30 + 1 })), SIZE = [12, 60, 30];
  let order = [1, 2, 0], pull = null; // order: which table is in the outer, the middle and the inner loop. pull: { t, x } while a table is held
  /** Goes through the loops as the database does: for each table how often it was asked, how many rows were read in all, which ones, and the plan's line. */
  function run() {
    const out = [], had = new Set();
    let found = [{}]; // what has been put together so far: the row of each table that was read
    for (const t of order) {
      const read = new Set(), next = [], links = [];
      const way = t === 0 && had.has(1) || t === 2 && had.has(1) ? 'key' : t === 1 && had.has(0) ? 'index' : 'scan';
      let rows = 0;
      for (const f of found) {
        const list = way === 'scan' ? [...Array(SIZE[t]).keys()] : way === 'index' ? loans.flatMap((l, i) => (l.reader - 1 === f[0] ? [i] : [])) : [(t ? loans[f[1]].book : loans[f[1]].reader) - 1];
        for (const r of list) {
          rows++;
          read.add(r);
          const all = { ...f, [t]: r }, l = loans[all[1]];
          if (t === 0 && r !== MIA - 1) continue; // WHERE name = 'Mia'
          if (l && (all[0] !== undefined && l.reader - 1 !== all[0] || all[2] !== undefined && l.book - 1 !== all[2])) continue;
          next.push(all);
          links.push(all);
        }
      }
      const line = [`${way === 'scan' ? 'SCAN' : 'SEARCH'} ${NAMES[t]}`, { scan: '', index: 'USING INDEX by_reader (reader=?)', key: 'USING INTEGER PRIMARY KEY (rowid=?)' }[way]];
      out.push({ t, loops: found.length, rows, read, links, line });
      found = next;
      had.add(t);
    }
    return out;
  }
  const total = () => run().reduce((s, o) => s + o.rows, 0);
  const svg = stage.svg(W, H, 'Three tables side by side, a dot for each row. Rows that were read are filled, and lines join those that belong together');
  const g = svg.group();
  const wide = (t) => Math.ceil(SIZE[t] / ROWS), dot = (t, r, slot) => [X[slot] + (Math.floor(r / ROWS) - (wide(t) - 1) / 2) * 13, TOP + 6 + r % ROWS * PITCH];
  const ring = ([x, y]) => `M${round(x - 3.4, 1)} ${round(y, 1)}a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z`;
  const near = (x) => X.reduce((b, v, i) => (Math.abs(v - x) < Math.abs(X[b] - x) ? i : b), 0);
  function draw() {
    if (pull && !stage.held) { const { t, x } = pull; pull = null; place(t, near(x)); }
    g.clear();
    const all = run(), ink = (n, x, y, words, cls = '') => g.add('text', { x, y, class: cls, style: n ? MONO : null }, words);
    // Rows that aren't read lie behind the lines.
    all.forEach((o, slot) => { let d = ''; for (let r = 0; r < SIZE[o.t]; r++) if (!o.read.has(r)) d += ring(dot(o.t, r, slot)); g.add('path', { d, class: 'grid' }); });
    all.slice(1).forEach((o, k) => {
      const before = all[k], d = new Set(o.links.map((f) => { const p = dot(before.t, f[before.t], k), q = dot(o.t, f[o.t], k + 1); return `M${p.map((v) => round(v, 1)).join(' ')}L${q.map((v) => round(v, 1)).join(' ')}`; }));
      g.add('path', { d: [...d].join(''), class: `d ${d.size < 9 ? 'bold' : ''}`, style: d.size < 9 ? '' : 'stroke-opacity:.45' });
    });
    all.forEach((o, slot) => {
      const c = COLORS[o.t], kept = new Set(o.links.map((f) => f[o.t]));
      let some = '', good = '';
      for (let r = 0; r < SIZE[o.t]; r++) if (o.read.has(r)) { if (kept.has(r)) good += ring(dot(o.t, r, slot)); else some += ring(dot(o.t, r, slot)); }
      g.add('path', { d: some, class: `${c} area` });
      g.add('path', { d: good, class: `${c} solid` });
      ink(0, X[slot], TOP + ROWS * PITCH + 17, o.loops > 1 ? `${o.loops} × ${o.rows / o.loops} = ${o.rows}` : `${o.rows}`, `${c} strong middle`);
      const y = 226 + all.slice(0, slot).reduce((s, v) => s + (v.line[1] ? 2 : 1), 0) * 17;
      ink(1, 10, y, o.line[0], c);
      if (o.line[1]) ink(1, 24, y + 17, o.line[1]);
    });
    g.add('line', { x1: 8, x2: W - 8, y1: 205, y2: 205, class: 'grid' });
    all.forEach((o, slot) => {
      const x = pull?.t === o.t ? pull.x : X[slot];
      g.add('rect', { x: x - 46, y: HEAD - 16, width: 92, height: 32, rx: 9, style: 'fill:var(--card)' });
      g.add('rect', { x: x - 46, y: HEAD - 16, width: 92, height: 32, rx: 9, class: `${COLORS[o.t]} area bold` });
      g.add('path', { d: `M${x - 35} ${HEAD - 4}l-4 4l4 4M${x + 35} ${HEAD - 4}l4 4l-4 4`, class: COLORS[o.t] });
      g.add('text', { x, y: HEAD + 5, class: 'middle', style: 'stroke:none;fill:var(--text)' }, NAMES[o.t]);
    });
  }
  function place(t, to) { order = order.filter((v) => v !== t); order.splice(to, 0, t); }
  stage.drawn(draw);
  NAMES.forEach((name, t) => stage.handle({
    at: () => [pull?.t === t ? pull.x : X[order.indexOf(t)], HEAD], way: 'sideways', to: (x) => { pull = { t, x: limit(x, 50, W - 50) }; },
    axes: [{ label: `Place of the table ${name}`, min: 1, max: 3, step: 1, get: () => order.indexOf(t) + 1, set: (v) => place(t, Math.round(v) - 1) }],
  }));
  stage.numbers(() => `Rows read: **${total()}** | the answer: 5 titles, in any order`);
  const put = (...list) => () => { order = list; stage.update(); };
  // In the film each table in turn goes to its place, from the left.
  const film = (...goal) => async (f) => { for (let i = 0; i < 3; i++) if (order[i] !== goal[i]) await f.move([X[order.indexOf(goal[i])], HEAD], [X[i], HEAD], 1); await f.wait(0.5); };
  return {
    checks: { few: () => !stage.held && total() === 22, many: () => !stage.held && total() === 1890 },
    solve: { few: put(0, 1, 2), many: put(2, 1, 0) },
    film: { few: film(0, 1, 2), many: film(2, 1, 0) },
  };
});
