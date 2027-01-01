// The curves of a family, one for each n, over an interval from 0 to b, and a tube of ε = 0.1 around the limit 0. A finger pulls the end b of the interval.
visual('math-epsilon-tube', (stage) => {
  const TUBE = 0.1, MOST = 100;
  const CURVES = [(x, n) => x ** n, (x, n) => x ** n * (1 - x)];
  let which = 0, n = 5, b = 1;
  const f = (x, k = n) => CURVES[which](x, k);
  /** The highest place from 0 to b. The second family has its top at n/(n + 1). */
  const top = () => f(which ? Math.min(b, n / (n + 1)) : b), fits = () => top() < TUBE;

  const svg = stage.svg(360, 290, 'A curve over an interval from 0 to b, and a flat tube around 0'), under = svg.group();
  const plot = stage.plot({ svg, x: [0, 1.04], y: [-0.16, 1.08], box: [34, 8, 346, 240], xStep: 0.5, yStep: 0.5, grid: false, xSay: () => '' });
  const { X, Y } = plot, tube = under.add('rect', { x: X(0), y: Y(TUBE), height: Y(-TUBE) - Y(TUBE), class: 'b area plain' }), edges = under.add('path', { class: 'b' });
  for (const v of [0.5, 1]) svg.add('text', { x: X(v), y: 247, class: 'middle' }, say(v)); // below the tube and the line of b
  const ghosts = [1, 2, 4, 8, 16, 32, 64].map((k) => [k, plot.inside.add('path', { class: 'f', style: 'stroke-width:1;stroke-opacity:.45' })]);
  const rest = plot.inside.add('path', { class: 'f bold dashed' }), good = plot.inside.add('path', { class: 'd heavy' }), bad = plot.inside.add('path', { class: 'c heavy' });
  const end = svg.add('path', { class: 'a bold' }), tip = svg.add('circle', { r: 4.5, class: 'd dot' }), halo = svg.add('circle', { cy: 266, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: 266, r: 8, class: 'a grip' }), name = svg.add('text', { y: 271, class: 'a strong middle' }, 'b');
  const line = (from, to, k = n, keep = () => true) => {
    let s = '', pen = 'M';
    for (let i = 0; i <= 200; i++) { const x = from + (to - from) * i / 200; if (!keep(f(x, k))) { pen = 'M'; continue; } s += `${pen}${X(x).toFixed(1)} ${Y(f(x, k)).toFixed(1)}`; pen = 'L'; }
    return s;
  };
  stage.drawn(() => {
    for (const [k, e] of ghosts) svg.set(e, { d: line(0, 1, k) });
    under.set(tube, { width: X(b) - X(0) });
    under.set(edges, { d: `M${X(0)} ${Y(TUBE)}H${X(b)}M${X(0)} ${Y(-TUBE)}H${X(b)}` });
    svg.set(rest, { d: b < 1 ? line(b, 1) : '' });
    svg.set(good, { d: line(0, b, n, (v) => v < TUBE) });
    svg.set(bad, { d: line(0, b, n, (v) => v >= TUBE) });
    svg.set(tip, { cx: X(b), cy: Y(f(b)), class: `${f(b) < TUBE ? 'd' : 'c'} dot` });
    svg.set(end, { d: `M${X(b)} ${Y(0)}V${Y(-TUBE)}` });
    for (const g of [halo, grip]) svg.set(g, { cx: X(b) });
    svg.set(name, { x: X(b) - 26 });
  });
  stage.numbers(() => `[a:b] = ${say(b)} | highest place ${is(top(), 3)} | ${fits() ? '[d:all in the tube]' : '[c:not all in the tube]'}`);
  stage.choice({ label: 'The family of curves', options: ['$x^n$', '$x^n (1 - x)$'], get: () => which, set: (i) => { which = i; } });
  const put = (v) => { b = limit(round(v), 0.3, 1); };
  stage.handle({ at: () => [X(b), 266], way: 'sideways', to: (x) => put(plot.xAt(x)), axes: [{ label: 'b, the end of the interval', min: 0.3, max: 1, step: 0.01, get: () => b, set: put }] });
  stage.slider({ letter: 'n', label: 'which curve', min: 1, max: MOST, get: () => n, set: (v) => { n = v; } });
  const go = (...v) => () => { [which, n, b] = v; stage.update(); };
  return {
    checks: {
      shorter: () => !stage.held && !which && n >= 3 && n <= 12 && fits(),
      nine: () => !stage.held && !which && b >= 0.9 && b < 1 && fits(),
      one: () => !stage.held && !which && b === 1 && n === MOST,
      other: () => !stage.held && which === 1 && b === 1 && n <= 15 && fits(),
    },
    solve: { shorter: go(0, 5, 0.6), nine: go(0, 26, 0.9), one: go(0, MOST, 1), other: go(1, 9, 1) },
  };
});
