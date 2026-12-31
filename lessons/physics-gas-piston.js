// A gas in a cylinder: a finger pushes the piston, and moves the temperature on a graph of the pressure. All its lines meet at −273 °C.
visual('physics-gas-piston', (stage) => {
  const MOST = 600, COUNT = 26;
  let volume = 2, kelvin = 300;
  /** In kPa, with the volume in liters. The amount of gas is such that 2 L at 300 K have 100 kPa. */
  const pressure = (v = volume, t = kelvin) => 100 * (2 / v) * (t / 300);
  // Places from 0 to 1, so that they stay inside when the piston moves.
  const gas = Array.from({ length: COUNT }, (_, i) => ({ x: (i * 0.7549 + 0.1) % 1, y: (i * 0.5698 + 0.2) % 1, a: i * 2.4 + 0.5 }));

  const W = 360, H = 316, L = 12, TOP = 14, BOTTOM = 96, LITER = 88, P = (v) => L + v * LITER;
  const GL = 44, GR = 344, GT = 132, GB = 284, X = (t) => GL + t / MOST * (GR - GL), Y = (p) => GB - p / 400 * (GB - GT);
  const svg = stage.svg(W, H, 'A gas in a cylinder with a piston, and a graph of its pressure for each temperature');
  const inside = svg.add('rect', { x: L, y: TOP, height: BOTTOM - TOP, class: 'a area plain', style: 'fill-opacity:.12' });
  const dots = gas.map(() => svg.add('circle', { r: 4, class: 'a solid plain' }));
  svg.add('path', { d: `M${P(3) + 6} ${TOP}H${L}V${BOTTOM}H${P(3) + 6}`, class: 'bold' });
  const piston = svg.add('rect', { y: TOP + 2, width: 10, height: BOTTOM - TOP - 4, rx: 3, class: 'b solid' }), rod = svg.add('path', { class: 'b heavy' });
  const knob = svg.add('circle', { cy: 55, r: 8, class: 'b grip' }), knobHalo = svg.add('circle', { cy: 55, r: 14, class: 'b halo' });
  for (const p of [100, 200, 300, 400]) {
    svg.add('line', { x1: GL, x2: GR, y1: Y(p), y2: Y(p), class: 'grid' });
    svg.add('text', { x: GL - 6, y: Y(p) + 4, class: 'end' }, p);
  }
  svg.add('path', { d: `M${GL} ${GT - 4}V${GB}H${GR}`, class: 'axis' });
  svg.add('text', { x: GL + 7, y: GT + 5 }, 'pressure, kPa');
  for (const c of [-273, 0, 200]) {
    svg.add('line', { x1: X(c + 273), x2: X(c + 273), y1: GB, y2: GB + 5, class: 'axis' });
    svg.add('text', { x: X(c + 273), y: GB + 19, class: 'middle' }, c === 200 ? '200 °C' : say(c));
  }
  const first = svg.add('path', { d: `M${X(0)} ${Y(0)}L${X(MOST)} ${Y(pressure(2, MOST))}`, class: 'f dashed' });
  const line = svg.add('path', { class: 'b bold' }), drop = svg.add('path', { class: 'c dashed' });
  const spot = svg.add('circle', { r: 8, class: 'c grip' }), spotHalo = svg.add('circle', { r: 14, class: 'c halo' });
  function draw() {
    const wide = volume * LITER, at = P(volume);
    svg.set(inside, { width: wide });
    gas.forEach((g, i) => svg.set(dots[i], { cx: L + 6 + g.x * (wide - 12), cy: TOP + 7 + g.y * (BOTTOM - TOP - 14) }));
    svg.set(piston, { x: at });
    svg.set(rod, { d: `M${at + 10} 55H${at + 36}` });
    for (const e of [knob, knobHalo]) svg.set(e, { cx: at + 44 });
    svg.set(line, { d: `M${X(0)} ${Y(0)}L${X(MOST)} ${Y(pressure(volume, MOST))}` });
    svg.show(first, volume !== 2);
    const x = X(kelvin), y = Y(pressure());
    svg.set(drop, { d: `M${x} ${y}V${GB}` });
    for (const e of [spot, spotHalo]) svg.set(e, { cx: x, cy: y });
  }
  const motion = stage.motion((s) => {
    // Their speed grows with the square root of the temperature above −273 °C.
    const go = s * 95 * Math.sqrt(kelvin / 300);
    for (const g of gas) {
      g.x += Math.cos(g.a) * go / (volume * LITER - 12);
      g.y += Math.sin(g.a) * go / (BOTTOM - TOP - 14);
      if ((g.x < 0 && Math.cos(g.a) < 0) || (g.x > 1 && Math.cos(g.a) > 0)) g.a = Math.PI - g.a;
      if ((g.y < 0 && Math.sin(g.a) < 0) || (g.y > 1 && Math.sin(g.a) > 0)) g.a = -g.a;
      g.x = limit(g.x, 0, 1);
      g.y = limit(g.y, 0, 1);
    }
    draw();
  }, { held: false });
  void motion;
  stage.drawn(draw);
  stage.numbers(() => `[b:V] = ${say(volume)} L | [c:T] = ${kelvin} K (${say(kelvin - 273)} °C) | [a:p] ${is(pressure(), 0)} kPa`);
  const push = (v) => { volume = snap(limit(v, 1, 3), 0.1); }, warm = (t) => { kelvin = t < 6 ? 0 : limit(snap(t, 10), 0, MOST); };
  stage.handle({
    at: () => [P(volume) + 44, 55], way: 'sideways', to: (x) => push((x - 44 - L) / LITER),
    axes: [{ label: 'Volume', min: 1, max: 3, step: 0.1, get: () => volume, set: push, say: (v) => `${say(v)} liters` }],
  });
  stage.handle({
    at: () => [X(kelvin), Y(pressure())], to: (x) => warm((x - GL) / (GR - GL) * MOST),
    axes: [{ label: 'Temperature', min: 0, max: MOST, step: 10, get: () => kelvin, set: warm, say: (t) => `${t} kelvin` }],
  });
  const set = (v, t) => () => { [volume, kelvin] = [v, t]; stage.update(); };
  return {
    checks: {
      half: () => volume === 1 && kelvin === 300,
      cool: () => volume === 1 && kelvin === 150,
      zero: () => kelvin === 0,
    },
    solve: { half: set(1, 300), cool: set(1, 150), zero: set(1, 0) },
  };
});
