// Which question is best? 20 made-up melons stand in a row, by weight or by the tone when one knocks on them. A finger pulls a cut through the row. Under it
// each side is a square, as large as the number of melons in it. Red in it are the pairs of two kinds: with a share p of ripe ones, 2p(1 − p) of the square.
visual('learning-machines-tree-best-cut', (stage) => {
  // Each melon: weight in kg, tone in Hz, ripe or not.
  const MELONS = [
    [1.1, 171, 0], [1.4, 190, 0], [1.6, 130, 1], [1.9, 163, 0], [2.1, 196, 0], [2.3, 178, 0], [2.4, 119, 1], [2.7, 158, 0], [2.8, 187, 0], [3, 148, 1],
    [3.1, 174, 0], [3.3, 112, 1], [3.5, 128, 1], [3.6, 143, 0], [3.8, 155, 1], [4, 121, 1], [4.1, 116, 1], [4.3, 167, 0], [4.6, 134, 1], [4.8, 124, 1],
  ];
  const ROWS = [{ name: 'weight', unit: 'kg', from: 0.8, to: 5, marks: [1, 2, 3, 4, 5] }, { name: 'tone', unit: 'Hz', from: 105, to: 203, marks: [120, 140, 160, 180, 200] }];
  const N = MELONS.length, LEFT = 14, RIGHT = 346, FLOOR = 300, SIDE = 150;
  let row = 0;
  const cut = [12, 5]; // how many melons are on the left, for each row
  const sorted = ROWS.map((_, r) => [...MELONS].sort((a, b) => a[r] - b[r]));
  const ripe = (list) => list.filter((m) => m[2]).length, mixed = (list) => { const p = ripe(list) / list.length; return 2 * p * (1 - p); };
  /** The disorder left and right of a cut, and both together, each side counted by its number of melons. */
  function after(k = cut[row], r = row) {
    const a = sorted[r].slice(0, k), b = sorted[r].slice(k);
    return { a, b, left: mixed(a), right: mixed(b), all: (a.length * mixed(a) + b.length * mixed(b)) / N };
  }
  const least = (r) => Math.min(...Array.from({ length: N - 1 }, (_, i) => after(i + 1, r).all));
  const X = (v, r = row) => LEFT + (v - ROWS[r].from) / (ROWS[r].to - ROWS[r].from) * (RIGHT - LEFT), place = (k, r = row) => (sorted[r][k - 1][r] + sorted[r][k][r]) / 2;

  const svg = stage.svg(360, 322, 'Twenty melons in a row, ripe and unripe, a cut between two of them, and a square for each side with its pairs of two kinds in red');
  const dots = svg.group(), line = svg.add('path', { class: 'e heavy' }), halo = svg.add('circle', { cy: 22, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 22, r: 8, class: 'e grip' });
  svg.add('line', { x1: LEFT, x2: RIGHT, y1: 104, y2: 104, class: 'axis' });
  const marks = svg.group(), squares = [0, 1].map(() => {
    const g = svg.group();
    return { both: ['a', 'b'].map((c) => g.add('rect', { class: `${c} area plain` })), red: [0, 1].map(() => g.add('rect', { class: 'c solid plain', style: 'fill-opacity:.75' })), edge: g.add('rect', { class: 'f bold' }), words: g.add('text', { y: FLOOR + 18, class: 'middle' }) };
  });
  stage.drawn(() => {
    const { a, b } = after(), at = X(place(cut[row]));
    dots.clear();
    sorted[row].forEach((m, i) => { const x = X(m[row]), y = 62 + [0, 18, 6, 24][i % 4]; dots.add(m[2] ? 'circle' : 'path', m[2] ? { cx: x, cy: y, r: 7, class: 'a dot' } : { d: `M${x} ${y - 9}l8 14h-16Z`, class: 'b dot' }); });
    marks.clear();
    for (const v of ROWS[row].marks) marks.add('text', { x: limit(X(v), 20, 340), y: 121, class: 'middle' }, v === ROWS[row].marks.at(-1) ? `${v} ${ROWS[row].unit}` : v);
    svg.set(line, { d: `M${at} 22V104` });
    for (const e of [halo, grip]) svg.set(e, { cx: at });
    // Both squares stand side by side in the middle. Their areas together are always the same.
    const sides = [a, b].map((l) => Math.sqrt(l.length / N) * SIDE);
    let x = 180 - (sides[0] + sides[1] + 56) / 2;
    [a, b].forEach((l, i) => {
      const s = sides[i], p = ripe(l) / l.length * s, q = s - p, { both, red, edge, words } = squares[i], y = FLOOR - s;
      svg.set(both[0], { x, y, width: p, height: p });
      svg.set(both[1], { x: x + p, y: y + p, width: q, height: q });
      svg.set(red[0], { x: x + p, y, width: q, height: p });
      svg.set(red[1], { x, y: y + p, width: p, height: q });
      svg.set(edge, { x, y, width: s, height: s });
      svg.set(words, { x: x + s / 2 }, `${ripe(l)} ripe, ${l.length - ripe(l)} not`);
      x += s + 56;
    });
  });
  stage.numbers(() => { const { left, right, all } = after(); return `Cut at [e:${say(place(cut[row]), row ? 1 : 2)} ${ROWS[row].unit}] | red: left ${say(left * 100, 0)}%, right ${say(right * 100, 0)}% | together [c:${say(all * 100, 1)}%]`; });
  const put = (k) => { cut[row] = limit(Math.round(k), 1, N - 1); };
  stage.handle({
    at: () => [X(place(cut[row])), 22], way: 'sideways',
    to: (x) => { let best = 1; for (let k = 2; k < N; k++) if (Math.abs(X(place(k)) - x) < Math.abs(X(place(best)) - x)) best = k; put(best); },
    axes: [{ label: 'Melons left of the cut', min: 1, max: N - 1, step: 1, get: () => cut[row], set: put }],
  });
  stage.choice({ label: 'What is asked', options: ['Ask for the weight', 'Ask for the tone'], get: () => row, set: (r) => { row = r; } });
  const set = (r, k) => () => { row = r; cut[r] = k; stage.update(); }, best = (r) => Array.from({ length: N - 1 }, (_, i) => i + 1).find((k) => after(k, r).all < least(r) + 1e-9);
  const still = (test) => () => !stage.held && test(after());
  return {
    checks: { pure: still((s) => row === 0 && (s.left === 0 || s.right === 0)), weight: still((s) => row === 0 && s.all < least(0) + 1e-9), tone: still((s) => row === 1 && s.all < least(1) + 1e-9) },
    solve: { pure: set(0, 2), weight: set(0, best(0)), tone: set(1, best(1)) },
  };
});
