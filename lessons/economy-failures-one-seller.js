// A monopoly: twelve people want to cross a river, and there is one ferry. Each column is what the crossing is worth to that person; one trip costs the ferry
// 3 coins a person. Pull the price. With a second ferry, the other one answers each price with the one that is best for it.
visual('economy-failures-one-seller', (stage) => {
  const PEOPLE = 12, COST = 3, LEFT = 44, WIDE = 22, BASE = 236, UNIT = 15;
  const worth = (i) => PEOPLE - i; // of person i, from 0
  const buyers = (p) => limit(PEOPLE + 1 - p, 0, PEOPLE), profit = (p) => (p - COST) * buyers(p);
  const PRICES = Array.from({ length: 11 }, (_, i) => i + 2);
  let price = 5, two = 0;
  /** What the other ferry earns with price [q] when this one asks [p]: all go to the cheaper one, and with the same price half to each. */
  const earns = (q, p) => (q < p ? profit(q) : q === p ? profit(q) / 2 : 0);
  /** The best answer. If nothing is left to earn, it asks what the crossing costs. */
  const answer = (p) => { const best = PRICES.filter((q) => q > COST).reduce((a, b) => (earns(b, p) > earns(a, p) ? b : a)); return earns(best, p) > 0 ? best : COST; };
  const mine = () => (two ? earns(price, answer(price)) : profit(price));

  const svg = stage.svg(360, 262, 'Twelve people in a row, each with a column for what the crossing is worth to them, and a line for the price');
  const river = svg.group(), rows = svg.group(), lines = svg.group(), grip = svg.group();
  const Y = (v) => BASE - v * UNIT;

  function draw() {
    for (const g of [river, rows, lines, grip]) g.clear();
    const other = two ? answer(price) : null, paid = two ? Math.min(price, other) : price, here = !two || price <= other;
    // The river with the ferry, or both, and in each the people it takes across.
    const all = buyers(paid), same = two && price === other, own = !two ? all : same ? Math.ceil(all / 2) : price < other ? all : 0;
    for (const [x, n, color] of [[two ? 168 : 218, own, 'a'], ...(two ? [[266, all - own, 'b']] : [])]) {
      for (let k = 0; k < n; k++) {
        river.add('path', { d: `M${x + 8 + k * 6.4} 30v-5q0 -4 2.500 -4t2.500 4v5Z`, class: 'd solid plain' });
        river.add('circle', { cx: x + 10.5 + k * 6.4, cy: 17, r: 2.8, class: 'd solid plain' });
      }
      river.add('path', { d: `M${x} 29h88l-9 14h-70Z`, class: `${color} area`, style: 'fill-opacity:.8' });
    }
    river.add('path', { d: `M150 44${'q6 -5 12 0t12 0'.repeat(8)}`, class: 'f' });
    for (let i = 0; i < PEOPLE; i++) {
      const w = worth(i), x = LEFT + i * WIDE, rides = w >= paid, lost = !rides && w > COST;
      if (rides) {
        const c = here ? 'a' : 'f', low = Math.min(paid, COST), high = Math.max(paid, COST);
        rows.add('rect', { x: x + 1, y: Y(high), width: WIDE - 2, height: (high - low) * UNIT, class: `${paid < COST ? 'c' : c} area plain`, style: 'fill-opacity:.65' });
        rows.add('rect', { x: x + 1, y: Y(w), width: WIDE - 2, height: Math.max(0, w - high) * UNIT, class: 'd area plain', style: 'fill-opacity:.4' });
      } else if (lost) rows.add('rect', { x: x + 2, y: Y(w), width: WIDE - 4, height: (w - COST) * UNIT, class: 'c dashed' });
      // The person stands on the column: who doesn't cross is only an outline.
      const top = Y(w), look = { class: rides ? 'd solid' : 'f', style: rides ? 'fill-opacity:.9' : 'fill:var(--card)' };
      rows.add('rect', { x: x + 1, y: top, width: WIDE - 2, height: BASE - top, class: 'f', style: 'stroke-opacity:.35' });
      rows.add('path', { d: `M${x + 6} ${top}v-6q0 -5 5 -5t5 5v6Z`, ...look });
      rows.add('circle', { cx: x + 11, cy: top - 16, r: 4.5, ...look });
    }
    const right = LEFT + PEOPLE * WIDE, end = right - (price > 9 ? 14 : two ? 8 : 0); // where the longest name begins
    lines.add('line', { x1: 8, x2: 352, y1: BASE, y2: BASE, class: 'axis' });
    lines.add('line', { x1: LEFT - 6, x2: right, y1: Y(COST), y2: Y(COST), class: 'f dashed bold' });
    if (two) {
      lines.add('line', { x1: LEFT - 6, x2: end, y1: Y(other) + (other === price ? 3 : 0), y2: Y(other) + (other === price ? 3 : 0), class: 'b bold' });
    }
    lines.add('line', { x1: 22, x2: end, y1: Y(price), y2: Y(price), class: 'a bold' });
    // The names of the lines at their right ends, from the top down, at least 15 from each to the next.
    const names = [[`${two ? 'you' : 'price'} ${price}`, 'a strong', price + 0.01], ...(two ? [[`other ${other}`, 'b strong', other]] : []), [`cost ${COST}`, '', COST - 0.01]].sort((p, q) => q[2] - p[2]);
    const at = names.map(([, , v]) => Y(v) + 5);
    for (let i = names.length - 2; i >= 0; i--) at[i] = Math.min(at[i], at[i + 1] - 15);
    names.forEach(([w, c], i) => lines.add('text', { x: 356, y: at[i], class: `${c} end` }, w));
    grip.add('circle', { cx: 22, cy: Y(price), r: 14, class: 'a halo' });
    grip.add('circle', { cx: 22, cy: Y(price), r: 8, class: 'a grip' });
  }
  stage.drawn(draw);
  const paid = () => (two ? Math.min(price, answer(price)) : price);
  const gain = (p) => { let s = 0; for (let w = p; w <= PEOPLE; w++) s += w - p; return s; };
  stage.numbers(() => `${buyers(paid())} cross | [a:You earn ${say(mine(), 1)}] | [d:They gain ${gain(paid())}]`);
  const set = (v) => { price = limit(Math.round(v), 2, 12); };
  stage.handle({
    at: () => [22, Y(price)], way: 'upright', to: (_, y) => set((BASE - y) / UNIT),
    axes: [{ label: 'Price of a crossing', min: 2, max: 12, step: 1, get: () => price, set }],
  });
  stage.choice({ label: 'Ferries', options: ['One ferry', 'A second ferry answers'], get: () => two, set: (i) => { two = i; } });
  const go = (p, t) => () => { [price, two] = [p, t]; stage.update(); };
  return {
    checks: { most: () => !two && price === 8, everyone: () => !two && price === COST, rival: () => two === 1 && mine() > 0 },
    solve: { most: go(8, 0), everyone: go(3, 0), rival: go(4, 1) },
  };
});
