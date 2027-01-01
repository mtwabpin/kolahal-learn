// How many to bake when nobody knows how many will be asked for (the newsvendor's problem): 20 days, each with its own demand. The finger pulls how many are baked each
// morning. What is over the demand is left over, what is over the line is turned away. The top bun's row says on how many days it was sold.
visual('economy-stall-buns', (stage) => {
  const DAYS = [3, 9, 6, 12, 8, 5, 7, 10, 8, 4, 9, 7, 11, 6, 8, 2, 10, 7, 6, 9], PRICE = 4, COSTS = [1, 3], MOST = 12;
  const LEFT = 26, STEP = 14.6, BASE = 262, UNIT = 19, END = LEFT + DAYS.length * STEP;
  let baked = 4, dear = 0;
  const sum = (f) => DAYS.reduce((s, d) => s + f(d), 0), sold = (q = baked) => sum((d) => Math.min(q, d)), often = (k) => DAYS.filter((d) => d >= k).length;
  const profit = (q = baked, c = COSTS[dear]) => PRICE * sold(q) - c * q * DAYS.length;
  const best = (c) => Array.from({ length: MOST + 1 }, (_, q) => q).reduce((a, q) => (profit(q, c) > profit(a, c) ? q : a), 0);

  const svg = stage.svg(360, 300, 'Twenty days side by side: how many buns were asked for, and a line for how many were baked');
  svg.add('text', { x: 4, y: 16 }, 'buns');
  for (const v of [3, 6, 9, 12]) svg.add('text', { x: LEFT - 7, y: BASE - v * UNIT + 4, class: 'end' }, v);
  const bars = svg.group(), line = svg.add('line', { x1: LEFT - 2, x2: END + 14, class: 'e bold' });
  svg.add('line', { x1: LEFT - 2, x2: END, y1: BASE, y2: BASE, class: 'axis' });
  svg.add('text', { x: LEFT, y: BASE + 17 }, '20 days');
  const note = svg.add('text', { x: END, y: BASE + 17, class: 'end' });
  const halo = svg.add('circle', { cx: END + 22, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: END + 22, r: 8, class: 'e grip' });
  const H = (n) => BASE - n * UNIT;

  stage.drawn(() => {
    bars.clear();
    DAYS.forEach((d, i) => {
      const x = LEFT + i * STEP + 1, width = STEP - 2, both = Math.min(d, baked);
      const put = (from, to, c, style) => { if (to > from) bars.add('rect', { x, y: H(to) + 0.7, width, height: (to - from) * UNIT - 1.4, rx: 2, class: c, style }); };
      put(0, both, 'd area plain', 'fill-opacity:.4');
      put(d, baked, 'c area plain', 'fill-opacity:.4');
      put(baked, d, 'a dashed', 'stroke-width:1.5');
      // The last bun of the morning: sold on this day, or not.
      if (baked) put(baked - 1, baked, `${d >= baked ? 'd' : 'c'} solid plain`);
    });
    svg.set(line, { y1: H(baked), y2: H(baked) });
    for (const e of [halo, grip]) svg.set(e, { cy: H(baked) });
    svg.set(note, {}, baked ? `bun number ${baked} is sold on ${often(baked)} of 20 days` : 'nothing is baked');
  });
  stage.numbers(() => `[e:${baked} a day] | [d:sold ${sold()}] | [c:left over ${baked * DAYS.length - sold()}] | [a:turned away ${sum((d) => Math.max(0, d - baked))}] | **profit ${say(profit())}**`);
  const set = (v) => { baked = limit(Math.round(v), 0, MOST); };
  stage.handle({ at: () => [END + 22, H(baked)], way: 'upright', to: (x, y) => set((BASE - y) / UNIT), axes: [{ label: 'Buns baked each morning', min: 0, max: MOST, step: 1, get: () => baked, set }] });
  stage.choice({ label: 'What a bun costs to bake', options: COSTS.map((c) => `Cost ${c}, price ${PRICE}`), get: () => dear, set: (i) => { dear = i; } });
  const put = (q, c) => () => { dear = c; baked = q; stage.update(); };
  return {
    checks: { all: () => !stage.held && baked === MOST && !dear, best: () => !stage.held && !dear && baked === best(COSTS[0]), dear: () => !stage.held && dear === 1 && baked === best(COSTS[1]) },
    solve: { all: put(MOST, 0), best: put(best(COSTS[0]), 0), dear: put(best(COSTS[1]), 1) },
  };
});
