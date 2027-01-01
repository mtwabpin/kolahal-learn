// The same file three times, line by line: in main, before, and in idea. A reader is pulled down and fills the result. Where both changed a line, it stops for an answer.
visual('programming-git-conflict', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', MONO = `${INK};font-family:var(--mono);font-size:12px`;
  //             main, before, idea. What Git makes of these files was tried in a repository
  const LINES = [['name = Quiz'], ['time = 60', 'time = 30', 'time = 30'], ['rows = 4'], ['lives = 5', 'lives = 3', 'lives = 1'], ['sound = on'], ['size = 10', 'size = 10', 'size = 20'], ['level = 1']].map((l) => (l.length > 1 ? l : [l[0], l[0], l[0]]));
  const CLASH = 3, TOP = 32, ROW = 37, W = 82, X = (c) => 4 + W * c, GX = 345, NAMES = ['main', 'before', 'idea', 'result'];
  let blind = 0, read = 0, chosen = null, drag = null; // read: how many lines are done. chosen: 0 for main's line, 2 for idea's
  const differs = (i) => LINES[i][0] !== LINES[i][2];
  /** Which version a line gets: 0, 1 or 2, or -1 if it can't be said. */
  const pick = (i) => { const [m, b, d] = LINES[i]; if (m === d) return 1; if (blind) return -1; if (d === b) return 0; if (m === b) return 2; return chosen ?? -1; };
  const most = () => (blind || chosen !== null ? LINES.length : CLASH + 1), open = () => !blind && chosen === null && read > CLASH;
  const unclear = () => LINES.filter((_, i) => i < read && pick(i) < 0).length;
  const svg = stage.svg(360, 296, 'Three versions of a file of seven lines side by side, and the result beside them'), g = svg.group();
  const C = ['a', 'f', 'b'];
  stage.drawn(() => {
    if (drag && !stage.held) { if (drag.x > X(2) + W) chosen = drag.c; drag = null; }
    read = Math.min(read, most());
    g.clear();
    NAMES.forEach((n, c) => g.add('text', { x: X(c) + W / 2, y: 20, class: `${['a', '', 'b', ''][c]} middle`, style: `${INK};font-weight:600;opacity:${blind && c === 1 ? 0.5 : 1}` }, n));
    const cell = (x, y, words, c, more = {}) => {
      g.add('rect', { x: x + 2, y: y + 2, width: W - 4, height: ROW - 6, rx: 7, class: c, ...more });
      if (words) g.add('text', { x: x + W / 2, y: y + ROW / 2 + 3, class: 'middle', style: `${MONO};font-size:11.5px` }, words);
    };
    LINES.forEach((l, i) => {
      const y = TOP + ROW * i, clash = i === CLASH && open();
      for (const c of [0, 1, 2]) {
        if (c === 1 && blind) { cell(X(1), y, '', 'f dashed'); continue; }
        const own = !blind && c !== 1 && l[c] !== l[1];
        cell(X(c), y, l[c], `${clash && c !== 1 ? 'c area bold' : own ? `${C[c]} area bold` : 'f area plain'}`, own ? {} : { style: 'fill-opacity:.12' });
      }
      const p = pick(i);
      if (i >= read) cell(X(3), y, '', 'f dashed');
      else if (p < 0) { cell(X(3), y, '', 'c area bold'); g.add('text', { x: X(3) + W / 2, y: y + ROW / 2 + 5, class: 'middle strong', style: INK }, '?'); }
      else cell(X(3), y, l[p], p === 1 ? 'f area plain' : `${C[p]} area bold`, p === 1 ? { style: 'fill-opacity:.12' } : {});
    });
    const gy = TOP + ROW * read - 1;
    g.add('line', { x1: 4, x2: GX, y1: gy, y2: gy, class: 'e bold' });
    g.add('circle', { cx: GX, cy: gy, r: 14, class: 'e halo' });
    g.add('circle', { cx: GX, cy: gy, r: 8, class: 'e grip' });
    if (drag) { const y = TOP + ROW * CLASH; g.add('rect', { x: drag.x - W / 2 + 2, y: y + 2, width: W - 4, height: ROW - 6, rx: 7, style: 'fill:var(--card);stroke:none' }); cell(drag.x - W / 2, y, LINES[CLASH][drag.c], `${C[drag.c]} area bold`); }
  });
  stage.handle({
    at: () => [GX, TOP + ROW * read - 1], way: 'upright', to: (x, y) => { read = limit(Math.round((y - TOP) / ROW), 0, most()); },
    axes: [{ label: 'Lines read', min: 0, max: 7, step: 1, get: () => read, set: (v) => { read = Math.min(v, most()); } }],
  });
  for (const c of [0, 2]) {
    const mid = X(c) + W / 2;
    const h = stage.handle({
      at: () => [drag?.c === c ? drag.x : mid, TOP + ROW * (CLASH + 0.5)], way: 'sideways', to: (x) => { drag = { c, x: limit(x, 45, X(3) + W / 2) }; },
      axes: [{ label: `Line 4 of ${NAMES[c]}: 1 takes it`, min: 0, max: 1, step: 1, get: () => (chosen === c ? 1 : 0), set: (v) => { if (v) chosen = c; else if (chosen === c) chosen = null; } }],
    });
    const show = () => h.show(!blind && read > CLASH);
    stage.again.push(show);
    show();
  }
  stage.numbers(() => `Lines read: **${read}** of 7 | unclear: **${unclear()}**`);
  stage.choice({ label: 'The version before', options: ['With the one before', 'Without it'], get: () => blind, set: (v) => { blind = v; read = 0; chosen = null; } });
  const go = (b, r, c) => () => { [blind, read, chosen, drag] = [b, r, c, null]; stage.update(); };
  const down = (film, r, s = 1.4) => film.move([GX, TOP + ROW * read - 1], [GX, TOP + ROW * r - 1], s);
  return {
    checks: { stop: () => open(), solved: () => !blind && chosen !== null && read === 7, blind: () => blind === 1 && read === 7 },
    solve: { stop: go(0, 4, null), solved: go(0, 7, 2), blind: go(1, 7, null) },
    film: {
      stop: (film) => down(film, 4),
      solved: async (film) => { await film.move([X(2) + W / 2, TOP + ROW * 3.5], [X(3) + W / 2, TOP + ROW * 3.5], 0.9); await down(film, 7, 1); },
      blind: async (film) => { await film.press('Without it', 0.3); await down(film, 7); },
    },
  };
});
