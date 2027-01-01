// One fact in one place: a table with phone numbers that stand in it again and again. A finger tears it in two, and what was there three times is there once.
visual('programming-db-once', (stage) => {
  const W = 360, H = 292, TOP = 84, ROW = 33, X = [6, 110, 172], GAP = 48, WIDE = [104, 58, 70];
  const LOANS = [['Red Kite', 'Kim'], ['Moon Dogs', 'Ola'], ['Ice Map', 'Kim'], ['Old Salt', 'Raj'], ['Bee Book', 'Kim']], NEWS = ['90 17', '64 52', '71 38', '26 05'];
  const phones = ['20 41', '33 10', '20 41', '58 27', '20 41'];
  let news = 0, pull = 0, once = false, said = ''; // news: Kim's newest number. once: whether it was entered while there were two tables
  const kims = () => LOANS.flatMap(([, who], i) => (who === 'Kim' ? [phones[i]] : [])), numbers = () => new Set(kims()).size;
  const right = () => kims().every((p) => p === NEWS[news]);
  /** The rows of the second table: each reader with a number once. Two numbers for one reader are two rows. */
  function pairs() {
    const list = [];
    LOANS.forEach(([, who], i) => { const at = list.find((p) => p.who === who && p.phone === phones[i]); if (at) at.rows.push(i); else list.push({ who, phone: phones[i], rows: [i] }); });
    return list;
  }
  function enter(rows) {
    const who = LOANS[rows[0]][1];
    said = who === 'Kim' ? '' : `${who}'s number hasn't changed`;
    if (who === 'Kim') for (const i of rows) phones[i] = NEWS[news];
    if (who === 'Kim') once = pull === 1 && news > 0;
  }
  const svg = stage.svg(W, H, 'A table of loans in which a phone number stands several times, and which can be pulled apart into two tables');
  // The point is far enough under the last row that a tap on a number there doesn't meet it.
  const shapes = svg.group(), grip = TOP + LOANS.length * ROW + 27;
  const text = (x, y, words, c = '', more = '') => shapes.add('text', { x, y, class: c, style: `stroke:none;${c ? '' : 'fill:var(--text);'}${more}` }, words);
  const left = () => X[1] + WIDE[1] + 4 + GAP * pull, key = () => (WIDE[1] + 4) * pull; // where the right part begins, and how wide its own column of names is
  const rowOf = (i) => { const k = pairs().findIndex((p) => p.rows.includes(i)); return i + (k - i) * pull; };
  stage.drawn(() => {
    if (pull && !stage.held && pull !== 1) pull = pull > 0.5 ? 1 : 0; // let go half way, it goes to the nearer end
    shapes.clear();
    shapes.add('rect', { x: 4, y: 4, width: W - 8, height: 34, rx: 10, class: right() ? 'd area plain' : 'b area plain', style: 'fill-opacity:.2' });
    text(16, 26, right() ? `Kim's number is ${NEWS[news]} everywhere` : `Kim has a new phone number: ${NEWS[news]}`, '', 'font-weight:600');
    const L = left(), K = key(), two = numbers() > 1;
    text(X[0] + 6, TOP - 26, 'loans', 'strong');
    if (pull > 0.8) text(L + 6, TOP - 26, 'readers', 'strong');
    text(X[0] + 6, TOP - 8, 'book', 'f');
    text(X[1] + 6, TOP - 8, 'reader', 'f');
    if (pull > 0.8) text(L + 6, TOP - 8, 'name', 'f');
    text(L + K + 6, TOP - 8, 'phone', 'f');
    LOANS.forEach(([book, who], i) => {
      const y = TOP + i * ROW, y2 = TOP + rowOf(i) * ROW, kim = who === 'Kim', c = kim ? (two ? 'c' : right() ? 'd' : 'b') : 'f';
      shapes.add('rect', { x: X[0], y: y + 1, width: WIDE[0] + WIDE[1] + 4, height: ROW - 3, rx: 6, class: 'grid' });
      text(X[0] + 6, y + 21, book);
      text(X[1] + 6, y + 21, who, '', kim ? 'font-weight:700' : '');
      if (pull === 1 && LOANS.slice(0, i).some(([, w], k) => w === who && phones[k] === phones[i])) return; // its row is there already
      shapes.add('rect', { x: L, y: y2 + 1, width: K + WIDE[2], height: ROW - 3, rx: 6, class: pull ? 'grid' : 'plain' });
      shapes.add('rect', { x: L + K, y: y2 + 1, width: WIDE[2], height: ROW - 3, rx: 6, class: `${c} ${kim ? 'area' : ''}`, style: pull && kim ? 'fill-opacity:.12' : null });
      if (pull > 0.8) text(L + 6, y2 + 21, who, '', kim ? 'font-weight:700' : '');
      text(L + K + 10, y2 + 21, phones[i], '', kim ? 'font-weight:700' : '');
    });
    const x = L + (K + WIDE[2]) / 2;
    shapes.add('path', { d: `M${x - 28} ${grip}h-10m5 -5l-5 5l5 5M${x + 28} ${grip}h10m-5 -5l5 5l-5 5`, class: 'e' });
    shapes.add('circle', { cx: x, cy: grip, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: grip, r: 8, class: 'e grip' });
  });
  // A tap on a number writes the new one there. Apart, the row stands for all loans of that reader.
  const rowsAt = (r) => (pull ? pairs()[r]?.rows : LOANS[r] && [r]);
  const keys = LOANS.map((_, r) => {
    const e = svg.add('rect', { height: ROW, class: 'plain', role: 'button', tabindex: 0, style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (k) => { if ((k.key === 'Enter' || k.key === ' ') && rowsAt(r)) { k.preventDefault(); enter(rowsAt(r)); stage.update(); } });
    return e;
  });
  const place = () => keys.forEach((e, r) => {
    const rows = rowsAt(r);
    svg.show(e, !!rows);
    if (rows) svg.set(e, { x: left(), y: TOP + r * ROW, width: key() + WIDE[2], 'aria-label': `Number of ${LOANS[rows[0]][1]}: ${phones[rows[0]]}` });
  });
  stage.again.push(place);
  place();
  stage.tap((x, y) => {
    const rows = x > left() - 4 && x < left() + key() + WIDE[2] + 12 && y >= TOP ? rowsAt(Math.floor((y - TOP) / ROW)) : null;
    if (rows) { enter(rows); stage.update(); }
  });
  const FAR = GAP + (WIDE[1] + 4) / 2, HOME = X[1] + WIDE[1] + 4 + WIDE[2] / 2;
  stage.handle({
    at: () => [HOME + FAR * pull, grip], way: 'sideways', to: (x) => { pull = limit((x - HOME) / FAR, 0, 1); said = ''; },
    axes: [{ label: 'Pull the table apart', min: 0, max: 1, step: 1, get: () => pull, set: (v) => { pull = v; said = ''; }, say: (v) => (v ? 'two tables' : 'one table') }],
  });
  stage.numbers(() => said || (numbers() > 1 ? `[c:Kim has ${numbers()} different numbers here]` : `Kim's number stands in **${pull ? 1 : 3}** ${pull ? 'place' : 'places'}`));
  stage.buttons([['Another new number', () => { news = news % (NEWS.length - 1) + 1; once = false; said = ''; }]]);
  const all = () => LOANS.forEach(([, who], i) => { if (who === 'Kim') phones[i] = NEWS[news]; });
  return {
    checks: { all: () => right(), apart: () => pull === 1 && pairs().length === 3, again: () => pull === 1 && once && right() },
    solve: {
      all: () => { all(); stage.update(); },
      apart: () => { all(); pull = 1; stage.update(); },
      again: () => { pull = 1; news = 1; once = true; all(); stage.update(); },
    },
    film: {
      all: async (film) => { for (const i of [0, 2, 4]) { await film.tap(205, TOP + i * ROW + 16); await film.wait(0.5); } },
      again: async (film) => { await film.press('Another new number', 0.8); await film.tap(310, TOP + 16); },
    },
  };
});
