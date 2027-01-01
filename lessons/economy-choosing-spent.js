// What is spent is spent: a boat that is half built. The way down so far moves both ends by the same, so it can't decide between them.
visual('economy-choosing-spent', (stage) => {
  const XS = [20, 92, 182, 272], END = 344, TOP = 122, UNIT = 1.05;
  const coins = { spent: 40, pay: 50, worth: 30 }; // paid already, still to pay, and what the finished boat is sold for
  const stop = () => -coins.spent, low = () => stop() - coins.pay, end = () => low() + coins.worth, better = () => coins.worth - coins.pay;
  const Y = (v) => TOP - v * UNIT, more = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}`;

  const svg = stage.svg(360, 300, 'A path that goes down by what was spent, and forks: level if the work stops, or further down and up again if the boat is finished and sold');
  for (let v = 80; v >= -160; v -= 40) {
    svg.add('line', { x1: 34, x2: 352, y1: Y(v), y2: Y(v), class: v ? 'grid' : 'axis' });
    svg.add('text', { x: 30, y: Y(v) + 4, class: 'end' }, v > 0 ? `+${v}` : say(v));
  }
  // The boat: first its ribs, and at the end with planks and a sail.
  const half = svg.group(), whole = svg.group();
  half.add('path', { d: 'M-20 -12Q-16 2 -8 2H8Q16 2 20 -12', class: 'f bold' });
  half.add('path', { d: 'M-10 1V-11M0 2V-11M10 1V-11', class: 'f' });
  whole.add('path', { d: 'M-22 -12Q-17 2 -9 2H9Q17 2 22 -12Z', class: 'e solid' });
  whole.add('path', { d: 'M0 -12V-44', class: 'e bold' });
  whole.add('path', { d: 'M4 -42Q20 -26 18 -17H4z', class: 'e area' });
  const ways = { spent: svg.add('path', { class: 'f heavy' }), stop: svg.add('path', { class: 'b bold', style: 'stroke-dasharray:7 6' }), pay: svg.add('path', { class: 'c heavy' }), worth: svg.add('path', { class: 'd heavy' }) };
  const gap = { up: svg.arrow('d heavy'), down: svg.arrow('c heavy') }, by = svg.add('text', { class: 'strong end' });
  const word = svg.add('text', { class: 'b' }, 'stop');
  const grips = ['f', 'c', 'd'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  /** A slope with soft ends from one height to another. */
  const hill = (x1, y1, x2, y2) => `M${x1} ${round(y1, 1)}C${(x1 + x2) / 2} ${round(y1, 1)} ${(x1 + x2) / 2} ${round(y2, 1)} ${x2} ${round(y2, 1)}`;
  stage.drawn(() => {
    const s = Y(stop()), l = Y(low()), e = Y(end()), b = better();
    svg.set(ways.spent, { d: hill(38, Y(0), XS[1], s) });
    svg.set(ways.stop, { d: `M${XS[1]} ${round(s, 1)}H${END}` });
    svg.set(ways.pay, { d: hill(XS[1], s, XS[2], l) });
    svg.set(ways.worth, { d: `${hill(XS[2], l, XS[3], e)}H${END}` });
    svg.set(half.root, { transform: `translate(${XS[1]} ${round(s - 14, 1)})` });
    svg.set(whole.root, { transform: `translate(${XS[3] + 8} ${round(e - 14, 1)})` });
    gap.up.show(false);
    gap.down.show(false);
    if (b) (b > 0 ? gap.up : gap.down).to(END - 8, s, END - 8, e, 10);
    svg.set(by, { x: END + 8, y: (b > 0 ? e - 9 : e + 19), class: `${b > 0 ? 'd' : b < 0 ? 'c' : 'f'} strong end` }, more(b));
    svg.set(word, { x: XS[1] + 52, y: s - 7 });
    [[XS[1], s], [XS[2], l], [XS[3], e]].forEach(([x, y], i) => grips[i].forEach((g) => svg.set(g, { cx: x, cy: y })));
  });
  stage.numbers(() => `[f:spent ${coins.spent}] | [c:to pay ${coins.pay}] | [d:sold for ${coins.worth}]`);
  stage.numbers(() => `[b:stop: ${say(stop())}] | finish: **${say(end())}**`);
  const LEAST = { spent: 0, pay: 20, worth: 0 }, MOST = { spent: 80, pay: 70, worth: 80 }, set = (k) => (v) => { coins[k] = limit(snap(v, 5), LEAST[k], MOST[k]); };
  for (const [k, x, at, value, label] of [
    ['spent', XS[1], () => Y(stop()), (y) => (y - TOP) / UNIT, 'Spent already'],
    ['pay', XS[2], () => Y(low()), (y) => (y - TOP) / UNIT - coins.spent, 'Still to pay'],
    ['worth', XS[3], () => Y(end()), (y) => (TOP - y) / UNIT - low(), 'What the finished boat is sold for'],
  ]) {
    stage.handle({ at: () => [x, at()], to: (_, y) => set(k)(value(y)), way: 'upright', axes: [{ label, min: LEAST[k], max: MOST[k], step: 5, get: () => coins[k], set: set(k), say: (v) => `${v} coins` }] });
  }
  const put = (spent, pay, worth) => () => { Object.assign(coins, { spent, pay, worth }); stage.update(); };
  return {
    checks: { spent: () => coins.spent === 80, finish: () => better() > 0 && end() < 0, plus: () => better() > 0 && end() > 0 },
    solve: { spent: put(80, 50, 30), finish: put(80, 50, 80), plus: put(20, 50, 80) },
  };
});
