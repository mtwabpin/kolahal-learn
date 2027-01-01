// Logistic regression: a curve for a yes or no. It is pulled to the side and made steeper, and each student's stick is as long as the chance
// the curve gave to what did not happen. The likelihood, compared with the best one, says how well it fits. Invented students.
visual('statistics-regression-yes-no', (stage) => {
  const NO = [1, 2, 3, 3.5, 4.5, 5.5, 6, 7, 8, 9, 10.5, 12.5], YES = [5, 7.5, 8.5, 9.5, 10, 11, 12, 13, 14, 15, 16.5, 18];
  const all = [...NO.map((x) => [x, 0]), ...YES.map((x) => [x, 1])];
  const LEVELS = [[1 / 17, '1 : 16'], [0.2, '1 : 4'], [0.5, '1 : 1'], [0.8, '4 : 1'], [16 / 17, '16 : 1']]; // each has 4 times the odds of the one before
  // half: the hours at which the chance is one half. wide: the hours in which the odds grow 4 times.
  let half = 13, wide = 4.5;
  const chance = (x, h = half, w = wide) => 1 / (1 + 4 ** -((x - h) / w));
  const likely = (h, w) => all.reduce((s, [x, yes]) => s + Math.log(yes ? chance(x, h, w) : 1 - chance(x, h, w)), 0);
  const BEST = (() => { let best = [-1e9]; for (let h = 2; h <= 18; h += 0.1) for (let w = 0.4; w <= 7; w += 0.1) { const l = likely(h, w); if (l > best[0]) best = [l, h, w]; } return best; })();
  const share = () => Math.exp(likely(half, wide) - BEST[0]);
  const flat = (() => { const n = all.length, mx = all.reduce((s, p) => s + p[0], 0) / n, my = YES.length / n, b = all.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / all.reduce((s, [x]) => s + (x - mx) ** 2, 0); return (x) => my + b * (x - mx); })();

  const svg = stage.svg(360, 316, 'Students as points, passed at the top and failed at the bottom, by their hours of study. An S-shaped curve gives the chance to pass');
  const plot = stage.plot({ svg, x: [0, 20], y: [-0.14, 1.14], box: [40, 20, 312, 276], xStep: 5, yStep: 0.5, numbers: false });
  for (let h = 0; h <= 20; h += 5) svg.add('text', { x: plot.X(h), y: 292, class: 'middle' }, h);
  svg.add('text', { x: 312, y: 310, class: 'end' }, 'hours of study a week');
  svg.add('text', { x: 4, y: 12 }, 'chance to pass');
  svg.add('text', { x: 356, y: 12, class: 'e end' }, 'odds');
  for (const [v, t] of [[0, '0%'], [0.5, '50%'], [1, '100%']]) svg.add('text', { x: 36, y: plot.Y(v) + 4, class: 'end' }, t);
  for (const [p, t] of LEVELS) {
    plot.inside.add('line', { x1: plot.left, x2: plot.right, y1: plot.Y(p), y2: plot.Y(p), class: 'e', style: 'stroke-width:1;stroke-opacity:.45' });
    svg.add('text', { x: 317, y: plot.Y(p) + 4, class: 'e' }, t);
  }
  plot.curve(flat, 'f bold dashed');
  const steps = plot.inside.add('path', { class: 'e dashed' });
  const sticks = plot.inside.add('path', { class: 'b', style: 'stroke-width:2.5' }), curve = plot.curve(chance, 'd heavy');
  for (const x of NO) svg.add('circle', { cx: plot.X(x), cy: plot.Y(0), r: 5.5, class: 'c dot' });
  for (const x of YES) svg.add('path', { d: `M${plot.X(x)} ${plot.Y(1) - 7}l7 7l-7 7l-7 -7Z`, class: 'a dot' });
  svg.add('text', { x: 46, y: plot.Y(1) + 4, class: 'a strong' }, 'passed');
  svg.add('text', { x: 306, y: plot.Y(0) + 4, class: 'c strong end' }, 'failed');
  const grips = ['d', 'e'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  function draw() {
    curve.redo(chance);
    svg.set(sticks, { d: all.map(([x, yes]) => `M${round(plot.X(x), 1)} ${round(plot.Y(yes), 1)}V${round(plot.Y(chance(x)), 1)}`).join('') });
    svg.set(steps, { d: LEVELS.map(([p], i) => { const x = half + (i - 2) * wide; return x < 0 || x > 20 ? '' : `M${round(plot.X(x), 1)} ${round(plot.Y(p), 1)}V${plot.bottom}`; }).join('') });
    [[half, 0.5], [half + wide, 0.8]].forEach(([x, y], i) => { for (const e of grips[i]) svg.set(e, { cx: plot.X(x), cy: plot.Y(y) }); });
  }
  stage.drawn(draw);
  const fit = () => { const s = share() * 100; return s < 0.1 ? '< 0.1%' : `≈ ${say(s, s < 1 ? 1 : 0)}%`; };
  stage.numbers(() => `[e:odds × 4] in ${say(wide, 1)} h | likelihood ${fit()} of the best`);
  const setHalf = (v) => { half = limit(snap(v, 0.1), 3, 16); wide = Math.min(wide, snap(19.6 - half, 0.1)); }, setWide = (v) => { wide = limit(snap(v, 0.1), 0.4, Math.min(7, snap(19.6 - half, 0.1))); };
  const hours = (v) => `${say(v, 1)} hours`;
  stage.handle({ at: () => [plot.X(half), plot.Y(0.5)], way: 'sideways', to: (x) => setHalf(plot.xAt(x)), axes: [{ label: 'Hours at which the chance is one half', min: 3, max: 16, step: 0.1, get: () => half, set: setHalf, say: hours }] });
  stage.handle({ at: () => [plot.X(half + wide), plot.Y(0.8)], way: 'sideways', to: (x) => setWide(plot.xAt(x) - half), axes: [{ label: 'Hours in which the odds grow four times', min: 0.4, max: 7, step: 0.1, get: () => wide, set: setWide, say: hours }] });
  const go = (h, w) => () => { [half, wide] = [h, w]; stage.update(); };
  return {
    checks: { fit: () => share() >= 0.8, sure: () => wide <= 0.6 && Math.abs(half - BEST[1]) <= 2 },
    solve: { fit: go(round(BEST[1], 1), round(BEST[2], 1)), sure: go(round(BEST[1], 1), 0.4) },
  };
});
