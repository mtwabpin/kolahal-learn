// Demand and supply as lines that a finger pushes to the side. The point where they cross moves, and with it the price and the amount.
visual('economy-market-lines', (stage) => {
  const FREE = 12, AT = [2, 10], MOST = 4, OLD = [6, 6]; // without a push: demand Q = 12 − P, supply Q = P. AT: the prices at which the two are held
  let more = 0, harvest = 0; // how far the demand and the supply are pushed, in crates
  const price = () => (FREE + more - harvest) / 2, sold = () => price() + harvest;

  const svg = stage.svg(360, 326, 'A graph of price and crates with a falling line for the demand and a rising one for the supply, and above it the buyers and a tree');
  // What the push stands for: people who want apples, and a tree with its harvest.
  const people = Array.from({ length: 10 }, (_, i) => {
    const x = 28 + (i % 5) * 26, y = 16 + Math.floor(i / 5) * 32, g = svg.group();
    g.add('path', { d: `M${x - 8} ${y + 20}v-4a8 8 0 0 1 16 0v4z`, class: 'a solid' });
    g.add('circle', { cx: x, cy: y, r: 5.5, class: 'a solid' });
    return g;
  });
  svg.add('path', { d: 'M262 76V52M262 60L250 48M262 58L275 46', class: 'f heavy' });
  svg.add('path', { d: 'M232 54a17 17 0 0 1-6-31a22 22 0 0 1 36-17a22 22 0 0 1 38 15a18 18 0 0 1-8 33z', class: 'd area' });
  const apples = [[240, 42], [262, 18], [285, 40], [250, 28], [274, 29], [262, 45], [234, 29], [291, 26], [247, 14], [278, 14]].map(([cx, cy]) => svg.add('circle', { cx, cy, r: 5, class: 'b dot' }));
  const frost = [[214, 20], [318, 16], [212, 52], [322, 50], [306, 66]].map(([x, y]) => svg.add('path', { d: `M${x - 6} ${y}h12M${x - 3} ${y - 5}l6 10M${x + 3} ${y - 5}l-6 10`, class: 'a' }));

  const plot = stage.plot({ svg, x: [0, 15], y: [0, 12], box: [34, 96, 348, 284], xStep: 3, yStep: 3 });
  svg.add('text', { x: 34, y: 87 }, 'price');
  svg.add('text', { x: 348, y: 319, class: 'end' }, 'crates sold');
  const { X, Y } = plot, line = (c, up) => plot.inside.add('line', { class: c, 'data-up': up });
  const ghosts = [line('a dashed', 0), line('b dashed', 1)], lines = [line('a heavy', 0), line('b heavy', 1)];
  const put = (e, rises, by) => svg.set(e, { x1: X(rises ? by : by + FREE), y1: Y(0), x2: X(by + (rises ? 12 : 0)), y2: Y(12) });
  put(ghosts[0], false, 0);
  put(ghosts[1], true, 0);
  const guide = plot.inside.add('path', { class: 'e dashed bold' });
  const marks = [plot.over.add('circle', { r: 5, class: 'e dot' }), plot.over.add('circle', { r: 5, class: 'e dot' })];
  const was = svg.add('circle', { cx: X(OLD[0]), cy: Y(OLD[1]), r: 5, class: 'f dot' }), slide = svg.arrow('e bold'), cross = svg.add('circle', { r: 7, class: 'e dot' });
  const pushes = [0, 1].map(() => svg.arrow('f bold'));
  const grips = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const names = ['demand', 'supply'].map((t, i) => svg.add('text', { class: `${'ab'[i]} strong end` }, t));
  const hold = (i) => [X(10 + (i ? harvest : more)), Y(AT[i])];

  stage.drawn(() => {
    const [p, q] = [price(), sold()], shifts = [more, harvest];
    people.forEach((g, i) => svg.show(g, i < 6 + more));
    apples.forEach((a, i) => svg.show(a, i < 6 + harvest));
    frost.forEach((f, i) => svg.show(f, harvest < 0 && i < -harvest + 1));
    lines.forEach((l, i) => { put(l, !!i, shifts[i]); svg.show(ghosts[i], shifts[i] !== 0); });
    svg.set(guide, { d: `M${X(0)} ${Y(p)}H${X(q)}V${Y(0)}` });
    svg.set(marks[0], { cx: X(0), cy: Y(p) });
    svg.set(marks[1], { cx: X(q), cy: Y(0) });
    svg.set(cross, { cx: X(q), cy: Y(p) });
    const far = Math.hypot(X(q) - X(6), Y(p) - Y(6));
    svg.show(was, far > 1);
    slide.to(X(6), Y(6), far > 1 ? X(6) + (X(q) - X(6)) * (1 - 8 / far) : X(6), far > 1 ? Y(6) + (Y(p) - Y(6)) * (1 - 8 / far) : Y(6), 9);
    grips.forEach((pair, i) => {
      const [x, y] = hold(i);
      for (const e of pair) svg.set(e, { cx: x, cy: y });
      pushes[i].to(X(10), y, x - Math.sign(shifts[i]) * 16, y, 8);
      pushes[i].show(Math.abs(shifts[i]) > 1);
      svg.set(names[i], { x: x - 20, y: i ? y - 13 : y + 18 });
    });
  });
  stage.numbers(() => `[e:price ${say(price(), 1)}]${price() === 6 ? '' : ' (was 6)'} | [e:${say(sold(), 1)} crates]${sold() === 6 ? '' : ' (was 6)'}`);
  const set = [(v) => { more = limit(Math.round(v), -MOST, MOST); }, (v) => { harvest = limit(Math.round(v), -MOST, MOST); }];
  for (const i of [0, 1]) {
    stage.handle({
      at: () => hold(i), to: (x) => set[i](plot.xAt(x) - 10), way: 'sideways',
      axes: [{ label: i ? 'Supply line, to the side' : 'Demand line, to the side', min: -MOST, max: MOST, step: 1, get: () => (i ? harvest : more), set: set[i], say: (v) => `${say(v)} crates` }],
    });
  }
  const go = (d, s) => () => { more = d; harvest = s; stage.update(); };
  return {
    checks: { frost: () => harvest <= -2 && more === 0, rise: () => price() > 6 && sold() > 6, same: () => price() === 6 && sold() > 6 },
    solve: { frost: go(0, -4), rise: go(4, 0), same: go(3, 3) },
  };
});
