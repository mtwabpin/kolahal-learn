// A patch covers a part of a picture, and four answers say what may be under it: each is drawn from the houses that fit what can still be seen, the frequent ones
// more often. What no example had can't come out.
visual('learning-machines-noise-made-up', (stage) => {
  const N = 10, CELL = 19, TOP = 20, P = 4, SMALL = 7, FX = 210, STEP = 79, HIGH = 92, TIGHT = 0.05;
  const SHADES = { '.': 0.42, r: 0.58, w: 0.82, d: 0.1, c: 0.14, s: 1 };
  const HOUSE = ['..........', '..........', '....rr....', '...rrrr...', '..rrrrrr..', '.rrrrrrrr.', '.wwwwwwww.', '.wwwwwwww.', '.wwwwwwww.', '.wwwwwwww.'];
  const CHIMNEY = [[null, 1], [2, 2], [7, 1]], DOOR = [[2, 1], [4, 2], [6, 1]], SUN = [[0, 1], [8, 1]]; // [column, how often in every few examples]
  function house(chimney, door, sun, odd) {
    const g = HOUSE.map((r) => [...r]);
    if (chimney !== null) for (const y of [1, 2, 3]) if (g[y][chimney] === '.') g[y][chimney] = 'c';
    for (const y of [7, 8, 9]) for (const x of [door, door + 1]) g[y][x] = 'd';
    for (const y of [0, 1]) for (const x of [sun, sun + 1]) if (g[y][x] === '.') g[y][x] = 's';
    if (odd) for (const x of [4, 5]) g[4][x] = 's';
    return g.flat().map((c) => SHADES[c]);
  }
  /** All kinds of houses among the examples, 32 in all. None has a window in its roof. */
  const examples = CHIMNEY.flatMap(([c, n]) => DOOR.flatMap(([d, m]) => SUN.map(([s, k]) => ({ picture: house(c, d, s), count: n * m * k }))));
  const TRUTH = house(7, 2, 0, true); // the picture that is covered: a chimney on the right, the door on the left, and a window in the roof
  let at = [6, 6], lots = [0.13, 0.42, 0.68, 0.91], seed = 3;
  const under = (i) => i % N >= at[0] && i % N < at[0] + P && Math.floor(i / N) >= at[1] && Math.floor(i / N) < at[1] + P;
  /** Four draws from the examples. One counts the more, the better it fits what is seen, and the more often it came up. */
  function answers() {
    const w = examples.map(({ picture, count }) => Math.log(count) - picture.reduce((s, v, i) => s + (under(i) ? 0 : (v - TRUTH[i]) ** 2), 0) / 2 / TIGHT / TIGHT), top = Math.max(...w), p = w.map((v) => Math.exp(v - top)), sum = p.reduce((s, v) => s + v, 0);
    return lots.map((lot) => { let left = lot * sum, k = 0; while (k < p.length - 1 && left >= p[k]) left -= p[k++]; return TRUTH.map((v, i) => (under(i) ? examples[k].picture[i] : v)); });
  }
  const same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.01);
  const state = () => { const list = answers(); return { right: list.filter((a) => same(a, TRUTH)).length, alike: list.every((a) => same(a, list[0])) }; };

  const svg = stage.svg(360, 212, 'A picture of a house with a patch over a part of it, and four answers that say what may be under the patch');
  svg.add('text', { x: 2, y: 13 }, 'picture with a patch');
  svg.add('text', { x: FX, y: 13 }, 'four answers');
  const gray = (v) => { const c = Math.round(20 + v * 230); return `fill:rgb(${c},${c},${c})`; };
  const board = (x, y, cell) => { svg.add('rect', { x: x - 1, y: y - 1, width: N * cell + 2, height: N * cell + 2, rx: 3 }); return TRUTH.map((_, i) => svg.add('rect', { x: x + i % N * cell, y: y + Math.floor(i / N) * cell, width: cell + 0.2, height: cell + 0.2, class: 'plain' })); };
  board(2, TOP, CELL).forEach((e, i) => svg.set(e, { style: gray(TRUTH[i]) }));
  const patch = svg.group();
  patch.add('rect', { width: P * CELL, height: P * CELL, rx: 6, class: 'e heavy', style: 'fill:var(--card)' });
  for (const [x, y] of [[1, 1], [3, 1], [1, 3], [3, 3]]) patch.add('text', { x: x * CELL, y: y * CELL + 6, class: 'e strong middle' }, '?');
  patch.add('circle', { cx: 2 * CELL, cy: 2 * CELL, r: 14, class: 'e halo' });
  patch.add('circle', { cx: 2 * CELL, cy: 2 * CELL, r: 8, class: 'e grip' });
  const FY = (k) => TOP + Math.floor(k / 2) * HIGH, X = (k) => FX + (k % 2) * STEP;
  const fills = lots.map((_, k) => ({ cells: board(X(k), FY(k), SMALL), frame: svg.add('rect', { width: P * SMALL, height: P * SMALL, rx: 2, class: 'e' }), text: svg.add('text', { x: X(k) + 35, y: FY(k) + 86, class: 'middle' }) }));
  stage.drawn(() => {
    svg.set(patch.root, { transform: `translate(${2 + at[0] * CELL} ${TOP + at[1] * CELL})` });
    answers().forEach((a, k) => {
      a.forEach((v, i) => svg.set(fills[k].cells[i], { style: gray(v) }));
      svg.set(fills[k].frame, { x: X(k) + at[0] * SMALL, y: FY(k) + at[1] * SMALL });
      const ok = same(a, TRUTH);
      svg.set(fills[k].text, { class: `${ok ? 'd' : 'c'} middle` }, ok ? 'as it was' : 'different');
    });
  });
  const move = (x, y) => { at = [x, y].map((v) => limit(Math.round(v), 0, N - P)); };
  stage.handle({
    at: () => [2 + (at[0] + 2) * CELL, TOP + (at[1] + 2) * CELL], to: (x, y) => move((x - 2) / CELL - 2, (y - TOP) / CELL - 2),
    axes: [
      { label: 'The patch, sideways', min: 0, max: N - P, step: 1, get: () => at[0], set: (v) => move(v, at[1]) },
      { label: 'The patch, up and down', min: 0, max: N - P, step: 1, get: () => at[1], set: (v) => move(at[0], v) },
    ],
  });
  stage.numbers(() => { const { right, alike } = state(); return `${alike ? 'All four are alike' : 'They differ'} | as it was: **${right} of 4**`; });
  stage.buttons([['Four other answers', () => { lots = lots.map((_, k) => { seed = (seed * 16807) % 2147483647; return (k + seed / 2147483647) / 4; }); }]]);
  const still = (test) => () => !stage.held && test(state()), put = (x, y) => () => { at = [x, y]; stage.update(); };
  return {
    checks: { differ: still((s) => !s.alike), alike: still((s) => s.right === 4), wrong: still((s) => s.alike && s.right === 0) },
    solve: { differ: put(6, 0), alike: put(6, 6), wrong: put(3, 2) },
  };
});
