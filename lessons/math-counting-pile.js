// n! as n · (n − 1)!: the newest book goes to each place of a pile. The wall beside it has every order there is, with one row for
// each place of the newest book, so a row has all orders of the others.
visual('math-counting-pile', (stage) => {
  const COLORS = ['a', 'b', 'c', 'd', 'f', 'e'], MOST = 6, TOP = 14, TALL = 264, LEFT = 12, WIDE = 74, WALL = 112, ROOM = 240;
  let n = 3, place = 0, been = new Set([0]); // the newest book's place from the top, and where it has been
  const factorial = (k) => (k < 2 ? 1 : k * factorial(k - 1));
  const orders = (list) => (list.length < 2 ? [list] : list.flatMap((b, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((o) => [b, ...o])));
  const put = (list, i, b) => [...list.slice(0, i), b, ...list.slice(i)];
  const others = () => Array.from({ length: n - 1 }, (_, i) => i);
  const high = () => Math.min(TALL / n, 66), top = () => TOP + (TALL - high() * n) / 2;
  const middle = (i) => top() + (i + 0.5) * high();

  const svg = stage.svg(360, 292, 'A pile of books on the left, and on the right a small picture of every order the books can have');
  const pile = svg.group(), wall = svg.group();
  let shown = '';
  function draw() {
    pile.clear();
    put(others(), place, n - 1).forEach((b, i) => {
      const newest = b === n - 1, h = Math.min(high() - 6, 40), x = LEFT + (newest ? 10 : 0);
      pile.add('rect', { x, y: middle(i) - h / 2, width: WIDE - (b % 3) * 5, height: h, rx: 5, class: `${COLORS[b]} area ${newest ? 'bold' : ''}`, style: 'fill-opacity:.5' });
      pile.add('text', { x: x + 16, y: middle(i) + 5, class: 'strong middle', style: 'stroke:none' }, 'ABCDEF'[b]);
    });
    const x = LEFT + 10 + WIDE - 18;
    pile.add('circle', { cx: x, cy: middle(place), r: 14, class: 'halo', style: 'stroke:var(--text)' });
    pile.add('circle', { cx: x, cy: middle(place), r: 8, class: 'grip', style: 'fill:var(--text)' });
    if (shown === `${n} ${place}`) return;
    shown = `${n} ${place}`;
    wall.clear();
    const all = orders(others()), wide = Math.min(ROOM / all.length, 38), gap = wide > 6 ? 0.2 : 0.12, tall = Math.min(high() - 8, 56) / n;
    for (let row = 0; row < n; row++) {
      // One path for each color: with 6 books there are 4320 small pieces.
      const pieces = COLORS.map(() => ''), y = middle(row) - tall * n / 2;
      all.forEach((o, k) => put(o, row, n - 1).forEach((b, i) => {
        pieces[b] += `M${round(WALL + k * wide)} ${round(y + i * tall)}h${round(wide * (1 - gap))}v${round(tall - (tall > 6 ? 1 : 0))}h${-round(wide * (1 - gap))}z`;
      }));
      pieces.forEach((d, b) => { if (d) wall.add('path', { d, class: `${COLORS[b]} solid plain`, style: `fill-opacity:${row === place ? 1 : 0.3}` }); });
      if (row === place) wall.add('rect', { x: WALL - 4, y: y - 4, width: all.length * wide * (all.length === 1 ? 1 - gap : 1) + (all.length === 1 ? 8 : 6), height: tall * n + 7, rx: 5, style: 'stroke:var(--text)' });
    }
  }
  stage.drawn(draw);
  const time = (s) => (s < 120 ? `${s} s` : `${s / 60} min`);
  stage.numbers(() => `${n} places · ${factorial(n - 1)} ${n < 3 ? 'order' : 'orders'} of the others = **${factorial(n)}** | one each second: ${time(factorial(n))}`);
  const move = (v) => { place = limit(Math.round(v), 0, n - 1); been.add(place); };
  const take = (v) => { if (v !== n) { n = v; place = Math.min(place, n - 1); been = new Set([place]); } };
  stage.handle({
    at: () => [LEFT + 10 + WIDE - 18, middle(place)], way: 'upright', to: (_x, y) => move((y - top()) / high() - 0.5),
    axes: [{ label: 'Place of the newest book, from the top', min: 0, max: MOST - 1, step: 1, get: () => place, set: move, say: (v) => String(v + 1) }],
  });
  stage.stepper({ label: 'Books', min: 2, max: MOST, get: () => n, set: take });
  const go = (books) => () => { take(books); stage.update(); };
  return {
    checks: { places: () => n === 3 && been.size === 3, hundred: () => factorial(n) > 100, minutes: () => factorial(n) > 600 },
    solve: { places: () => { for (const p of [1, 2]) { move(p); stage.update(); } }, hundred: go(5), minutes: go(6) },
  };
});
