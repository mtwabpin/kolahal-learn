// A voltage is read off on a ladder of steps. A stepper sets how fine the steps are, a finger makes the wave larger or smaller, and noise with
// an average brings back what is smaller than a step.
visual('engineering-signals-steps', (stage) => {
  const SPAN = 3.2, READINGS = 64, MANY = 50; // volts from end to end, readings in the picture, and how many are averaged
  let bits = 3, size = 1.4, noisy = 0;
  const step = () => SPAN / 2 ** bits, signal = (x) => size * Math.sin(TAU * x * 1.5);
  /** The nearest step, among those that there are: one more below 0 than above. */
  const read = (v) => limit(Math.round(v / step()), -(2 ** (bits - 1)), 2 ** (bits - 1) - 1) * step();
  // The noise is the same each time, so that the picture doesn't change by itself.
  let seed = 7;
  const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const noise = Array.from({ length: READINGS }, () => Array.from({ length: MANY }, () => Math.sqrt(-2 * Math.log(chance())) * Math.cos(TAU * chance())));
  /** One reading with noise, as a dot for each place. */
  const single = (i) => read(signal((i + 0.5) / READINGS) + noise[i][0] * step() * 0.5);
  const reading = (i) => { const v = signal((i + 0.5) / READINGS); return noisy ? noise[i].reduce((s, z) => s + read(v + z * step() * 0.5), 0) / MANY : read(v); };

  const W = 360, H = 318, svg = stage.svg(W, H, 'A wave, the steps it is read off on, and below the error');
  const plot = stage.plot({ svg, x: [0, 1], y: [-1.6, 1.6], box: [36, 10, 350, 206], xStep: 2, yStep: 0.8, grid: false }), ladder = plot.inside.add('path', { class: 'grid' });
  const below = stage.plot({ svg, x: [0, 1], y: [-0.25, 0.25], box: [36, 232, 350, 310], xStep: 2, yStep: 0.2, grid: false });
  const wave = plot.curve(signal, 'a bold'), singles = plot.inside.add('path', { class: 'f', style: 'stroke-width:4;stroke-linecap:round' }), stairs = plot.inside.add('path', { class: 'b', style: 'stroke-width:3' }), wrong = below.inside.add('path', { class: 'c area' });
  svg.add('text', { x: 350, y: 226, class: 'c strong end' }, 'error, in volts');
  const note = plot.over.add('text', { x: 350, y: 200, class: 'end' });
  const CREST = 1 / 6, knob = [svg.add('circle', { cx: plot.X(CREST), r: 14, class: 'a halo' }), svg.add('circle', { cx: plot.X(CREST), r: 8, class: 'a grip' })];
  let list = [];
  const largest = () => Math.max(...list.map((v, i) => Math.abs(v - signal((i + 0.5) / READINGS))));
  stage.drawn(() => {
    list = Array.from({ length: READINGS }, (_, i) => reading(i));
    let d = '';
    if (bits < 7) for (let k = -(2 ** (bits - 1)); k < 2 ** (bits - 1); k++) d += `M36 ${round(plot.Y(k * step()), 1)}H350`;
    svg.set(ladder, { d });
    wave.redo();
    const X = (i) => round(plot.X(i / READINGS), 1);
    svg.set(stairs, { d: list.map((v, i) => `${i ? 'V' : `M${X(0)} `}${round(plot.Y(v), 1)}H${X(i + 1)}`).join('') });
    svg.set(singles, { d: noisy ? list.map((_, i) => `M${X(i + 0.5)} ${round(plot.Y(single(i)), 1)}h0`).join('') : '' });
    svg.set(wrong, { d: `M${X(0)} ${below.Y(0)}${list.map((v, i) => `V${round(limit(below.Y(v - signal((i + 0.5) / READINGS)), 200, 340), 1)}H${X(i + 1)}`).join('')}V${below.Y(0)}Z` });
    svg.set(note, {}, `1 step = ${say(step() * 1000, 1)} mV`);
    for (const k of knob) svg.set(k, { cy: plot.Y(size) });
  });
  stage.numbers(() => `${2 ** bits} steps | [a:wave] ±${say(size)} V | [c:error] up to ${say(largest(), largest() < 0.02 ? 3 : 2)} V`);
  const set = (v) => { size = limit(snap(v, 0.02), 0.1, 1.4); };
  stage.handle({ at: () => [plot.X(CREST), plot.Y(size)], to: (x, y) => set(plot.yAt(y)), way: 'upright', axes: [{ label: 'Height of the wave', min: 0.1, max: 1.4, step: 0.02, get: () => size, set, say: (v) => `${say(v)} V` }] });
  stage.stepper({ label: 'Bits', color: 'b', min: 1, max: 8, get: () => bits, set: (v) => { bits = v; } });
  stage.choice({ label: 'How it is read', options: ['Read once', `Noise, average of ${MANY}`], get: () => noisy, set: (i) => { noisy = i; } });
  const gone = () => list.every((v) => v === 0), solve = (b, s, k) => () => { [bits, size, noisy] = [b, s, k]; stage.update(); };
  return {
    checks: { bits: () => !noisy && bits === 5, lost: () => !noisy && !stage.held && bits === 3 && gone(), noise: () => noisy === 1 && bits === 3 && size < 0.21 },
    solve: { bits: solve(5, 1.4, 0), lost: solve(3, 0.18, 0), noise: solve(3, 0.18, 1) },
  };
});
