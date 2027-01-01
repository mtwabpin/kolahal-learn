// Five children throw the same paper cup. A finger pulls how many throws each has done: after few their results are far apart, after many close together.
visual('primary-chance-many-throws', (stage) => {
  const NAMES = ['Ana', 'Ben', 'Chi', 'Dev', 'Eva'], CHANCE = 0.6, MOST = 500, STEP = 10, LEFT = 24, RIGHT = 336, LINE = 76, ROW = 131, GAP = 32, ZERO = 58, TEN = 262;
  /** Where the handle can stop. Far enough apart for a finger, so the places are not to scale. */
  const STOPS = [10, 20, 30, 40, 50, 100, 150, 200, 300, 400, 500];
  /** Numbers by chance that are the same each time, for the first picture. */
  let seed = 11;
  const seeded = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  /** For each child, how often the cup was on its side after 0, 10, 20 … throws. */
  const series = (random) => NAMES.map(() => { const list = [0]; for (let n = 0; n < MOST; n += STEP) { let c = list.at(-1); for (let k = 0; k < STEP; k++) if (random() < CHANCE) c++; list.push(c); } return list; });
  let all = series(seeded), n = 10, fresh = false;
  const share = (i) => all[i][n / STEP] / n, X = (v) => ZERO + v * (TEN - ZERO), at = () => [LEFT + STOPS.indexOf(n) / (STOPS.length - 1) * (RIGHT - LEFT), LINE];

  const svg = stage.svg(360, 325, 'Five children throw a paper cup. For each, a mark shows how many of 10 throws end with the cup on its side');
  /** A paper cup, standing upside down, or turned to lie on its side. */
  const cup = (x, y, turn) => { const g = svg.group({ transform: `translate(${x} ${y}) rotate(${turn})` }); g.add('path', { d: 'M-7 -11H7L11 10H-11Z', class: 'b area bold' }); g.add('path', { d: 'M-12 10H12', class: 'b heavy' }); };
  cup(30, 18, 101);
  svg.add('text', { x: 50, y: 23 }, 'on its side: counts');
  cup(208, 17, 0);
  svg.add('text', { x: 228, y: 23 }, 'standing: doesn\'t');
  svg.add('path', { d: `M${LEFT} ${LINE}H${RIGHT}`, class: 'f heavy' });
  const filled = svg.add('path', { class: 'e heavy' }), value = svg.add('text', { y: LINE - 21, class: 'e strong middle' });
  const band = svg.add('rect', { y: ROW - 18, height: GAP * 4 + 36, rx: 6, class: 'e area plain' });
  for (let v = 0; v <= 10; v++) svg.add('path', { d: `M${X(v / 10)} ${ROW - 16}V${ROW + GAP * 4 + 18}`, class: 'grid' });
  for (const v of [0, 5, 10]) svg.add('text', { x: X(v / 10), y: ROW + GAP * 4 + 34, class: 'middle' }, v);
  svg.add('text', { x: X(0.5), y: ROW + GAP * 4 + 52, class: 'middle' }, 'on its side, for each 10 throws');
  const marks = NAMES.map((name, i) => {
    const y = ROW + i * GAP;
    svg.add('text', { x: 8, y: y + 5, class: 'strong' }, name);
    svg.add('path', { d: `M${ZERO} ${y}H${TEN}`, class: 'f' });
    return [svg.add('path', { class: 'e solid', style: 'stroke:var(--card);stroke-width:2' }), svg.add('text', { x: 352, y: y + 5, class: 'end' })];
  });
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const list = NAMES.map((_, i) => share(i)), low = X(Math.min(...list)) - 9, high = X(Math.max(...list)) + 9, [x] = at();
    svg.set(filled, { d: `M${LEFT} ${LINE}H${x}` });
    svg.set(value, { x: limit(x, 62, 292) }, `${n} throws each`);
    svg.set(grip.root, { transform: `translate(${x} ${LINE})` });
    svg.set(band, { x: low, width: high - low });
    marks.forEach(([mark, text], i) => {
      const a = X(list[i]), y = ROW + i * GAP;
      svg.set(mark, { d: `M${a} ${y - 11}L${a + 8} ${y}L${a} ${y + 11}L${a - 8} ${y}Z` });
      svg.set(text, {}, `${all[i][n / STEP]} of ${n}`);
    });
  });
  const set = (i) => { n = STOPS[limit(Math.round(i), 0, STOPS.length - 1)]; };
  stage.handle({
    at, way: 'sideways', to: (x) => set((x - LEFT) / (RIGHT - LEFT) * (STOPS.length - 1)),
    axes: [{ label: 'Throws of each child', min: 0, max: STOPS.length - 1, step: 1, get: () => STOPS.indexOf(n), set, say: () => `${n} throws` }],
  });
  const again = () => { all = series(Math.random); fresh = true; };
  stage.buttons([['New throws', again]]);
  const put = (v) => () => { n = v; stage.update(); };
  return {
    checks: { fifty: () => !stage.held && n === 50, many: () => !stage.held && n === MOST, again: () => !stage.held && fresh && n === STEP },
    solve: { fifty: put(50), many: put(MOST), again: () => { again(); n = STEP; stage.update(); } },
    film: { again: async (film) => { await film.press('New throws', 0.6); await film.set(0, 0); } },
  };
});
