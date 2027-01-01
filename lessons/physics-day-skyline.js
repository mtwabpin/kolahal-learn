// What a day costs: power over 24 hours as a skyline. Its area is the energy, and the energy is what is paid for.
visual('physics-day-skyline', (stage) => {
  const CENTS = 30, OVEN = { from: 18, hours: 1.2, kw: 2 }, START = 6;
  let hours = 4, kw = 2, always = 50; // the heater, and what is always on in watts
  const cost = () => { const a = 24 * always / 1000 * CENTS, b = OVEN.hours * OVEN.kw * CENTS, c = hours * kw * CENTS; return { a, b, c, all: a + b + c }; };

  const svg = stage.svg(360, 292, 'The power a home takes over a day, as blocks over 24 hours, and a bar of what each costs');
  const plot = stage.plot({ svg, x: [0, 24], y: [0, 2.5], box: [30, 18, 348, 196], xStep: 6, yStep: 1, xSay: (v) => (v === 24 ? '24 h' : say(v)), yName: 'kW' });
  const { X, Y } = plot, strip = plot.inside.add('rect', { class: 'd area bold' }), oven = plot.inside.add('rect', { class: 'b area bold' }), heater = plot.inside.add('rect', { class: 'c area bold' });
  const names = [['c', 'heater'], ['b', 'oven'], ['d', 'always on']].map(([c, t]) => svg.add('text', { class: `${c} strong middle` }, t));
  const grip = [svg.add('circle', { r: 14, class: 'c halo' }), svg.add('circle', { r: 8, class: 'c grip' })];
  svg.add('text', { x: 12, y: 236, class: 'strong' }, 'What the day costs');
  const all = svg.add('text', { x: 348, y: 236, class: 'strong end' });
  const bars = ['c', 'b', 'd'].map((c) => svg.add('rect', { y: 246, height: 20, rx: 3, class: `${c} area bold` }));
  svg.add('text', { x: 12, y: 286 }, `1 kWh costs ${CENTS} cents here`);

  function draw() {
    const low = always / 1000, { a, b, c, all: sum } = cost(), right = X(START + hours), top = Y(low + kw);
    svg.set(strip, { x: X(0), y: Y(low), width: X(24) - X(0), height: Y(0) - Y(low) });
    svg.set(oven, { x: X(OVEN.from), y: Y(low + OVEN.kw), width: X(OVEN.hours) - X(0), height: Y(0) - Y(OVEN.kw) });
    svg.set(heater, { x: X(START), y: top, width: right - X(START), height: Y(0) - Y(kw) });
    for (const g of grip) svg.set(g, { cx: right, cy: top });
    svg.set(names[0], { x: Math.max((X(START) + right) / 2, X(START) + 14), y: Y(low + kw / 2) + 5 });
    svg.set(names[1], { x: X(OVEN.from + 3.3), y: Y(low + 1.2) });
    svg.set(names[2], { x: X(3), y: Y(low) - 9 });
    let x = 12;
    [c, b, a].forEach((cents, i) => { const wide = cents * 0.4; svg.set(bars[i], { x, width: Math.max(0, wide - 2) }); x += wide; });
    svg.set(all, {}, `${say(sum, 0)} cents`);
  }
  stage.drawn(draw);
  stage.numbers(() => { const { a, b, c } = cost(); return `[c:Heater] ${say(hours * kw, 2)} kWh, ${say(c, 0)} c | [b:Oven] 2.4 kWh, ${say(b, 0)} c | [d:Always on] ${say(always * 0.024, 2)} kWh, ${say(a, 0)} c`; });
  const setHours = (v) => { hours = snap(limit(v, 0.5, 11), 0.5); }, setKw = (v) => { kw = snap(limit(v, 0.5, 2), 0.5); };
  stage.handle({
    at: () => [X(START + hours), Y(always / 1000 + kw)], to: (x, y) => { setHours(plot.xAt(x) - START); setKw(plot.yAt(y) - always / 1000); },
    axes: [
      { label: 'How long the heater runs', min: 0.5, max: 11, step: 0.5, get: () => hours, set: setHours, say: (v) => `${v} hours` },
      { label: 'The power of the heater', min: 0.5, max: 2, step: 0.5, get: () => kw, set: setKw, say: (v) => `${v} kilowatts` },
    ],
  });
  stage.slider({ label: 'Always on, day and night', color: 'd', min: 0, max: 200, step: 10, get: () => always, set: (v) => { always = v; }, say: (v) => `${v} W` });
  const solve = (h, p, w) => () => { setHours(h); setKw(p); always = w ?? always; stage.update(); };
  return {
    checks: { cheap: () => !stage.held && cost().all <= 180, flat: () => !stage.held && kw === 0.5 && hours === 8, always: () => always === 100 },
    solve: { cheap: solve(1, 2), flat: solve(8, 0.5), always: solve(8, 0.5, 100) },
  };
});
