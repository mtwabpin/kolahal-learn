// What is counted in GDP: a farm, a mill and a bakery, each with the price it sells at. Pull a price: what each adds to the one before is stacked on the right,
// and that stack is always as tall as the bread's price, however the prices before it stand.
visual('economy-country-counted-once', (stage) => {
  const STEP = 5, MOST = 80, BASE = 284, U = 2.75, W = 66, X = [12, 92, 172], SUM = 276, C = ['b', 'a', 'd'], NAMES = ['farm', 'mill', 'bakery'];
  let price = [20, 30, 60], one = 0; // one: whether a single business does all three
  const added = () => price.map((p, i) => p - (i ? price[i - 1] : 0)), gdp = () => price[2], sales = () => (one ? price[2] : price[0] + price[1] + price[2]);

  const svg = stage.svg(360, 326, 'Three columns for the prices of grain, flour and bread, and a fourth in which what each business adds is stacked up');
  const back = svg.group(), signs = svg.group(), grips = svg.group();
  svg.add('line', { x1: 6, x2: 354, y1: BASE, y2: BASE, class: 'axis' });
  const names = NAMES.map((t, i) => svg.add('text', { x: X[i] + W / 2, y: BASE + 18, class: `middle strong ${C[i]}` }, t));
  const goods = ['sells grain', 'sells flour', 'sells bread'].map((t, i) => svg.add('text', { x: X[i] + W / 2, y: BASE + 36, class: 'middle' }, t));
  const alone = svg.add('text', { x: X[1] + W / 2, y: BASE + 18, class: 'middle strong d' }, 'one business, sells bread');
  svg.add('text', { x: SUM + 22, y: BASE + 18, class: 'middle strong e' }, 'GDP');
  const Y = (v) => BASE - v * U;

  function draw() {
    for (const g of [back, signs, grips]) g.clear();
    const steps = added();
    let under = BASE + 9; // the last of the names beside the stack: the next one is a line higher at least
    back.add('line', { x1: X[2] + W, x2: SUM, y1: Y(price[2]), y2: Y(price[2]), class: 'e dashed' });
    price.forEach((p, i) => {
      const before = i ? price[i - 1] : 0;
      if (before && !one) {
        back.add('rect', { x: X[i], y: Y(before), width: W, height: before * U, rx: 2, class: 'f area', style: 'fill-opacity:.16' });
        if (before * U > 26 && p * U > 42) back.add('text', { x: X[i] + W / 2, y: BASE - 9, class: 'middle' }, 'bought in');
      }
      if (one) back.add('rect', { x: X[i], y: Y(p), width: i < 2 ? W + 14 : W, height: p * U, class: `${C[i]} area plain` });
      else if (p > before) back.add('rect', { x: X[i], y: Y(p), width: W, height: (p - before) * U, rx: 2, class: `${C[i]} area`, style: 'fill-opacity:.5' });
      back.add('rect', { x: SUM, y: Y(p), width: 44, height: (p - before) * U, rx: 2, class: `${C[i]} area`, style: 'fill-opacity:.5' });
      if (steps[i]) { under = Math.min(Y((p + before) / 2) + 5, under - 15); signs.add('text', { x: SUM + 50, y: under, class: `strong ${C[i]}` }, `+${steps[i]}`); }
      if (one && i < 2) return;
      signs.add('text', { x: X[i] + W / 2, y: Y(p) - 20, class: `middle strong ${C[i]}` }, String(p));
      grips.add('circle', { cx: X[i] + W / 2, cy: Y(p), r: 14, class: `${C[i]} halo` });
      grips.add('circle', { cx: X[i] + W / 2, cy: Y(p), r: 8, class: `${C[i]} grip` });
    });
    signs.add('text', { x: SUM + 22, y: Y(price[2]) - 9, class: 'middle strong e' }, String(gdp()));
    for (const e of [...names, ...goods]) svg.show(e, !one);
    svg.show(alone, !!one);
  }
  stage.drawn(draw);
  stage.numbers(() => `All sales added up: ${sales()} | [e:GDP: ${gdp()}]`);
  const set = (i) => (v) => { price[i] = limit(snap(v, STEP), i ? price[i - 1] : STEP, i < 2 ? price[i + 1] : MOST); };
  const handles = price.map((_, i) => stage.handle({
    at: () => [X[i] + W / 2, Y(price[i])], way: 'upright', to: (x, y) => set(i)((BASE - y) / U),
    axes: [{ label: `Price of the ${['grain', 'flour', 'bread'][i]}`, min: STEP, max: MOST, step: STEP, get: () => price[i], set: set(i), say: (v) => `${v} coins` }],
  }));
  stage.choice({ label: 'Who does it', options: ['Three businesses', 'One business'], get: () => one, set: (i) => { one = i; } });
  stage.again.push(() => handles.forEach((h, i) => h.show(!one || i === 2)));
  stage.again.at(-1)();
  const go = (list, o) => () => { price = list; one = o; stage.update(); }, free = () => !stage.held;
  return {
    checks: { grain: () => free() && !one && price[0] > 20 && price[1] === 30 && price[2] === 60, more: () => free() && price[2] === 80, one: () => one === 1 },
    solve: { grain: go([30, 30, 60], 0), more: go([30, 30, 80], 0), one: go([30, 30, 80], 1) },
  };
});
