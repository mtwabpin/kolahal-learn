// Ohm's law as a landscape: height is voltage. The battery lifts the charges, and they come down over the resistor, a ramp.
// One ohm is always equally long, so how steep the ramp is, volts per ohm, is the current.
visual('physics-voltage-ramp', (stage) => {
  const BATTERY = 40, START = 112, END = 344, FLOOR = 216, BACK = 264, OHM = 18, VOLT = 13, MOST = 12;
  let volts = 4, ohms = 8, moved = 0;
  const current = () => volts / ohms;
  const top = () => FLOOR - volts * VOLT, foot = () => START + ohms * OHM;

  const svg = stage.svg(360, 280, 'A battery lifts charges to a height, and they come down over a ramp, the resistor');
  const under = svg.add('path', { class: 'a area plain' });
  const wire = svg.add('path', { class: 'f heavy' }), ramp = svg.add('path', { class: 'b', style: 'stroke-width:9' });
  const dots = Array.from({ length: 24 }, () => svg.add('circle', { r: 5, class: 'c dot' }));
  const battery = [svg.add('rect', { x: BATTERY - 14, width: 28, rx: 5, style: 'fill:var(--card);stroke:none' }), svg.add('rect', { x: BATTERY - 14, width: 28, rx: 5, class: 'f area bold' })];
  const plus = svg.add('text', { x: BATTERY - 20, class: 'strong end' }, '+');
  svg.add('text', { x: BATTERY - 20, y: FLOOR + 2, class: 'strong end' }, '−');
  const high = svg.add('text', { x: 76, class: 'a strong middle' }), flow = svg.add('text', { class: 'c strong' });
  const long = svg.add('text', { y: FLOOR + 27, class: 'b strong middle' });
  const grips = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  // The way of a charge. Each part has its share of the time around, so that everywhere as many pass in a second.
  const parts = () => [
    [[BATTERY, FLOOR], [BATTERY, top()], 40], [[BATTERY, top()], [START, top()], START - BATTERY], [[START, top()], [foot(), FLOOR], foot() - START],
    [[foot(), FLOOR], [END, FLOOR], END - foot()], [[END, FLOOR], [END, BACK], BACK - FLOOR], [[END, BACK], [BATTERY, BACK], END - BATTERY], [[BATTERY, BACK], [BATTERY, FLOOR], BACK - FLOOR],
  ];
  const ROUND = 40 + 2 * (END - BATTERY) + 2 * (BACK - FLOOR);

  function draw() {
    const y = top(), x = foot();
    svg.set(under, { d: `M${START} ${y}L${x} ${FLOOR}H${START}Z` });
    svg.set(wire, { d: `M${BATTERY} ${y}H${START}M${x} ${FLOOR}H${END}V${BACK}H${BATTERY}V${FLOOR}` });
    svg.set(ramp, { d: `M${START} ${y}L${x} ${FLOOR}` });
    for (const b of battery) svg.set(b, { y, height: FLOOR - y });
    const way = parts();
    dots.forEach((dot, i) => {
      let s = (moved + i * ROUND / dots.length) % ROUND, k = 0;
      while (k < way.length - 1 && s > way[k][2]) s -= way[k++][2];
      const [a, b, share] = way[k], t = share ? s / share : 0;
      svg.set(dot, { cx: a[0] + (b[0] - a[0]) * t, cy: a[1] + (b[1] - a[1]) * t });
    });
    svg.set(plus, { y: Math.min(y + 9, FLOOR - 14) });
    svg.set(high, { y: y - 22 }, `${volts} V`);
    svg.set(long, { x: (START + x) / 2 }, `${ohms} Ω`);
    svg.set(flow, { x: (START + x) / 2 + 14, y: (y + FLOOR) / 2 - 10 }, `${exact(current()) ? '' : '≈ '}${say(current())} A`);
    for (const g of grips[0]) svg.set(g, { cx: 76, cy: y });
    for (const g of grips[1]) svg.set(g, { cx: x, cy: FLOOR });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Voltage] ${volts} V | [b:Resistance] ${ohms} Ω | [c:Current] ${is(current())} A`);
  const setVolts = (v) => { volts = limit(Math.round(v), 1, MOST); }, setOhms = (v) => { ohms = limit(Math.round(v), 1, MOST); };
  stage.handle({ at: () => [76, top()], way: 'upright', to: (x, y) => setVolts((FLOOR - y) / VOLT), axes: [{ label: 'Voltage', min: 1, max: MOST, step: 1, get: () => volts, set: setVolts, say: (v) => `${v} volts` }] });
  stage.handle({ at: () => [foot(), FLOOR], way: 'sideways', to: (x) => setOhms((x - START) / OHM), axes: [{ label: 'Resistance', min: 1, max: MOST, step: 1, get: () => ohms, set: setOhms, say: (v) => `${v} ohms` }] });
  stage.motion((s) => { moved += s * 16 * current(); draw(); }, { held: false });
  const set = (v, r) => () => { [volts, ohms] = [v, r]; stage.update(); };
  return {
    checks: { double: () => volts === 8 && ohms === 8, short: () => volts === 8 && ohms === 2, three: () => volts === 12 && ohms === 4 },
    solve: { double: set(8, 8), short: set(8, 2), three: set(12, 4) },
  };
});
