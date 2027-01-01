// Which table does a fact belong to? A column is carried from table to table. Every cell shows the values it would have to hold: one that is there already, one of its own, or several at once.
visual('programming-design-thing', (stage) => {
  const W = 360, H = 284, TOP = 104, ROW = 21, RAIL = 28, INK = 'stroke:none;fill:var(--text)';
  const PLACES = [['Mia', 'art', 81], ['Mia', 'math', 74], ['Ben', 'math', 90], ['Ben', 'music', 65], ['Zoe', 'art', 77], ['Zoe', 'math', 88], ['Zoe', 'music', 92], ['Raj', 'math', 59]];
  const BORN = { Mia: 2011, Ben: 2010, Zoe: 2011, Raj: 2010 }, ROOM = { art: 4, math: 12, music: 7 };
  const FACTS = [['room', (p) => p[1], (p) => ROOM[p[1]]], ['born', (p) => p[0], (p) => BORN[p[0]]], ['points', (p) => `${p[0]} ${p[1]}`, (p) => p[2]]]; // name, what it is about, its value
  const TABLES = [
    { name: 'pupils', x: 2, label: 40, wide: 100, rows: ['Mia', 'Ben', 'Zoe', 'Raj'], of: (p) => p[0] },
    { name: 'courses', x: 112, label: 46, wide: 106, rows: ['art', 'math', 'music'], of: (p) => p[1] },
    { name: 'places', x: 228, label: 76, wide: 130, rows: PLACES.map((p) => `${p[0]} ${p[1]}`), of: (p) => `${p[0]} ${p[1]}` },
  ];
  let fact = 0, pull = null, tried = false; // pull: where the finger has the column
  const at = [2, 2, 2];
  const mid = (t) => TABLES[t].x + TABLES[t].wide / 2, near = (x) => [0, 1, 2].reduce((b, t) => (Math.abs(mid(t) - x) < Math.abs(mid(b) - x) ? t : b), 0);
  /** The cells of the column in table t: for each row its values, and whether all of it stands in a row above. */
  function cells(f, t) {
    const [, about, value] = FACTS[f], had = new Set();
    return TABLES[t].rows.map((name) => {
      const mine = new Map(PLACES.filter((p) => TABLES[t].of(p) === name).map((p) => [about(p), value(p)])), copy = [...mine.keys()].every((k) => had.has(k));
      for (const k of mine.keys()) had.add(k);
      return { values: [...mine.values()], copy };
    });
  }
  const now = () => cells(fact, at[fact]), copies = () => now().filter((c) => c.values.length === 1 && c.copy).length, full = () => now().filter((c) => c.values.length > 1).length;
  const svg = stage.svg(W, H, 'Three tables, of pupils, courses and places in a course, and a column that can be put into each of them'), g = svg.group();
  stage.drawn(() => {
    if (!stage.held) pull = null;
    g.clear();
    const t0 = at[fact], x0 = pull ?? mid(t0);
    g.add('line', { x1: mid(0), x2: mid(2), y1: RAIL, y2: RAIL, class: 'grid' });
    TABLES.forEach((t, k) => {
      g.add('circle', { cx: mid(k), cy: RAIL, r: 3, class: 'f solid plain' });
      g.add('text', { x: t.x + 4, y: 76, class: 'strong' }, t.name);
      if (k === t0) g.add('text', { x: t.x + t.label + 5, y: 96 }, FACTS[fact][0]);
      const list = k === t0 ? now() : null;
      t.rows.forEach((name, r) => {
        const y = TOP + r * ROW, own = list?.[r];
        g.add('rect', { x: t.x, y, width: list ? t.label : t.wide, height: ROW - 3, rx: 5, class: 'grid' });
        g.add('text', { x: t.x + 5, y: y + 14, style: INK }, name);
        if (!own) return;
        const many = own.values.length > 1;
        g.add('rect', { x: t.x + t.label + 2, y, width: t.wide - t.label - 2, height: ROW - 3, rx: 5, class: `${many ? 'c' : own.copy ? 'b' : 'd'} area` });
        g.add('text', { x: t.x + t.label + 7, y: y + 14, style: INK }, many ? `${own.values.length} values` : own.values[0]);
      });
    });
    g.add('rect', { x: x0 - 42, y: RAIL - 18, width: 84, height: 36, rx: 10, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: x0 - 42, y: RAIL - 18, width: 84, height: 36, rx: 10, class: 'e area bold' });
    g.add('text', { x: x0, y: RAIL + 5, class: 'middle', style: `${INK};font-weight:600` }, FACTS[fact][0]);
    g.add('path', { d: `M${x0 - 32} ${RAIL - 4}l-4 4l4 4M${x0 + 32} ${RAIL - 4}l4 4l-4 4`, class: 'e' });
  });
  const put = (t) => { at[fact] = t; if (fact === 2 && t !== 2) tried = true; };
  stage.handle({
    at: () => [pull ?? mid(at[fact]), RAIL], way: 'sideways', to: (x) => { pull = limit(x, mid(0) - 8, mid(2) + 8); put(near(pull)); },
    axes: [{ label: 'The table that gets the column', min: 1, max: 3, step: 1, get: () => at[fact] + 1, set: (v) => put(Math.round(v) - 1), say: (v) => TABLES[Math.round(v) - 1].name }],
  });
  stage.numbers(() => (full() ? `[c:${full()} ${full() === 1 ? 'cell needs' : 'cells need'} several values at once]` : `written **${now().length}** times | ${copies() ? `[b:copies: ${copies()}]` : '[d:no copies]'}`));
  stage.choice({ label: 'The column to carry', options: FACTS.map((f) => f[0]), get: () => fact, set: (i) => { fact = i; } });
  const go = (f, t) => () => { fact = f; at[f] = t; stage.update(); };
  return {
    checks: { room: () => !stage.held && at[0] === 1, born: () => !stage.held && at[0] === 1 && at[1] === 0, points: () => !stage.held && fact === 2 && tried && at[2] === 2 },
    solve: { room: go(0, 1), born: () => { at[0] = 1; go(1, 0)(); }, points: () => { fact = 2; tried = true; at[2] = 2; stage.update(); } },
    film: { points: async (film) => { if (fact !== 2) await film.press('points', 0.4); await film.move([mid(2), RAIL], [mid(0), RAIL], 1.2); await film.wait(1); await film.move([mid(0), RAIL], [mid(2), RAIL], 1.2); await film.wait(0.4); } },
  };
});
