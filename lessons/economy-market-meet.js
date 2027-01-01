// A market: how many would buy and how many would sell at a price that is pulled. Who finds no crate waits in line, and a crate that finds nobody is left over.
visual('economy-market-meet', (stage) => {
  const BUY = [10, 9, 8, 7, 6, 5, 4, 4, 3, 2], SELL = [2, 3, 3, 4, 5, 5, 6, 7, 8, 9]; // the most each would pay, and the least each seller wants
  const N = 10, LEFT = 46, WIDE = 30, BASE = 288, UNIT = 17.5, MOST = 10;
  let price = 9, goes = null; // goes: the seconds to the next step while they bargain
  const wants = (p = price) => BUY.filter((v) => v >= p).length, offers = (p = price) => SELL.filter((v) => v <= p).length;
  const X = (n) => LEFT + n * WIDE, Y = (p) => BASE - p * UNIT;

  const svg = stage.svg(360, 312, 'Ten people who may buy, ten crates that may be sold, and below them the steps of demand and supply with a line for the price');
  const slots = Array.from({ length: N }, (_, i) => {
    const x = X(i) + WIDE / 2, band = svg.add('rect', { x: x - 13, y: 2, width: 26, height: 82, rx: 8, class: 'd area plain' });
    const body = svg.add('path', { d: `M${x - 10} 42v-7a10 10 0 0 1 20 0v7z` }), head = svg.add('circle', { cx: x, cy: 15, r: 6.5 });
    const crate = svg.add('path', { d: `M${x - 10} 54h20v22h-20zM${x - 10} 61h20M${x - 10} 69h20` });
    return { band, body, head, crate };
  });
  for (const [y, c, text] of [[32, 'a', 'buy'], [70, 'b', 'sell']]) svg.add('text', { x: 38, y, class: `${c} end` }, text);
  for (let p = 2; p <= MOST; p += 2) {
    svg.add('line', { x1: LEFT, x2: X(N), y1: Y(p), y2: Y(p), class: 'grid' });
    svg.add('text', { x: 20, y: Y(p) + 4, class: 'end' }, p);
  }
  svg.add('path', { d: `M${LEFT} ${Y(MOST)}V${BASE}H${X(N)}`, class: 'axis' });
  for (let n = 1; n <= N; n++) svg.add('text', { x: X(n) - WIDE / 2, y: BASE + 17, class: 'middle' }, n);
  const steps = (list) => list.map((v, i) => `${i ? 'V' : 'M'}${i ? Y(v) : `${LEFT} ${Y(v)}`}H${X(i + 1)}`).join('');
  const gap = svg.add('rect', { height: 10, rx: 5, class: 'c solid' });
  svg.add('path', { d: steps(BUY), class: 'a heavy' });
  svg.add('path', { d: steps(SELL), class: 'b heavy' });
  const line = svg.add('line', { x1: 36, x2: X(N), class: 'e bold' });
  const halo = svg.add('circle', { cx: 36, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: 36, r: 8, class: 'e grip' });

  stage.drawn(() => {
    const [d, s] = [wants(), offers()], both = Math.min(d, s);
    slots.forEach((slot, i) => {
      svg.show(slot.band, i < both);
      const who = i < both ? 'a solid' : i < d ? 'c solid' : 'f', what = i < both ? 'b area bold' : i < s ? 'c area bold' : 'f';
      for (const e of [slot.body, slot.head]) svg.set(e, { class: who, style: i < d ? null : 'stroke-opacity:.35' });
      svg.set(slot.crate, { class: what, style: i < s ? null : 'stroke-opacity:.35' });
    });
    // The piece between the two amounts: who is missing, or what is too much.
    svg.show(gap, d !== s);
    svg.set(gap, { x: X(both), y: Y(price) - 5, width: Math.abs(d - s) * WIDE });
    svg.set(line, { y1: Y(price), y2: Y(price) });
    for (const e of [halo, grip]) svg.set(e, { cy: Y(price) });
  });
  stage.numbers(() => {
    const [d, s] = [wants(), offers()];
    return `[e:price ${price}] | ${d > s ? `[c:${d - s} wait in vain]` : s > d ? `[c:${s - d} left over]` : `[d:${d} sold, nobody waits]`}`;
  });
  const toward = () => Math.sign(wants() - offers());
  const bargain = stage.motion((s) => {
    goes -= s;
    if (goes > 0) return;
    price += toward();
    goes = 0.55;
    if (!toward()) { bargain.rest(); goes = null; }
    stage.update();
  }, { go: false });
  const setPrice = (v) => { price = limit(Math.round(v), 1, MOST); bargain.rest(); goes = null; };
  stage.handle({
    at: () => [36, Y(price)], to: (x, y) => setPrice((BASE - y) / UNIT), way: 'upright',
    axes: [{ label: 'Price of a crate', min: 1, max: MOST, step: 1, get: () => price, set: setPrice, say: (v) => `${v} coins` }],
  });
  stage.buttons([['Let them bargain', () => {
    if (!toward()) return;
    if (stage.calm) { while (toward()) price += toward(); } else { goes = 0.3; bargain.go(); }
  }]]);
  const put = (v) => () => { setPrice(v); stage.update(); };
  return {
    checks: { line: () => wants() - offers() === 4, heap: () => offers() - wants() === 4, meet: () => wants() === offers() },
    solve: { line: put(4), heap: put(7), meet: put(5) },
    film: { meet: async (film) => { await film.press('Let them bargain', 1.8); } },
  };
});
