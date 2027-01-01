// 1, -1/2, 1/3, -1/4 … added in two orders: plus and minus in turn, or always the next one that leads toward a line which the finger pulls.
visual('engineering-math-sums-order', (stage) => {
  let toward = 0, goal = 1, count = 8;

  // ---- The numbers ----
  /** The first [n] terms in the order of now, as 1, -2, 3 for 1, -1/2, 1/3. Each is taken once. */
  const order = (n) => {
    if (!toward) return Array.from({ length: n }, (_, k) => (k % 2 ? -(k + 1) : k + 1));
    const out = [];
    let sum = 0, plus = 1, minus = 2;
    while (out.length < n) {
      if (sum <= goal + 1e-12) { out.push(plus); sum += 1 / plus; plus += 2; } else { out.push(-minus); sum -= 1 / minus; minus += 2; }
    }
    return out;
  };
  const sums = (list) => { let s = 0; return [0, ...list.map((k) => (s += 1 / k))]; };

  const svg = stage.svg(360, 290, 'A zigzag of sums that closes in on a line');
  const plot = stage.plot({ svg, x: [0, 60], y: [-1.15, 2.1], box: [30, 8, 352, 266], xStep: 20, yStep: 1, grid: true, numbers: false });
  for (const v of [-1, 0, 1, 2]) svg.add('text', { x: 24, y: plot.Y(v) + 4, class: 'end' }, say(v));
  svg.add('text', { x: 352, y: 284, class: 'end' }, 'number of terms');
  const place = plot.inside.add('path', { class: 'e dashed bold', d: `M${plot.X(0)} ${plot.Y(Math.LN2)}H352` }), rope = plot.inside.add('path', { class: 'e dashed bold' });
  const ups = plot.inside.add('path', { class: 'a bold' }), downs = plot.inside.add('path', { class: 'c bold' }), flats = plot.inside.add('path', { class: 'f' }), last = svg.add('circle', { r: 5, class: 'd dot' });
  const grips = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const scale = () => 320 / Math.max(12, count + 2);
  const at = () => [336, plot.Y(goal)];

  stage.drawn(() => {
    const list = order(count), s = sums(list), w = scale(), d = ['', '', ''];
    list.forEach((k, i) => {
      const x = plot.X(0) + (i + 0.5) * w;
      d[k > 0 ? 0 : 1] += `M${x.toFixed(1)} ${plot.Y(s[i]).toFixed(1)}V${plot.Y(s[i + 1]).toFixed(1)}`;
      d[2] += `M${x.toFixed(1)} ${plot.Y(s[i + 1]).toFixed(1)}h${w.toFixed(1)}`;
    });
    [ups, downs, flats].forEach((e, i) => svg.set(e, { d: d[i], style: i < 2 ? `stroke-width:${limit(w * 0.5, 2.5, 7)}` : '' }));
    svg.set(last, { cx: plot.X(0) + (count + 0.5) * w, cy: plot.Y(s.at(-1)) });
    svg.show(place, !toward);
    svg.show(rope, toward);
    svg.set(rope, { d: `M${plot.X(0)} ${plot.Y(goal)}H352` });
    for (const g of grips) { svg.show(g, toward); svg.set(g, { cx: at()[0], cy: at()[1] }); }
  });
  const term = (k) => (k === 1 ? '[a:+ 1]' : k > 0 ? `[a:+ 1/${k}]` : `[c:− 1/${-k}]`);
  stage.numbers(() => `${order(Math.min(count, 7)).map(term).join(' ')}${count > 7 ? ' …' : ''} | [d:Sum] of ${count} ${count > 1 ? 'terms' : 'term'} ${is(sums(order(count)).at(-1))}`);
  const aim = (v) => { goal = snap(limit(v, -0.8, 1.8), 0.05); };
  const handle = stage.handle({ at, way: 'upright', to: (_, y) => aim(plot.yAt(y)), axes: [{ label: 'The line', min: -0.8, max: 1.8, step: 0.05, get: () => goal, set: aim }] });
  const choose = (i) => { toward = i; handle.show(!!i); };
  handle.show(false);
  stage.choice({ label: 'The order', options: ['In turn', 'Toward the line'], get: () => toward, set: choose });
  stage.slider({ label: 'Terms', min: 1, max: 60, get: () => count, set: (v) => { count = v; } });
  const go = (i, g, n) => () => { choose(i); goal = g; count = n; stage.update(); };
  return {
    checks: {
      turns: () => !stage.held && !toward && count >= 30,
      high: () => !stage.held && toward === 1 && goal === 1.5 && count >= 30,
      low: () => !stage.held && toward === 1 && goal < 0 && count >= 30,
    },
    solve: { turns: go(0, 1, 40), high: go(1, 1.5, 40), low: go(1, -0.5, 40) },
  };
});
