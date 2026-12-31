// JOIN: the table of readers slides along the table of loans, so that each row meets each. Where the numbers are equal, the two rows become one.
visual('programming-db-join', (stage) => {
  const W = 360, H = 322, ROW = 23, ZERO = 96, LOW = -3, HIGH = 4;
  const READERS = [[1, 'Ada'], [2, 'Ben'], [3, 'Cleo'], [4, 'Dev']], LOANS = [['Red Kite', 2], ['Moon Dogs', 4], ['Ice Map', 2], ['Old Salt', 1], ['Bee Book', 4]];
  let slide = 0, seen = new Set([0]), left = 0; // slide: how many rows the readers stand lower than the loans. seen: where they have been
  const meets = (i, k) => READERS[i][0] === LOANS[k][1];
  const met = (i, k) => seen.has(k - i);
  const pairs = () => READERS.flatMap((_, i) => LOANS.flatMap((_, k) => (met(i, k) ? [[i, k]] : [])));
  const reader = (k) => READERS.findIndex((_, i) => met(i, k) && meets(i, k)); // −1 while it isn't found
  const found = () => LOANS.filter((_, k) => reader(k) >= 0).length, whole = () => pairs().length === READERS.length * LOANS.length;
  const alone = () => READERS.filter((_, i) => !LOANS.some((_, k) => meets(i, k)));
  function move(to) {
    to = limit(to, LOW, HIGH);
    // A quick finger skips places. The rows met on the way count too.
    for (let s = Math.ceil(Math.min(slide, to) - 0.2); s <= Math.max(slide, to) + 0.2; s++) seen.add(s);
    slide = to;
  }
  const svg = stage.svg(W, H, 'Two tables side by side. One of them slides, and rows with the same number are joined');
  const shapes = svg.group(), Y = (r) => ZERO + r * ROW;
  const text = (x, y, words, c = '', more = '') => shapes.add('text', { x, y, class: c, style: `stroke:none;${/[a-f]( |$)/.test(c) ? '' : 'fill:var(--text);'}${more}` }, words);
  const mono = 'font-family:var(--mono)';
  stage.drawn(() => {
    if (!stage.held) slide = Math.round(slide);
    shapes.clear();
    text(112, 14, 'SELECT book, name', '', mono);
    text(112, 32, left ? 'FROM readers LEFT JOIN loans' : 'FROM readers JOIN loans', '', mono);
    text(112, 50, 'ON readers.id = loans.reader', '', `${mono};font-weight:600`);
    text(118, Y(0) - 8, 'reader', 'a');
    text(166, Y(0) - 8, 'book', 'f');
    text(262, Y(0) - 8, 'name', 'd');
    LOANS.forEach(([book, no], k) => {
      const i = reader(k), y = Y(k);
      if (i >= 0) shapes.add('rect', { x: 112, y: y + 1, width: 208, height: ROW - 2, rx: 6, class: 'd area' });
      else { shapes.add('rect', { x: 112, y: y + 1, width: 132, height: ROW - 2, rx: 6, class: 'f' }); shapes.add('rect', { x: 256, y: y + 1, width: 64, height: ROW - 2, rx: 6, class: 'grid dashed' }); }
      text(134, y + 16, no, 'a middle', 'font-weight:700');
      text(166, y + 16, book);
      if (i >= 0) text(262, y + 16, READERS[i][1], '', 'font-weight:700');
    });
    // LEFT JOIN: when all pairs were compared, whoever is left over comes in with nothing beside the name.
    if (left && whole()) alone().forEach(([, name], n) => {
      const y = Y(LOANS.length + n) + 4;
      shapes.add('rect', { x: 112, y: y + 1, width: 208, height: ROW - 2, rx: 6, class: 'b area' });
      text(166, y + 16, 'NULL', 'b', 'font-weight:600');
      text(262, y + 16, name, '', 'font-weight:700');
    });
    const top = Y(slide), sure = slide === Math.round(slide);
    text(32, top - 7, 'id', 'a');
    text(50, top - 7, 'name', 'f');
    shapes.add('rect', { x: 2, y: top - 1, width: 88, height: ROW * READERS.length + 2, rx: 8, class: 'e area bold', style: 'fill-opacity:.12' });
    READERS.forEach(([no, name], i) => {
      const y = top + i * ROW, k = i + slide, side = sure && LOANS[k];
      text(37, y + 16, no, 'a middle', 'font-weight:700');
      text(50, y + 16, name);
      if (side) text(101, y + 16, meets(i, k) ? '=' : '≠', `${meets(i, k) ? 'd' : 'f'} middle`, meets(i, k) ? 'font-size:18px;font-weight:700' : 'font-size:15px');
    });
    const y = top + ROW * READERS.length / 2;
    shapes.add('circle', { cx: 16, cy: y, r: 13, class: 'e halo' });
    shapes.add('circle', { cx: 16, cy: y, r: 8, class: 'e grip' });
  });
  const middle = ROW * READERS.length / 2;
  stage.handle({
    at: () => [16, Y(slide) + middle], way: 'upright', to: (x, y) => move((y - middle - ZERO) / ROW),
    axes: [{ label: 'Slide the readers', min: LOW, max: HIGH, step: 1, get: () => slide, set: move }],
  });
  const rows = () => found() + (left && whole() ? alone().length : 0);
  stage.numbers(() => `${pairs().length} of ${READERS.length * LOANS.length} pairs compared | **${rows()}** ${rows() === 1 ? 'row' : 'rows'} in the answer`);
  stage.choice({ label: 'Which join', options: ['JOIN', 'LEFT JOIN'], get: () => left, set: (i) => { left = i; } });
  stage.buttons([['Start over', () => { slide = 0; seen = new Set([0]); }]]);
  const set = (l, ...to) => () => { left = l; to.forEach(move); stage.update(); };
  return {
    checks: { kite: () => reader(0) >= 0, all: () => found() === LOANS.length, alone: () => left === 1 && whole() },
    solve: { kite: set(0, -1), all: set(0, -2, 3), alone: set(1, LOW, HIGH) },
    film: { all: async (film) => { await film.set(0, -2); await film.set(0, 3); }, alone: async (film) => { await film.press('LEFT JOIN'); await film.set(0, 4); await film.set(0, -3); } },
  };
});
