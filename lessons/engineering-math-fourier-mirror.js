// A wave of straight pieces whose corners a finger pulls, and its cosines and sines as bars: a symmetry takes half of them away.
visual('engineering-math-fourier-mirror', (stage) => {
  // The heights at x = -2, -1, 1 and 2. At -3, 0 and 3 the wave is 0. Its period is 6, so L = 3.
  const AT = [-2, -1, 1, 2], L = 3, y = [-1, 1, 2, 1], STEPS = 240;
  const wave = (x) => {
    const k = Math.min(5, Math.floor(x + L)), h = [0, y[0], y[1], 0, y[2], y[3], 0];
    return h[k] + (h[k + 1] - h[k]) * (x + L - k);
  };
  /** (1/L) times the integral of the wave times a cosine or a sine over one period. */
  const amount = (f, n) => { let s = 0; for (let i = 0; i < STEPS; i++) { const x = -L + 2 * L * i / STEPS; s += wave(x) * f(n * Math.PI * x / L); } return s * 2 / STEPS; };

  const svg = stage.svg(360, 326, 'A wave with four corners to pull, and bars for its cosines and its sines');
  const plot = stage.plot({ svg, x: [-3, 3], y: [-2.5, 2.5], box: [24, 8, 352, 158], xStep: 1, yStep: 1, ySay: () => '', xSay: (v) => (v === -3 ? '−L' : v === 3 ? 'L' : '') });
  const half = plot.area(wave, 0, 3, 'e area plain'), curve = plot.points([[0, 0]], 'e bold');
  const rows = [['cosines', 'b', Math.cos, 0, 208], ['sines', 'a', Math.sin, 1, 280]].map(([name, c, f, from, base]) => {
    svg.add('text', { x: 4, y: base - 14, class: `${c} strong` }, name);
    svg.add('line', { x1: 76, x2: 352, y1: base, y2: base, class: 'axis' });
    const bars = [];
    for (let n = from; n <= 5; n++) bars.push({ n, x: 100 + n * 46, bar: svg.add('rect', { x: 89 + n * 46, width: 22, class: `${c} solid plain` }) });
    return { f, base, bars };
  });
  for (let n = 0; n <= 5; n++) svg.add('text', { x: 100 + n * 46, y: 322, class: 'middle' }, n ? `n = ${n}` : 'mean');
  const grips = AT.map(() => [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })]);

  stage.drawn(() => {
    curve.redo([[-3, 0], [-2, y[0]], [-1, y[1]], [0, 0], [1, y[2]], [2, y[3]], [3, 0]]);
    half.redo(wave, 0, 3);
    for (const { f, base, bars } of rows) {
      for (const { n, bar } of bars) {
        const v = amount(f, n) / (n ? 1 : 2) * 14, none = Math.abs(v) < 0.01;
        svg.set(bar, { y: none ? base - 1 : Math.min(base, base - v), height: none ? 2 : Math.abs(v), style: none ? 'fill-opacity:.35' : null });
      }
    }
    grips.forEach((g, i) => { for (const e of g) svg.set(e, { cx: plot.X(AT[i]), cy: plot.Y(y[i]) }); });
  });
  AT.forEach((x, i) => {
    const to = (v) => { y[i] = snap(limit(v, -2, 2), 0.5); };
    stage.handle({
      at: () => [plot.X(x), plot.Y(y[i])], way: 'upright', to: (_, py) => to(plot.yAt(py)),
      axes: [{ label: `Height of the wave at x = ${say(x)}`, min: -2, max: 2, step: 0.5, get: () => y[i], set: to }],
    });
  });
  const some = () => Math.abs(y[2]) + Math.abs(y[3]) >= 1, solve = (f) => () => { if (!some()) [y[2], y[3]] = [2, 1]; [y[0], y[1]] = f(y[2], y[3]); stage.update(); };
  return {
    checks: {
      even: () => some() && y[0] === y[3] && y[1] === y[2],
      odd: () => some() && y[0] === -y[3] && y[1] === -y[2],
      half: () => some() && y[0] === -y[2] && y[1] === -y[3],
    },
    solve: { even: solve((p, q) => [q, p]), odd: solve((p, q) => [-q, -p]), half: solve((p, q) => [-p, -q]) },
  };
});
