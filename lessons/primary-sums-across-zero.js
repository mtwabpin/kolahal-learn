// Borrowing across a zero: 304 in coins under the written sum. A hundred is pulled to the tens and becomes ten tens, then one of them
// is pulled to the ones and becomes ten ones. Then 128 can be taken away.
visual('primary-sums-across-zero', (stage) => {
  const MIDDLE = [62, 180, 298], COLORS = ['d', 'a', 'b'], FIRST_Y = 158, SECOND_Y = 290, TAKE = [1, 2, 8];
  let first = 0, second = 0, paid = false; // how far each coin is on its way to the next place, 0 to 1
  const one = () => first >= 0.5, two = () => one() && second >= 0.5;
  const coins = () => [one() ? 2 : 3, (one() ? 10 : 0) - (two() ? 1 : 0), two() ? 14 : 4];
  const at = (from, p, y) => [MIDDLE[from] + (MIDDLE[from + 1] - MIDDLE[from]) * p, y];

  const svg = stage.svg(360, 318, '304 minus 128 in three columns, and under each digit its coins');
  MIDDLE.forEach((x, i) => {
    svg.add('rect', { x: x - 56, y: 2, width: 112, height: 312, rx: 14, class: `${COLORS[i]} area plain`, style: 'fill-opacity:.1' });
    svg.add('text', { x, y: 18, class: `${COLORS[i]} middle` }, ['hundreds', 'tens', 'ones'][i]);
  });
  svg.add('line', { x1: 10, x2: 350, y1: 104, y2: 104, class: 'f bold' });
  const paper = svg.group(), heap = svg.group(), hands = svg.group();
  const write = (x, y, text, color, size = 27) => paper.add('text', { x, y, class: `${color} middle`, style: `font-size:${size}px;font-weight:600;stroke:none` }, String(text));
  const strike = (x, y, r = 11) => paper.add('line', { x1: x - r, x2: x + r, y1: y - 2, y2: y - 2 - r * 1.4, class: 'c bold' });
  const SIZES = [19, 12, 8.5], WORTH = ['100', '10', '1'];
  function coin(x, y, place, gone, into = heap) {
    const r = SIZES[place];
    into.add('circle', { cx: x, cy: y, r, class: gone ? 'f dashed' : `${COLORS[place]} area bold`, style: gone ? 'stroke-opacity:.6' : '' });
    if (!gone) into.add('text', { x, y: y + 4.5, class: `${COLORS[place]} middle`, style: `font-size:${[14, 12, 11][place]}px;font-weight:600;stroke:none` }, WORTH[place]);
  }
  /** Where coin k of a place lies. The last ones are those that are pulled or taken. */
  const lies = [
    (k) => [MIDDLE[0], [286, 242, FIRST_Y][k]],
    (k) => [MIDDLE[1] - 28 + (k % 3) * 28, 200 + Math.floor(k / 3) * 30],
    (k) => [MIDDLE[2] - 36 + (k % 4) * 24, 186 + Math.floor(k / 4) * 24],
  ];
  stage.drawn(() => {
    if (!stage.held) { first = Math.round(first); second = one() ? Math.round(second) : 0; }
    paper.clear();
    heap.clear();
    hands.clear();
    const all = coins();
    all.forEach((n, place) => {
      for (let k = 0; k < n; k++) {
        if (place === 0 && k === 2) continue; // in the hand
        if (place === 1 && k === 9 && canSecond()) continue;
        const [x, y] = place === 1 && k === 9 ? at(1, 0, SECOND_Y) : lies[place](k);
        coin(x, y, place, paid && k >= n - TAKE[place]);
      }
    });
    const ring = ([x, y], color, r) => { hands.add('circle', { cx: x, cy: y, r, class: `${color} halo`, style: 'stroke-width:2.5' }); };
    const dot = ([x, y], color) => { hands.add('circle', { cx: x, cy: y, r: 7, class: `${color} grip` }); hands.add('circle', { cx: x, cy: y, r: 13, class: `${color} halo` }); };
    if (canFirst()) { const p = at(0, first, FIRST_Y); if (one()) dot(p, 'd'); else { coin(...p, 0, false, hands); ring(p, 'd', 25); } }
    if (canSecond()) { const p = at(1, second, SECOND_Y); if (two()) dot(p, 'a'); else { coin(...p, 1, false, hands); ring(p, 'a', 18); } }
    // The sum as it is written on paper.
    [3, 0, 4].forEach((d, i) => write(MIDDLE[i], 66, d, COLORS[i]));
    TAKE.forEach((d, i) => write(MIDDLE[i], 96, d, COLORS[i]));
    write(20, 96, '−', 'f');
    if (one()) { strike(MIDDLE[0], 66); strike(MIDDLE[1], 66); write(MIDDLE[0], 40, 2, 'c', 18); write(MIDDLE[1] - (two() ? 14 : 0), 40, 10, 'c', 18); }
    if (two()) { strike(MIDDLE[1] - 14, 40, 9); write(MIDDLE[1] + 14, 40, 9, 'c', 18); strike(MIDDLE[2], 66); write(MIDDLE[2], 40, 14, 'c', 18); }
    if (paid) all.forEach((n, i) => write(MIDDLE[i], 131, n - TAKE[i], COLORS[i]));
  });
  stage.numbers(() => {
    const [h, t, o] = coins().map((n, i) => n - (paid ? TAKE[i] : 0));
    return `[d:${h} × 100] + [a:${t} × 10] + [b:${o} × 1] = **${h * 100 + t * 10 + o}**`;
  });
  function canFirst() { return !paid && !two(); }
  function canSecond() { return !paid && one() && !(stage.held && first < 1); }
  const hand = [[0, FIRST_Y, () => first, (p) => { first = p; }, 'A hundred', canFirst], [1, SECOND_Y, () => second, (p) => { second = p; }, 'A ten', canSecond]].map(([from, y, get, set, label, can]) => {
    const h = stage.handle({
      at: () => at(from, get(), y), way: 'sideways', to: (x) => set(limit((x - MIDDLE[from]) / (MIDDLE[from + 1] - MIDDLE[from]), 0, 1)),
      axes: [{ label, min: 0, max: 1, step: 1, get: () => Math.round(get()), set: (v) => set(Math.round(v)), say: (v) => (v ? 'changed' : 'in its place') }],
    });
    return () => h.show(can());
  });
  const pay = stage.buttons([[() => (paid ? 'Put 128 back' : 'Take 128 away'), () => { paid = !paid; }]]);
  const shown = () => { for (const h of hand) h(); pay.show(two() && !stage.held); };
  stage.again.push(shown);
  shown();
  const set = (a, b, p) => () => { [first, second, paid] = [a, b, p]; stage.update(); };
  const film = (from, get, y) => async (f) => { await f.move(at(from, get(), y), at(from, 1, y), 1.4); await f.wait(0.6); };
  return {
    checks: { hundred: () => !stage.held && one() && !two(), ten: () => !stage.held && two(), take: () => paid },
    solve: { hundred: set(1, 0, false), ten: set(1, 1, false), take: set(1, 1, true) },
    film: { hundred: film(0, () => first, FIRST_Y), ten: film(1, () => second, SECOND_Y), take: async (f) => { await f.press('Take 128 away', 0.8); } },
  };
});
