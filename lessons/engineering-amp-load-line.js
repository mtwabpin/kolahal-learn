// A resistor and a transistor in series on 10 V. A finger tries a voltage for the transistor: each of the two then asks for a current, and only where both ask for the same one is it possible.
visual('engineering-amp-load-line', (stage) => {
  const SUPPLY = 10, VTH = 1, K = 1, KINDS = [1, 2, 4]; // V, V, mA/V², kΩ
  let volts = 8, gate = 3, kind = 1;
  /** What the transistor lets through, in mA: the square law. */
  const through = (v, o = gate - VTH) => (o <= 0 ? 0 : v < o ? K * (o * v - v * v / 2) : K / 2 * o * o);
  /** What the resistor takes when the transistor keeps v for itself, in mA. */
  const taken = (v) => (SUPPLY - v) / KINDS[kind];
  const same = (a, b) => Math.abs(a - b) < 0.01, agree = () => Math.abs(through(volts) - taken(volts)) < 0.02;

  const W = 360, H = 306, svg = stage.svg(W, H, 'A circuit of a resistor and a transistor, and the current of each against the voltage of the transistor');
  // The circuit, and beside it the 10 V as a bar that both share.
  svg.add('text', { x: 30, y: 20, class: 'middle strong' }, '10 V');
  svg.add('path', { d: 'M30 28V58M30 122V176M30 222V264M16 264H44M22 270H38M27 276H33', class: 'f bold', style: 'fill:none' });
  svg.add('path', { d: 'M30 58l-9 5l18 9l-18 9l18 9l-18 9l18 9l-9 5V122', class: 'b bold', style: 'fill:none' });
  svg.add('path', { d: 'M18 184V214M24 180V190M24 194V204M24 208V218M30 176V185H24M30 222V213H24M6 199H18', class: 'a bold', style: 'fill:none' });
  const TOP = 34, LOW = 264, high = svg.add('rect', { x: 52, y: TOP, width: 14, class: 'b area' }), low = svg.add('rect', { x: 52, width: 14, class: 'a area' });
  const plot = stage.plot({ svg, x: [0, 10], y: [0, 5], box: [100, TOP, 346, LOW], xStep: 2, yStep: 1 });
  svg.add('text', { x: 76, y: 20, class: 'middle' }, 'mA');
  svg.add('text', { x: 346, y: 300, class: 'end' }, 'voltage of the transistor in V');
  const line = plot.curve((v) => taken(v), 'b bold'), curve = plot.curve((v) => through(v), 'a bold');
  const guide = svg.add('path', { class: 'e dashed' }), gap = svg.add('path', { class: 'c heavy' }), ring = svg.add('circle', { r: 11, class: 'd bold', style: 'fill:none' });
  const dots = ['b solid', 'a solid'].map((c) => svg.add('circle', { r: 5.5, class: c }));
  const halo = svg.add('circle', { cy: 18, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 18, r: 8, class: 'e grip' });
  stage.drawn(() => {
    const x = plot.X(volts), cut = TOP + (SUPPLY - volts) * (LOW - TOP) / SUPPLY, [r, t] = [taken(volts), through(volts)].map((i) => plot.Y(Math.min(i, 5)));
    svg.set(high, { height: cut - TOP });
    svg.set(low, { y: cut, height: LOW - cut });
    line.redo();
    curve.redo();
    svg.set(guide, { d: `M${x} 26V${LOW}` });
    svg.set(gap, { d: `M${x} ${r}V${t}` });
    svg.show(gap, !agree());
    svg.set(dots[0], { cx: x, cy: r });
    svg.show(dots[0], taken(volts) <= 5);
    svg.set(dots[1], { cx: x, cy: t });
    svg.set(ring, { cx: x, cy: t });
    svg.show(ring, agree());
    for (const c of [halo, grip]) svg.set(c, { cx: x });
  });
  stage.numbers(() => `${say(volts, 1)} V | [a:transistor] ${say(through(volts), 2)} mA | [b:resistor] ${say(taken(volts), 2)} mA`);
  const pull = (v) => { volts = limit(snap(v, 0.1), 0, 10); };
  stage.handle({ at: () => [plot.X(volts), 18], to: (x) => pull(plot.xAt(x)), way: 'sideways', axes: [{ label: 'Voltage of the transistor', min: 0, max: 10, step: 0.1, get: () => volts, set: pull, say: (v) => `${say(v, 1)} V` }] });
  stage.slider({ label: 'Gate', color: 'a', min: 2, max: 4, step: 0.5, get: () => gate, set: (v) => { gate = v; }, say: (v) => `${say(v, 1)} V` });
  stage.choice({ label: 'Resistor', options: KINDS.map((r) => `${r} kΩ`), get: () => kind, set: (i) => { kind = i; } });
  // The gate counts when its slider is let go, not while it passes a value.
  let sliding = false;
  const input = stage.controls.querySelector('.slider input');
  input.addEventListener('input', () => { sliding = true; }, true);
  input.addEventListener('change', () => { sliding = false; stage.update(); });
  const at = (g, k, v) => () => !stage.held && !sliding && same(gate, g) && kind === k && same(volts, v), solve = (g, k, v) => () => { [gate, kind, volts] = [g, k, v]; stage.update(); };
  return { checks: { meet: at(3, 1, 6), more: at(4, 1, 2), steep: at(3, 0, 8) }, solve: { meet: solve(3, 1, 6), more: solve(4, 1, 2), steep: solve(3, 0, 8) } };
});
