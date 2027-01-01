// Strokes in fives: a walk along a path with 24 flowers of three kinds. Each flower that is passed gets a stroke in the row of its kind, and each fifth stroke goes across.
visual('primary-charts-tally', (stage) => {
  const ORDER = 'DTDBDDTD' + 'BDTDTDBD' + 'TDBTDTBD', KINDS = ['D', 'T', 'B'], NAMES = ['daisies', 'tulips', 'bluebells'], COLORS = ['b', 'c', 'a'];
  const ROWS = [46, 98, 150], X = (k) => 52 + k * 38;
  let n = 2; // how many flowers were passed
  const count = (kind, upTo = n) => [...ORDER.slice(0, upTo)].filter((f) => f === KINDS[kind]).length;
  /** Where the walker is after n flowers: the path goes to the right, back to the left, and to the right again. */
  function place(i) {
    if (!i) return [18, ROWS[0]];
    const row = Math.floor((i - 1) / 8), k = (i - 1) % 8;
    return [X(row % 2 ? 7 - k : k), ROWS[row]];
  }
  function way(to) {
    let d = `M18 ${ROWS[0]}`;
    for (let i = 1; i <= to; i++) {
      const [x, y] = place(i);
      d += i === 9 ? `C352 ${ROWS[0]} 352 ${y} ${x} ${y}` : i === 17 ? `C18 ${ROWS[1]} 18 ${y} ${x} ${y}` : `L${x} ${y}`;
    }
    return d;
  }
  const svg = stage.svg(360, 316, 'A path with flowers of three kinds, and under it a row of strokes for each kind');
  /** A flower with its head at x, y: each kind has a shape of its own. */
  function flower(into, kind, x, y) {
    if (kind === 0) {
      for (let p = 0; p < 7; p++) into.add('circle', { cx: x + 7.5 * Math.cos(p / 7 * TAU), cy: y + 7.5 * Math.sin(p / 7 * TAU), r: 4, class: 'b area' });
      into.add('circle', { cx: x, cy: y, r: 4.5, class: 'b solid plain' });
    } else if (kind === 1) into.add('path', { d: `M${x - 8} ${y - 9}l4 5l4 -7l4 7l4 -5v9q0 8 -8 8q-8 0 -8 -8z`, class: 'c area' });
    else into.add('path', { d: `M${x} ${y - 10}q7 1 7 10l4 8l-6 -2l-5 4l-5 -4l-6 2l4 -8q0 -9 7 -10z`, class: 'a area' });
  }
  svg.add('path', { d: way(24), class: 'f dashed bold' });
  const done = svg.add('path', { class: 'e heavy' });
  [...ORDER].forEach((f, i) => {
    const [x, y] = place(i + 1);
    svg.add('path', { d: `M${x} ${y}v-18`, class: 'd bold' });
    flower(svg, KINDS.indexOf(f), x, y - 27);
  });
  const TOP = [176, 223, 270], rows = TOP.map((y, k) => { flower(svg, k, 24, y + 12); return svg.group(); });
  const walker = svg.group();
  walker.add('circle', { r: 15, class: 'e halo' });
  walker.add('circle', { r: 9, class: 'e grip' });
  stage.drawn(() => {
    svg.set(done, { d: way(n) });
    svg.set(walker.root, { transform: `translate(${place(n).join(' ')})` });
    rows.forEach((row, k) => {
      const c = count(k), y = TOP[k], look = { class: COLORS[k], style: 'stroke-width:3.5;stroke-linecap:round' };
      row.clear();
      for (let i = 0; i < c; i++) {
        const x = 58 + Math.floor(i / 5) * 62;
        if (i % 5 < 4) row.add('path', { d: `M${x + (i % 5) * 10} ${y}v24`, ...look });
        else row.add('path', { d: `M${x - 7} ${y + 20}L${x + 37} ${y + 4}`, ...look });
        // One counts the full bundles in fives, and then what is left.
        if (i % 5 === 4 || i === c - 1) row.add('text', { x: x + (i % 5 === 4 ? 15 : (i % 5) * 5), y: y + 40, class: 'strong middle' }, i + 1);
      }
      if (!c) row.add('text', { x: 58, y: y + 18 }, 'none yet');
    });
  });
  const go = (v) => { n = limit(Math.round(v), 0, 24); };
  stage.handle({
    at: () => place(n),
    to: (x, y) => { let best = 0; for (let i = 1; i <= 24; i++) { const d = (j) => Math.hypot(place(j)[0] - x, place(j)[1] - y); if (d(i) < d(best)) best = i; } n = best; },
    axes: [{ label: 'Flowers passed on the path', min: 0, max: 24, step: 1, get: () => n, set: go, say: (v) => `${v} flowers passed: ${NAMES.map((name, k) => `${count(k, v)} ${name}`).join(', ')}` }],
  });
  const set = (v) => () => { n = v; stage.update(); };
  return {
    checks: { five: () => count(0) === 5, six: () => count(1) === 6, all: () => n === 24 },
    solve: { five: set(8), six: set(20), all: set(24) },
  };
});
