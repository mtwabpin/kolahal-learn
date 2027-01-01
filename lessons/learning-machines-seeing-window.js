// A filter of nine numbers is pushed over a small picture: bright on its right side less bright on its left. Each place gives one number of a new, smaller picture.
visual('learning-machines-seeing-window', (stage) => {
  const N = 8, M = N - 2, CELL = 25, LEFT = 4, TOP = 24, OUT = 23.5, OX = 214;
  const PICTURE = ['........', '.##.....', '.##.....', '.##.....', '.#####..', '.#####..', '.#####..', '........'].map((r) => [...r].map((c) => (c === '#' ? 1 : 0)));
  let at = [1, 4], seen = new Set(); // at: the column and the row of the window's upper left corner. seen: where it has been
  const side = ([x, y], dx) => [0, 1, 2].reduce((s, i) => s + PICTURE[y + i][x + dx], 0);
  const result = (p) => side(p, 2) - side(p, 0);
  const key = ([x, y]) => y * M + x, place = (k) => [k % M, Math.floor(k / M)];
  seen.add(key(at));

  const svg = stage.svg(360, 230, 'A picture of 8 by 8 cells with a bright shape like an L, a window of 3 by 3 cells on it, and 6 by 6 results');
  svg.add('text', { x: LEFT, y: 14 }, 'picture');
  svg.add('text', { x: OX, y: 14 }, 'results');
  PICTURE.forEach((row, y) => row.forEach((v, x) => svg.add('rect', { x: LEFT + x * CELL + 0.5, y: TOP + y * CELL + 0.5, width: CELL - 1, height: CELL - 1, rx: 3, class: 'plain', style: `fill:${v ? '#ece7da' : '#3b3850'}` })));
  const cells = Array.from({ length: M * M }, (_, k) => {
    const [x, y] = place(k), box = { x: OX + x * OUT + 0.5, y: TOP + y * OUT + 0.5, width: OUT - 1, height: OUT - 1, rx: 3 };
    svg.add('rect', { ...box, class: 'grid' });
    return { tint: svg.add('rect', { ...box, class: 'a solid plain' }), text: svg.add('text', { x: box.x + OUT / 2 - 0.5, y: box.y + 16, class: 'middle', style: 'stroke:none;fill:var(--text)' }) };
  });
  const here = svg.add('rect', { width: OUT, height: OUT, rx: 4, class: 'e heavy' });
  const window_ = svg.group(), signs = []; // the cells are seen through it, and a sign is dark on a bright one
  for (const [dx, c, sign] of [[0, 'c', '−'], [2, 'a', '+']]) for (const dy of [0, 1, 2]) {
    window_.add('rect', { x: dx * CELL + 2, y: dy * CELL + 2, width: CELL - 4, height: CELL - 4, rx: 3, class: `${c} solid plain`, style: 'fill-opacity:.4' });
    signs.push([dx, dy, window_.add('text', { x: (dx + 0.5) * CELL, y: (dy + 0.5) * CELL + 6, class: 'middle' }, sign)]);
  }
  window_.add('rect', { width: 3 * CELL, height: 3 * CELL, rx: 5, class: 'e heavy' });
  window_.add('circle', { cx: 1.5 * CELL, cy: 1.5 * CELL, r: 8, class: 'e grip' });

  const X = (x) => LEFT + x * CELL, Y = (y) => TOP + y * CELL;
  stage.drawn(() => {
    svg.set(window_.root, { transform: `translate(${X(at[0])} ${Y(at[1])})` });
    for (const [dx, dy, e] of signs) svg.set(e, { style: `stroke:none;font-size:20px;font-weight:700;fill:${PICTURE[at[1] + dy][at[0] + dx] ? '#1f1d2e' : '#fffaf3'}` });
    svg.set(here, { x: OX + at[0] * OUT, y: TOP + at[1] * OUT });
    cells.forEach(({ tint, text }, k) => {
      const v = result(place(k)), on = seen.has(k);
      svg.show(tint, on && v !== 0);
      svg.set(tint, { class: `${v > 0 ? 'a' : 'c'} solid plain`, style: `fill-opacity:${Math.abs(v) / 3 * 0.6}` });
      svg.set(text, {}, on ? say(v) : '');
    });
  });
  const move = (x, y) => { at = [limit(Math.round(x), 0, M - 1), limit(Math.round(y), 0, M - 1)]; seen.add(key(at)); };
  // All places one after another, as the machine does it.
  let passed = 0, next = -1;
  const run = stage.motion((seconds) => {
    passed += seconds;
    while (passed > 0.06 && next < M * M) { passed -= 0.06; if (++next < M * M) { at = place(next); seen.add(next); } }
    if (next >= M * M) { next = -1; run.rest(); }
    stage.update();
  }, { go: false });
  const all = () => { at = [M - 1, M - 1]; seen = new Set(cells.keys()); };
  const halt = () => { next = -1; run.rest(); };
  stage.handle({
    at: () => [X(at[0] + 1.5), Y(at[1] + 1.5)], to: (x, y) => { halt(); move((x - LEFT) / CELL - 1.5, (y - TOP) / CELL - 1.5); },
    axes: [
      { label: 'The window, sideways', min: 0, max: M - 1, step: 1, get: () => at[0], set: (v) => move(v, at[1]), say: (v) => `column ${v + 1}` },
      { label: 'The window, up and down', min: 0, max: M - 1, step: 1, get: () => at[1], set: (v) => move(at[0], v), say: (v) => `row ${v + 1}` },
    ],
  });
  stage.numbers(() => `under +: [a:${side(at, 2)}] | under −: [c:${side(at, 0)}] | ${side(at, 2)} − ${side(at, 0)} = **${say(result(at))}**`);
  stage.buttons([['Slide over all places', () => { if (stage.calm) all(); else { passed = 0; next = -1; run.go(); } }]]);
  const still = (test) => () => !stage.held && !run.on && test();
  const set = (x, y) => () => { halt(); move(x, y); stage.update(); };
  return {
    checks: {
      rise: still(() => result(at) === 3), fall: still(() => result(at) === -3),
      inside: still(() => [0, 1, 2].every((i) => [0, 1, 2].every((k) => PICTURE[at[1] + i][at[0] + k]))), all: still(() => seen.size === M * M),
    },
    solve: { rise: set(0, 1), fall: set(2, 1), inside: set(2, 4), all: () => { halt(); all(); stage.update(); } },
  };
});
