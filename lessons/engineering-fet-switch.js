// A heater on 12 V, and a transistor below it as its switch. A finger pulls the voltage of the gate up. The rectangle is the power: 12 V high, as wide as the current, and shared between both.
visual('engineering-fet-switch', (stage) => {
  const SUPPLY = 12, R = 6, K = 4, KINDS = [3, 1.5]; // V, ohms, A/V², and the thresholds of the two transistors
  let gate = 0, kind = 0;
  const law = (o, v) => (o <= 0 ? 0 : v < o ? K * (o * v - v * v / 2) : K / 2 * o * o);
  /** The voltage over the transistor at which it lets through what the heater takes. */
  function share(g = gate, t = KINDS[kind]) {
    const o = g - t;
    if (o <= 0) return [SUPPLY, 0];
    const flat = SUPPLY - R * law(o, SUPPLY);
    // In the triode region: K R v²/2 − (K R o + 1) v + SUPPLY = 0, and the smaller solution.
    const a = K * R / 2, b = K * R * o + 1, v = flat >= o ? flat : (b - Math.sqrt(b * b - 4 * a * SUPPLY)) / (2 * a);
    return [v, (SUPPLY - v) / R];
  }
  const heater = () => { const [, i] = share(); return i * i * R; }, lost = () => { const [v, i] = share(); return v * i; };

  const W = 360, H = 306, svg = stage.svg(W, H, 'A heater and a transistor in series on 12 volts, and the power of both as two areas');
  const Y = (v) => 276 - v * 23;
  svg.add('path', { d: `M34 ${Y(0)}V${Y(10)}`, class: 'axis' });
  for (const v of [0, 5, 10]) { svg.add('path', { d: `M28 ${Y(v)}H34`, class: 'axis' }); svg.add('text', { x: 24, y: Y(v) + 5, class: 'end' }, v); }
  const mark = svg.add('path', { class: 'b dashed bold' });
  const wire = svg.add('path', { class: 'b bold', style: 'fill:none' });
  // The circuit: 12 V, heater, transistor, ground.
  svg.add('path', { d: 'M112 26V58M112 116V166M112 222V262M98 262H126M104 268H120M109 274H115', class: 'f bold', style: 'fill:none' });
  svg.add('text', { x: 112, y: 18, class: 'middle strong' }, '12 V');
  const glow = svg.add('rect', { x: 92, y: 58, width: 40, height: 58, rx: 6, class: 'd solid plain' });
  svg.add('rect', { x: 92, y: 58, width: 40, height: 58, rx: 6, class: 'd bold', style: 'fill:none' });
  svg.add('path', { d: 'M112 58l-10 6l20 9l-20 9l20 9l-20 9l20 9l-10 7', class: 'd bold', style: 'fill:none' });
  svg.add('text', { x: 138, y: 92, class: 'd' }, '6 Ω');
  const hot = svg.add('circle', { cx: 106, cy: 194, r: 29, class: 'c solid plain' });
  svg.add('circle', { cx: 106, cy: 194, r: 29, class: 'c bold', style: 'fill:none' });
  svg.add('path', { d: 'M88 178V210M95 174V184M95 189V199M95 204V214M112 166V179H95M112 222V209H95M112 209V194H95', class: 'f bold', style: 'fill:none' });
  svg.add('path', { d: 'M96 194l8 -4v8Z', class: 'f solid' });
  const flow = svg.arrow('e heavy');
  // The power.
  const X0 = 186, UNIT = 78, LOW = 262, V = (v) => LOW - v * 19.5;
  svg.add('path', { d: `M${X0} ${V(12)}V${LOW}H${X0 + 2.1 * UNIT}`, class: 'axis', style: 'fill:none' });
  for (const v of [6, 12]) svg.add('text', { x: X0 - 5, y: V(v) + 5, class: 'end' }, v);
  for (const i of [1, 2]) { svg.add('path', { d: `M${X0 + i * UNIT} ${LOW}v5`, class: 'axis' }); svg.add('text', { x: X0 + i * UNIT, y: LOW + 20, class: 'middle' }, `${i} A`); }
  const up = svg.add('rect', { x: X0, class: 'd area' }), down = svg.add('rect', { x: X0, class: 'c area' });
  svg.add('path', { d: `M${X0} ${V(12)}L${X0 + 2 * UNIT} ${LOW}`, class: 'f dashed' });
  const dot = svg.add('circle', { r: 5, class: 'e dot' });
  svg.add('text', { x: X0 - 2, y: 18 }, 'voltage × current');
  const halo = svg.add('circle', { cx: 34, r: 14, class: 'b halo' }), grip = svg.add('circle', { cx: 34, r: 8, class: 'b grip' });
  stage.drawn(() => {
    const [v, i] = share(), w = i * UNIT;
    svg.set(mark, { d: `M26 ${Y(KINDS[kind])}H50` });
    svg.set(wire, { d: `M34 ${Y(gate)}H62V194H88` });
    for (const e of [halo, grip]) svg.set(e, { cy: Y(gate) });
    svg.set(glow, { style: `fill-opacity:${round(heater() / 24 * 0.6, 3)}` });
    svg.set(hot, { style: `fill-opacity:${round(Math.min(1, lost() / 6) * 0.65, 3)}` });
    flow.to(112, 141 - i * 9, 112, 141 + i * 9);
    svg.set(up, { y: V(12), width: w, height: V(v) - V(12) });
    svg.set(down, { y: V(v), width: w, height: LOW - V(v) });
    svg.set(dot, { cx: X0 + w, cy: V(v) });
  });
  const watt = (p) => (p === 0 ? '0' : p < 1 ? `≈ ${p.toFixed(2)}` : `≈ ${p.toFixed(1)}`);
  stage.numbers(() => `[b:gate] ${say(gate, 1)} V | [d:heater] ${watt(heater())} W | [c:transistor] ${watt(lost())} W`);
  const set = (v) => { gate = limit(snap(v, 0.1), 0, 10); };
  stage.handle({ at: () => [34, Y(gate)], to: (x, y) => set((276 - y) / 23), way: 'upright', axes: [{ label: 'Voltage of the gate', min: 0, max: 10, step: 0.1, get: () => gate, set, say: (v) => `${say(v, 1)} V` }] });
  stage.choice({ label: 'Which transistor', options: ['Threshold 3 V', 'Threshold 1.5 V'], get: () => kind, set: (i) => { kind = i; } });
  const solve = (g, k) => () => { [gate, kind] = [g, k]; stage.update(); };
  return {
    checks: { on: () => !stage.held && gate > 9.99, hot: () => !stage.held && lost() > 5.4, low: () => !stage.held && gate < 3.31 && heater() > 20 },
    solve: { on: solve(10, 0), hot: solve(3.7, 0), low: solve(3.3, 1) },
  };
});
