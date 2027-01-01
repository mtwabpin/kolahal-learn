// A tank that fills or drains steadily, on a line of time that goes back before now. Its level against now is minutes times liters a minute, with all signs.
visual('math-below-zero-tank', (stage) => {
  const CX = 166, MIN = 42, ZERO = 130, LITER = 9, HALF = 17, TOP = ZERO - 10 * LITER, FLOOR = ZERO + 10 * LITER, LINE = 250, FAR = 3;
  let rate = -2, time = 0;
  const change = (t = time) => rate * t, signed = (v) => (v > 0 ? `+${say(v)}` : say(v));
  const setTime = (v) => { time = limit(Math.round(v * 2) / 2, -FAR, FAR) + 0; };
  const X = (t) => CX + t * MIN, Y = (l) => ZERO - l * LITER;

  const svg = stage.svg(360, 300, 'A water tank on a line of time from 3 minutes ago to 3 minutes from now, with the level it has now as a dashed line');
  svg.add('line', { x1: X(-FAR) - 20, x2: X(FAR) + 24, y1: LINE, y2: LINE, class: 'axis' });
  for (let t = -FAR; t <= FAR; t++) {
    svg.add('line', { x1: X(t), x2: X(t), y1: LINE - 4, y2: LINE + 4, class: 'axis' });
    svg.add('text', { x: X(t), y: LINE + 29, class: `middle ${t ? '' : 'strong'}` }, t ? signed(t) : 'now');
  }
  svg.add('text', { x: 352, y: LINE + 29, class: 'end' }, 'min');
  svg.add('line', { x1: X(-FAR) - 20, x2: X(FAR) + 24, y1: ZERO, y2: ZERO, class: 'f dashed' });
  svg.add('text', { x: 336, y: ZERO - 5, class: 'middle' }, 'level');
  svg.add('text', { x: 336, y: ZERO + 12, class: 'middle' }, 'now');
  const way = svg.add('path', { class: 'f' }), marks = svg.group(), tank = svg.group();
  tank.add('rect', { x: -HALF, y: TOP, width: 2 * HALF, height: FLOOR - TOP, rx: 3, class: 'plain', style: 'fill:var(--card)' });
  const water = tank.add('rect', { x: -HALF, width: 2 * HALF, class: 'a area plain' }), top = tank.add('line', { x1: -HALF, x2: HALF, class: 'a heavy' });
  tank.add('path', { d: `M${-HALF} ${TOP}V${FLOOR}H${HALF}V${TOP}`, class: 'bold' });
  tank.add('line', { x1: -HALF, x2: HALF, y1: ZERO, y2: ZERO, class: 'f dashed' });
  const stream = tank.add('path', { class: 'a', style: 'stroke-linecap:round' }), pipe = tank.add('path', { class: 'bold' });
  const words = tank.add('text', { y: TOP - 14, class: 'a strong middle' });
  tank.add('circle', { cy: LINE, r: 14, class: 'e halo' });
  tank.add('circle', { cy: LINE, r: 8, class: 'e grip' });
  stage.drawn(() => {
    svg.set(tank.root, { transform: `translate(${X(time)} 0)` });
    svg.set(water, { y: Y(change()), height: FLOOR - Y(change()) });
    svg.set(top, { y1: Y(change()), y2: Y(change()) });
    svg.set(words, null, `${signed(change())} L`);
    svg.set(way, { d: `M${X(-FAR)} ${Y(change(-FAR))}L${X(FAR)} ${Y(change(FAR))}` });
    // The level at each other minute: equal steps, on both sides of now.
    marks.clear();
    for (let t = -FAR; t <= FAR; t++) {
      if (Math.abs(t - time) < 0.9) continue;
      marks.add('circle', { cx: X(t), cy: Y(change(t)), r: 4, class: 'a dot' });
      if (t) marks.add('text', { x: X(t), y: Y(change(t)) + (change(t) < 0 || (!rate && t) ? 20 : -10), class: 'middle' }, signed(change(t)));
    }
    svg.show(stream, rate !== 0);
    svg.show(pipe, rate !== 0);
    svg.set(stream, { d: rate > 0 ? `M0 ${TOP - 2}V${Y(change()) - 2}` : `M${HALF + 8} ${FLOOR - 4}V${FLOOR + 13}`, 'stroke-width': null, style: `stroke-width:${Math.abs(rate) * 1.5 + 1};stroke-linecap:round` });
    svg.set(pipe, { d: rate > 0 ? `M-6 ${TOP - 5}h12` : `M${HALF} ${FLOOR - 7}h11` });
  });
  stage.numbers(() => `[e:${time < 0 ? `(${say(time)} min)` : `${say(time)} min`}] · ${rate < 0 ? `[b:(${say(rate)} L/min)]` : `[b:${say(rate)} L/min]`} = **[a:${signed(change())} L]**`);
  stage.handle({ at: () => [X(time), LINE], to: (x) => setTime((x - CX) / MIN), way: 'sideways',
    axes: [{ label: 'The time, in minutes from now', min: -FAR, max: FAR, step: 0.5, get: () => time, set: setTime, say: (v) => (v < 0 ? `${say(-v)} minutes ago` : v ? `in ${say(v)} minutes` : 'now') }] });
  stage.stepper({ label: 'Liters a minute', color: 'b', min: -3, max: 3, get: () => rate, set: (v) => { rate = v; }, say: signed });
  const set = (r, t) => () => { [rate, time] = [r, t]; stage.update(); };
  return {
    checks: { later: () => !stage.held && rate === -2 && time === 3, ago: () => !stage.held && rate === -2 && time === -3, fills: () => !stage.held && rate === 2 && time === -3 },
    solve: { later: set(-2, 3), ago: set(-2, -3), fills: set(2, -3) },
  };
});
