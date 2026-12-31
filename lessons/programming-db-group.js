// GROUP BY: the rows of a table are bricks as long as their days. A finger pulls them together, and each heap becomes one row of the answer.
visual('programming-db-group', (stage) => {
  const W = 360, H = 316, TOP = 72, ROW = 25, DAY = 3, LEFT = 104, RAIL = [70, 290, 296];
  const LOANS = [['7A', 'story', 14], ['7B', 'comic', 3], ['8A', 'story', 21], ['7A', 'comic', 5], ['8A', 'facts', 9], ['7B', 'story', 10], ['7A', 'facts', 11], ['8A', 'comic', 6]];
  const COLUMNS = ['class', 'kind'], HOW = ['COUNT', 'SUM', 'AVG'], COLORS = ['a', 'b', 'd'];
  let by = 0, how = 1, pull = 0; // by: 2 is no GROUP BY. pull: from 0, all rows apart, to 1, the heaps
  /** The heaps, in the order of their names: [{ name, rows }]. */
  const heaps = () => (by === 2 ? [''] : [...new Set(LOANS.map((l) => l[by]))].sort()).map((name) => ({ name, rows: LOANS.filter((l) => by === 2 || l[by] === name) }));
  const sum = (rows) => rows.reduce((s, r) => s + r[2], 0);
  const value = (rows) => [rows.length, sum(rows), sum(rows) / rows.length][how];
  const svg = stage.svg(W, H, 'Eight loans as bricks, which are pulled together to one row for each group');
  const shapes = svg.group();
  const text = (x, y, words, more = '', c = '') => shapes.add('text', { x, y, class: c, style: `stroke:none;${more}` }, words);
  stage.drawn(() => {
    shapes.clear();
    const mono = 'font-family:var(--mono);fill:var(--text)', call = how ? `${HOW[how]}(days)` : 'COUNT(*)', all = heaps(), t = pull, done = t === 1;
    text(8, 14, `SELECT ${by < 2 ? `${COLUMNS[by]}, ` : ''}${call}`, mono);
    text(8, 33, 'FROM loans', mono);
    if (by < 2) text(8, 52, `GROUP BY ${COLUMNS[by]}`, `${mono};font-weight:600`);
    const lane = (g) => TOP + 12 + g * 68, tall = (r) => ROW - 5 + (34 - ROW + 5) * t;
    all.forEach(({ name, rows }, g) => {
      let end = LEFT;
      const c = by === 2 ? 'e' : COLORS[g], each = sum(rows) / rows.length;
      rows.forEach((l) => {
        // At the end a brick is as long as it counts: 1 for COUNT, its days for SUM, and for AVG the days shared evenly.
        const r = LOANS.indexOf(l), wide = l[2] * DAY, last = how === 0 ? 24 : how === 2 ? each * DAY : wide;
        const x = LEFT + (end - LEFT) * t, y = TOP + r * ROW + (lane(g) - TOP - r * ROW) * t, w = wide + (last - wide) * t;
        const first = how === 2 && done && l !== rows[0];
        shapes.add('rect', { x, y, width: w - 2 * t, height: tall(), rx: 4, class: first ? `${c} dashed` : `${c} area` });
        if (!done) {
          text(8, TOP + r * ROW + 15, l[0], `fill:var(--text);opacity:${Math.max(0, 1 - 2 * t)}${by === 0 ? ';font-weight:700' : ''}`);
          text(44, TOP + r * ROW + 15, l[1], `fill:var(--text);opacity:${Math.max(0, 1 - 2 * t)}${by === 1 ? ';font-weight:700' : ''}`);
        }
        const inside = how === 0 && done ? '1' : how === 2 && done ? '' : l[2];
        if (inside !== '' && w > 8) text(x + (w - 2 * t) / 2, y + tall() / 2 + 5, inside, `fill:var(--text);opacity:${limit(Math.max(1 - 6 * t, 6 * t - 5), 0, 1)}`, 'middle'); // on the way the bricks pass each other
        end += last;
      });
      if (done) {
        text(8, lane(g) + 14, name || 'all', 'font-size:15px;font-weight:600', c);
        text(8, lane(g) + 36, is(value(rows), 1), 'font-size:18px;font-weight:700;fill:var(--text)');
      }
    });
    const [a, b, y] = RAIL, x = a + (b - a) * t;
    shapes.add('line', { x1: a, x2: b, y1: y, y2: y, class: 'grid', style: 'stroke-width:6' });
    shapes.add('line', { x1: a, x2: x, y1: y, y2: y, class: 'e', style: 'stroke-width:6' });
    text(a - 16, y + 5, 'rows', '', 'end');
    text(b + 16, y + 5, by === 2 ? 'one row' : 'groups');
    shapes.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
  });
  stage.handle({
    at: () => [RAIL[0] + (RAIL[1] - RAIL[0]) * pull, RAIL[2]], way: 'sideways', to: (x) => { pull = limit(snap((x - RAIL[0]) / (RAIL[1] - RAIL[0]), 0.02), 0, 1); if (pull > 0.95) pull = 1; },
    axes: [{ label: 'Pull the rows together', min: 0, max: 1, step: 0.05, get: () => pull, set: (v) => { pull = v; }, say: (v) => (v === 1 ? 'together' : v ? 'on the way' : 'apart') }],
  });
  stage.numbers(() => (pull === 1 ? `${LOANS.length} rows in, **${heaps().length}** ${by === 2 ? 'row' : 'rows'} out` : `${LOANS.length} loans, each with its days`));
  stage.choice({ label: 'Group by', options: ['by class', 'by kind', 'no groups'], get: () => by, set: (i) => { by = i; } });
  stage.choice({ label: 'What to work out', options: HOW, get: () => how, set: (i) => { how = i; } });
  const set = (b, h) => () => { [by, how, pull] = [b, h, 1]; stage.update(); };
  return {
    checks: { pull: () => pull === 1 && by === 0 && how === 1, count: () => pull === 1 && by === 1 && how === 0, average: () => pull === 1 && by === 1 && how === 2, one: () => pull === 1 && by === 2 },
    solve: { pull: set(0, 1), count: set(1, 0), average: set(1, 2), one: set(2, 2) },
  };
});
