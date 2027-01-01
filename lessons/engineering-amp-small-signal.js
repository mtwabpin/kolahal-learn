// A curve under a magnifying glass. A finger moves the working point along the curve and makes the piece that is looked at smaller: then the curve can't be told from a straight line, and its slope is the gain.
visual('engineering-amp-small-signal', (stage) => {
  const VTH = 1, K = 8, R = 2, SUPPLY = 10, SIZES = [5, 10, 20, 50, 100, 200, 500]; // V, mA/V², kΩ, V, mV
  let gate = 1.5, size = 6, along = 0;
  const amps = (g) => (g > VTH ? K / 2 * (g - VTH) ** 2 : 0), slope = () => K * (gate - VTH), h = () => SIZES[size] / 1000, gain = () => slope() * R;
  /** The voltage at the drain on a supply of 10 V: it is cut off where the transistor is off or fully on. */
  function drain(g) {
    const o = g - VTH, v = SUPPLY - R * amps(g), b = K * R * o + 1;
    return v >= o ? v : (b - Math.sqrt(b * b - 2 * K * R * SUPPLY)) / (K * R);
  }

  const W = 360, H = 322, svg = stage.svg(W, H, 'The current against the voltage of the gate, a magnified piece of it, and below the signal before and after the amplifier');
  const plot = stage.plot({ svg, x: [0.5, 2.5], y: [0, 6], box: [30, 24, 184, 184], xStep: 0.5, yStep: 2 });
  svg.add('text', { x: 30, y: 15 }, 'current in mA');
  svg.add('text', { x: 204, y: 202 }, 'gate in V');
  plot.curve(amps, 'a bold');
  const window_ = plot.inside.add('rect', { class: 'e bold', style: 'fill:none' });
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  // The glass: as wide as the piece, and as high as 8 mA/V times that width. So a slope of 8 mA/V goes from corner to corner.
  const L = 212, T = 24, S = 136, clip = svg.add('clipPath', { id: 'amp-small-glass' });
  clip.append(svg.add('rect', { x: L, y: T, width: S, height: S }));
  svg.add('path', { d: `M${L} ${T + S / 2}H${L + S}M${L + S / 2} ${T}V${T + S}`, class: 'grid' });
  const glass = svg.group({ 'clip-path': 'url(#amp-small-glass)' }), bend = glass.add('path', { class: 'a heavy', style: 'fill:none' }), line = glass.add('path', { class: 'c bold dashed' });
  svg.add('rect', { x: L, y: T, width: S, height: S, rx: 4, class: 'e bold', style: 'fill:none' });
  const wide = svg.add('text', { x: L + S / 2, y: 178, class: 'middle' });
  // The signal: 3 units high before the amplifier, and true to scale behind it.
  const MID = 266;
  svg.add('text', { x: 14, y: 248, class: 'b' }, 'in');
  svg.add('text', { x: 145, y: 271, class: 'd end' }, 'out');
  svg.add('path', { d: `M14 ${MID}H112M152 ${MID}H350`, class: 'grid' });
  const into = svg.add('path', { class: 'b bold', style: 'fill:none' }), outof = svg.add('path', { class: 'd bold', style: 'fill:none' });
  function waves() {
    const wave = (x0, x1, f) => Array.from({ length: 121 }, (_, i) => { const x = x0 + (x1 - x0) * i / 120; return `${i ? 'L' : 'M'}${round(x, 1)} ${round(MID - 3 * f(Math.sin((x - x0) / 49 * TAU - along)), 2)}`; }).join('');
    const w = h(), rest = drain(gate);
    svg.set(into, { d: wave(14, 112, (s) => s) });
    svg.set(outof, { d: wave(152, 350, (s) => (drain(gate + w * s) - rest) / w) });
  }
  stage.drawn(() => {
    const w = h(), x = plot.X(gate), y = plot.Y(amps(gate));
    svg.set(window_, { x: plot.X(gate - w), y: plot.Y(amps(gate) + K * w), width: plot.X(gate + w) - plot.X(gate - w), height: plot.Y(amps(gate) - K * w) - plot.Y(amps(gate) + K * w) });
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
    const px = (u) => round(L + S / 2 * (1 + u), 1), py = (i) => round(T + S / 2 * (1 - i / (K * w)), 1);
    svg.set(bend, { d: Array.from({ length: 41 }, (_, k) => { const u = k / 20 - 1; return `${k ? 'L' : 'M'}${px(u)} ${py(amps(gate + u * w) - amps(gate))}`; }).join('') });
    svg.set(line, { d: `M${px(-1)} ${py(-slope() * w)}L${px(1)} ${py(slope() * w)}` });
    svg.set(wide, {}, `±\u00a0${SIZES[size]} mV, magnified`);
    waves();
  });
  stage.motion((s) => { along = (along + s * 3) % TAU; waves(); });
  stage.numbers(() => `${say(amps(gate), 2)} mA | [c:slope] ${say(slope(), 1)} mA/V | [d:gain] −${say(gain(), 1)}`);
  const pull = (v) => { gate = limit(snap(v, 0.1), 1.1, 2); };
  stage.handle({ at: () => [plot.X(gate), plot.Y(amps(gate))], to: (x) => pull(plot.xAt(x)), way: 'sideways', axes: [{ label: 'Working point: voltage of the gate', min: 1.1, max: 2, step: 0.1, get: () => gate, set: pull, say: (v) => `${say(v, 1)} V` }] });
  stage.slider({ label: 'Size of the signal', color: 'e', min: 0, max: 6, step: 1, get: () => size, set: (v) => { size = v; }, say: (v) => `±\u00a0${SIZES[v]} mV` });
  // The slider counts when it is let go, not while it passes a value.
  let sliding = false;
  const input = stage.controls.querySelector('.slider input');
  input.addEventListener('input', () => { sliding = true; }, true);
  input.addEventListener('change', () => { sliding = false; stage.update(); });
  const free = () => !stage.held && !sliding, there = () => Math.abs(gate - 2) < 0.01, solve = (g, s) => () => { [gate, size] = [g, s]; stage.update(); };
  return { checks: { small: () => free() && SIZES[size] <= 20, twice: () => free() && there(), wide: () => free() && there() && size === 6 }, solve: { small: solve(1.5, 2), twice: solve(2, 2), wide: solve(2, 6) } };
});
