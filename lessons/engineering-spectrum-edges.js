// A piece of 40 ms is cut out of two tones. The finger makes its edges soft, and the spectrum below, in decibels, shows a weak tone or parts two close ones.
visual('engineering-spectrum-edges', (stage) => {
  const COUNT = 320, RATE = 8000, MAIN = 1000, WEAK = 1250, CLOSE = 1035, SMALL = 10 ** (-50 / 20), FROM = 860, TO = 1360;
  let soft = 0, close = 0; // the part of the piece that is edge, from 0 to 1

  // ---- The numbers ----
  /** The window: flat in the middle, with half a cosine wave at each end (Tukey). With soft = 1 it is the Hann window. */
  const weight = (n, a = soft) => { const y = Math.min(n + 0.5, COUNT - n - 0.5) / COUNT; return y < a / 2 ? 0.5 * (1 - Math.cos(TAU * y / a)) : 1; };
  /** The window's own spectrum at a distance of f Hz, 1 at its middle. Both halves are alike, and each cosine follows from the two before it. */
  function own(f, list) {
    const turn = TAU * f / RATE, twice = 2 * Math.cos(turn);
    let s = 0, all = 0, now = Math.cos(turn / 2), before = now;
    for (let n = COUNT / 2; n < COUNT; n++) { s += list[n] * now; all += list[n]; [before, now] = [now, twice * now - before]; }
    return s / all;
  }
  const db = (power) => 10 * Math.log10(Math.max(power, 1e-10));
  /** Both tones a quarter of a wave apart in the middle of the piece, so their powers add. */
  const level = (f, list) => db(own(f - MAIN, list) ** 2 + (close ? own(f - CLOSE, list) ** 2 : (SMALL * own(f - WEAK, list)) ** 2));

  const svg = stage.svg(360, 318, 'Above a piece of a sound with its edges, below its spectrum in decibels');
  const piece = stage.plot({ svg, x: [0, COUNT], y: [-1.1, 1.1], box: [22, 14, 346, 88], xStep: 80, yStep: 5, grid: false, numbers: false });
  for (const v of [0, 20, 40]) svg.add('text', { x: piece.X(v * 8) - (v === 40 ? 10 : 0), y: 106, class: 'middle' }, v === 40 ? '40 ms' : v);
  const wave = piece.points([[0, 0]], 'a'), edge = piece.points([[0, 0]], 'b bold');
  const grips = [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })];
  const plot = stage.plot({ svg, x: [FROM, TO], y: [-80, 3], box: [44, 126, 346, 292], xStep: 100, yStep: 20, numbers: false });
  for (const v of [0, -20, -40, -60]) svg.add('text', { x: 38, y: plot.Y(v) + 4, class: 'end' }, v ? say(v) : '0 dB');
  for (const v of [900, 1000, 1100, 1200, 1300]) svg.add('text', { x: plot.X(v), y: 310, class: 'middle' }, v === 1300 ? '1300 Hz' : v);
  const truth = [0, 1].map(() => plot.inside.add('line', { class: 'd heavy' })), curve = plot.points([[FROM, 0]], 'e bold'), at = () => [piece.X(soft * COUNT / 2), piece.Y(1)];

  stage.drawn(() => {
    const list = Array.from({ length: COUNT }, (_, n) => weight(n)), points = [];
    // The weak tone is too small to be seen here, so the piece is drawn as it is: one even wave, or two that beat.
    wave.redo(list.map((w, n) => { const t = (n + 0.5 - COUNT / 2) / RATE; return [n + 0.5, w * (close ? 0.5 * (Math.cos(TAU * MAIN * t) + Math.sin(TAU * CLOSE * t)) : Math.cos(TAU * MAIN * t) + SMALL * Math.sin(TAU * WEAK * t))]; }));
    edge.redo([[0, 0], ...list.map((w, n) => [n + 0.5, w]), [COUNT, 0]]);
    for (let f = FROM; f <= TO; f += 2) points.push([f, level(f, list)]);
    curve.redo(points);
    [[MAIN, 0], close ? [CLOSE, 0] : [WEAK, -50]].forEach(([f, v], i) => svg.set(truth[i], { x1: plot.X(f), x2: plot.X(f), y1: plot.Y(-80), y2: plot.Y(v), style: 'stroke-opacity:.45' }));
    for (const g of grips) svg.set(g, { cx: at()[0], cy: at()[1] });
  });
  stage.numbers(() => `Each [b:edge] ${is(soft * 20, 0)} ms long | [d:green]: the tones that are there`);
  const set = (v) => { soft = snap(limit(v, 0, 1), 0.05); };
  stage.handle({ at, way: 'sideways', to: (x) => set((x - 22) / 162), axes: [{ label: 'How much of the piece is a soft edge', min: 0, max: 1, step: 0.05, get: () => soft, set, say: (v) => `${say(v * 20, 0)} ms` }] });
  stage.choice({ label: 'The second tone', options: ['A weak tone', 'A close tone'], get: () => close, set: (v) => { close = v; } });
  const put = (a, c) => () => { close = c; set(a); stage.update(); };
  return {
    checks: { weak: () => !stage.held && !close && soft >= 0.7, close: () => !stage.held && close === 1 && soft < 0.28 },
    solve: { weak: put(1, 0), close: put(0, 1) },
    test: { weight, own },
  };
});
