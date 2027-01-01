// One more, or not? Ana walks along bushes with fewer and fewer berries. Each further bush costs the same, so what is left over rises to a top and falls again.
visual('economy-choosing-one-more', (stage) => {
  const BERRIES = [12, 9, 7, 5, 3, 2, 1], N = BERRIES.length, X0 = 32, STEP = 43.5, GROUND = 92, BASE = 202, UNIT = 7.2, FLOOR = 312, LOW = 2.6;
  let n = 2, cost = 4;
  const total = (k = n) => BERRIES.slice(0, k).reduce((a, b) => a + b, 0), left = (k = n) => total(k) - k * cost;
  const most = () => Math.max(...Array.from({ length: N + 1 }, (_, k) => left(k)));
  const X = (k) => X0 + k * STEP, at = (k) => (k ? X(k) - 21 : 18); // at: where Ana stands, on this side of the bush

  const svg = stage.svg(360, 326, 'A path along seven bushes with fewer and fewer berries, and below each bush a column for what it gives and a line for what it costs');
  // The path and its bushes.
  svg.add('line', { x1: 6, x2: 354, y1: GROUND, y2: GROUND, class: 'axis' });
  svg.add('path', { d: `M8 ${GROUND}v-24l14 -13l14 13v24zM18 ${GROUND}v-13h8v13`, class: 'f area' });
  const bushes = BERRIES.map((count, i) => {
    const x = X(i + 1);
    svg.add('path', { d: `M${x - 17} ${GROUND}a13 13 0 0 1 -1 -24a15 15 0 0 1 12 -19a14 14 0 0 1 21 7a13 13 0 0 1 3 20a10 10 0 0 1 -3 16z`, class: 'd area' });
    // Berries from the middle out, as seeds sit in a sunflower.
    return Array.from({ length: count }, (_, k) => svg.add('circle', { cx: x + 3.6 * Math.sqrt(k + 0.3) * Math.cos(k * 2.4), cy: GROUND - 22 + 4.6 * Math.sqrt(k + 0.3) * Math.sin(k * 2.4), r: 3.1, style: 'stroke-width:1' }));
  });
  const ana = svg.group();
  ana.add('path', { d: 'M-7 33v-14a7 7 0 0 1 14 0v14z', class: 'a dot' });
  ana.add('circle', { cx: 0, cy: 5, r: 6.5, class: 'a dot' });
  const halo = svg.add('circle', { cy: 16, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: 16, r: 8, class: 'a grip' }), string = svg.add('line', { y1: 24, y2: GROUND - 42, class: 'a dashed' });
  // What each bush gives and costs.
  svg.add('line', { x1: 30, x2: 354, y1: BASE, y2: BASE, class: 'axis' });
  const bars = BERRIES.map((v, i) => ({
    give: svg.add('rect', { x: X(i + 1) - 14, y: BASE - v * UNIT, width: 28, height: v * UNIT, rx: 2 }),
    part: svg.add('rect', { x: X(i + 1) - 14, width: 28, rx: 2 }), say: svg.add('text', { x: X(i + 1), y: BASE + 16, class: 'middle' }, v),
  }));
  const price = svg.add('line', { x1: 30, x2: 354, class: 'c bold' }), word = svg.add('text', { x: 4, class: 'c' });
  // What is left over in all.
  svg.add('line', { x1: 30, x2: 354, y1: FLOOR, y2: FLOOR, class: 'axis' });
  svg.add('text', { x: 4, y: 246, class: 'd' }, 'left over');
  const heaps = Array.from({ length: N + 1 }, (_, k) => svg.add('rect', { x: X(k) - 14, width: 28, rx: 2 })), sum = svg.add('text', { class: 'strong middle' });

  stage.drawn(() => {
    bushes.forEach((list, i) => { for (const b of list) svg.set(b, { class: i < n ? 'f' : 'c dot' }); });
    svg.set(ana.root, { transform: `translate(${at(n)} ${GROUND - 34})` });
    const hx = at(n);
    for (const e of [halo, grip]) svg.set(e, { cx: hx });
    svg.set(string, { x1: hx, x2: hx });
    bars.forEach((b, i) => {
      const on = i < n, v = BERRIES[i], over = Math.max(v, cost), under = Math.min(v, cost);
      svg.set(b.give, { class: on ? 'a area bold' : 'f' });
      // Over the line: what the bush brings beyond its cost. Under it: what is missing.
      svg.set(b.part, { y: BASE - over * UNIT, height: (over - under) * UNIT, class: v > cost ? 'd solid plain' : 'c area plain' });
      svg.show(b.part, on && v !== cost);
    });
    svg.set(price, { y1: BASE - cost * UNIT, y2: BASE - cost * UNIT });
    svg.set(word, { y: BASE - cost * UNIT + 4 }, `−${cost}`);
    heaps.forEach((h, k) => {
      const v = left(k), high = Math.abs(v) * LOW;
      svg.show(h, k > 0 && k <= n);
      svg.set(h, { y: v >= 0 ? FLOOR - high : FLOOR, height: Math.min(high, v >= 0 ? 90 : 12), class: v >= 0 ? `d ${k === n ? 'solid' : 'area'}` : 'c area' });
    });
    svg.show(sum, n > 0);
    svg.set(sum, { x: X(n), y: FLOOR - Math.max(0, left()) * LOW - 7, class: `${left() >= 0 ? 'd' : 'c'} strong middle` }, say(left()));
  });
  stage.numbers(() => `[a:picked ${total()}] | [c:cost ${n} · ${cost} = ${n * cost}] | [d:left over ${say(left())}]`);
  const setN = (v) => { n = limit(Math.round(v), 0, N); };
  stage.handle({
    at: () => [at(n), 16], to: (x) => setN((x + 21 - X0) / STEP), way: 'sideways',
    axes: [{ label: 'How many bushes Ana picks', min: 0, max: N, step: 1, get: () => n, set: setN }],
  });
  stage.stepper({ label: 'One more costs', color: 'c', min: 1, max: 8, get: () => cost, set: (v) => { cost = v; } });
  const put = (k, c) => () => { n = k; cost = c; stage.update(); };
  return {
    checks: { all: () => n === N && cost === 4, best: () => cost === 4 && left() === most(), rain: () => cost === 6 && left() === most() },
    solve: { all: put(7, 4), best: put(4, 4), rain: put(3, 6) },
  };
});
