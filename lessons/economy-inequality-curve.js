// The Lorenz curve of five fifths of the people, made of the blocks it stacks up: each fifth stands on the ones before it. The finger pulls the curve at four points,
// the blocks follow, and the area between the curve and the straight line is the Gini coefficient.
visual('economy-inequality-curve', (stage) => {
  const BOX = [38, 12, 348, 270], N = 5;
  let sum = [0, 8, 20, 37, 60, 100], base = null; // what the first k fifths have together, in %
  const gini = (l = sum) => { let a = 0; for (let k = 1; k <= N; k++) a += (l[k] + l[k - 1]) / 200 / N; return 1 - 2 * a; };
  /** The curve with point [k] at [v]: pulled down, its neighbors follow where the poorer would have more than the richer, and pulled up, all go toward the straight line. */
  const pulled = (from, k, v) => {
    const even = k * 100 / N, was = from[k];
    if (v >= was) { const t = even - was < 1e-9 ? 0 : (Math.min(v, even) - was) / (even - was); return from.map((l, i) => l + t * (i * 100 / N - l)); }
    const l = from.map((x, i) => (i === k ? Math.max(v, 0) : x));
    // The lower edge around all points: no point lies over a straight line between two others.
    return l.map((x, i) => { let low = x; for (let a = 0; a < i; a++) for (let b = i + 1; b <= N; b++) low = Math.min(low, l[a] + (l[b] - l[a]) * (i - a) / (b - a)); return low; });
  };

  const svg = stage.svg(360, 322, 'A curve over five groups of people, from the poorest to the richest, that shows how much of all income they have together');
  const plot = stage.plot({ svg, x: [0, 100], y: [0, 100], box: BOX, xStep: 20, yStep: 20, xSay: () => '', ySay: (v) => `${v}%` }), { X, Y } = plot;
  for (const v of [20, 40, 60, 80]) svg.add('text', { x: X(v), y: 298, class: 'middle' }, `${v}%`); // under the points, also when they are on the floor
  svg.add('text', { x: 348, y: 317, class: 'end' }, 'people, the poorest first');
  const gap = plot.inside.add('path', { class: 'b area plain', style: 'fill-opacity:.35' });
  const blocks = Array.from({ length: N }, (_, i) => plot.inside.add('rect', { x: X(i * 20) + 1, width: X(20) - X(0) - 2, class: 'a area plain', style: 'fill-opacity:.55' }));
  plot.inside.add('line', { x1: X(0), y1: Y(0), x2: X(100), y2: Y(100), class: 'f dashed bold' });
  const curve = plot.inside.add('path', { class: 'e heavy' });
  const names = blocks.map((_, i) => svg.add('text', { x: X(i * 20 + 10), class: 'middle strong a' }));
  const name = svg.add('text', { x: 56, y: 50, class: 'strong b' });
  svg.add('text', { x: 56, y: 32 }, 'straight line: all the same');
  const grips = [1, 2, 3, 4].map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);

  stage.drawn(() => {
    if (!stage.held) base = null;
    const line = sum.map((v, i) => `${i ? 'L' : 'M'}${X(i * 20)} ${Y(v)}`).join('');
    svg.set(curve, { d: line });
    svg.set(gap, { d: `${line}Z` });
    blocks.forEach((b, i) => {
      const part = sum[i + 1] - sum[i], h = Y(sum[i]) - Y(sum[i + 1]);
      svg.set(b, { y: Y(sum[i + 1]), height: Math.max(h, 0) });
      // Under the block, where nothing else is. Where there is no room, over it, and for the last one inside.
      const low = sum[i] < 6, last = i === N - 1;
      svg.set(names[i], { x: X(i * 20 + 10) + (low && last ? 8 : 0), y: !low ? Y(sum[i]) + 15 : last ? Y(0) - 10 : Y(sum[i]) - h - 8 }, `${say(part, 0)}%`);
    });
    svg.set(name, {}, `Gini ${say(gini())}`);
    grips.forEach((pair, i) => { for (const e of pair) svg.set(e, { cx: X((i + 1) * 20), cy: Y(sum[i + 1]) }); });
  });
  for (const k of [1, 2, 3, 4]) {
    const set = (v) => { base ??= sum; sum = pulled(base, k, limit(Math.round(v), 0, k * 20)); if (!stage.held) base = null; };
    stage.handle({ at: () => [X(k * 20), Y(sum[k])], way: 'upright', to: (x, y) => set(plot.yAt(y)), axes: [{ label: `What the poorest ${k * 20}% have together`, min: 0, max: k * 20, step: 1, get: () => sum[k], set, say: (v) => `${say(v, 0)}%` }] });
  }
  const go = (l) => () => { sum = l; stage.update(); }, free = () => !stage.held;
  return {
    checks: { even: () => free() && gini() < 0.005, one: () => free() && gini() > 0.7999, four: () => free() && Math.abs(gini() - 0.4) < 0.0151 },
    solve: { even: go([0, 20, 40, 60, 80, 100]), one: go([0, 0, 0, 0, 0, 100]), four: go([0, 5, 15, 30, 50, 100]) },
  };
});
