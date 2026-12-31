// Three factors, each a row that is minus to the left of its zero and plus to the right of it. The curve above is their product: it changes
// its side at each zero where an odd number of rows change their sign, and turns back where two do so at once.
visual('math-poly-sign-rows', (stage) => {
  const END = 3, ROWS = [212, 260, 308], COLORS = ['a', 'b', 'd'];
  const at = [-3, 0, 2];
  const value = (x) => at.reduce((p, z) => p * (x - z), 1);
  const times = (z) => at.filter((v) => v === z).length;

  const svg = stage.svg(360, 326, 'The curve of a product of three factors, and under it a row of signs for each factor');
  const plot = stage.plot({ svg, x: [-4, 4], y: [-1.2, 1.2], box: [16, 6, 344, 184], xStep: 1, yStep: 5, xName: 'x' });
  const side = plot.area(() => 0, -4, 4), curve = plot.curve(() => 0);
  const parts = ROWS.map((y, i) => {
    const c = COLORS[i];
    return {
      up: svg.add('line', { y1: plot.Y(0) + 24, y2: y, class: `${c} dashed` }),
      less: svg.add('line', { x1: plot.left, y1: y, y2: y, class: 'f bold dashed' }),
      more: svg.add('line', { x2: plot.right, y1: y, y2: y, class: `${c} heavy` }),
      minus: svg.add('text', { y: y - 8, class: 'f strong middle' }, '−'), plus: svg.add('text', { y: y - 8, class: `${c} strong middle` }, '+'),
      halo: svg.add('circle', { cy: y, r: 14, class: `${c} halo` }), grip: svg.add('circle', { cy: y, r: 8, class: `${c} grip` }),
      zero: svg.add('circle', { cy: plot.Y(0), r: 5.5, class: `${c} dot` }),
    };
  });
  const many = svg.add('text', { y: plot.Y(0) - 14, class: 'strong middle' });

  /** Beside the upright lines of the other rows, not on one. */
  const free = (x) => (at.some((z) => Math.abs(plot.X(z) - x) < 9) ? x - 14 : x);
  stage.drawn(() => {
    // The height is fitted: the largest bend between the zeros fills the picture.
    const low = Math.min(...at), high = Math.max(...at);
    let most = 3;
    for (let k = 0; k <= 60; k++) most = Math.max(most, Math.abs(value(low + (high - low) * k / 60)));
    const f = (x) => value(x) / most * 0.95;
    curve.redo(f);
    side.redo(f, -4, 4);
    parts.forEach((p, i) => {
      const x = plot.X(at[i]);
      for (const e of [p.halo, p.grip, p.zero]) svg.set(e, { cx: x });
      svg.set(p.up, { x1: x, x2: x });
      svg.set(p.less, { x2: x });
      svg.set(p.more, { x1: x });
      svg.set(p.minus, { x: free((plot.left + x) / 2) });
      svg.set(p.plus, { x: free((plot.right + x) / 2) });
    });
    const twice = at.find((z) => times(z) > 1);
    svg.show(many, twice !== undefined);
    // Beside the curve and not on it: it touches from above or from below.
    if (twice !== undefined) svg.set(many, { x: plot.X(twice), y: plot.Y(0) + (times(twice) === 2 && f(twice + 0.1) > 0 ? 36 : -14) }, times(twice) === 2 ? 'double' : 'triple');
  });
  const factor = (z, i) => (z ? `(\\${COLORS[i]}{x ${z < 0 ? '+' : '-'} ${Math.abs(z)}})` : `\\${COLORS[i]}{x}`);
  stage.numbers(() => `$y = ${at.map(factor).sort((p, q) => q.length < p.length ? 1 : q.length > p.length ? -1 : 0).join('')}$`);
  ROWS.forEach((y, i) => {
    const set = (v) => { at[i] = limit(Math.round(v), -END, END); };
    stage.handle({ at: () => [plot.X(at[i]), y], to: (x) => set(plot.xAt(x)), way: 'sideways', axes: [{ label: `Zero of the factor ${i + 1}`, min: -END, max: END, step: 1, get: () => at[i], set }] });
  });
  const are = (...list) => [...at].sort((p, q) => p - q).join() === list.join();
  const go = (...list) => () => { list.forEach((z, i) => { at[i] = z; }); stage.update(); };
  return {
    checks: { three: () => are(-2, 1, 3), touch: () => are(-2, 1, 1), flat: () => at.every((z) => z === at[0]) },
    solve: { three: go(-2, 1, 3), touch: go(-2, 1, 1), flat: go(1, 1, 1) },
  };
});
