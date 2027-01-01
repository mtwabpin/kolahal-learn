// The output of an amplifier against its input, as a mirror: the wave from below goes up to the curve and out to the right. A finger pulls the working point along the curve, and the wave is cut off at its ends.
visual('engineering-amp-working-point', (stage) => {
  const SUPPLY = 10, VTH = 1, K = 8, R = 2; // V, V, mA/V², kΩ
  let gate = 1.1, swing = 0.2;
  /** The voltage at the drain for a voltage at the gate: resistor and transistor have the same current. */
  function out(g) {
    const o = g - VTH;
    if (o <= 0) return SUPPLY;
    const v = SUPPLY - R * K / 2 * o * o;
    if (v >= o) return v;
    // Triode region: (K R / 2) v² − (K R o + 1) v + SUPPLY = 0, and the smaller solution.
    const a = K * R / 2, b = K * R * o + 1;
    return (b - Math.sqrt(b * b - 4 * a * SUPPLY)) / (2 * a);
  }
  const EDGE = VTH + (Math.sqrt(1 + 2 * K * R * SUPPLY) - 1) / (K * R); // where the triode region begins: 2.06 V
  const top = () => gate - swing < VTH - 1e-9, bottom = () => gate + swing > EDGE;

  const W = 360, H = 322, svg = stage.svg(W, H, 'The voltage of the drain against the voltage of the gate, with the wave that goes in below and the wave that comes out on the right');
  const plot = stage.plot({ svg, x: [0.5, 2.5], y: [0, 10], box: [34, 22, 186, 202], xStep: 0.5, yStep: 5 });
  svg.add('text', { x: 206, y: 14 }, 'drain in V');
  svg.add('text', { x: 206, y: 218 }, 'gate in V');
  const RIGHT = 206, FAR = 350, DOWN = 228, FOOT = 316, T = 2; // two periods
  for (const v of [0, 10]) svg.add('path', { d: `M186 ${plot.Y(v)}H${FAR}`, class: 'grid' });
  const guides = svg.add('path', { class: 'f dashed' });
  plot.curve(out, 'e bold');
  const piece = plot.curve(out, 'b heavy');
  const into = svg.add('path', { class: 'b bold', style: 'fill:none' }), outof = svg.add('path', { class: 'a bold', style: 'fill:none' });
  const cuts = svg.add('path', { class: 'c heavy', style: 'fill:none' }), note = svg.add('text', { x: 350, y: 244, class: 'end strong c' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const N = 120, list = Array.from({ length: N + 1 }, (_, i) => gate + swing * Math.sin(i / N * T * TAU));
    const path = (f) => list.map((g, i) => `${i ? 'L' : 'M'}${f(g, i / N)}`).join('');
    const place = (g, s) => `${round(RIGHT + s * (FAR - RIGHT), 1)} ${round(plot.Y(out(g)), 1)}`;
    svg.set(into, { d: path((g, s) => `${round(plot.X(g), 1)} ${round(DOWN + s * (FOOT - DOWN), 1)}`) });
    svg.set(outof, { d: path(place) });
    // In red, the parts of the wave where the gate has nothing more to say.
    let d = '', pen = false;
    list.forEach((g, i) => { const lost = g < VTH - 1e-9 || g > EDGE; if (lost) d += `${pen ? 'L' : 'M'}${place(g, i / N)}`; pen = lost; });
    svg.set(cuts, { d });
    piece.redo(out, gate - swing, gate + swing);
    const [l, r] = [gate - swing, gate + swing];
    svg.set(guides, { d: [l, r].map((g) => `M${round(plot.X(g), 1)} ${DOWN}V${round(plot.Y(out(g)), 1)}H${RIGHT}`).join('') });
    svg.set(note, {}, top() && bottom() ? 'cut at both ends' : top() ? 'cut at the top' : bottom() ? 'cut at the bottom' : '');
    for (const c of [halo, grip]) svg.set(c, { cx: plot.X(gate), cy: plot.Y(out(gate)) });
  });
  stage.numbers(() => `[e:working point] ${say(gate, 2)} V | [a:drain] ${say(out(gate + swing), 1)} to ${say(out(gate - swing), 1)} V`);
  const pull = (v) => { gate = limit(snap(v, 0.05), 0.9, 2.3); };
  stage.handle({ at: () => [plot.X(gate), plot.Y(out(gate))], to: (x) => pull(plot.xAt(x)), way: 'sideways', axes: [{ label: 'Working point: voltage of the gate', min: 0.9, max: 2.3, step: 0.05, get: () => gate, set: pull, say: (v) => `${say(v, 2)} V` }] });
  stage.slider({ label: 'Input swings by', color: 'b', min: 0.1, max: 0.5, step: 0.1, get: () => swing, set: (v) => { swing = v; }, say: (v) => `±\u00a0${say(v, 1)} V` });
  // The slider counts when it is let go, not while it passes a value.
  let sliding = false;
  const input = stage.controls.querySelector('.slider input');
  input.addEventListener('input', () => { sliding = true; }, true);
  input.addEventListener('change', () => { sliding = false; stage.update(); });
  const size = (s) => !stage.held && !sliding && Math.abs(swing - s) < 0.01, solve = (g, s) => () => { [gate, swing] = [g, s]; stage.update(); };
  return {
    checks: { whole: () => size(0.2) && !top() && !bottom(), low: () => size(0.2) && bottom(), large: () => size(0.4) && !top() && !bottom() },
    solve: { whole: solve(1.5, 0.2), low: solve(2, 0.2), large: solve(1.5, 0.4) },
  };
});
