// An operational amplifier with two resistors. Under the circuit the voltages are heights, and as the same current flows through both resistors,
// the three points always lie on one straight line: a lever that turns where the two inputs are held equal.
visual('engineering-supply-opamp', (stage) => {
  const RAIL = 12, R1 = 10;
  let plus = 0, vin = 1, r2 = 20; // plus: the input goes to the + side. Resistances in kΩ
  const ideal = () => (plus ? vin * (1 + r2 / R1) : -vin * r2 / R1), out = () => limit(ideal(), -RAIL, RAIL), clipped = () => Math.abs(ideal()) > RAIL + 1e-9;
  const left = () => (plus ? 0 : vin), joint = () => left() + (out() - left()) * R1 / (R1 + r2), goal = () => (plus ? vin : 0);

  const W = 360, H = 322, KILO = 4.5, X0 = 40, J = X0 + R1 * KILO, ROW = 32, ZERO = 222, UNIT = 7.4;
  const Y = (v) => ZERO - v * UNIT, end = () => J + r2 * KILO;
  const svg = stage.svg(W, H, 'A circuit with two resistors and an amplifier, and under it the voltages at three places as heights');
  for (const v of [-RAIL, RAIL]) {
    svg.add('path', { d: `M14 ${Y(v)}H346`, class: 'f dashed' });
    svg.add('text', { x: v > 0 ? 356 : 8, y: Y(v) - 6, class: v > 0 ? 'end' : '' }, `supply ${v > 0 ? '+12' : '−12'} V`);
  }
  svg.add('path', { d: `M14 ${ZERO}H346`, class: 'axis' });
  svg.add('text', { x: 356, y: ZERO + 16, class: 'end' }, '0 V');
  const drops = svg.add('path', { class: 'f dashed', style: 'stroke-opacity:.7' });
  const wires = svg.add('path', { class: 'f bold' }), ground = svg.add('path', { class: 'f bold' });
  const boxes = [0, 1].map(() => svg.add('rect', { y: ROW - 8, height: 16, rx: 2, class: 'f bold', style: 'fill:var(--card)' }));
  svg.add('text', { x: (X0 + J) / 2, y: 15, class: 'middle' }, '10 kΩ');
  const size = svg.add('text', { y: 15, class: 'middle strong' });
  svg.add('path', { d: `M${J + 24} 48V104L${J + 72} 76Z`, class: 'e bold', style: 'fill:var(--card)' });
  svg.add('text', { x: J + 29, y: 69, class: 'e strong' }, '−');
  svg.add('text', { x: J + 29, y: 94, class: 'e strong' }, '+');
  const dots = [X0, J, 0].map((x) => svg.add('circle', { cx: x, r: 4, class: 'f solid' }));
  const lever = svg.add('path', { class: 'f heavy' });
  const pins = ['a', 'e', 'd'].map((c) => svg.add('circle', { r: 6, class: `${c} dot` }));
  const aim = svg.add('path', { class: 'e bold' });
  const texts = ['a', 'd'].map((c) => svg.add('text', { class: `${c} strong` })), input = svg.add('text', { class: 'a strong' });
  const grips = ['a', 'f'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const grip = () => [plus ? J : X0, Y(vin)];

  stage.drawn(() => {
    const E = end(), v = [left(), joint(), out()], xs = [X0, J, E];
    svg.set(boxes[0], { x: X0 + 6, width: R1 * KILO - 12 });
    svg.set(boxes[1], { x: J + 10, width: r2 * KILO - 26 });
    svg.set(size, { x: (J + E) / 2 }, `${r2} kΩ`);
    svg.set(wires, { d: `M${X0} ${ROW}H${E}V76H${J + 72}M${J} ${ROW}V64H${J + 24}M${J + 24} 89H${plus ? X0 : J}${plus ? '' : 'V98'}` });
    // Ground: where a wire is held at 0 V.
    const [gx, gy] = plus ? [X0, ROW] : [J, 98];
    svg.set(ground, { d: `M${gx} ${gy}v10M${gx - 9} ${gy + 10}h18M${gx - 5} ${gy + 15}h10M${gx - 2} ${gy + 20}h4` });
    svg.set(input, { x: plus ? X0 - 6 : X0 - 8, y: plus ? 94 : ROW + 5, class: 'a strong end' }, 'in');
    dots.forEach((d, i) => svg.set(d, { cx: i === 0 ? X0 : xs[i], cy: i === 0 ? (plus ? 89 : ROW) : ROW, class: `${['a', 'e', 'd'][i]} solid` }));
    svg.set(drops, { d: xs.map((x, i) => `M${x} ${i === 2 ? 80 : i ? 112 : plus ? 60 : 44}V${round(Y(v[i]), 1)}`).slice(0).join('') });
    svg.set(lever, { d: `M${xs.map((x, i) => `${x} ${round(Y(v[i]), 1)}`).join('L')}` });
    pins.forEach((p, i) => { svg.set(p, { cx: xs[i], cy: Y(v[i]) }); });
    svg.show(pins[0], plus === 1);
    svg.set(pins[0], { class: 'f dot' });
    // The place where the lever should be held, which it leaves when the supply is used up.
    svg.set(aim, { d: clipped() ? `M${J - 9} ${Y(goal()) - 6}l18 12m0 -12l-18 12` : '' });
    const [gxx, gyy] = grip();
    grips[0].forEach((g) => svg.set(g, { cx: gxx, cy: gyy }));
    grips[1].forEach((g) => svg.set(g, { cx: E, cy: ROW }));
    const up = v[2] >= v[0];
    svg.set(texts[0], { x: gxx - (plus ? 12 : 0), y: gyy + (plus || !up ? -18 : 28), class: `a strong ${plus ? 'end' : 'middle'}` }, `${say(vin)} V`);
    svg.set(texts[1], { x: E - 4, y: Y(v[2]) + (Math.abs(v[2]) > (r2 > 20 ? 8 : 11) ? (v[2] > 0 ? 24 : -14) : up ? -12 : 23), class: 'd strong middle' }, `${say(v[2], 1)} V`);
  });
  stage.numbers(() => `[a:In] ${say(vin)} V | [d:out] ${say(out(), 1)} V | [e:− input] ${say(joint(), 1)} V${clipped() ? ', **not equal**' : ''}`);
  const set = (v) => { vin = limit(snap(v, 0.5), -5, 5); }, kilo = (v) => { r2 = limit(snap(v, 10), 20, 50); };
  stage.handle({ at: grip, to: (x, y) => set((ZERO - y) / UNIT), way: 'upright', axes: [{ label: 'Voltage at the input', min: -5, max: 5, step: 0.5, get: () => vin, set, say: (v) => `${say(v)} V` }] });
  stage.handle({ at: () => [end(), ROW], to: (x) => kilo((x - J) / KILO), way: 'sideways', axes: [{ label: 'The second resistor', min: 20, max: 50, step: 10, get: () => r2, set: kilo, say: (v) => `${v} kΩ` }] });
  stage.choice({ label: 'Where the input goes', options: ['In at −', 'In at +'], get: () => plus, set: (i) => { plus = i; } });
  const solve = (p, v, r) => () => { [plus, vin, r2] = [p, v, r]; stage.update(); }, has = (p, v, r) => () => !stage.held && plus === p && vin === v && r2 === r;
  return {
    checks: { minus: has(0, 2, 50), clip: () => !stage.held && clipped(), plus: has(1, 3, 20) },
    solve: { minus: solve(0, 2, 50), clip: solve(0, 4, 50), plus: solve(1, 3, 20) },
  };
});
