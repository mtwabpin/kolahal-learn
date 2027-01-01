// A little piece of ice cream mix, much enlarged. How much of its water is ice follows from the temperature (a curve through 72% at -16 °C). The ice is shared among
// the crystals that are there: stirring breaks them into more, and warming melts the smallest away.
visual('things-foam-ice-cream', (stage) => {
  const START = -2.7, LOW = -18, HIGH = 2, L = 78, R = 350, T = 12, B = 246, UM = 2.4, MOST = 130, FEEL = 55; // µm for a unit, crystals, and the size that is felt
  const AREA = (R - L) * (B - T), hash = (i) => Math.abs(Math.sin(i * 12.9898 + 7) * 43758.5453) % 1;
  const ice = (t) => (t >= START ? 0 : 0.866 * (1 - START / t)), wanted = (t) => ice(t) * 0.6 * AREA; // 60% of the mix is water
  let temp = HIGH, list = [], x = 110, seed = 0, shocks = 0, coldest = HIGH;
  const sum = () => list.reduce((s, c) => s + Math.PI * c.r * c.r, 0), size = () => (list.length ? 2 * UM * Math.sqrt(sum() / list.length / Math.PI) : 0);
  /** Pushes crystals apart that would lie on each other. */
  function spread(times = 24) {
    for (let k = 0; k < times; k++) for (let i = 0; i < list.length; i++) {
      const u = list[i];
      for (let j = i + 1; j < list.length; j++) { const v = list[j], dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 0.01, o = u.r + v.r + 1.5 - d; if (o > 0) { const q = o * 0.3 / d; u.x -= dx * q; u.y -= dy * q; v.x += dx * q; v.y += dy * q; } }
      u.x = limit(u.x, L + u.r + 1, Math.max(L + u.r + 1, R - u.r - 1)); u.y = limit(u.y, T + u.r + 1, Math.max(T + u.r + 1, B - u.r - 1));
    }
  }
  const loss = (c, g) => g * (1 + 9 / c.r); // a small crystal melts sooner than a large one
  function cool(v) { // to a temperature, in small steps
    const to = limit(Math.round(v * 2) / 2, LOW, HIGH);
    while (Math.abs(to - temp) > 0.01) {
      const way = Math.sign(to - temp); temp += way * 0.5;
      const want = wanted(temp);
      if (way < 0 && want > 0) {
        if (!list.length) for (let i = 0; i < 7; i++) list.push({ x: L + 40 + (i % 4) * 64 + (i > 3 ? 30 : 0), y: T + 62 + (i > 3 ? 112 : 0) + (hash(i + seed) - 0.5) * 30, r: 0.5 + hash(i + 20) * 0.4, a: hash(i + 40) * 60 });
        // All grow by the same width, until there is as much ice as there has to be.
        let lo = 0, hi = 80; for (let k = 0; k < 30; k++) { const g = (lo + hi) / 2; if (list.reduce((s, c) => s + Math.PI * (c.r + g) ** 2, 0) < want) lo = g; else hi = g; }
        for (const c of list) c.r += lo;
      } else if (way > 0 && list.length) {
        if (want <= 0) { list = []; shocks = 0; coldest = HIGH; break; }
        let lo = 0, hi = 80; for (let k = 0; k < 30; k++) { const g = (lo + hi) / 2; if (list.reduce((s, c) => s + Math.PI * Math.max(0, c.r - loss(c, g)) ** 2, 0) > want) lo = g; else hi = g; }
        for (const c of list) c.r -= loss(c, lo);
        list = list.filter((c) => c.r > 0.3);
        // While it is warm, the smallest also give their water to the others.
        if (temp > -7 && list.length > 24) {
          list = list.sort((p, q) => q.r - p.r).slice(0, -Math.ceil(list.length / 25));
          const more = Math.sqrt(want / sum());
          for (const c of list) c.r *= more;
        }
      }
      if (temp <= -15) { if (coldest > -15) shocks++; coldest = temp; }
      if (temp >= -5 && coldest <= -15) coldest = HIGH; // it has been warm in between
    }
    temp = to;
    spread();
  }
  let way = 0;
  const stiff = () => temp < -8; // too hard for the paddle
  function stir(nx) {
    const to = limit(nx, L + 22, R - 22), d = to - x; way += Math.abs(d); x = to;
    if (!list.length || stiff()) { way = 0; return; }
    while (way > 60) { // each such way breaks a third of the crystals, the largest first
      way -= 60;
      const many = Math.min(MOST - list.length, Math.ceil(list.length / 3));
      list.sort((p, q) => q.r - p.r).slice(0, Math.max(0, many)).forEach((c) => { const p = 0.35 + hash(++seed) * 0.3, a = hash(seed + 60) * TAU, r = c.r; c.r = r * Math.sqrt(p); list.push({ x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r, r: r * Math.sqrt(1 - p), a: hash(seed + 90) * 60 }); });
    }
    spread(10);
  }
  const W = 360, H = 306, svg = stage.svg(W, H, 'Ice crystals in ice cream mix, much enlarged, a thermometer and a paddle that stirs');
  const TX = 28, tY = (v) => 30 + (HIGH - v) / (HIGH - LOW) * 190;
  svg.add('path', { d: `M${TX - 7} 20A7 7 0 0 1 ${TX + 7} 20V226A13 13 0 1 1 ${TX - 7} 226Z`, class: 'f bold' }); svg.add('circle', { cx: TX, cy: 237, r: 8, class: 'c solid' });
  const red = svg.add('path', { class: 'c', style: 'stroke-width:7;stroke-linecap:butt' });
  for (const v of [0, -5, -10, -15]) { svg.add('path', { d: `M${TX + 8} ${tY(v)}h5`, class: 'f' }); svg.add('text', { x: TX + 16, y: tY(v) + 5 }, v ? say(v) : '0 °C'); }
  const halo = svg.add('circle', { cx: TX, r: 15, class: 'c halo' }), grip = svg.add('circle', { cx: TX, r: 9, class: 'c grip' });
  svg.add('rect', { x: L, y: T, width: R - L, height: B - T, rx: 12, class: 'b area bold', style: 'fill-opacity:.22' });
  const shapes = Array.from({ length: MOST + 8 }, () => svg.add('path', { class: 'a area bold', style: 'fill-opacity:.4' }));
  const paddle = svg.add('path', { class: 'd heavy' }), halo2 = svg.add('circle', { cy: 274, r: 15, class: 'd halo' }), grip2 = svg.add('circle', { cy: 274, r: 9, class: 'd grip' });
  svg.add('path', { d: 'M12 290h42M12 286v8M54 286v8', class: 'e bold' }); svg.add('text', { x: 12, y: 278, class: 'e' }, '0.1 mm');
  const word = svg.add('text', { class: 'd', y: 279 });
  function draw() {
    svg.set(red, { d: `M${TX} 234V${round(tY(temp), 1)}` });
    for (const e of [halo, grip]) svg.set(e, { cy: tY(temp) });
    shapes.forEach((e, i) => { const c = list[i]; svg.show(e, Boolean(c)); if (c) svg.set(e, { d: `M${Array.from({ length: 6 }, (_, k) => { const t = (c.a + k * 60) * Math.PI / 180, r = c.r * 1.05; return `${round(c.x + r * Math.cos(t), 1)} ${round(c.y + r * Math.sin(t), 1)}`; }).join('L')}Z` }); });
    svg.set(paddle, { d: `M${round(x)} 258V${T + 14}`, style: stiff() ? 'stroke-opacity:.35' : null });
    for (const e of [halo2, grip2]) svg.set(e, { cx: x });
    const side = x > 210 ? -1 : 1; svg.set(word, { x: x + side * 24, class: side < 0 ? 'd end' : 'd' }, stiff() ? 'too hard to stir' : 'stir');
  }
  let smooth = false; // whether this mix has been frozen smooth, for the last task
  stage.drawn(() => { if (!list.length) smooth = false; if (!stage.held && temp <= -15 && list.length && size() <= FEEL) smooth = true; draw(); });
  const felt = () => (list.length ? (size() > FEEL ? '**icy on the tongue**' : '**smooth**') : 'no ice yet');
  stage.numbers(() => `[c:${say(temp, 1)} °C] | Crystals here: [a:${list.length}] ${list.length ? `| About **${say(size(), 0)} µm** wide ` : ''}| ${felt()}`);
  stage.handle({ at: () => [TX, tY(temp)], way: 'upright', to: (px, y) => cool(HIGH - (y - 30) / 190 * (HIGH - LOW)), axes: [{ label: 'Temperature', min: LOW, max: HIGH, step: 0.5, get: () => temp, set: cool, say: (v) => `${say(v, 1)} °C, ${list.length} crystals` }] });
  stage.handle({ at: () => [x, 274], way: 'sideways', to: (px) => stir(px), axes: [{ label: 'The paddle', min: L + 22, max: R - 22, step: 10, get: () => x, set: stir, say: () => `${list.length} crystals` }] });
  const cold = () => !stage.held && temp <= -15 && list.length > 0;
  const churn = (n) => { for (let i = 0; i < 40 && list.length < n; i++) stir(x < 200 ? 320 : 104); };
  const swing = () => { cool(-4); cool(-18); };
  return {
    checks: { coarse: () => cold() && size() > FEEL, fine: () => cold() && size() <= FEEL, shock: () => smooth && shocks >= 2 && cold() && size() > FEEL },
    solve: { coarse() { cool(HIGH); cool(-18); stage.update(); }, fine() { cool(HIGH); cool(-5); churn(110); cool(-18); stage.update(); }, shock() { if (size() > FEEL) { cool(HIGH); cool(-5); churn(110); cool(-18); stage.update(); } for (let i = 0; i < 12 && size() <= FEEL; i++) { swing(); } stage.update(); } },
    film: {
      fine: async (f) => { await f.set(0, HIGH); await f.set(0, -5); for (let i = 0; i < 8 && list.length < 110; i++) await f.set(1, x < 200 ? 320 : 104); await f.set(0, -18); },
      shock: async (f) => { for (let i = 0; i < 5 && size() <= FEEL; i++) { await f.set(0, -4); await f.set(0, -18); } },
    },
  };
});
