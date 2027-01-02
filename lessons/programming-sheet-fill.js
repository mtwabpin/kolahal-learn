// A formula that is pulled down a column: each copy looks at the cell above it and the cell to its left, wherever it stands.
visual('programming-sheet-fill', (stage) => {
  const W = 360, TOP = 24, ROW = 34, X = [28, 88, 152, 234], LAST = 8;
  const saved = [3, 5, 2, 6, 4, 7]; // rows 2 to 7. Row 8 is empty
  let end = 3, how = 0; // how far the formula was pulled, and which one it is: 0 with addresses, 1 with typed numbers
  const put = (r) => saved[r - 2] ?? 0;
  /** What column C shows in a row. */
  const box = (r) => (r === 2 ? put(2) : how ? 8 : box(r - 1) + put(r));
  const says = (r) => (r === 2 ? '=B2' : how ? '=3+5' : `=C${r - 1}+B${r}`), mid = (r) => TOP + (r - 0.5) * ROW;

  const svg = stage.svg(W, 300, 'A sheet with a week in each row, what was saved in it, and what is in the box. The formula of the last column is pulled down');
  ['A', 'B', 'C'].forEach((name, i) => svg.add('text', { x: (X[i] + X[i + 1]) / 2, y: TOP - 8, class: 'f middle' }, name));
  for (let r = 1; r <= LAST; r++) {
    svg.add('text', { x: 14, y: mid(r) + 5, class: 'f middle' }, r);
    for (let i = 0; i < 3; i++) svg.add('rect', { x: X[i], y: TOP + (r - 1) * ROW, width: X[i + 1] - X[i], height: ROW, class: 'grid' });
  }
  const text = (x, y, words, c = 'end', more = '') => svg.add('text', { x, y, class: c, style: `stroke:none;fill:var(--text);${more}` }, words);
  ['week', 'saved', 'in the box'].forEach((t, i) => text(X[i + 1] - 8, mid(1) + 5, t, 'end', 'font-weight:600;fill:var(--muted)'));
  const left = svg.add('rect', { x: X[1], width: X[2] - X[1], height: ROW, class: 'b area bold' }), above = svg.add('rect', { x: X[2], width: X[3] - X[2], height: ROW, class: 'a area bold' });
  const filled = svg.add('rect', { x: X[2], y: TOP + ROW * 2, width: X[3] - X[2], class: 'e bold', style: 'stroke-width:3' });
  const rows = saved.map((_, i) => { text(X[1] - 8, mid(i + 2) + 5, i + 1); return text(X[2] - 12, mid(i + 2) + 5, ''); });
  const sums = Array.from({ length: LAST - 1 }, (_, i) => text(X[3] - 22, mid(i + 2) + 5, '', 'end', 'font-weight:600'));
  const words = sums.map((_, i) => {
    const e = svg.add('text', { x: X[3] + 24, y: mid(i + 2) + 5, style: 'font-family:var(--mono);stroke:none;fill:var(--muted)' });
    return [e, ...['a', '', 'b'].map((c) => e.appendChild(svg.add('tspan', { class: c })))];
  });
  const halo = svg.add('circle', { cx: X[3], r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: X[3], r: 8, class: 'e grip' });
  const edge = () => TOP + end * ROW;
  stage.drawn(() => {
    rows.forEach((e, i) => svg.set(e, {}, saved[i]));
    sums.forEach((e, i) => svg.set(e, {}, i + 2 <= end ? box(i + 2) : ''));
    words.forEach(([e, a, plus, b], i) => {
      const r = i + 2, on = r <= end, last = r === end && !how, parts = how || r === 2 ? ['', says(r), ''] : [`=C${r - 1}`, '+', `B${r}`];
      svg.show(e, on);
      [a, plus, b].forEach((t, k) => svg.set(t, { style: last && k !== 1 ? 'fill:var(--c);font-weight:700' : null }, parts[k]));
    });
    svg.set(filled, { height: (end - 2) * ROW });
    svg.show(left, !how); svg.show(above, !how);
    svg.set(left, { y: TOP + (end - 1) * ROW }); svg.set(above, { y: TOP + (end - 2) * ROW });
    for (const e of [halo, grip]) svg.set(e, { cy: edge() });
  });
  const pull = (v) => { end = limit(Math.round(v), 3, LAST); };
  stage.handle({ at: () => [X[3], edge()], way: 'upright', to: (_, y) => pull((y - TOP) / ROW), axes: [{ label: 'Pull the formula down to row', min: 3, max: LAST, step: 1, get: () => end, set: pull }] });
  stage.numbers(() => (how ? `C${end} says \`=3+5\`, and no cell is named in it` : `C${end} reads [a:the cell above] and [b:the cell to its left]`));
  stage.choice({ label: 'What was written into C3', options: ['`=C2+B3`', '`=3+5`'], get: () => how, set: (i) => { how = i; } });
  stage.stepper({ label: 'Saved in week 2, in B3', min: 0, max: 9, get: () => saved[1], set: (v) => { saved[1] = v; } });
  const set = (h, v) => () => { [how, end, saved[1]] = [h, 7, v]; stage.update(); };
  return {
    checks: { down: () => !stage.held && !how && end === 7, typed: () => !stage.held && how === 1 && end >= 6, change: () => !stage.held && !how && end === 7 && saved[1] === 9 },
    solve: { down: set(0, 5), typed: set(1, 5), change: set(0, 9) },
  };
});
