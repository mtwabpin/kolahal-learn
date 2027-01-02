// A guess before the sum: three prices as strips, each pulled to the ten before it or the ten after it, and their sum against the coins in a purse.
visual('primary-rounding-bill', (stage) => {
  const THINGS = [['ball', 28], ['book', 43], ['cap', 37]], PURSE = 120, X0 = 62, ONE = 5.1, ROWS = [10, 69, 128], HIGH = 32, SX = 20, SUM = 2.45, SY = 226;
  let now = THINGS.map(([, v]) => v);
  const low = (i) => Math.floor(THINGS[i][1] / 10) * 10, round10 = (i) => Math.round(THINGS[i][1] / 10) * 10, set_ = (i) => now[i] !== THINGS[i][1], all = () => now.every((_, i) => set_(i)), sum = () => now[0] + now[1] + now[2];
  const svg = stage.svg(360, 288, 'Three strips as long as the prices of a ball, a book and a cap, and below them their sum on a scale'), COLORS = ['a', 'b', 'd'];
  const rows = THINGS.map(([name, v], i) => {
    const y = ROWS[i], c = COLORS[i];
    svg.add('text', { x: 8, y: y + 21, class: 'strong' }, name);
    const bar = svg.add('rect', { x: X0, y, height: HIGH, rx: 6, class: `${c} area bold` });
    for (const t of [low(i), low(i) + 10]) svg.add('path', { d: `M${X0 + t * ONE} ${y - 5}v${HIGH + 10}`, class: 'f dashed' });
    const price = svg.add('path', { d: `M${X0 + v * ONE} ${y}v${HIGH}`, class: `${c} heavy` });
    return { bar, price, text: svg.add('text', { y: y + 22, class: 'middle strong', style: 'font-size:17px' }), grips: [svg.add('circle', { cy: y + HIGH / 2, r: 15, class: `${c} halo` }), svg.add('circle', { cy: y + HIGH / 2, r: 9, class: `${c} grip` })] };
  });
  const S = (v) => SX + v * SUM, parts = COLORS.map((c) => svg.add('rect', { y: SY - 34, height: 30, rx: 4, class: `${c} area bold` }));
  svg.add('path', { d: `M${S(0)} ${SY}H${S(130)}`, class: 'axis' });
  for (let v = 0; v <= 130; v += 10) { svg.add('path', { d: `M${S(v)} ${SY}v${v % 50 ? 5 : 9}`, class: 'axis' }); if (v % 50 === 0) svg.add('text', { x: S(v), y: SY + 25, class: 'middle' }, String(v)); }
  svg.add('path', { d: `M${S(PURSE)} ${SY - 44}V${SY + 32}`, class: 'e bold' }); svg.add('text', { x: S(PURSE) + 24, y: SY + 50, class: 'end e strong' }, 'your 120 coins');
  stage.drawn(() => {
    let from = 0;
    rows.forEach(({ bar, text, grips }, i) => {
      const w = now[i] * ONE; svg.set(bar, { width: w }); svg.set(text, { x: X0 + low(i) * ONE / 2 }, String(now[i])); for (const g of grips) svg.set(g, { cx: X0 + w });
      svg.set(parts[i], { x: S(from) + 1, width: now[i] * SUM - 2 }); from += now[i];
    });
  });
  stage.numbers(() => (all() ? `[a:${now[0]}] + [b:${now[1]}] + [d:${now[2]}] = **${sum()}**` : `[a:${now[0]}] + [b:${now[1]}] + [d:${now[2]}] = **?**`));
  THINGS.forEach(([name, v], i) => {
    const places = [low(i), v, low(i) + 10];
    stage.handle({ at: () => [X0 + now[i] * ONE, ROWS[i] + HIGH / 2], way: 'sideways', to: (x) => { const q = (x - X0) / ONE; now[i] = places.reduce((a, b) => (Math.abs(b - q) < Math.abs(a - q) ? b : a)); },
      axes: [{ label: `Price of the ${name}`, min: 0, max: 2, step: 1, get: () => places.indexOf(now[i]), set: (k) => { now[i] = places[limit(Math.round(k), 0, 2)]; }, say: (k) => `${places[limit(Math.round(k), 0, 2)]} coins` }] });
  });
  const is_ = (f) => () => !stage.held && now.every((v, i) => v === f(i)), go = (f) => () => { now = THINGS.map((_, i) => f(i)); stage.update(); }, up = (i) => low(i) + 10;
  return { checks: { near: is_(round10), up: is_(up), down: is_(low) }, solve: { near: go(round10), up: go(up), down: go(low) } };
});
