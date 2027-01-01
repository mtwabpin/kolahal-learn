// The channel of a field-effect transistor, lengthwise, and the curve of its current. A finger pulls the voltage of the drain along the curve, and the channel closes at its end.
visual('engineering-fet-regions', (stage) => {
  const VTH = 1, K = 1; // V, mA/V²
  let gate = 3, drain = 0.5;
  const over = (g = gate) => Math.max(0, g - VTH);
  /** The square law: below the edge a parabola, and above it its highest value. */
  const amps = (v, o = over()) => (v < o ? K * (o * v - v * v / 2) : K / 2 * o * o);
  /** What is left over the threshold at a part s of the channel's length, in volts. It follows from the current being the same all along. */
  const left = (s) => { const o = over(), v = Math.min(drain, o); return Math.sqrt(Math.max(0, o * o - s * (2 * o * v - v * v))); };

  const W = 360, H = 326, L = 62, R = 300, TOP = 50, svg = stage.svg(W, H, 'The channel between source and drain, and under it the current against the voltage of the drain');
  svg.add('rect', { x: L - 2, y: 20, width: R - L + 4, height: 20, class: 'b area' });
  svg.add('rect', { x: L - 2, y: 40, width: R - L + 4, height: 8, class: 'f area plain', style: 'fill-opacity:.55' });
  const gateText = svg.add('text', { x: (L + R) / 2, y: 35, class: 'middle strong b' }), ends = [[10, 'source'], [R, 'drain']];
  for (const [x, t] of ends) { svg.add('rect', { x, y: TOP, width: 52, height: 62, rx: 4, class: 'a area' }); svg.add('text', { x: x + 26, y: 42, class: 'middle' }, t); }
  const zero = svg.add('text', { x: 36, y: 86, class: 'middle strong' }, '0 V'), drainText = svg.add('text', { x: R + 26, y: 86, class: 'middle strong' });
  const channel = svg.add('path', { class: 'a area' }), dots = Array.from({ length: 16 }, () => svg.add('circle', { r: 3, class: 'a solid plain' }));
  const note = svg.add('text', { x: R - 8, y: 110, class: 'end' });
  const plot = stage.plot({ svg, x: [0, 6], y: [0, 5], box: [34, 136, 346, 290], xStep: 1, yStep: 1 });
  svg.add('text', { x: 40, y: 132 }, 'current in mA');
  svg.add('text', { x: 346, y: 325, class: 'end' }, 'drain voltage in V');
  for (const g of [1.5, 2, 2.5, 3, 3.5, 4]) plot.curve((v) => amps(v, over(g)), 'f');
  plot.curve((v) => K / 2 * v * v, 'd dashed bold');
  const line = plot.curve((v) => amps(v), 'e bold');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const DEEP = 15, shut = () => over() > 0 && drain >= over() - 1e-9;
  // The narrow end that is empty gets a little longer with the voltage. In the model it has no length.
  const end = () => (shut() ? R - Math.min(18, (drain - over()) * 4) : R);
  let along = 0;
  function flow() {
    const n = over() ? 16 : 0, e = end();
    dots.forEach((d, i) => {
      svg.show(d, i < n);
      if (!n) return;
      // Evenly in charge: where the channel is thin, they are farther apart. The charge up to s is the integral of left(s).
      const u = ((i + along) % 16) / 16, o = over(), v = Math.min(drain, o), m = (o - v) ** 3, q = Math.cbrt(o ** 3 - u * (o ** 3 - m));
      const all = o * o - (o - v) ** 2, s = all > 1e-6 ? (o * o - q * q) / all : u;
      svg.set(d, { cx: round(L + s * (e - L), 1), cy: round(TOP + Math.max(3, left(s) * DEEP * (0.25 + 0.5 * ((i * 7) % 5) / 4)), 1) });
    });
  }
  stage.drawn(() => {
    svg.set(gateText, {}, `gate ${say(gate, 1)} V`);
    svg.set(drainText, {}, `${say(drain, 1)} V`);
    const e = end(), top = Array.from({ length: 41 }, (_, k) => { const s = 1 - (1 - k / 40) ** 2; return `${round(L + s * (e - L), 1)} ${round(TOP + left(s) * DEEP, 1)}`; });
    svg.set(channel, { d: over() ? `M${L} ${TOP}L${top.join('L')}L${round(e, 1)} ${TOP}Z` : '' });
    svg.set(note, {}, !over() ? 'no channel' : shut() ? (drain - over() > 0.05 ? `closed here: ${say(drain - over(), 1)} V over the gap` : 'closed here') : '');
    line.redo();
    for (const c of [halo, grip]) svg.set(c, { cx: plot.X(drain), cy: plot.Y(amps(drain)) });
    flow();
  });
  stage.motion((s) => { if (over() && drain) { along = (along + s * 2.5 * amps(drain) / over()) % 16; flow(); } });
  stage.numbers(() => `[e:current] ${say(amps(drain), 2)} mA | ${!over() ? 'off' : shut() ? '[e:saturation]' : '[d:triode region]'}`);
  const pull = (v) => { drain = limit(snap(v, 0.1), 0, 6); };
  stage.handle({ at: () => [plot.X(drain), plot.Y(amps(drain))], to: (x) => pull(plot.xAt(x)), way: 'sideways', axes: [{ label: 'Voltage of the drain', min: 0, max: 6, step: 0.1, get: () => drain, set: pull, say: (v) => `${say(v, 1)} V` }] });
  stage.slider({ label: 'Gate', color: 'b', min: 1, max: 4, step: 0.5, get: () => gate, set: (v) => { gate = v; }, say: (v) => `${say(v, 1)} V` });
  // The gate counts when its slider is let go, not while it passes a value.
  let sliding = false;
  const input = stage.controls.querySelector('.slider input');
  input.addEventListener('input', () => { sliding = true; }, true);
  input.addEventListener('change', () => { sliding = false; stage.update(); });
  const solve = (g, d) => () => { [gate, drain] = [g, d]; stage.update(); }, same = (a, b) => Math.abs(a - b) < 0.01;
  return {
    checks: { edge: () => !stage.held && same(gate, 3) && same(drain, 2), on: () => !stage.held && same(gate, 3) && drain > 4.99, quarter: () => !stage.held && !sliding && drain > 4.99 && same(gate, 2) },
    solve: { edge: solve(3, 2), on: solve(3, 5), quarter: solve(2, 5) },
  };
});
