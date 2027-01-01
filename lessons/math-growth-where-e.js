// Where e comes from: 1 grows by 100% in a year, and the interest is paid ever more often. The first payday is pulled to the left.
visual('math-growth-where-e', (stage) => {
  const TIMES = [1, 2, 3, 4, 6, 12, 52, 365, Infinity], NAMES = ['once', '2 times', '3 times', '4 times', '6 times', 'each month', 'each week', 'each day', 'at every moment'];
  let i = 0;
  const n = () => TIMES[i], sum = (k = n()) => (k === Infinity ? Math.E : (1 + 1 / k) ** k);
  /** What is there at the time t of a year: the 1, the interest on it, and the interest on interest. */
  const at = (t) => { if (n() === Infinity) return [1, t, Math.exp(t) - 1 - t]; const k = Math.floor(t * n() + 1e-9); return [1, k / n(), (1 + 1 / n()) ** k - 1 - k / n()]; };

  const svg = stage.svg(360, 290, 'A sum of money over one year, as columns that grow at each payday');
  const plot = stage.plot({ svg, x: [0, 1.14], y: [0, 3], box: [30, 14, 348, 256], xStep: 0.25, yStep: 1, xSay: (v) => say(v * 12) });
  const fills = ['a', 'b', 'c'].map((c) => plot.inside.add('path', { class: `${c} area plain` })), edge = plot.inside.add('path', { class: 'e bold' });
  const roof = svg.add('line', { x1: plot.left, x2: plot.right, y1: plot.Y(Math.E), y2: plot.Y(Math.E), class: 'c dashed bold' });
  const names = [['a', 'the 1', 0.5], ['b', 'interest on it', 1.3], ['c', 'interest on interest', 0]].map(([c, t, y]) => svg.add('text', { x: plot.X(0.97), y: plot.Y(y) + 5, class: `${c} end` }, t));
  const value = svg.add('text', { x: plot.right, class: 'e strong end' });
  svg.add('text', { x: (plot.left + plot.right) / 2, y: 287, class: 'middle' }, 'months');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const X = (t) => plot.X(t).toFixed(1), Y = (v) => plot.Y(v).toFixed(1);
  /** The upper edge of the first [parts] kinds of money: steps at the paydays, or a smooth curve where they are too narrow to see. */
  function top(parts) {
    const high = (t) => at(t).slice(0, parts).reduce((a, b) => a + b, 0), list = [];
    if (n() > 12) for (let k = 0; k <= 40; k++) list.push([k / 40, high(k / 40)]);
    else for (let k = 0; k <= n(); k++) { if (k) list.push([k / n(), high((k - 1) / n())]); list.push([k / n(), high(k / n())]); }
    return [...list, [1.14, high(1)]];
  }
  /** Where the point is. The last paydays are too near the start to be told apart, so they lie a little further right. */
  const px = (k = i) => plot.X(0) + ({ 6: 16, 7: 8, 8: 0 }[k] ?? (plot.X(1) - plot.X(0)) / TIMES[k]);
  const spot = () => [px(), plot.Y(1 + 1 / n())];
  stage.drawn(() => {
    const tops = [1, 2, 3].map(top), line = (list) => list.map(([t, v]) => `${X(t)} ${Y(v)}`).join('L');
    tops.forEach((list, k) => svg.set(fills[k], { d: `M${line(list)}L${(k ? [...tops[k - 1]].reverse() : [[1.14, 0], [0, 0]]).map(([t, v]) => `${X(t)} ${Y(v)}`).join('L')}Z` }));
    svg.set(edge, { d: `M${line(tops[2])}` });
    svg.show(roof, i >= 6);
    svg.set(names[2], { x: plot.X(0.7), y: plot.Y(2.4) + 5 }); // over the curve, beside the red part
    svg.show(names[1], i >= 3);
    svg.show(names[2], i >= 5);
    svg.set(value, { y: plot.Y(sum()) - 10 }, n() === Infinity ? 'e' : say(sum(), 3));
    const [x, y] = spot();
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
  });
  stage.numbers(() => `paid **${NAMES[i]}** | ${n() === Infinity ? '$e \\approx 2.718$' : `$\\left( 1 + \\frac{1}{${n()}} \\right)^{${n()}} ${is(sum(), 3).replace('≈', '\\approx')}$`}`);
  stage.handle({
    at: spot, to: (x) => { i = TIMES.reduce((best, _, k) => (Math.abs(px(k) - x) < Math.abs(px(best) - x) ? k : best), 0); }, way: 'sideways',
    axes: [{ label: 'How often interest is paid', min: 0, max: 8, step: 1, get: () => i, set: (v) => { i = v; }, say: () => `${NAMES[i]}, ${say(sum(), 3)} at the end` }],
  });
  const set = (k) => () => { i = k; stage.update(); };
  return { checks: { half: () => i === 1, month: () => i === 5, always: () => i === 8 }, solve: { half: set(1), month: set(5), always: set(8) } };
});
