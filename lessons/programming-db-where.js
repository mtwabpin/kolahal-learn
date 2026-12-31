// A question to a table: WHERE keeps rows, SELECT keeps columns. A finger pulls the cut across the bars of the pages, and taps the heads of the columns.
visual('programming-db-where', (stage) => {
  const W = 360, H = 300, TOP = 92, ROW = 25, LONG = 0.53, X = [8, 88, 142], MOST = 350;
  const BOOKS = [['Moon Dogs', 'comic', 96], ['Night Bus', 'story', 180], ['Red Kite', 'story', 320], ['Bee Book', 'facts', 64], ['Zig Zag', 'comic', 120], ['Ice Map', 'facts', 240], ['Old Salt', 'story', 140]];
  const COLUMNS = ['title', 'kind', 'pages'], KINDS = ['', 'comic', 'facts', 'story'], WIDE = [76, 50, 210];
  let cut = 250, kind = 0, word = 0, picked = [true, true, true]; // word: 0 is AND, 1 is OR
  const short = (b) => b[2] < cut, right = (b) => b[1] === KINDS[kind];
  const stays = (b) => (!kind ? short(b) : word ? short(b) || right(b) : short(b) && right(b));
  const answer = () => BOOKS.filter(stays);
  /** A tap on the head of a column takes it in or out. One has to stay. */
  const pick = (i) => { if (!picked[i] || picked.filter(Boolean).length > 1) picked[i] = !picked[i]; };

  const svg = stage.svg(W, H, 'A table of seven books, the question that is asked, and the rows and columns of the answer');
  const shapes = svg.group(), at = (pages) => X[2] + pages * LONG, foot = TOP + BOOKS.length * ROW;
  const sql = (y, parts) => {
    const line = shapes.add('text', { x: 8, y, style: 'font-family:var(--mono);font-variant-ligatures:none;fill:var(--text);white-space:pre' });
    for (const [text, c] of parts) line.append(shapes.add('tspan', { class: c, style: c ? 'fill:var(--c);font-weight:600' : null }, text));
  };
  stage.drawn(() => {
    shapes.clear();
    sql(14, [['SELECT ', ''], [COLUMNS.filter((_, i) => picked[i]).join(', '), 'a']]);
    sql(33, [['FROM books', '']]);
    sql(52, [['WHERE pages < ', ''], [String(cut), 'e'], ...(kind ? [[word ? ' OR ' : ' AND ', ''], [`kind = '${KINDS[kind]}'`, 'b']] : [])]);
    COLUMNS.forEach((name, i) => {
      shapes.add('rect', { x: X[i] - 6, y: 64, width: WIDE[i], height: 24, rx: 8, class: picked[i] ? 'a area' : 'grid dashed' });
      shapes.add('text', { x: X[i], y: 81, class: picked[i] ? 'a' : 'f', style: 'stroke:none;font-weight:600' }, name);
    });
    BOOKS.forEach((b, r) => {
      const y = TOP + r * ROW, on = stays(b), look = (i) => `stroke:none;fill:var(--${on && picked[i] ? 'text' : 'muted'});${on && picked[i] ? 'font-weight:600' : `opacity:${on || picked[i] ? 0.75 : 0.5}`}`;
      if (on) shapes.add('rect', { x: 2, y: y + 1, width: W - 4, height: ROW - 2, rx: 6, class: 'd area plain', style: 'fill-opacity:.16' });
      shapes.add('rect', { x: X[2], y: y + 5, width: b[2] * LONG, height: ROW - 10, rx: 4, class: on ? (picked[2] ? 'd area' : 'd') : 'grid' });
      [b[0], b[1], b[2]].forEach((v, i) => shapes.add('text', { x: X[i] + (i === 2 ? 6 : 0), y: y + 17, style: look(i) }, v));
    });
    const x = at(cut);
    shapes.add('line', { x1: x, x2: x, y1: TOP, y2: foot + 8, class: 'e bold' });
    shapes.add('circle', { cx: x, cy: foot + 16, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: foot + 16, r: 8, class: 'e grip' });
  });
  COLUMNS.forEach((name, i) => {
    const e = svg.add('rect', { x: X[i] - 6, y: 58, width: WIDE[i] + 4, height: 36, class: 'plain', role: 'switch', tabindex: 0, 'aria-label': `Column ${name}`, style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); pick(i); stage.update(); } });
    stage.again.push(() => e.setAttribute('aria-checked', picked[i]));
  });
  stage.tap((x, y) => {
    const i = y > 56 && y < 96 ? COLUMNS.findIndex((_, k) => x >= X[k] - 6 && x < X[k] + WIDE[k] + 4) : -1;
    if (i >= 0) { pick(i); stage.update(); }
  });
  stage.handle({
    at: () => [at(cut), foot + 16], way: 'sideways', to: (x) => { cut = limit(snap((x - X[2]) / LONG, 10), 50, MOST); },
    axes: [{ label: 'Fewer pages than', min: 50, max: MOST, step: 10, get: () => cut, set: (v) => { cut = v; } }],
  });
  stage.numbers(() => `The answer: **${answer().length}** of ${BOOKS.length} rows, **${picked.filter(Boolean).length}** of 3 columns`);
  stage.choice({ label: 'Which kind', options: ['any kind', 'comic', 'facts', 'story'], get: () => kind, set: (i) => { kind = i; } });
  const words = stage.choice({ label: 'How the two conditions are joined', options: ['AND', 'OR'], get: () => word, set: (i) => { word = i; } });
  const show = () => words.show(kind > 0);
  stage.again.push(show);
  show();
  const set = (c, k, w, p = picked) => () => { [cut, kind, word, picked] = [c, k, w, [...p]]; stage.update(); };
  const only = [true, false, false];
  return {
    checks: { short: () => cut === 150 && !kind, title: () => picked[0] && !picked[1] && !picked[2], both: () => cut === 100 && kind === 1 && word === 0, either: () => cut === 100 && kind === 1 && word === 1 },
    solve: { short: set(150, 0, 0), title: set(150, 0, 0, only), both: set(100, 1, 0), either: set(100, 1, 1) },
    film: { title: async (film) => { if (picked[1]) await film.tap(110, 76); await film.wait(0.4); if (picked[2]) await film.tap(200, 76); } },
  };
});
