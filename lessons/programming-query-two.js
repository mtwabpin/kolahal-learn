// An index for two columns is one long line through all orders, shop by shop or day by day. A box that is pulled says what is wanted, and the index is read in one piece around it.
visual('programming-query-two', (stage) => {
  const W = 360, H = 330, SHOPS = 10, DAYS = 20, X0 = 44, Y0 = 50, CW = 14.6, CH = 15, MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px';
  let first = 0, box = [2, 5, 4, 9]; // first: 0 for (shop, day), 1 for (day, shop). box: from shop, to shop, from day, to day, all from 0
  const wanted = () => (box[1] - box[0] + 1) * (box[3] - box[2] + 1);
  /** The piece of the index that is read, as [from, to). Equal in the first column: the second one narrows it further. A range in the first column: only that one counts. */
  function piece() {
    const [a, b, c, d] = first ? [box[2], box[3], box[0], box[1]] : box, size = first ? SHOPS : DAYS;
    return a === b ? [a * size + c, a * size + d + 1] : [a * size, (b + 1) * size];
  }
  const cell = (i) => (first ? [i % SHOPS, Math.floor(i / SHOPS)] : [Math.floor(i / DAYS), i % DAYS]), inside = ([s, d]) => s >= box[0] && s <= box[1] && d >= box[2] && d <= box[3];
  const read = () => { const [a, b] = piece(); return b - a; };
  const svg = stage.svg(W, H, 'A field with a row for each of ten shops and a column for each of twenty days, a line through it in the order of the index, and a box for what is wanted');
  const g = svg.group(), X = (d) => X0 + (d + 0.5) * CW, Y = (s) => Y0 + (s + 0.5) * CH, name = (s) => 'ABCDEFGHIJ'[s];
  const corner = (k) => (k ? [X0 + (box[3] + 1) * CW + 12, Y0 + (box[1] + 1) * CH + 12] : [X0 + box[2] * CW - 12, Y0 + box[0] * CH - 12]);
  const range = (col, a, b, q) => (a === b ? `${col} = ${q(a)}` : `${col} BETWEEN ${q(a)} AND ${q(b)}`);
  stage.drawn(() => {
    g.clear();
    const [from, to] = piece();
    for (let s = 0; s < SHOPS; s++) if (s !== box[0] || box[2] > 0) g.add('text', { x: 8, y: Y(s) + 4 }, name(s));
    for (const d of [1, 5, 10, 15, 20]) g.add('text', { x: X(d - 1), y: 20, class: 'middle' }, d);
    g.add('text', { x: 8, y: 20 }, 'day');
    // The line of the index, and its part that is read.
    const long = first ? SHOPS : DAYS, at = (i) => { const [s, t] = cell(i); return `${round(X(t), 1)} ${Y(s)}`; };
    const rows = (a, b) => { let d = ''; for (let i = a; i < b; i = (Math.floor(i / long) + 1) * long) d += `M${at(i)}L${at(Math.min(b, (Math.floor(i / long) + 1) * long) - 1)}`; return d; };
    const jumps = (a, b) => { let d = ''; for (let i = (Math.floor(a / long) + 1) * long; i < b; i += long) d += `M${at(i - 1)}L${at(i)}`; return d; };
    g.add('path', { d: rows(0, SHOPS * DAYS) + jumps(0, SHOPS * DAYS), class: 'f', style: 'stroke-opacity:.35' });
    g.add('path', { d: jumps(from, to), class: 'a', style: 'stroke-opacity:.6' });
    g.add('path', { d: rows(from, to), class: 'a bold' });
    const dots = ['', '', ''];
    for (let i = 0; i < SHOPS * DAYS; i++) { const c = cell(i), r = i >= from && i < to ? 4 : 2, k = r === 2 ? 0 : inside(c) ? 2 : 1; dots[k] += `M${round(X(c[1]) - r, 1)} ${Y(c[0])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; }
    g.add('path', { d: dots[0], class: 'f solid plain' });
    g.add('path', { d: dots[1], class: 'a', style: 'fill:var(--card)' });
    g.add('path', { d: dots[2], class: 'd solid' });
    g.add('rect', { x: X0 + box[2] * CW, y: Y0 + box[0] * CH, width: (box[3] - box[2] + 1) * CW, height: (box[1] - box[0] + 1) * CH, rx: 5, class: 'd bold' });
    for (const k of [0, 1]) { const [x, y] = corner(k); g.add('circle', { cx: x, cy: y, r: 13, class: 'd halo' }); g.add('circle', { cx: x, cy: y, r: 7, class: 'd grip' }); }
    // The same index stretched out to a strip: what is read is always one piece of it.
    const SX = (i) => 10 + i * 1.7, y = 234;
    g.add('rect', { x: SX(0), y, width: 340, height: 16, rx: 3, class: 'f' });
    g.add('rect', { x: SX(from), y, width: SX(to) - SX(from), height: 16, class: 'a area bold' });
    let d = '';
    for (let i = from; i < to; i++) if (inside(cell(i))) d += `M${round(SX(i), 1)} ${y + 3}h1.7v10h-1.7Z`;
    g.add('path', { d, class: 'd solid plain' });
    g.add('text', { x: 10, y: y + 32 }, 'the whole index, 200 entries');
    g.add('text', { x: 10, y: 288, style: MONO }, `WHERE ${range('shop', box[0], box[1], (s) => `'${name(s)}'`)}`);
    g.add('text', { x: 26, y: 303, style: MONO }, `AND ${range('day', box[2], box[3], (v) => v + 1)}`);
    const names = first ? ['day', 'shop'] : ['shop', 'day'], [a, b, c, e] = first ? [box[2], box[3], box[0], box[1]] : box, part = (n, p, q) => (p === q ? `${n}=?` : `${n}>? AND ${n}<?`);
    g.add('text', { x: 10, y: 323, style: `${MONO};fill:var(--info)` }, `INDEX two (${part(names[0], a, b)}${a === b ? ` AND ${part(names[1], c, e)}` : ''})`);
  });
  [0, 1].forEach((k) => stage.handle({
    at: () => corner(k),
    to: (x, y) => {
      const s = Math.round((y - Y0 + (k ? -12 : 12)) / CH) - k, d = Math.round((x - X0 + (k ? -12 : 12)) / CW) - k;
      if (k) { box[1] = limit(s, box[0], SHOPS - 1); box[3] = limit(d, box[2], DAYS - 1); } else { box[0] = limit(s, 0, box[1]); box[2] = limit(d, 0, box[3]); }
    },
    axes: [
      { label: k ? 'To day' : 'From day', min: 1, max: DAYS, step: 1, get: () => box[2 + k] + 1, set: (v) => { box[2 + k] = k ? Math.max(Math.round(v) - 1, box[2]) : Math.min(Math.round(v) - 1, box[3]); } },
      { label: k ? 'To shop' : 'From shop', min: 1, max: SHOPS, step: 1, get: () => box[k] + 1, set: (v) => { box[k] = k ? Math.max(Math.round(v) - 1, box[0]) : Math.min(Math.round(v) - 1, box[1]); }, say: (v) => name(Math.round(v) - 1) },
    ],
  }));
  stage.numbers(() => `Wanted: **${wanted()}** orders | entries read: **${read()}**`);
  stage.choice({ label: 'The order of the columns in the index', options: ['(shop, day)', '(day, shop)'], get: () => first, set: (i) => { first = i; } });
  const exact = () => !stage.held && read() === wanted() && wanted() >= 5;
  const put = (f, ...b) => () => { first = f; box = b; stage.update(); };
  const film = (f, ...b) => async (film) => {
    if (first !== f) await film.press(['(shop, day)', '(day, shop)'][f], 0.3);
    await film.set(1, b[3] + 1, b[1] + 1);
    await film.set(0, b[2] + 1, b[0] + 1);
    await film.wait(0.4);
  };
  return {
    checks: { row: () => first === 0 && exact(), fewer: () => !stage.held && first === 1 && read() > wanted() && read() < 80, column: () => first === 1 && exact() },
    solve: { row: put(0, 3, 3, 4, 9), fewer: put(1, 2, 5, 4, 9), column: put(1, 2, 7, 7, 7) },
    film: { row: film(0, 3, 3, 4, 9), fewer: film(1, 2, 5, 4, 9), column: film(1, 2, 7, 7, 7) },
  };
});
