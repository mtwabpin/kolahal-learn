// A small sheet that calculates. The formula in D2 multiplies two cells, and a finger pulls the frames that say which.
visual('programming-sheet-address', (stage) => {
  const W = 360, TOP = 64, ROW = 40, X = [28, 130, 204, 278, 356], COLS = ['A', 'B', 'C', 'D'];
  const GOODS = ['bread', 'rice', 'tea', 'apples'], price = [3, 4, 5, 2], count = [2, 3, 1, 6];
  let p = 4, c = 3; // the rows that the formula looks at, as the sheet counts them: 2 to 5
  const value = () => price[p - 2] * count[c - 2], top = (row) => TOP + (row - 1) * ROW, mid = (row) => top(row) + ROW / 2;

  const svg = stage.svg(W, 272, 'A sheet with the columns A to D and the rows 1 to 5. Cell D2 has a formula, and two frames show the cells it reads');
  const bar = svg.add('text', { x: 8, y: 22, style: 'font-family:var(--mono);font-size:17px;fill:var(--text);white-space:pre;stroke:none' });
  for (const [t, k] of [['D2  =', ''], ['B', 'a'], ['*', ''], ['C', 'b']]) bar.append(svg.add('tspan', { class: k, style: k ? 'fill:var(--c);font-weight:700' : null }, t));
  const [, blue, , yellow] = bar.children;
  COLS.forEach((name, i) => svg.add('text', { x: (X[i] + X[i + 1]) / 2, y: TOP - 8, class: 'f middle' }, name));
  for (let r = 1; r <= 5; r++) {
    svg.add('text', { x: 14, y: mid(r) + 5, class: 'f middle' }, r);
    COLS.forEach((_, i) => svg.add('rect', { x: X[i], y: top(r), width: X[i + 1] - X[i], height: ROW, class: 'grid' }));
  }
  const put = (i, r, text, more = '') => svg.add('text', { x: i ? X[i + 1] - 12 : X[0] + 8, y: mid(r) + 5, class: `${i ? 'end ' : ''}${more}`, style: 'stroke:none;fill:var(--text)' }, text);
  ['goods', 'price', 'how many', 'cost'].forEach((t, i) => svg.add('text', { x: i ? X[i + 1] - 8 : X[0] + 8, y: mid(1) + 5, class: i ? 'end' : '', style: 'stroke:none;font-weight:600' }, t));
  const cells = GOODS.map((g, i) => { put(0, i + 2, g); const e = put(1, i + 2, price[i]); put(2, i + 2, count[i]); return e; });
  svg.add('rect', { x: X[3], y: top(2), width: X[4] - X[3], height: ROW, class: 'e area bold' });
  const answer = svg.add('text', { x: X[4] - 12, y: mid(2) + 6, class: 'end', style: 'stroke:none;fill:var(--text);font-size:18px;font-weight:700' });
  const frames = [['a', 1, () => p], ['b', 2, () => c]].map(([k, i, row]) => ({
    i, row, box: svg.add('rect', { x: X[i], width: X[i + 1] - X[i], height: ROW, rx: 3, class: `${k} bold`, style: 'stroke-width:3' }), wash: svg.add('rect', { x: X[i], width: X[i + 1] - X[i], height: ROW, class: `${k} area plain`, style: 'fill-opacity:.14' }),
    halo: svg.add('circle', { cx: X[i] + 18, r: 14, class: `${k} halo` }), grip: svg.add('circle', { cx: X[i] + 18, r: 8, class: `${k} grip` }),
  }));
  stage.drawn(() => {
    svg.set(blue, {}, `B${p}`);
    svg.set(yellow, {}, `C${c}`);
    svg.set(answer, {}, value());
    price.forEach((v, i) => svg.set(cells[i], {}, v));
    for (const f of frames) {
      const y = top(f.row());
      svg.set(f.box, { y }); svg.set(f.wash, { y });
      for (const e of [f.halo, f.grip]) svg.set(e, { cy: y + ROW / 2 });
    }
  });
  const pull = [(v) => { p = limit(Math.round(v), 2, 5); }, (v) => { c = limit(Math.round(v), 2, 5); }];
  frames.forEach((f, k) => stage.handle({
    at: () => [X[f.i] + 18, mid(f.row())], way: 'upright', to: (_, y) => pull[k]((y - TOP) / ROW + 0.5),
    axes: [{ label: `Row of the cell in column ${COLS[f.i]}`, min: 2, max: 5, step: 1, get: f.row, set: pull[k], say: (v) => `${COLS[f.i]}${v}` }],
  }));
  stage.numbers(() => `[a:B${p}] is ${price[p - 2]}, [b:C${c}] is ${count[c - 2]}, so D2 shows **${value()}**`);
  stage.stepper({ label: 'Price of rice, in B3', min: 1, max: 9, get: () => price[1], set: (v) => { price[1] = v; } });
  const at = (a, b) => p === a && c === b;
  return {
    checks: { bread: () => !stage.held && at(2, 2), rice: () => !stage.held && at(3, 3) && price[1] === 6, ten: () => !stage.held && value() === 10 },
    solve: {
      bread: () => { p = c = 2; stage.update(); },
      rice: () => { p = c = 3; price[1] = 6; stage.update(); },
      ten: () => { p = 4; c = 2; stage.update(); },
    },
  };
});
