// A number on the line: three lines under each other, each a piece of the one above, ten times larger. A point on each line sets one digit.
visual('primary-places-line', (stage) => {
  const LEFT = 26, STEP = 30.8, ROWS = [50, 142, 234], COLORS = ['d', 'a', 'b'], SIZES = [100, 10, 1], LABELS = ['Hundreds', 'Tens', 'Ones'];
  const digits = [2, 0, 0];
  const value = () => digits[0] * 100 + digits[1] * 10 + digits[2];
  /** Where line i begins. */
  const from = (i) => (i === 0 ? 0 : i === 1 ? digits[0] * 100 : digits[0] * 100 + digits[1] * 10);
  const X = (i, v) => LEFT + (v - from(i)) / SIZES[i] * STEP, at = (i) => from(i) + digits[i] * SIZES[i];

  const svg = stage.svg(360, 268, 'Three number lines. The second is a piece of the first, and the third a piece of the second');
  const rows = ROWS.map((y, i) => {
    const color = COLORS[i], zoom = i < 2 ? svg.add('path', { class: `${color} area plain`, style: 'fill-opacity:.16' }) : null, piece = svg.add('line', { y1: y, y2: y, class: color, style: 'stroke-width:7;stroke-opacity:.45;stroke-linecap:butt' });
    svg.add('line', { x1: LEFT, x2: LEFT + 10 * STEP, y1: y, y2: y, class: 'axis bold' });
    for (let k = 0; k <= 10; k++) { const h = k % 5 ? 6 : 10; svg.add('line', { x1: LEFT + k * STEP, x2: LEFT + k * STEP, y1: y - h, y2: y + h, class: 'axis' }); }
    return {
      zoom, piece, marks: [0, 5, 10].map((k) => svg.add('text', { x: LEFT + k * STEP, y: y + 26, class: 'middle' })),
      flag: svg.add('path', { class: 'e solid', style: 'stroke:var(--card);stroke-width:1' }),
      halo: svg.add('circle', { cy: y, r: 15, class: `${color} halo` }), grip: svg.add('circle', { cy: y, r: 9, class: `${color} grip` }), name: svg.add('text', { y: y - 22, class: `${color} strong middle` }),
    };
  });
  stage.drawn(() => rows.forEach((row, i) => {
    const y = ROWS[i], x = X(i, at(i)), here = X(i, value());
    for (const c of [row.grip, row.halo]) svg.set(c, { cx: x });
    svg.set(row.name, { x }, String(at(i)));
    row.marks.forEach((t, k) => svg.set(t, {}, String(from(i) + k * 5 * SIZES[i])));
    if (row.zoom) {
      svg.set(row.zoom, { d: `M${x} ${y}H${x + STEP}L${LEFT + 10 * STEP} ${ROWS[i + 1]}H${LEFT}Z` });
      svg.set(row.piece, { x1: x, x2: x + STEP });
    }
    svg.show(row.piece, i < 2);
    // Where the number itself is, when that isn't at the point.
    svg.show(row.flag, here - x > 1);
    svg.set(row.flag, { d: `M${round(here, 1)} ${y + 1}l-5 13h10Z` });
  }));
  stage.numbers(() => `[d:${digits[0] * 100}] + [a:${digits[1] * 10}] + [b:${digits[2]}] = **${value()}**`);
  LABELS.forEach((label, i) => stage.handle({
    at: () => [X(i, at(i)), ROWS[i]], way: 'sideways', to: (x) => { digits[i] = limit(Math.round((x - LEFT) / STEP), 0, 9); },
    axes: [{ label, min: 0, max: 9, step: 1, get: () => digits[i], set: (v) => { digits[i] = Math.round(v); }, say: () => String(at(i)) }],
  }));
  const is_ = (v) => () => value() === v, set = (...list) => () => { list.forEach((d, i) => { digits[i] = d; }); stage.update(); };
  return {
    checks: { top: is_(600), tens: is_(640), ones: is_(647), last: is_(699) },
    solve: { top: set(6, 0, 0), tens: set(6, 4, 0), ones: set(6, 4, 7), last: set(6, 9, 9) },
  };
});
