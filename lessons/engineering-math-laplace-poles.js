// The plane of s with a pair of poles, and the motion that belongs to them. The finger drags a pole.
visual('engineering-math-laplace-poles', (stage) => {
  let re = -0.5, im = 4;
  const END = 6, motion = (t) => Math.exp(re * t) * Math.cos(im * t);

  const svg = stage.svg(360, 328, 'The plane of s with two poles that mirror each other, and below the motion over time');
  const plane = stage.plot({ svg, x: [-3, 1], y: [-6, 6], box: [14, 8, 352, 196], xStep: 1, yStep: 2, xSay: (v) => (v === 1 ? '' : say(v)), ySay: () => '' });
  const zero = plane.X(0);
  plane.inside.add('rect', { x: zero, y: plane.top, width: plane.right - zero, height: plane.bottom - plane.top, class: 'c area plain' });
  svg.add('text', { x: 344, y: 190, class: 'c end' }, 'grows');
  svg.add('text', { x: 20, y: 190, class: 'd' }, 'dies away');
  for (const v of [4, -4]) svg.add('text', { x: 346, y: plane.Y(v) + 4, class: 'end' }, `${say(v)}i`);
  const time = stage.plot({ svg, x: [0, END], y: [-1.7, 1.7], box: [14, 212, 352, 308], xStep: 1, yStep: 1, xSay: () => '', ySay: () => '' });
  svg.add('text', { x: 350, y: 324, class: 'end' }, '6 s');
  const hull = [1, -1].map((k) => time.curve(() => k, 'f dashed')), wave = time.points([[0, 1]], 'e bold');
  const link = svg.add('line', { class: 'f dashed' }), crosses = [1, -1].map((k) => ({ k, e: svg.add('path', { class: 'e heavy' }) })), halo = svg.add('circle', { r: 15, class: 'e halo' });
  const place = (k = 1) => [plane.X(re), plane.Y(k * im)];

  stage.drawn(() => {
    for (const { k, e } of crosses) { const [x, y] = place(k); svg.set(e, { d: `M${round(x - 7)} ${round(y - 7)}l14 14m0 -14l-14 14` }); }
    svg.set(halo, { cx: place()[0], cy: place()[1] });
    svg.set(link, { x1: place()[0], x2: place()[0], y1: place()[1], y2: place(-1)[1] });
    hull.forEach((h, i) => { svg.show(h.e, im); h.redo((t) => (i ? -1 : 1) * Math.exp(re * t)); });
    wave.redo(Array.from({ length: 301 }, (_, i) => [i * END / 300, motion(i * END / 300)]));
  });
  stage.numbers(() => `s = ${say(re, 1)}${im ? ` ± ${say(im, 1)}i` : ''} | ${im ? `a swing every ${say(TAU / im, 1)} s` : 'no swing'}`);
  const setRe = (v) => { re = snap(limit(v, -2.8, 0.8), 0.1); }, setIm = (v) => { im = snap(limit(v, 0, 5.6), 0.2); };
  stage.handle({
    at: () => place(), to: (x, y) => { setRe(plane.xAt(x)); setIm(plane.yAt(y)); },
    axes: [
      { label: 'The real part of the pole', min: -2.8, max: 0.8, step: 0.1, get: () => re, set: setRe },
      { label: 'The imaginary part of the pole', min: 0, max: 5.6, step: 0.2, get: () => im, set: setIm },
    ],
  });
  const solve = (a, b) => () => { [re, im] = [a, b]; stage.update(); };
  return {
    checks: { forever: () => re === 0 && im >= 1, grows: () => re >= 0.2 && im >= 1, creeps: () => im === 0 && re <= -0.5 },
    solve: { forever: solve(0, 4), grows: solve(0.3, 4), creeps: solve(-1, 0) },
  };
});
