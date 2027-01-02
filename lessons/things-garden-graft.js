// A twig of one apple set on the stem of another. Close up, both are cut open: only if their green layers touch do they grow together. Beside it, the young tree some years later.
visual('things-garden-graft', (stage) => {
  const X0 = 104, STOCK = 47, TWIG = 25, IN = 6, MEET = STOCK - TWIG, UP = 74, TX = 278, GROUND = 290, JOIN = 226;
  let shift = 0, time = 0, low = 0;
  const touches = () => Math.abs(Math.abs(shift) - MEET) <= 3, TIMES = ['Now', '6 weeks', 'Some years'];
  const svg = stage.svg(360, 312, 'On the left a twig in the notch of a stem, both cut open, with a green layer under the bark. On the right the young tree'), bark = '#8a6142', wood = '#e3c89a', green = 'var(--good)', leaf = '#6fae55';
  svg.add('rect', { x: 2, y: 2, width: 204, height: 308, rx: 14, class: 'f area plain' });
  const half = (g, w, top, foot) => { // a piece of wood cut lengthwise: bark, green layer, wood
    g.add('rect', { x: -w, y: top, width: 2 * w, height: foot - top, style: `fill:${bark};stroke:none` });
    const lines = [g.add('rect', { x: -w + IN - 3, y: top, width: 5, height: foot - top, style: `fill:${green};stroke:none` }), g.add('rect', { x: w - IN - 2, y: top, width: 5, height: foot - top, style: `fill:${green};stroke:none` })];
    const core = g.add('rect', { x: -w + IN + 2, y: top, width: 2 * (w - IN - 2), height: foot - top, style: `fill:${wood};stroke:none` });
    for (let i = -2; i <= 2; i++) g.add('path', { d: `M${i * w / 4} ${top + 5}V${foot - 5}`, style: `stroke:${bark};stroke-opacity:.3` });
    return { lines, core };
  };
  const stock = svg.group({ transform: `translate(${X0} 0)` }); half(stock, STOCK, 176, 304);
  const twig = svg.group(), own = half(twig, TWIG, 52, 246);
  twig.add('path', { d: `M${-TWIG} 246H${TWIG}V52H${-TWIG}Z`, style: `fill:none;stroke:var(--text);stroke-width:1.2` });
  const leaves = twig.group(), healed = svg.add('path', { style: `stroke:${green};stroke-width:12;stroke-opacity:.55;stroke-linecap:round;fill:none` });
  svg.add('text', { x: 14, y: 20, class: 'c strong' }, 'twig'); svg.add('text', { x: 14, y: 168, class: 'b strong' }, 'stem');
  const grips = [svg.add('circle', { cy: UP, r: 15, class: 'c halo' }), svg.add('circle', { cy: UP, r: 9, class: 'c grip' })];
  const tree = svg.group(), hand = [svg.add('circle', { r: 15, class: 'b halo' }), svg.add('circle', { r: 9, class: 'b grip' })];
  const LOW = { x: TX + 46, from: 264, to: 176 }, lowY = () => LOW.from + (LOW.to - LOW.from) * low;
  const branch = (d, w, color = bark) => tree.add('path', { d, style: `stroke:${color};stroke-width:${w};fill:none;stroke-linecap:round` });
  const blob = (x, y, r) => tree.add('circle', { cx: x, cy: y, r, style: `fill:${leaf};stroke:none` }), apple = (x, y, r, c) => tree.add('circle', { cx: x, cy: y, r, class: c, style: 'stroke:var(--card);stroke-width:1.2' });
  stage.drawn(() => {
    const ok = touches(), dry = time > 0 && !ok, x = X0 + shift;
    svg.set(twig.root, { transform: `translate(${x} 0)` }); for (const g of grips) svg.set(g, { cx: x });
    for (const l of own.lines) svg.set(l, { style: `fill:${dry ? '#8b7d6b' : green};stroke:none` });
    svg.set(own.core, { style: `fill:${dry ? '#b7a68c' : wood};stroke:none` });
    const side = Math.sign(shift) * (STOCK - IN);
    svg.set(healed, { d: time && ok ? `M${X0 + side} 184V240` : '' });
    leaves.clear();
    for (const [s, y] of [[-1, 104], [1, 128], [-1, 150]]) leaves.add('path', { d: 'M0 0C5 -9 18 -10 26 0C18 10 5 9 0 0Z', transform: `translate(${s * TWIG} ${y}) rotate(${s > 0 ? (dry ? 65 : -25) : (dry ? 115 : 205)}) scale(${time && ok ? 1 : 0.42})`, style: `fill:${dry ? '#9a8468' : leaf};stroke:none` });
    tree.clear();
    tree.add('path', { d: `M214 ${GROUND}H354`, class: 'axis' });
    branch(`M${TX} ${GROUND}V${JOIN}`, time === 2 ? 12 : 7);
    const red = '#a4584a';
    if (time < 2 || dry) { branch(`M${TX} ${JOIN}V176`, 5, dry ? '#8b7d6b' : red); if (time === 1 && ok) { blob(TX - 9, 190, 7); blob(TX + 9, 180, 7); } }
    else {
      branch(`M${TX} ${JOIN}V90M${TX} 176L${TX - 38} 120M${TX} 160L${TX + 36} 104`, 7, red);
      for (const [a, b, r] of [[-36, 112, 25], [36, 98, 25], [0, 74, 30], [-4, 118, 24]]) blob(TX + a, b, r);
      for (const [a, b] of [[-46, 118], [-20, 104], [4, 66], [40, 100], [18, 124], [-8, 138]]) apple(TX + a, b, 8, 'c solid');
    }
    tree.add('path', { d: `M${TX - 9} ${JOIN}H${TX + 9}`, style: 'stroke:var(--text);stroke-width:4' });
    if (time === 2) {
      branch(`M${TX} 270Q${LOW.x} 272 ${LOW.x} ${round(lowY(), 1)}`, 5);
      if (low > 0.3) for (const [k, s] of [[0.45, 1], [0.75, -1]]) if (low > k - 0.1) blob(LOW.x + s * 9, LOW.from - 88 * low * k, 9);
      if (low > 0.7) for (const [a, k] of [[14, 0.5], [-14, 0.7], [15, 0.82]]) apple(LOW.x + a, LOW.from - 88 * low * k + 5, 5, 'b solid');
    }
    for (const h of hand) { svg.show(h, time === 2); svg.set(h, { cx: LOW.x, cy: lowY() }); }
  });
  stage.numbers(() => `Green layers: **${touches() ? 'they touch' : 'apart'}** | ${!time ? 'Just set in' : touches() ? 'Grown together' : 'The twig has dried up'}`.replace('Just set', 'Set'));
  const setShift = (v) => { const r = limit(Math.round(v), -32, 32), s = Math.abs(Math.abs(r) - MEET) <= 3 ? Math.sign(r) * MEET : r; if (s !== shift) { shift = s; time = 0; low = 0; } };
  stage.handle({ at: () => [X0 + shift, UP], way: 'sideways', to: (x) => setShift(x - X0), axes: [{ label: 'The twig, from left to right', min: -32, max: 32, step: 1, get: () => shift, set: (v) => { const before = shift; setShift(v); if (shift === before) setShift(v + Math.sign(v - before) * 4); } }] });
  const shoot = stage.handle({ at: () => [LOW.x, lowY()], way: 'upright', to: (x, y) => { low = limit((LOW.from - y) / (LOW.from - LOW.to), 0, 1); }, axes: [{ label: 'A shoot of the stem, below the joint', min: 0, max: 1, step: 0.1, get: () => low, set: (v) => { low = v; } }] });
  stage.choice({ label: 'Time', options: TIMES, get: () => time, set: (i) => { time = i; if (i < 2) low = 0; } });
  const show = () => shoot.show(time === 2); stage.again.push(show); show();
  const go = (s, t, l = 0) => () => { shift = s; time = t; low = l; stage.update(); };
  return {
    checks: { middle: () => !stage.held && Math.abs(shift) <= 12 && time === 1, side: () => !stage.held && touches() && time === 1, below: () => !stage.held && touches() && time === 2 && low >= 0.8 },
    solve: { middle: go(0, 1), side: go(MEET, 1), below: go(MEET, 2, 1) },
    film: { side: async (f) => { await f.set(0, MEET); await f.set(2, 1); await f.wait(0.5); }, below: async (f) => { if (!touches()) await f.set(0, MEET); await f.set(2, 2); await f.wait(0.4); await f.set(1, 1); await f.wait(0.5); } },
  };
});
