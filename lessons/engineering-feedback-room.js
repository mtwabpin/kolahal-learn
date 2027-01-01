// A heater that gives heat in proportion to the degrees that are missing. Where its line meets the line of what the room loses, the room stays.
visual('engineering-feedback-room', (stage) => {
  const LOSS = 0.1, MOST = 4; // kW lost for each degree between room and outside, and the largest heat of the heater in kW
  let out = 2, want = 22, gain = 0.4, sliding = false;
  /** What the heater gives at a room temperature v. */
  const heat = (v) => limit(gain * (want - v), 0, MOST);
  /** Where heater and loss are equal: from heat(v) = LOSS (v - out), or at the heater's limit. */
  const room = () => Math.min((gain * want + LOSS * out) / (gain + LOSS), out + MOST / LOSS);

  const W = 360, H = 330, svg = stage.svg(W, H, 'A house with a heater, and below it two lines over the temperature of the room: what the heater gives and what the house loses');
  const plot = stage.plot({ svg, x: [-12, 34], y: [0, 4.5], box: [30, 128, 350, 296], xStep: 10, yStep: 1, numbers: false });
  for (const v of [1, 2, 3, 4]) svg.add('text', { x: 24, y: plot.Y(v) + 4, class: 'end' }, v);
  for (const v of [-10, 0, 10, 20, 30]) svg.add('text', { x: plot.X(v), y: 327, class: 'middle' }, `${say(v)}°`);
  svg.add('text', { x: 24, y: 128, class: 'end' }, 'kW');
  const lossLine = plot.points([], 'a bold'), heatLine = plot.points([], 'c bold');
  const drop = plot.inside.add('path', { class: 'e dashed' }), missing = svg.add('path', { class: 'b', style: 'stroke-width:7;stroke-linecap:butt' });
  const dot = svg.add('circle', { r: 6, class: 'e dot' });
  const grips = ['a', 'c'].map((c) => [svg.add('circle', { cy: plot.Y(0), r: 14, class: `${c} halo` }), svg.add('circle', { cy: plot.Y(0), r: 8, class: `${c} grip` })]);
  // The house. Its heater glows with what it gives, and the arrow through the wall is what goes out.
  svg.add('path', { d: 'M128 52L190 12L252 52M140 46V106H240V46', class: 'f heavy' });
  const inside = svg.add('text', { x: 197, y: 60, class: 'e middle strong' }), outside = svg.add('text', { x: 60, y: 60, class: 'a middle strong' });
  svg.add('text', { x: 60, y: 42, class: 'middle' }, 'outside');
  const glow = [0, 1, 2, 3, 4].map((k) => svg.add('path', { d: `M${154 + k * 9} 76V99`, class: 'c heavy' }));
  const away = svg.arrow('a'), lost = svg.add('text', { x: 262, y: 74, class: 'a' });

  function draw() {
    const v = room(), q = heat(v);
    lossLine.redo([[out, 0], [34, LOSS * (34 - out)]]);
    heatLine.redo([[-12, heat(-12)], [want - MOST / gain, MOST], [want, 0], [34, 0]].filter(([x], k) => k !== 1 || x > -12));
    svg.set(drop, { d: `M${plot.X(v)} ${plot.Y(q)}V${plot.Y(0)}` });
    svg.set(missing, { d: `M${plot.X(v)} ${plot.Y(0)}H${plot.X(want)}` });
    svg.set(dot, { cx: plot.X(v), cy: plot.Y(q) });
    [out, want].forEach((x, i) => { for (const e of grips[i]) svg.set(e, { cx: plot.X(x) }); });
    svg.set(inside, {}, `${say(v, 1)} °C`);
    svg.set(outside, {}, `${say(out, 0)} °C`);
    for (const g of glow) svg.set(g, { style: `stroke-opacity:${round(0.15 + 0.85 * q / MOST)}` });
    svg.set(away.line, { style: `stroke-width:${round(2 + q * 2.2)};stroke-linecap:butt` });
    away.to(244, 88, 268 + q * 12, 88, 9 + q * 3);
    svg.set(lost, {}, `${say(q, 1)} kW lost`);
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:wanted] ${say(want, 1)} °C | [e:room] ${is(room(), 1).replace('= ', '')} °C | [b:missing] ${say(want - room(), 1)}°`);
  const setOut = (v) => { out = limit(Math.round(v), -10, 10); }, setWant = (v) => { want = limit(snap(v, 0.5), 19, 32); };
  stage.handle({ at: () => [plot.X(out), plot.Y(0)], way: 'sideways', to: (x) => setOut(plot.xAt(x)), axes: [{ label: 'Temperature outside', min: -10, max: 10, step: 1, get: () => out, set: setOut, say: (v) => `${say(v)} degrees` }] });
  stage.handle({ at: () => [plot.X(want), plot.Y(0)], way: 'sideways', to: (x) => setWant(plot.xAt(x)), axes: [{ label: 'Wanted temperature', min: 19, max: 32, step: 0.5, get: () => want, set: setWant, say: (v) => `${say(v)} degrees` }] });
  stage.slider({ label: 'Gain, kW for each degree missing', color: 'c', min: 0.1, max: 3, step: 0.1, get: () => gain, set: (v) => { gain = v; }, say: (v) => say(v, 1) });
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  const still = () => !stage.held && !sliding, at = (a, b) => Math.abs(a - b) < 0.01;
  const solve = (o, w, g) => () => { [out, want, gain] = [o, w, g]; stage.update(); };
  return {
    checks: {
      cold: () => still() && out === -8 && at(gain, 0.4) && want === 22,
      strong: () => still() && out === -8 && want === 22 && want - room() < 1.55,
      shift: () => still() && out === -8 && at(gain, 0.4) && Math.abs(room() - 22) < 0.3,
    },
    solve: { cold: solve(-8, 22, 0.4), strong: solve(-8, 22, 2), shift: solve(-8, 29.5, 0.4) },
  };
});
