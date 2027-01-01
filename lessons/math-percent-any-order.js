// Four changes in percent on cards, which a finger puts in another order. The columns between change, the last one never does.
visual('math-percent-any-order', (stage) => {
  const X = 30, STEP = 75, BASE = 190, UNIT = 0.62, CARD = 218, WIDE = 62, N = 4;
  const DECKS = [[-50, 40, 50, -40], [-50, 25, -20, 100], [-40, -10, -20, -30]];
  let deck = 0, held = -1, heldX = 0;
  const orders = DECKS.map(() => [0, 1, 2, 3]); // which card is at which place
  const order = () => orders[deck], by = (i) => DECKS[deck][i], signed = (p) => `${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p)}%`;
  /** The amounts on the way, from 100. */
  const way = () => order().reduce((list, i) => [...list, round(list.at(-1) * (100 + by(i)) / 100, 4)], [100]);
  const sum = (d) => DECKS[d].reduce((a, b) => a + b, 0);
  const place = (k) => X + STEP * (k + 0.5), top = (v) => BASE - v * UNIT;

  const svg = stage.svg(360, 286, 'Five columns, and between them four cards with a change in percent, which can change places');
  const start = svg.add('line', { x1: 8, x2: 352, y1: top(100), y2: top(100), class: 'a dashed' }), end = svg.add('line', { x1: 8, x2: 352, class: 'e dashed bold' });
  const columns = Array.from({ length: N + 1 }, (_, k) => {
    const color = k === 0 ? 'a' : k === N ? 'e' : 'f';
    return [svg.add('rect', { x: X + STEP * k - 17, width: 34, rx: 2, class: `${color} area ${k % N ? '' : 'bold'}` }), svg.add('text', { x: X + STEP * k, class: `${k % N ? '' : `${color} strong`} middle`, style: k % N ? 'fill:var(--text)' : null })];
  });
  svg.add('line', { x1: 8, x2: 352, y1: BASE, y2: BASE, class: 'axis' });
  svg.add('text', { x: X, y: BASE + 18, class: 'a middle' }, 'start');
  svg.add('text', { x: X + STEP * N, y: BASE + 18, class: 'e middle' }, 'end');
  const cards = [0, 1, 2, 3].map(() => svg.group());
  const fill = () => {
    const values = way();
    columns.forEach(([box, text], k) => {
      svg.set(box, { y: top(values[k]), height: values[k] * UNIT });
      // Over its column, or inside it where one of the dashed lines would go through the number.
      const over = top(values[k]) - 7, crossed = k % N && [100, values[N]].some((v) => top(v) > over - 13 && top(v) < over + 4) && values[k] * UNIT > 22;
      svg.set(text, { y: crossed ? over + 23 : over }, say(values[k], 2));
    });
    svg.set(end, { y1: top(values[N]), y2: top(values[N]) });
    svg.show(end, values[N] !== 100);
    svg.show(start, true);
    cards.forEach((g, i) => {
      const x = (held === i ? heldX : place(order().indexOf(i))) - WIDE / 2, color = by(i) > 0 ? 'd' : 'c';
      g.clear();
      g.add('rect', { x, y: CARD, width: WIDE, height: 60, rx: 12, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x, y: CARD, width: WIDE, height: 60, rx: 12, class: `${color} area${held === i ? ' bold' : ''}` });
      g.add('text', { x: x + WIDE / 2, y: CARD + 23, class: `${color} strong middle` }, signed(by(i)));
      g.add('circle', { cx: x + WIDE / 2, cy: CARD + 42, r: 7, class: `${color} grip` });
    });
  };
  // A card that was let go goes to its full place.
  stage.drawn(() => { if (!stage.held) held = -1; fill(); });
  stage.numbers(() => `100${order().map((i) => ` · [${by(i) > 0 ? 'd' : 'c'}:${say(1 + by(i) / 100, 2)}]`).join('')} = **${say(way()[N], 2)}**`);
  const put = (i, k) => { const rest = order().filter((j) => j !== i); rest.splice(limit(Math.round(k), 0, N - 1), 0, i); orders[deck] = rest; };
  for (let i = 0; i < N; i++) {
    stage.handle({
      at: () => [held === i ? heldX : place(order().indexOf(i)), CARD + 42], way: 'sideways',
      to: (x) => { held = i; heldX = limit(x, place(0) - 10, place(N - 1) + 10); put(i, (heldX - X) / STEP - 0.5); },
      axes: [{ label: `Place of card ${i + 1}`, min: 1, max: N, step: 1, get: () => order().indexOf(i) + 1, set: (v) => put(i, v - 1), say: (v) => `${signed(by(i))}, place ${v}` }],
    });
  }
  stage.choice({ label: 'The cards, by the sum of their percents', options: DECKS.map((_, d) => `Sum ${sum(d) ? signed(sum(d)) : '0%'}`), get: () => deck, set: (v) => { deck = v; held = -1; } });
  const go = (d, o) => () => { deck = d; orders[d] = [...o]; held = -1; stage.update(); };
  const film = (d, o) => async (f) => { if (deck !== d) await f.set(N, d); for (let k = 0; k < N; k++) if (order()[k] !== o[k]) await f.set(o[k], k + 1); };
  const A = [2, 0, 1, 3], B = [3, 0, 1, 2], C = [1, 2, 3, 0];
  return {
    checks: { front: () => !stage.held && deck === 0 && order()[0] === 2, above: () => !stage.held && deck === 1 && Math.min(...way()) >= 100, last: () => !stage.held && deck === 2 && order()[N - 1] === 0 },
    solve: { front: go(0, A), above: go(1, B), last: go(2, C) },
    film: { front: film(0, A), above: film(1, B), last: async (f) => { await f.set(N, 2); await f.set(0, N); } },
  };
});
