// A hundred people in a row, as tall as their income. You are one of them: the finger pulls you along the edge of the row. In the middle a few coins take you past many,
// at the end many coins past a few. The incomes are invented: like a bell on an axis that doubles, with three very large ones at the end.
visual('economy-inequality-row', (stage) => {
  const OTHERS = [4, 5, 6, 7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 10, 11, 11, 11, 11, 12, 12, 12, 13, 13, 13, 13, 14, 14, 14, 14, 15, 15, 15, 15, 16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18, 19, 19, 19, 19, 20, 20,
    20, 21, 21, 21, 22, 22, 22, 23, 23, 23, 24, 24, 24, 25, 25, 26, 26, 27, 27, 27, 28, 28, 29, 30, 30, 31, 31, 32, 33, 33, 34, 35, 36, 37, 38, 39, 40, 41, 43, 45, 46, 47, 49, 52, 55, 59, 72, 95, 240];
  const LEAST = 4, MOST = 100, BASE = 272, U = 2.3, LEFT = 18, W = 3.3;
  let mine = 11;
  const below = (v) => OTHERS.filter((o) => o < v).length, X = (i) => LEFT + i * W, Y = (v) => BASE - v * U;
  const mean = () => (OTHERS.reduce((a, b) => a + b) + mine) / 100;

  const svg = stage.svg(360, 322, 'A hundred people side by side, sorted by income, each as tall as the income. One of them is you');
  svg.add('line', { x1: LEFT - 6, x2: 354, y1: BASE, y2: BASE, class: 'axis' });
  const bars = OTHERS.map((v, i) => svg.add('rect', { y: Y(Math.min(v, 108)), width: W - 0.7, height: Math.min(v, 108) * U, class: 'f solid plain', style: `fill-opacity:${i % 2 ? 0.5 : 0.7}` }));
  const level = svg.add('line', { x1: LEFT, class: 'b dashed bold' }), levelName = svg.add('text', { x: LEFT, class: 'b strong' });
  svg.add('text', { x: 346, y: 20, class: 'end' }, 'the last has 240: cut off here');
  for (const p of [0, 50, 100]) {
    svg.add('line', { x1: X(p), x2: X(p), y1: BASE, y2: BASE + 6, class: 'axis' });
    svg.add('text', { x: X(p), y: BASE + 21, class: p === 100 ? 'end' : p ? 'middle' : '' }, p ? (p === 50 ? '50 people' : '100') : '0');
  }
  const me = svg.add('rect', { width: W + 2, class: 'a solid plain' }), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const tell = svg.add('text', { class: 'a strong' });

  stage.drawn(() => {
    const n = below(mine), x = X(n + 0.5), y = Y(mine);
    bars.forEach((b, i) => svg.set(b, { x: X(i < n ? i : i + 1) }));
    svg.set(me, { x: x - W / 2 - 1, y, height: BASE - y });
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
    const m = mean();
    svg.set(level, { x2: X(100), y1: Y(m), y2: Y(m) });
    svg.set(levelName, { y: Y(m) - 8 }, `mean ${say(m, 0)}`);
    svg.show(levelName, n > 36);
    svg.set(tell, { x: n > 60 ? x - 22 : x - 6, y: n > 60 ? y - 6 : Math.min(y - 24, Y(m) - 8), class: `a strong ${n > 60 ? 'end' : n > 18 ? 'end' : ''}` }, `you: ${mine}`);
  });
  stage.numbers(() => `[a:${mine} coins]: ${below(mine)} of 100 have less than you`);
  const set = (v) => { mine = limit(Math.round(v), LEAST, MOST); };
  // The nearest place on the edge of the row: so in the middle the finger goes sideways, and at the end upward.
  const near = (x, y) => { let best = LEAST, far = Infinity; for (let v = LEAST; v <= MOST; v++) { const d = (X(below(v) + 0.5) - x) ** 2 + (Y(v) - y) ** 2; if (d < far) [best, far] = [v, d]; } return best; };
  stage.handle({ at: () => [X(below(mine) + 0.5), Y(mine)], to: (x, y) => set(near(x, y)), axes: [{ label: 'Your income', min: LEAST, max: MOST, step: 1, get: () => mine, set, say: (v) => `${v} coins` }] });
  const go = (v) => () => { mine = v; stage.update(); }, free = () => !stage.held;
  return {
    checks: { middle: () => free() && mine === 20, seventy: () => free() && below(mine) >= 70 && below(mine) < 80, top: () => free() && mine >= 88 },
    solve: { middle: go(20), seventy: go(28), top: go(90) },
  };
});
