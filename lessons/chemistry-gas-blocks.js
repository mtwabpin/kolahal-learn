// The gas law as an area: a piston sets the volume, and the rectangle below it, as wide as the volume and as tall as the pressure, is
// always made of one block for each mole. Pushing changes the shape of a block, only warmth changes its size.
visual('chemistry-gas-blocks', (stage) => {
  const R = 8.31, MOST = 400;
  let moles = 1, kelvin = 300, volume = 50;
  /** In kPa, with the volume in liters: a kilopascal times a liter is a joule. */
  const pressure = (v = volume) => moles * R * kelvin / v;
  const smallest = () => Math.ceil(moles * R * kelvin / MOST);
  const push = (v) => { volume = limit(Math.round(v), smallest(), 60); };
  const gas = Array.from({ length: 24 }, (_, i) => ({ x: (i * 0.7549 + 0.1) % 1, y: (i * 0.5698 + 0.2) % 1, a: i * 2.4 + 0.5 }));

  const L = 46, X = (v) => L + v * 4.5, TOP = 10, BOTTOM = 70, GT = 104, GB = 268, Y = (p) => GB - p / MOST * (GB - GT);
  const svg = stage.svg(360, 292, 'A gas under a piston, and below it a rectangle as wide as the volume and as tall as the pressure, made of one block for each mole');
  const inside = svg.add('rect', { x: L, y: TOP, height: BOTTOM - TOP, class: 'd area plain', style: 'fill-opacity:.12' });
  const dots = gas.map(() => svg.add('circle', { r: 4, class: 'd solid plain' }));
  svg.add('path', { d: `M${X(60) + 4} ${TOP}H${L}V${BOTTOM}H${X(60) + 4}`, class: 'bold' });
  const piston = svg.add('rect', { y: TOP + 2, width: 9, height: BOTTOM - TOP - 4, rx: 3, class: 'b solid' });
  for (const p of [100, 200, 300, 400]) {
    svg.add('line', { x1: L, x2: X(60), y1: Y(p), y2: Y(p), class: 'grid' });
    svg.add('text', { x: L - 6, y: Y(p) + 4, class: 'end' }, p);
  }
  const line = svg.add('path', { class: 'f dashed' }), edge = svg.add('path', { class: 'b dashed' });
  const blocks = [0, 1, 2].map(() => ({ box: svg.add('rect', { x: L, class: 'd area', style: 'stroke-width:2' }), name: svg.add('text', { class: 'd middle' }, '1 mol') }));
  svg.add('path', { d: `M${L} ${GT - 4}V${GB}H${X(60) + 4}`, class: 'axis' });
  svg.add('text', { x: L - 6, y: GT - 12 }, 'pressure, kPa');
  for (const v of [0, 20, 40]) svg.add('text', { x: X(v), y: GB + 18, class: 'middle' }, v);
  svg.add('text', { x: X(60) + 4, y: GB + 18, class: 'end' }, '60 liters');
  const knob = svg.add('circle', { cy: 40, r: 8, class: 'b grip' }), halo = svg.add('circle', { cy: 40, r: 14, class: 'b halo' });

  function draw() {
    const wide = X(volume) - L, p = pressure();
    svg.set(inside, { width: wide });
    gas.forEach((g, i) => { svg.show(dots[i], i < moles * 8); svg.set(dots[i], { cx: L + 6 + g.x * (wide - 12), cy: TOP + 7 + g.y * (BOTTOM - TOP - 14) }); });
    svg.set(piston, { x: X(volume) });
    svg.set(edge, { d: `M${X(volume)} ${BOTTOM + 4}V${Y(p)}` });
    for (const e of [knob, halo]) svg.set(e, { cx: X(volume) + 24 });
    blocks.forEach(({ box, name }, i) => {
      const high = Y(0) - Y(p / moles), on = i < moles;
      svg.show(box, on);
      svg.show(name, on && high > 19 && wide > 50);
      svg.set(box, { y: GB - high * (i + 1), width: wide, height: high });
      svg.set(name, { x: L + wide / 2, y: GB - high * (i + 0.5) + 5 });
    });
    const from = smallest(), points = Array.from({ length: 31 }, (_, k) => from + (60 - from) * (k / 30) ** 1.6);
    svg.set(line, { d: points.map((v, k) => `${k ? 'L' : 'M'}${round(X(v), 1)} ${round(Y(pressure(v)), 1)}`).join('') });
  }
  stage.motion((s) => {
    const go = s * 90 * Math.sqrt(kelvin / 300);
    for (const g of gas) {
      g.x += Math.cos(g.a) * go / (X(volume) - L - 12);
      g.y += Math.sin(g.a) * go / (BOTTOM - TOP - 14);
      if ((g.x < 0 && Math.cos(g.a) < 0) || (g.x > 1 && Math.cos(g.a) > 0)) g.a = Math.PI - g.a;
      if ((g.y < 0 && Math.sin(g.a) < 0) || (g.y > 1 && Math.sin(g.a) > 0)) g.a = -g.a;
      [g.x, g.y] = [limit(g.x, 0, 1), limit(g.y, 0, 1)];
    }
    draw();
  }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `[a:p] ${is(pressure(), 0)} kPa | [b:V] = ${volume} L | [d:area] ${is(moles * R * kelvin / 1000)} kJ`);
  stage.handle({
    at: () => [X(volume) + 24, 40], way: 'sideways', to: (x) => push((x - 24 - L) / 4.5),
    axes: [{ label: 'Volume', min: 7, max: 60, step: 1, get: () => volume, set: push, say: (v) => `${v} liters` }],
  });
  stage.stepper({ label: 'Gas, in moles', color: 'd', min: 1, max: 3, get: () => moles, set: (v) => { moles = v; push(volume); } });
  stage.slider({ label: 'Temperature', letter: 'T', color: 'c', min: 100, max: 600, step: 10, get: () => kelvin, set: (v) => { kelvin = v; push(volume); }, say: (v) => `${v} K` });
  const set = (n, v, t) => () => { [moles, volume, kelvin] = [n, v, t]; stage.update(); }, is3 = (n, v, t) => () => moles === n && volume === v && kelvin === t;
  return {
    checks: { double: is3(1, 25, 300), pump: is3(2, 25, 300), cool: is3(3, 50, 200) },
    solve: { double: set(1, 25, 300), pump: set(2, 25, 300), cool: set(3, 50, 200) },
  };
});
