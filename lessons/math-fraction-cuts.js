// Two fractions of the same bar. The first cut of each bar is pulled, and the whole bar is cut into pieces of that size.
visual('math-fraction-cuts', (stage) => {
  const X = 30, L = 300, HIGH = 40, ROWS = [42, 124, 206], MOST = 12;
  const PAIRS = [[[1, 2], [1, 3]], [[2, 3], [1, 4]], [[3, 4], [1, 6]]];
  let pair = 0, cuts = [1, 1]; // into how many pieces each half, third … is cut
  /** The fraction of a row as it is cut now: [pieces, pieces in the whole bar]. */
  const now = (i) => PAIRS[pair][i].map((v) => v * cuts[i]);
  const same = () => now(0)[1] === now(1)[1];
  const setCuts = (i, v) => { cuts[i] = limit(Math.round(v), 1, Math.floor(MOST / PAIRS[pair][i][1])); };

  const svg = stage.svg(360, 254, 'Two bars of the same length with a part of each filled, and a third bar with both parts one after the other');
  const bars = svg.group();
  const grips = ['a', 'b'].map((c) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g; });
  const slash = ([p, q]) => `${p}/${q}`;
  function lines(row, pieces, from, to, className, style) {
    for (let k = 1; k < pieces; k++) {
      const x = k / pieces;
      if (x > from + 1e-9 && x < to - 1e-9) bars.add('line', { x1: X + x * L, x2: X + x * L, y1: ROWS[row], y2: ROWS[row] + HIGH, class: className, style });
    }
  }
  stage.drawn(() => {
    bars.clear();
    ['a', 'b'].forEach((c, i) => {
      const [p, q] = now(i), first = PAIRS[pair][i], y = ROWS[i];
      bars.add('rect', { x: X, y, width: p / q * L, height: HIGH, class: `${c} area plain` });
      lines(i, q, 0, 1, c);
      lines(i, first[1], 0, 1, `${c} bold`);
      bars.add('rect', { x: X, y, width: L, height: HIGH, class: `${c} bold` });
      bars.add('text', { x: X + L, y: y - 10, class: `${c} strong end` }, cuts[i] === 1 ? slash(first) : `${slash(first)} = ${slash([p, q])}`);
      svg.set(grips[i].root, { transform: `translate(${X + L / q} ${y})` });
    });
    const [[p, q], [r, s]] = [now(0), now(1)], a = p / q, b = r / s, y = ROWS[2];
    bars.add('rect', { x: X, y, width: a * L, height: HIGH, class: 'a area plain' });
    bars.add('rect', { x: X + a * L, y, width: b * L, height: HIGH, class: 'b area plain' });
    if (same()) lines(2, q, 0, 1, 'f');
    bars.add('line', { x1: X + a * L, x2: X + a * L, y1: y, y2: y + HIGH, class: 'bold', style: 'stroke:var(--text)' });
    bars.add('line', { x1: X + (a + b) * L, x2: X + (a + b) * L, y1: y, y2: y + HIGH, class: 'bold', style: 'stroke:var(--text)' });
    bars.add('rect', { x: X, y, width: L, height: HIGH, class: 'f bold' });
    bars.add('text', { x: X, y: y - 10, class: 'strong' }, 'Both together');
    bars.add('text', { x: X + L, y: y - 10, class: 'strong end' }, same() ? slash([p + r, q]) : '?');
  });
  stage.numbers(() => {
    const [[p, q], [r, s]] = [now(0), now(1)];
    return `$\\a{\\frac{${p}}{${q}}} + \\b{\\frac{${r}}{${s}}} = ${same() ? `\\frac{${p + r}}{${q}}` : '\\text{?}'}$`;
  });
  [0, 1].forEach((i) => stage.handle({
    at: () => [X + L / now(i)[1], ROWS[i]], way: 'sideways',
    // The number of cuts whose first piece ends nearest to the finger.
    to: (x) => {
      const q = PAIRS[pair][i][1], far = (k) => Math.abs(X + L / (q * k) - x);
      let best = 1;
      for (let k = 2; k <= MOST / q; k++) if (far(k) < far(best)) best = k;
      setCuts(i, best);
    },
    axes: [{ label: `Cuts of the ${i ? 'second' : 'first'} bar`, min: 1, max: 6, step: 1, get: () => cuts[i], set: (v) => setCuts(i, v), say: () => `pieces of 1/${now(i)[1]}` }],
  }));
  stage.choice({ label: 'The two fractions', options: PAIRS.map(([f, g]) => `${slash(f)} + ${slash(g)}`), get: () => pair, set: (i) => { if (i !== pair) { pair = i; cuts = [1, 1]; } } });
  const set = (i, ...to) => () => { pair = i; cuts = to; stage.update(); };
  return {
    checks: { eighths: () => pair === 0 && cuts[0] === 4, same: () => pair === 0 && same(), other: () => pair === 1 && same() },
    solve: { eighths: set(0, 4, 1), same: set(0, 3, 2), other: set(1, 4, 3) },
  };
});
