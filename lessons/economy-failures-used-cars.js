// Adverse selection (Akerlof's lemons): ten used cars, parked along a line of money where they are worth it to their sellers. A buyer can't see which is which,
// and pays for the average. Pull the price: who has a better car drives away, and the average moves on ahead. A second grip has cars checked, the best first.
visual('economy-failures-used-cars', (stage) => {
  const CARS = 10, LEFT = 20, UNIT = 31, ROAD = 128, MORE = 1.5; // a car is worth half as much again to a buyer
  const X = (v) => LEFT + v * UNIT;
  let price = 5, unchecked = CARS; // the cars over [unchecked] are checked
  const offered = () => Array.from({ length: CARS }, (_, i) => i + 1).filter((v) => v <= unchecked && v <= price);
  const average = () => { const list = offered(); return list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0; };
  const pays = () => MORE * average(), agreed = () => offered().length > 0 && price <= pays() + 1e-9;
  const sold = () => CARS - unchecked + (agreed() ? offered().length : 0);

  const svg = stage.svg(360, 240, 'Ten cars parked along a line of money, a flag for the price and another for what a buyer would pay');
  const back = svg.group(), cars = svg.group(), flags = svg.group(), grip = svg.group();
  const car = (x, y, color, style) => {
    cars.add('path', { d: `M${x - 13} ${y}v-7q0 -2 3 -2.500l3 -.8 4 -6.500h8l5 6.500 2 .8q2 .5 2 3v6.500Z`, class: `${color} area`, style });
    for (const dx of [-7, 7]) cars.add('circle', { cx: x + dx, cy: y, r: 3.2, class: `${color} solid`, style: style.replace(/fill-opacity:[\d.]+/, '') });
  };

  function draw() {
    for (const g of [back, cars, flags, grip]) g.clear();
    back.add('text', { x: 352, y: 16, class: 'end' }, price < CARS && unchecked > price ? 'these drive away' : '');
    back.add('line', { x1: 6, x2: 354, y1: ROAD + 5, y2: ROAD + 5, class: 'axis' });
    for (let v = 1; v <= CARS; v++) {
      back.add('line', { x1: X(v), x2: X(v), y1: ROAD + 5, y2: ROAD + 10, class: 'axis' });
      back.add('text', { x: X(v), y: ROAD + 23, class: 'middle' }, v);
    }
    for (let v = 1; v <= CARS; v++) {
      const checked = v > unchecked, stays = checked || v <= price;
      car(X(v), stays ? ROAD : 46, checked ? 'd' : stays ? 'a' : 'f', stays ? 'fill-opacity:.6' : 'fill-opacity:.15;stroke-opacity:.6');
      if (!stays) cars.add('path', { d: `M${X(v)} ${ROAD - 8}V58`, class: 'f dashed', style: 'stroke-opacity:.5' });
      if (checked) cars.add('path', { d: `M${X(v) - 5} ${ROAD - 27}l4 4 7 -8`, class: 'd bold' });
    }
    // The price, and under it what a buyer would pay for a car that can be any of those left.
    const p = X(price), b = X(pays()), Y1 = 186, Y2 = 226, ok = agreed();
    for (const [from, to] of [[92, ROAD + 9], [ROAD + 28, Y1]]) flags.add('line', { x1: p, x2: p, y1: from, y2: to, class: 'a bold' }); // the number under the road stays free
    const named = () => flags.add('text', { x: limit(p + (price > 7 ? -20 : 20), 20, 340), y: Y1 + 5, class: `a strong ${price > 7 ? 'end' : ''}`, style: 'paint-order:stroke;stroke:var(--card);stroke-width:6px' }, `price ${say(price)}`);
    if (offered().length) {
      flags.add('line', { x1: b, x2: b, y1: ROAD + 30, y2: Y2 - 6, class: 'd bold dashed' });
      flags.add('path', { d: `M${b} ${Y2 - 12}l8 12h-16Z`, class: 'd solid' });
      flags.add('text', { x: b > 200 ? b - 14 : b + 14, y: Y2 + 1, class: `d strong ${b > 200 ? 'end' : ''}` }, `a buyer pays ${say(pays())}`);
      if (!ok) flags.arrow('c bold').to(p, 206, b, 206, 9);
    }
    named();
    grip.add('circle', { cx: p, cy: Y1, r: 14, class: 'a halo' });
    grip.add('circle', { cx: p, cy: Y1, r: 8, class: 'a grip' });
    const c = X(unchecked + 0.5);
    grip.add('line', { x1: c, x2: c, y1: 84, y2: ROAD + 5, class: 'd bold' });
    if (unchecked < CARS) grip.add('line', { x1: c, x2: X(CARS + 0.5), y1: 84, y2: 84, class: 'd bold' });
    grip.add('text', { x: c - 20, y: 78, class: 'd end' }, unchecked < CARS ? 'checked' : 'check from here');
    grip.add('circle', { cx: c, cy: 84, r: 14, class: 'd halo' });
    grip.add('circle', { cx: c, cy: 84, r: 8, class: 'd grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const n = offered().length;
    return n ? `[a:${n} for sale], worth ${say(average())} on average | sold: ${sold()} of ${CARS}` : `No unchecked car is for sale | sold: ${sold()} of ${CARS}`;
  });
  const set = (v) => { price = limit(snap(v, 0.25), 1, 10.5); };
  stage.handle({
    at: () => [X(price), 186], way: 'sideways', to: (x) => set((x - LEFT) / UNIT),
    axes: [{ label: 'Price', min: 1, max: 10.5, step: 0.25, get: () => price, set }],
  });
  const setChecked = (v) => { unchecked = limit(Math.round(v), 1, CARS); };
  stage.handle({
    at: () => [X(unchecked + 0.5), 84], way: 'sideways', to: (x) => setChecked((x - LEFT) / UNIT - 0.5),
    axes: [{ label: 'Cars that stay unchecked', min: 1, max: CARS, step: 1, get: () => unchecked, set: setChecked }],
  });
  const go = (p, c) => () => { [price, unchecked] = [p, c]; stage.update(); };
  return {
    checks: { all: () => unchecked === CARS && price >= 10, agree: () => unchecked === CARS && price >= 3 && agreed(), checked: () => unchecked < CARS && sold() === CARS },
    solve: { all: go(10, 10), agree: go(3, 10), checked: go(3, 3) },
  };
});
