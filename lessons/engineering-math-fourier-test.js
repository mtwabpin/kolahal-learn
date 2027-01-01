// How much of sin(nx) is in a signal: multiply both and take the average. The finger goes along the test waves, and each leaves its bar.
visual('engineering-math-fourier-test', (stage) => {
  const MOST = 6, PARTS = { 1: 2, 3: -1 };
  let n = 1;
  const seen = new Set([1]);
  const signal = (x) => Object.entries(PARTS).reduce((s, [k, b]) => s + b * Math.sin(k * x), 0);
  const product = (x) => signal(x) * Math.sin(n * x);
  /** The average of the product over one period. Equal steps give it exactly for waves as slow as these. */
  const average = (k) => { let s = 0; for (let i = 0; i < 48; i++) s += signal(i * TAU / 48) * Math.sin(k * i * TAU / 48); return round(s / 48, 9); };

  const svg = stage.svg(360, 326, 'A signal and a test wave, below them their product, and at the bottom a bar for each test wave');
  const x = [0, TAU], turns = { xStep: Math.PI, xSay: () => '', ySay: () => '' };
  const top = stage.plot({ svg, x, y: [-3.2, 3.2], box: [66, 8, 352, 104], yStep: 3.2, ...turns }), mid = stage.plot({ svg, x, y: [-3.2, 3.2], box: [66, 114, 352, 210], yStep: 3.2, ...turns });
  const bars = stage.plot({ svg, x: [0.4, MOST + 0.6], y: [-1.5, 2.5], box: [66, 224, 352, 304], xStep: 20, yStep: 1, xSay: () => '', ySay: (v) => (v === 2 || v === -1 ? say(v) : '') });
  for (const [y, text, c] of [[40, 'signal', 'a'], [62, 'test', 'b'], [132, 'both', ''], [148, 'multiplied', ''], [180, 'average', 'e']]) svg.add('text', { x: 2, y, class: c }, text);
  svg.add('text', { x: 2, y: 258 }, 'amount');
  const wave = top.curve(signal, 'a bold'), test = top.curve(() => 0, 'b bold');
  const over = mid.area(() => 0, ...x, 'd area'), under = mid.area(() => 0, ...x, 'c area');
  const mean = mid.inside.add('line', { class: 'e bold' }), word = svg.add('text', { x: 2, y: 198, class: 'e strong' });
  const shapes = Array.from({ length: MOST }, (_, i) => ({
    bar: bars.inside.add('rect', { x: bars.X(i + 1) - 12, width: 24, class: 'e solid plain' }),
    name: svg.add('text', { x: bars.X(i + 1), y: 321, class: 'middle' }, i ? `sin ${i + 1}x` : 'sin x'),
  }));
  const grip = [svg.add('circle', { r: 8, class: 'b grip' }), svg.add('circle', { r: 14, class: 'b halo' })];
  const place = () => [bars.X(n), bars.Y(2 * average(n))];

  stage.drawn(() => {
    const m = average(n);
    test.redo((v) => Math.sin(n * v));
    over.redo((v) => Math.max(0, product(v)), ...x);
    under.redo((v) => Math.min(0, product(v)), ...x);
    svg.set(mean, { x1: mid.left, x2: mid.right, y1: mid.Y(m), y2: mid.Y(m) });
    svg.set(word, {}, say(m, 1));
    shapes.forEach(({ bar, name }, i) => {
      const b = 2 * average(i + 1), on = seen.has(i + 1);
      svg.show(bar, on);
      svg.set(bar, { y: bars.Y(Math.max(b, 0)) - 1, height: Math.abs(bars.Y(b) - bars.Y(0)) + 2 });
      svg.set(name, { class: i + 1 === n ? 'middle b' : 'middle' });
    });
    for (const e of grip) svg.set(e, { cx: place()[0], cy: place()[1] });
  });
  stage.numbers(() => `Average ${say(average(n), 1)}, twice that: $b_${n}$ = ${say(2 * average(n), 1)}`);
  const go = (to) => {
    to = Math.round(limit(to, 1, MOST));
    for (let k = Math.min(n, to); k <= Math.max(n, to); k++) seen.add(k);
    n = to;
  };
  stage.handle({
    at: place, way: 'sideways', to: (px) => go(bars.xAt(px)),
    axes: [{ label: 'The test wave: how many swings it makes', min: 1, max: MOST, step: 1, get: () => n, set: go, say: (k) => `sin ${k}x` }],
  });
  const solve = (k) => () => { go(k); stage.update(); };
  return {
    checks: { none: () => n === 2, minus: () => n === 3, all: () => seen.size === MOST },
    solve: { none: solve(2), minus: solve(3), all: solve(6) },
  };
});
