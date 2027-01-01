// A heat engine: 100 J of heat at a hot temperature. As a column from absolute zero up, only the part above the cold can become work.
// Backward it is a fridge, or a heat pump.
visual('physics-heat-falls', (stage) => {
  const HEAT = 100, TOP_K = 900;
  let hot = 450, cold = 300, backward = false; // in kelvin
  const work = (h = hot, c = cold) => HEAT * (h - c) / h;

  const W = 360, H = 308, L = 150, R = 228, ZERO = 284, K = 0.285, Y = (k) => ZERO - k * K, MID = (L + R) / 2;
  const svg = stage.svg(W, H, 'A column of heat from absolute zero up to the hot temperature. The part above the cold temperature is work');
  for (const k of [0, 300, 600, 900]) {
    svg.add('line', { x1: 40, x2: R, y1: Y(k), y2: Y(k), class: 'grid' });
    svg.add('text', { x: 34, y: Y(k) + 4, class: 'end' }, k);
  }
  svg.add('text', { x: 44, y: ZERO + 18 }, 'kelvin, from absolute zero');
  const low = svg.add('rect', { x: L, width: R - L, class: 'b area plain' }), high = svg.add('rect', { x: L, width: R - L, class: 'a area plain' });
  const lines = ['c heavy', 'd heavy'].map((c) => svg.add('line', { x2: R, class: c }));
  const way = svg.arrow('f bold'), side = svg.arrow('a heavy');
  const says = svg.add('text', { x: R + 12, class: 'a strong' }), what = svg.add('text', { x: R + 12, class: 'b strong' }), more = svg.add('text', { x: R + 12 });
  const KNOB = [74, 126], knobs = ['c', 'd'].map((c, i) => [svg.add('circle', { cx: KNOB[i], r: 14, class: `${c} halo` }), svg.add('circle', { cx: KNOB[i], r: 8, class: `${c} grip` })]);
  function draw() {
    const [h, c] = [Y(hot), Y(cold)], mid = (h + c) / 2;
    svg.set(low, { y: c, height: ZERO - c });
    svg.set(high, { y: h, height: c - h });
    [h, c].forEach((y, i) => { svg.set(lines[i], { x1: KNOB[i], y1: y, y2: y }); for (const e of knobs[i]) svg.set(e, { cy: y }); });
    if (backward) { way.to(MID, ZERO - 10, MID, h + 3); side.to(R + 58, mid, R + 8, mid); } else { way.to(MID, h + 4, MID, ZERO - 8); side.to(R + 8, mid, R + 58, mid); }
    svg.set(says, { y: mid - 10 }, `work ${say(work(), 0)} J`);
    const y = (c + ZERO) / 2 + 10;
    svg.set(what, { y }, `${say(HEAT - work(), 0)} J`);
    svg.set(more, { y: y + 17 }, backward ? 'from the cold' : 'to the cold');
  }
  stage.drawn(draw);
  const sum = () => `[a:${say(work(), 1)} J] + [b:${say(HEAT - work(), 1)} J]`;
  stage.numbers(() => `[c:Hot] ${hot} K, ${say(hot - 273)} °C | [d:Cold] ${cold} K, ${say(cold - 273)} °C | ${backward ? `${sum()} = [c:100 J to the hot]` : `[c:100 J from the hot] = ${sum()}`}`);
  const setHot = (k) => { hot = snap(limit(k, Math.max(290, cold + 20), TOP_K), 10); }, setCold = (k) => { cold = snap(limit(k, 200, Math.min(400, hot - 20)), 10); };
  stage.handle({
    at: () => [KNOB[0], Y(hot)], way: 'upright', to: (x, y) => setHot((ZERO - y) / K),
    axes: [{ label: 'Hot temperature', min: 290, max: TOP_K, step: 10, get: () => hot, set: setHot, say: (v) => `${v} kelvin` }],
  });
  stage.handle({
    at: () => [KNOB[1], Y(cold)], way: 'upright', to: (x, y) => setCold((ZERO - y) / K),
    axes: [{ label: 'Cold temperature', min: 200, max: 400, step: 10, get: () => cold, set: setCold, say: (v) => `${v} kelvin` }],
  });
  stage.choice({ label: 'Which way it runs', options: ['Engine', 'Backward: a fridge'], get: () => Number(backward), set: (i) => { backward = i === 1; } });
  const set = (h, c, b) => () => { [hot, cold, backward] = [h, c, b]; stage.update(); };
  return {
    checks: {
      half: () => !backward && Math.abs(work() - 50) < 0.5,
      sixty: () => !backward && work() >= 59.9,
      fridge: () => backward && cold === 270 && hot === 300,
    },
    solve: { half: set(600, 300, false), sixty: set(750, 300, false), fridge: set(300, 270, true) },
  };
});
