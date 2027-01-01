// Fractions with different parts: two trays of cake, one cut in columns and one in rows. Cut across, both have pieces of one size.
visual('primary-fraction-two-trays', (stage) => {
  const W = 150, H = 96, TOP = 52, LEFT = [20, 190], MOST = 4, SUM = [105, 200];
  // The first fraction has columns, the second one rows.
  const PAIRS = [[[1, 2], [1, 3]], [[1, 4], [2, 3]]];
  let pair = 0, cuts = [1, 1]; // rows that the first tray is cut into, and columns of the second
  const now = (i) => PAIRS[pair][i].map((v) => v * cuts[i]);
  const same = () => cuts[0] === PAIRS[pair][1][1] && cuts[1] === PAIRS[pair][0][1];
  const setCuts = (i, v) => { cuts[i] = limit(Math.round(v), 1, MOST); };
  /** Where the first cut of a tray is: the grip sits at its end. */
  const grip = (i, k = cuts[i]) => (i ? [LEFT[1] + W / k, TOP + H] : [LEFT[0], TOP + H / k]);

  const svg = stage.svg(360, 304, 'Two trays of cake of the same size with a part of each filled, and a third tray with both parts in it');
  const g = svg.group();
  function fraction(x, y, [p, q], c) {
    g.add('text', { x, y: y - 6, class: `${c} strong middle`, style: 'font-size:18px' }, p);
    g.add('line', { x1: x - 12, x2: x + 12, y1: y, y2: y, class: c, style: 'stroke-width:2' });
    g.add('text', { x, y: y + 18, class: `${c} strong middle`, style: 'font-size:18px' }, q);
  }
  const line = (x1, y1, x2, y2, c, style) => g.add('line', { x1, y1, x2, y2, class: c, style });
  stage.drawn(() => {
    g.clear();
    PAIRS[pair].forEach(([p, q], i) => {
      const x = LEFT[i], c = 'ab'[i], middle = x + W / 2;
      g.add('rect', { x, y: TOP, width: i ? W : W * p / q, height: i ? H * p / q : H, class: `${c} area plain` });
      // The new cuts are dashed, those of the fraction itself are not.
      for (let k = 1; k < cuts[i]; k++) { if (i) line(x + W * k / cuts[i], TOP, x + W * k / cuts[i], TOP + H, `${c} bold`, 'stroke-dasharray:5 6'); else line(x, TOP + H * k / cuts[i], x + W, TOP + H * k / cuts[i], `${c} bold`, 'stroke-dasharray:5 6'); }
      for (let k = 1; k < q; k++) { if (i) line(x, TOP + H * k / q, x + W, TOP + H * k / q, `${c} bold`); else line(x + W * k / q, TOP, x + W * k / q, TOP + H, `${c} bold`); }
      g.add('rect', { x, y: TOP, width: W, height: H, rx: 4, class: `${c} bold` });
      if (cuts[i] === 1) fraction(middle, 23, [p, q], c);
      else { fraction(middle - 28, 23, [p, q], c); g.add('text', { x: middle, y: 29, class: `${c} strong middle`, style: 'font-size:18px' }, '='); fraction(middle + 28, 23, now(i), c); }
    });
    // Both parts in one tray: only pieces of one size can be counted.
    const [x, y] = SUM, columns = PAIRS[pair][0][1], rows = PAIRS[pair][1][1];
    g.add('text', { x: x - 12, y: y + H / 2 + 5, class: 'strong end' }, 'Together');
    if (same()) {
      const a = now(0)[0], b = now(1)[0], w = W / columns, h = H / rows;
      for (let n = 0; n < a + b; n++) g.add('rect', { x: x + Math.floor(n / rows) * w, y: y + n % rows * h, width: w, height: h, class: `${n < a ? 'a' : 'b'} area bold` });
      fraction(x + W + 34, y + H / 2, [a + b, columns * rows], '');
    } else g.add('text', { x: x + W / 2, y: y + H / 2 + 12, class: 'strong middle', style: 'font-size:34px' }, '?');
    g.add('rect', { x, y, width: W, height: H, rx: 4, class: 'f bold' });
    [0, 1].forEach((i) => { const [gx, gy] = grip(i), c = 'ab'[i]; g.add('circle', { cx: gx, cy: gy, r: 14, class: `${c} halo` }); g.add('circle', { cx: gx, cy: gy, r: 8, class: `${c} grip` }); });
  });
  [0, 1].forEach((i) => stage.handle({
    at: () => grip(i), way: i ? 'sideways' : 'upright',
    // The number of pieces whose first cut is nearest to the finger.
    to: (x, y) => {
      const far = (k) => Math.abs(i ? grip(1, k)[0] - x : grip(0, k)[1] - y);
      setCuts(i, [1, 2, 3, 4].reduce((best, k) => (far(k) < far(best) ? k : best)));
    },
    axes: [{ label: i ? 'Columns of the right tray' : 'Rows of the left tray', min: 1, max: MOST, step: 1, get: () => cuts[i], set: (v) => setCuts(i, v), say: () => `${now(i)[0]} of ${now(i)[1]} pieces` }],
  }));
  stage.choice({ label: 'The two fractions', options: PAIRS.map(([a, b]) => `$\\frac{${a[0]}}{${a[1]}} + \\frac{${b[0]}}{${b[1]}}$`), get: () => pair, set: (i) => { if (i !== pair) { pair = i; cuts = [1, 1]; } } });
  const set = (i, ...to) => () => { pair = i; cuts = to; stage.update(); };
  return {
    checks: { half: () => !pair && cuts[0] === 3, same: () => !pair && same(), other: () => pair === 1 && same() },
    solve: { half: set(0, 3, 1), same: set(0, 3, 2), other: set(1, 3, 4) },
  };
});
