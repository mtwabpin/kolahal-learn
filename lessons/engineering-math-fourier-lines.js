// A train of pulses and its spectrum. The finger pulls the next pulse away, and the lines below move together. A second point is the edge of a filter.
visual('engineering-math-fourier-lines', (stage) => {
  // Times in ms, frequencies in kHz. A pulse is 1 ms long and 1 high.
  const TOP = 3.2;
  let T = 2, cut = TOP;
  /** The spectrum of one pulse alone. The line n of the train is this at n/T, divided by T. */
  const one = (f) => (f ? Math.sin(Math.PI * f) / (Math.PI * f) : 1);
  const lines = () => Math.floor(cut * T + 1e-9);
  /** What is left of the train behind the filter. */
  const left = (t) => { let s = 1 / T; for (let n = 1, all = lines(); n <= all; n++) s += 2 / T * one(n / T) * Math.cos(TAU * n * t / T); return s; };

  const svg = stage.svg(360, 320, 'Above pulses over time, below their spectrum: a line for each sine wave in them');
  const time = stage.plot({ svg, x: [-1.5, 10.5], y: [-0.35, 1.4], box: [12, 8, 352, 130], xStep: 2, yStep: 2, xSay: (v) => (v === 10 ? '10 ms' : v) });
  const freq = stage.plot({ svg, x: [0, 3.3], y: [-0.3, 1.1], box: [12, 166, 352, 290], xStep: 1, yStep: 2, xSay: () => '' });
  for (const v of [0, 1, 2, 3]) svg.add('text', { x: freq.X(v), y: 308, class: 'middle' }, v === 3 ? '3 kHz' : v);
  const pulses = Array.from({ length: 7 }, () => time.points([[0, 0]], 'f dashed')), wave = time.points([[0, 0]], 'e bold');
  const gone = freq.inside.add('rect', { y: freq.top, height: freq.bottom - freq.top, class: 'f area plain' });
  freq.curve(one, 'f dashed');
  const bars = Array.from({ length: 34 }, () => freq.inside.add('line', { class: 'a bold' }));
  const edge = svg.add('line', { class: 'b bold' });
  const label = svg.add('text', { y: 180, class: 'b' });
  const at = { T: () => [time.X(T), time.Y(1)], cut: () => [freq.X(cut), freq.Y(0.55)] };
  const grips = { T: 'e', cut: 'b' };
  for (const k of ['T', 'cut']) grips[k] = [svg.add('circle', { r: 8, class: `${grips[k]} grip` }), svg.add('circle', { r: 14, class: `${grips[k]} halo` })];

  stage.drawn(() => {
    pulses.forEach((p, i) => { const c = i * T; p.redo(c > 11 ? [[0, -9]] : [[c - 0.5, 0], [c - 0.5, 1], [c + 0.5, 1], [c + 0.5, 0]]); });
    wave.redo(Array.from({ length: 361 }, (_, i) => { const t = -1.5 + i / 30; return [t, left(t)]; }));
    bars.forEach((b, n) => {
      const f = n / T, on = f <= 3.3;
      svg.show(b, on);
      if (on) svg.set(b, { x1: freq.X(f), x2: freq.X(f), y1: freq.Y(0), y2: freq.Y(one(f)), class: f <= cut + 1e-9 ? 'a bold' : 'f' });
    });
    const x = freq.X(cut);
    svg.set(gone, { x, width: Math.max(0, freq.right - x) });
    svg.set(edge, { x1: x, x2: x, y1: freq.top, y2: freq.bottom });
    svg.set(label, { x: x > 250 ? x - 8 : x + 8, class: x > 250 ? 'b end' : 'b' }, 'filter');
    for (const k of ['T', 'cut']) for (const e of grips[k]) svg.set(e, { cx: at[k]()[0], cy: at[k]()[1] });
  });
  stage.numbers(() => `Period ${say(T, 1)} ms | lines every ${say(1000 / T, 0)} Hz | filter up to ${say(cut * 1000, 0)} Hz`);
  const setT = (v) => { T = snap(limit(v, 2, 10), 0.5); }, setCut = (v) => { cut = snap(limit(v, 0.05, TOP), 0.05); };
  stage.handle({ at: at.T, way: 'sideways', to: (x) => setT(time.xAt(x)), axes: [{ label: 'Time from pulse to pulse', min: 2, max: 10, step: 0.5, get: () => T, set: setT, say: (v) => `${say(v)} ms` }] });
  stage.handle({ at: at.cut, way: 'sideways', to: (x) => setCut(freq.xAt(x)), axes: [{ label: 'The highest frequency that passes the filter', min: 0.05, max: TOP, step: 0.05, get: () => cut, set: setCut, say: (v) => `${say(v * 1000, 0)} Hz` }] });
  return {
    checks: { far: () => T >= 8 && cut > 3, round: () => cut >= 0.7 && cut <= 1.05, mean: () => lines() === 0 },
    solve: {
      far: () => { T = 8; cut = TOP; stage.update(); },
      round: () => { cut = 1; stage.update(); },
      mean: () => { cut = 0.05; stage.update(); },
    },
  };
});
