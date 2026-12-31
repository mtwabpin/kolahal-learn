// A cubic held at its two turning points, a top and a bottom. They fix the whole curve, and so how often it meets the x axis.
visual('math-poly-turning-points', (stage) => {
  const SIDE = 4, HIGH = 5;
  let top = [-2, -2], low = [1, -4];
  /** The only cubic that has its top and its bottom there. */
  const value = (x) => { const t = (x - top[0]) / (low[0] - top[0]); return top[1] + (low[1] - top[1]) * t * t * (3 - 2 * t); };
  const root = (from, to) => { for (let k = 0; k < 50; k++) { const m = (from + to) / 2; if (value(m) * value(to) > 0) to = m; else from = m; } return (from + to) / 2; };
  /** Where it is 0, from the left to the right. A turning point on the axis is one place, where the curve only touches. */
  function zeros() {
    const out = [];
    if (top[1] > 0) out.push(root(top[0] - 100, top[0]));
    if (top[1] === 0) out.push(top[0]);
    if (top[1] > 0 && low[1] < 0) out.push(root(top[0], low[0]));
    if (low[1] === 0) out.push(low[0]);
    if (low[1] < 0) out.push(root(low[0], low[0] + 100));
    return out;
  }

  const svg = stage.svg(360, 316, 'A cubic curve with two points to pull, its top and its bottom');
  const plot = stage.plot({ svg, x: [-5.5, 5.5], y: [-6.2, 6.2], box: [10, 6, 350, 310], xStep: 1, yStep: 2, xName: 'x', yName: 'y', numbers: false });
  // Only the x axis has numbers: the heights are under the drawing, and numbers here would be in the way of the names.
  for (let x = -5; x <= 5; x++) if (x) svg.add('text', { x: plot.X(x), y: plot.Y(0) + 16, class: 'middle' }, say(x));
  const curve = plot.curve(value, 'e bold');
  const tangents = ['a', 'b'].map((c) => svg.add('line', { class: `${c} bold` }));
  const dots = [0, 1, 2].map(() => svg.add('circle', { cy: plot.Y(0), r: 6.5, class: 'd dot' }));
  const grips = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const names = ['top', 'bottom'].map((n, i) => svg.add('text', { class: `${'ab'[i]} strong middle` }, n));
  stage.drawn(() => {
    curve.redo(value);
    [top, low].forEach(([x, y], i) => {
      const [px, py] = [plot.X(x), plot.Y(y)];
      svg.set(tangents[i], { x1: px - 26, x2: px + 26, y1: py, y2: py });
      for (const e of grips[i]) svg.set(e, { cx: px, cy: py });
      // Outside of the bend, unless the numbers of the axis are there.
      const under = i ? y !== 1 : y === -1 || y === -2;
      svg.set(names[i], { x: px, y: py + (under ? 31 : -20) });
    });
    const all = zeros();
    dots.forEach((dot, i) => {
      const on = all[i] !== undefined && Math.abs(all[i]) < 5.5;
      svg.show(dot, on);
      if (on) svg.set(dot, { cx: plot.X(all[i]) });
    });
  });
  stage.numbers(() => {
    const all = zeros(), out = all.find((x) => Math.abs(x) >= 5.5);
    return `[d:Zeros]: **${all.length}**${out === undefined ? '' : `, ${all.length > 1 ? 'one of them ' : ''}outside the picture at ≈ ${say(out, 1)}`} | [a:top] ${say(top[1])}, [b:bottom] ${say(low[1])}`;
  });
  // The top stays above the bottom and to the left of it.
  const setTop = (x, y) => { top = [limit(Math.round(x), -SIDE, low[0] - 2), limit(Math.round(y), low[1] + 1, HIGH - 1)]; };
  const setLow = (x, y) => { low = [limit(Math.round(x), top[0] + 2, SIDE), limit(Math.round(y), 1 - HIGH, top[1] - 1)]; };
  const pull = (name, get, set) => stage.handle({
    at: () => [plot.X(get()[0]), plot.Y(get()[1])], to: (x, y) => set(plot.xAt(x), plot.yAt(y)),
    axes: [
      { label: `${name}, sideways`, min: -SIDE, max: SIDE, step: 1, get: () => get()[0], set: (v) => set(v, get()[1]) },
      { label: `${name}, up and down`, min: 1 - HIGH, max: HIGH - 1, step: 1, get: () => get()[1], set: (v) => set(get()[0], v) },
    ],
  });
  pull('Top', () => top, setTop);
  pull('Bottom', () => low, setLow);
  const go = (t, l) => () => { [top, low] = [t, l]; stage.update(); };
  return {
    checks: { three: () => zeros().length === 3, two: () => zeros().length === 2, left: () => low[1] > 0 },
    solve: { three: go([-2, 3], [1, -4]), two: go([-2, 4], [1, 0]), left: go([-1, 4], [2, 2]) },
  };
});
