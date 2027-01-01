// A asks the same question twice. B's change is pushed along the time between them, and for each isolation level stands what A gets: what the standard permits, or what PostgreSQL does.
visual('programming-changing-twice', (stage) => {
  const W = 360, H = 306, READ = [172, 290], LONG = 80, AY = 40, BY = 92, TOP = 148, ROW = 34, LEVELS = ['Read uncommitted', 'Read committed', 'Repeatable read', 'Serializable'], INK = 'stroke:none;fill:var(--text)', CLEAR = 'paint-order:stroke;stroke:var(--card);stroke-width:5';
  let start = 265, standard = 0, adds = 0; // start: where B writes. Its COMMIT is LONG later. adds: B puts in a row instead of changing one
  /** What a reading of A can give at this level: [the sum, whether it was never committed]. */
  function answer(level, k) {
    const t = READ[k], wrote = start < t, done = start + LONG < t, first = start + LONG < READ[0];
    if (level === 0 && standard && wrote) return [110, !done];
    if (level < 2) return [done ? 110 : 100, false];
    if (level === 2 && standard && adds) return [done ? 110 : 100, false];
    return [first ? 110 : 100, false];
  }
  const between = () => start + LONG > READ[0] && start + LONG < READ[1], dirty = () => [0, 1].some((k) => answer(0, k)[1]);
  const svg = stage.svg(W, H, 'Time goes to the right. Transaction A reads twice, transaction B writes and commits, and below are the answers at four levels'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    for (const x of READ) g.add('line', { x1: x, x2: x, y1: AY + 16, y2: TOP + 4 * ROW - 8, class: 'a dashed' });
    g.add('text', { x: 4, y: AY + 5, class: 'a strong' }, 'A');
    g.add('line', { x1: 24, x2: W - 6, y1: AY, y2: AY, class: 'axis' });
    READ.forEach((x, k) => { g.add('circle', { cx: x, cy: AY, r: 11, class: 'a solid' }); g.add('text', { x, y: AY + 5, class: 'middle on' }, k + 1); g.add('text', { x, y: AY - 20, class: 'middle' }, k ? 'sum again' : 'sum'); });
    g.add('text', { x: 4, y: BY + 5, class: 'b strong' }, 'B');
    g.add('line', { x1: 24, x2: W - 6, y1: BY, y2: BY, class: 'axis' });
    g.add('rect', { x: start, y: BY - 13, width: LONG, height: 26, rx: 8, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: start, y: BY - 13, width: LONG, height: 26, rx: 8, class: 'b area bold' });
    g.add('text', { x: start - 4, y: BY + 32, style: CLEAR }, adds ? 'adds' : 'writes');
    g.add('text', { x: start + LONG + 6, y: BY + 32, class: 'end', style: CLEAR }, 'commit');
    g.add('circle', { cx: start + LONG / 2, cy: BY, r: 14, class: 'b halo' });
    g.add('circle', { cx: start + LONG / 2, cy: BY, r: 8, class: 'b grip' });
    LEVELS.forEach((name, l) => {
      const y = TOP + l * ROW, all = [answer(l, 0), answer(l, 1)], two = all[0][0] !== all[1][0];
      g.add('text', { x: 4, y: y + 18, style: INK }, name);
      all.forEach(([v, raw], k) => {
        const x = READ[k] - 26;
        g.add('rect', { x, y, width: 52, height: 26, rx: 7, style: 'fill:var(--card);stroke:none' });
        g.add('rect', { x, y, width: 52, height: 26, rx: 7, class: raw ? 'b area dashed bold' : two && k ? 'c area bold' : 'd area' });
        g.add('text', { x: READ[k], y: y + 18, class: 'middle', style: `${INK};font-weight:600` }, v);
      });
      if (two) g.add('text', { x: (READ[0] + READ[1]) / 2, y: y + 19, class: 'c strong middle' }, '≠');
    });
  });
  const set = (v) => { start = limit(Math.round((v - 5) / 10) * 10 + 5, 25, 265); };
  stage.handle({ at: () => [start + LONG / 2, BY], way: 'sideways', to: (x) => set(x - LONG / 2), axes: [{ label: 'When B writes', min: 25, max: 265, step: 10, get: () => start, set, say: (v) => `${v < READ[0] ? 'before' : 'after'} the first reading, commit ${v + LONG < READ[0] ? 'before the first' : v + LONG < READ[1] ? 'between the two' : 'after the second'}` }] });
  stage.numbers(() => (dirty() ? '[b:dashed]: never committed so far' : between() ? 'B commits between the two readings' : start > READ[1] - LONG ? 'B commits after both readings' : 'B commits before both readings'));
  stage.choice({ label: 'Whose rules', options: ['PostgreSQL', 'SQL standard'], get: () => standard, set: (v) => { standard = v; } });
  stage.choice({ label: 'What B does', options: ['B changes a row', 'B adds a row'], get: () => adds, set: (v) => { adds = v; } });
  const go = (...v) => () => { [start, standard, adds] = v; stage.update(); }, still = () => !stage.held;
  return {
    checks: { twice: () => still() && !standard && between(), dirty: () => still() && standard === 1 && dirty(), phantom: () => still() && standard === 1 && adds === 1 && between() && start > READ[0] },
    solve: { twice: go(145, 0, 0), dirty: go(245, 1, 0), phantom: go(195, 1, 1) },
  };
});
