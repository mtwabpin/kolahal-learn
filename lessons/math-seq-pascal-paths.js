// Pascal's triangle: a finger walks down it, left for a and right for b, and each place has the number of ways that lead to it.
visual('math-seq-pascal-paths', (stage) => {
  const W = 360, H = 300, ROWS = 5, X0 = 180, Y0 = 26, DX = 56, DY = 49, R = 16;
  let path = 'a'; // the walk from the top: a is a step to the left, b one to the right
  const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return Math.round(c); };
  const row = () => path.length, rights = (p = path) => [...p].filter((c) => c === 'b').length;
  const at = (n, k) => [X0 + (k - n / 2) * DX, Y0 + n * DY];
  /** Leads the walk to place k of row n: it keeps as much of its way as it can. */
  function lead(n, k) {
    let keep = path.slice(0, n);
    while (rights(keep) > k || keep.length - rights(keep) > n - k) keep = keep.slice(0, -1);
    while (keep.length < n) keep += rights(keep) < k ? 'b' : 'a';
    path = keep;
  }
  const UP = ['', '', '²', '³', '⁴', '⁵'], power = (letter, n) => (n ? letter + UP[n] : ''), product = (n, k) => power('a', n - k) + power('b', k) || '1';
  const whole = (n) => Array.from({ length: n + 1 }, (_, k) => `${choose(n, k) > 1 ? choose(n, k) : ''}${product(n, k)}`).join(' + ');

  const svg = stage.svg(W, H, 'Pascal\'s triangle, with a path from the top down to one of its numbers');
  const ways = svg.group(), walk = svg.group(), places = svg.group();
  function draw() {
    for (const g of [ways, walk, places]) g.clear();
    const n = row(), k = rights();
    for (let i = 0; i < ROWS; i++) for (let j = 0; j <= i; j++) for (const s of [0, 1]) {
      // On a way to the place, when the rest of the steps can still lead there.
      const on = i < n && j + s <= k && i + 1 - (j + s) <= n - k, [x1, y1] = at(i, j), [x2, y2] = at(i + 1, j + s);
      ways.add('line', { x1, y1, x2, y2, class: on ? 'e bold' : 'grid' });
    }
    let [i, j] = [0, 0];
    for (const c of path) {
      const [x1, y1] = at(i, j), [x2, y2] = at(++i, j += c === 'b' ? 1 : 0);
      walk.add('line', { x1, y1, x2, y2, class: c === 'a' ? 'a' : 'b', style: 'stroke-width:7' });
      // The letter beside its step, on the outer side.
      walk.add('text', { x: (x1 + x2) / 2 + (c === 'a' ? -13 : 13), y: (y1 + y2) / 2 - 1, class: `${c} strong middle` }, c);
    }
    for (let r = 0; r <= ROWS; r++) for (let s = 0; s <= r; s++) {
      const [cx, cy] = at(r, s), here = r === n && s === k;
      places.add('circle', { cx, cy, r: R, style: `fill:var(--card);${r > n ? 'stroke:var(--line)' : ''}`, class: r === n ? 'e' : 'f' });
      if (here) places.add('circle', { cx, cy, r: R, class: 'e solid' });
      if (r <= n) places.add('text', { x: cx, y: cy + 5, class: here ? 'strong middle on' : 'strong middle' }, choose(r, s));
    }
    const [x, y] = at(n, k);
    places.add('circle', { cx: x, cy: y, r: R + 5, class: 'e halo' });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const n = row(), k = rights(), c = choose(n, k);
    if (!n) return 'At the top: no step yet';
    return `your path: ${[...path].map((l) => `[${l}:${l}]`).join(' · ')} = **${product(n, k)}** | ${c === 1 ? '1 path leads' : `${c} paths lead`} here | (a + b)${UP[n]} = ${whole(n)}`;
  });
  stage.handle({
    at: () => at(row(), rights()),
    to: (x, y) => {
      let best = [Infinity, 0, 0];
      for (let r = 0; r <= ROWS; r++) for (let s = 0; s <= r; s++) { const [cx, cy] = at(r, s), d = Math.hypot(x - cx, y - cy); if (d < best[0]) best = [d, r, s]; }
      lead(best[1], best[2]);
    },
    axes: [
      { label: 'Row', min: 0, max: ROWS, step: 1, get: row, set: (v) => { const n = Math.round(v); lead(n, limit(rights(), 0, n)); } },
      { label: 'Steps to the right', min: 0, max: ROWS, step: 1, get: () => rights(), set: (v) => lead(row(), limit(Math.round(v), 0, row())) },
    ],
  });
  const set = (p) => () => { path = p; stage.update(); }, middle = () => row() === 4 && rights() === 2;
  // The first path to the middle, so that the next task can ask for another one.
  let before = null;
  return {
    checks: {
      middle: () => { if (middle()) before = path; return middle(); },
      other: () => middle() && before !== null && path[0] !== before[0],
      ten: () => row() === 5 && rights() === 3,
    },
    solve: { middle: set('abab'), other: () => { path = before?.[0] === 'a' ? 'baba' : 'abab'; stage.update(); }, ten: set('babab') },
    // Up to the top, a first step with the other letter, and down again.
    film: { other: async (film) => { const first = before?.[0] === 'a' ? 1 : 0; await film.set(0, 0, 0); await film.set(0, 1, first); await film.set(0, 4, 2); } },
  };
});
