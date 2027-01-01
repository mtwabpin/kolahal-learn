// Two layers of filters, calculated for real: three filters look for the parts of a house everywhere, pooling keeps the strongest of each four, and one more
// filter looks whether the parts stand as in a house. The picture is pulled around, and the answer stays.
visual('learning-machines-seeing-parts', (stage) => {
  const N = 14, CELL = 13, TOP = 22, PART = 9, PX = 206, HALF = 6, END = 4, FX = 294, FY = 84, LAST = 15, FREE = N - 7, COLORS = ['a', 'b', 'c'];
  const PICTURES = [
    ['...#...', '..#.#..', '.#...#.', '#.....#', '#.....#', '#.....#', '#######'],
    ['#...#..', '#..#.#.', '###....', '.......', '....#..', '....#..', '..###..'],
    ['#######', '#.....#', '#.....#', '#.....#', '.#...#.', '..#.#..', '...#...'],
  ].map((p) => p.map((r) => [...r].map((c) => (c === '#' ? 1 : 0))));
  // A filter has +1 where its part is bright and −1 where it is dark. The neuron gives what is over `need`, and nothing below.
  const FILTERS = [['.#.', '#.#', '...'], ['#..', '#..', '###'], ['..#', '..#', '###']].map((p) => { const w = p.map((r) => [...r].map((c) => (c === '#' ? 1 : -1))); return { w, need: w.flat().filter((v) => v > 0).length - 1 }; });
  const WHERE = [[1, 0], [0, 2], [2, 2]]; // the second layer: column and row, in its own window of 3 by 3, where each part has to be
  let which = 0, at = [1, 1];
  const grid = (n, f) => Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => f(x, y))), three = [0, 1, 2];
  /** All layers for the picture as it lies now. */
  function network() {
    const picture = grid(N, (x, y) => PICTURES[which][y - at[1]]?.[x - at[0]] ?? 0);
    const found = FILTERS.map(({ w, need }) => grid(N - 2, (x, y) => Math.max(0, three.reduce((s, i) => s + three.reduce((t, k) => t + w[i][k] * picture[y + i][x + k], 0), 0) - need)));
    const pooled = found.map((f) => grid(HALF, (x, y) => Math.max(f[2 * y][2 * x], f[2 * y][2 * x + 1], f[2 * y + 1][2 * x], f[2 * y + 1][2 * x + 1])));
    const whole = grid(END, (x, y) => WHERE.reduce((s, [dx, dy], k) => s + pooled[k][y + dy][x + dx], 0));
    return { picture, found, pooled, whole, best: Math.max(...whole.flat()), parts: pooled.filter((p) => p.flat().some((v) => v > 0)).length };
  }

  const svg = stage.svg(360, 212, 'A picture of 14 by 14 cells. Lines go from the parts found in it to three small maps, and from there to one map that says where a whole house is');
  svg.add('text', { x: 1, y: 14 }, 'picture');
  svg.add('text', { x: PX - 22, y: 14 }, 'parts');
  svg.add('text', { x: FX + 30, y: FY - 8, class: 'middle' }, 'whole');
  const dots = grid(N, (x, y) => svg.add('rect', { x: 1 + x * CELL, y: TOP + y * CELL, width: CELL - 1, height: CELL - 1, rx: 2, class: 'plain' }));
  const MY = (k) => TOP + k * 64;
  const maps = COLORS.map((c, k) => {
    FILTERS[k].w.forEach((r, y) => r.forEach((v, x) => { if (v > 0) svg.add('rect', { x: PX - 22 + x * 5.5, y: MY(k) + 19 + y * 5.5, width: 5, height: 5, rx: 1, class: `${c} solid plain` }); }));
    return grid(HALF, (x, y) => svg.add('rect', { x: PX + x * PART, y: MY(k) + y * PART, width: PART - 1, height: PART - 1, rx: 1.5 }));
  });
  const last = grid(END, (x, y) => svg.add('rect', { x: FX + x * LAST, y: FY + y * LAST, width: LAST - 1, height: LAST - 1, rx: 2 }));
  const verdict = svg.add('text', { x: FX + 30, y: FY - 30, class: 'strong middle' });
  const marks = svg.group();
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const middle = () => [1 + (at[0] + 3.5) * CELL, TOP + (at[1] + 3.5) * CELL];
  stage.drawn(() => {
    const { picture, found, pooled, whole, best } = network();
    dots.forEach((row, y) => row.forEach((e, x) => svg.set(e, { style: `fill:${picture[y][x] ? '#ece7da' : '#3b3850'}` })));
    maps.forEach((m, k) => m.forEach((row, y) => row.forEach((e, x) => svg.set(e, { class: pooled[k][y][x] ? `${COLORS[k]} solid plain` : 'grid' }))));
    last.forEach((row, y) => row.forEach((e, x) => svg.set(e, { class: whole[y][x] ? 'd solid plain' : 'grid', style: whole[y][x] ? `fill-opacity:${[0, 0.2, 0.4, 1][whole[y][x]]}` : null })));
    marks.clear();
    const [bx, by] = (() => { for (let y = 0; y < END; y++) for (let x = 0; x < END; x++) if (best && whole[y][x] === best) return [x, y]; return [-9, -9]; })();
    COLORS.forEach((c, k) => found[k].forEach((row, y) => row.forEach((v, x) => {
      if (!v) return;
      const [px, py] = [Math.floor(x / 2), Math.floor(y / 2)], [cx, cy] = [PX + (px + 0.5) * PART, MY(k) + (py + 0.5) * PART];
      for (const more of [{ style: 'stroke:var(--card);stroke-width:5.5' }, { class: `${c} bold` }]) marks.add('rect', { x: x * CELL, y: TOP + y * CELL - 1, width: 3 * CELL + 1, height: 3 * CELL + 1, rx: 4, ...more });
      marks.add('line', { x1: 1 + (x + 3) * CELL, y1: TOP + (y + 1.5) * CELL, x2: cx - 5, y2: cy, class: `${c} dashed` });
      if (px === bx + WHERE[k][0] && py === by + WHERE[k][1]) marks.add('line', { x1: cx + 5, y1: cy, x2: FX + bx * LAST, y2: FY + (by + 0.5) * LAST, class: 'd' });
    })));
    svg.set(verdict, { class: `${best === 3 ? 'd ' : ''}strong middle` }, `${best} of 3`);
    const [x, y] = middle();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  });
  const move = (x, y) => { at = [limit(Math.round(x), 0, FREE), limit(Math.round(y), 0, FREE)]; };
  stage.handle({
    at: middle, to: (x, y) => move((x - 1) / CELL - 3.5, (y - TOP) / CELL - 3.5),
    axes: [
      { label: 'The picture, sideways', min: 0, max: FREE, step: 1, get: () => at[0], set: (v) => move(v, at[1]) },
      { label: 'The picture, up and down', min: 0, max: FREE, step: 1, get: () => at[1], set: (v) => move(at[0], v) },
    ],
  });
  stage.numbers(() => { const { parts, best } = network(); return `parts found: **${parts}** | in the right place: **${best} of 3** | ${best === 3 ? '[d:a house]' : 'no house'}`; });
  stage.choice({ label: 'What is in the picture', options: ['House', 'Mixed up', 'Turned'], get: () => which, set: (v) => { which = v; } });
  const put = (n, x, y) => () => { which = n; if (x !== undefined) at = [x, y]; stage.update(); };
  const still = (test) => () => !stage.held && test(network());
  return {
    checks: { corner: still((n) => at[0] >= 5 && at[1] >= 5 && n.best === 3), mixed: still((n) => n.parts === 3 && n.best < 3), turned: still((n) => n.parts === 0) },
    solve: { corner: put(0, 7, 7), mixed: put(1), turned: put(2) },
  };
});
