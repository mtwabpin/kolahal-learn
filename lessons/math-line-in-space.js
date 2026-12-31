// Two lines in space, each a point and a direction. A slider for each moves a point along it. Seen from above they always
// cross, and turning shows that one passes over the other, until it is lowered.
visual('math-line-in-space', (stage) => {
  const A = [0, 1, 1], D = [2, 1, 1], B = [1, 6], E = [1, -1, 0], T = [-0.5, 3], S = [0, 5], MIDDLE = [3, 3.2, 2.2];
  let t = 1.5, s = 1, high = 5;
  const along = (p, d, k) => p.map((v, i) => v + d[i] * k);
  const P = () => along(A, D, t), start = () => [...B, high], Q = () => along(start(), E, s);
  const over = () => P()[0] === Q()[0] && P()[1] === Q()[1];
  const gap = () => Math.hypot(...P().map((v, i) => v - Q()[i]));
  const at = ([x, y, z]) => [y - MIDDLE[1], z - MIDDLE[2], x - MIDDLE[0]];
  const bar = (a, b, r, color) => ({ a: at(a), b: at(b), r, color });
  /** An arrow of bars: they get thinner toward the tip. */
  function arrow(a, b, r, color) {
    const l = Math.hypot(...b.map((v, i) => v - a[i])), k = (f) => a.map((v, i) => v + (b[i] - v) * f), head = Math.min(0.55 / l, 0.5), N = 9;
    return [bar(a, k(1 - head), r, color), ...Array.from({ length: N }, (_, i) => bar(k(1 - head * (1 - i / N)), k(1 - head * (1 - (i + 1) / N)), Math.max(0.02, r * 2.6 * (1 - i / N)), color))];
  }

  const model = stage.solid({ height: 290, label: 'Two lines over a floor, with a point on each', turn: [-1.1, 0.62], spin: false });
  model.label(at([7, 0, 0]), 'x', 'f');
  model.label(at([0, 7, 0]), 'y', 'f');
  model.label(at([0, 0, 5.6]), 'z', 'f');
  model.label(at([0, 1, 0.45]), 'a', 'a');
  model.label(at([1.1, 1.5, 2.1]), 'd', 'b');
  const names = [model.label(at(A), 'P', 'd'), model.label(at(A), 'Q', 'c')];
  function draw() {
    const p = P(), q = Q(), bars = [], down = ([x, y]) => [x, y, 0];
    for (let k = 0; k <= 6; k++) bars.push(bar([k, 0, 0], [k, 6, 0], 0.012, 'line'), bar([0, k, 0], [6, k, 0], 0.012, 'line'));
    bars.push(bar([0, 0, 0], [6.6, 0, 0], 0.025, 'f'), bar([0, 0, 0], [0, 6.6, 0], 0.025, 'f'), bar([0, 0, 0], [0, 0, 5.2], 0.025, 'f'));
    bars.push(bar(along(A, D, T[0]), along(A, D, T[1]), 0.05, 'd'), bar(along(start(), E, S[0]), along(start(), E, S[1]), 0.05, 'c'));
    bars.push(...arrow([0, 0, 0], A, 0.085, 'a'), ...arrow(A, along(A, D, 1), 0.085, 'b'));
    // Straight down from each point, so that its place over the floor can be seen.
    bars.push(bar(p, down(p), 0.022, 'd'), bar(q, down(q), 0.022, 'c'));
    model.load({
      bars, around: 4.7,
      balls: [...[0, 1, 2, 3].map((k) => ({ p: at(along(A, D, k)), r: 0.11, color: 'b' })), { p: at(p), r: 0.2, color: 'd' }, { p: at(q), r: 0.2, color: 'c' }, { p: at(down(p)), r: 0.09, color: 'd' }, { p: at(down(q)), r: 0.09, color: 'c' }, { p: at([0, 0, 0]), r: 0.1, color: 'text' }],
    });
    // Beside the points: the higher one's name over it, the other's under it.
    names[0].move(at([p[0], p[1], p[2] + (p[2] >= q[2] && gap() > 0 ? 0.6 : -0.6)]));
    names[1].move(at([q[0], q[1], q[2] + (p[2] >= q[2] && gap() > 0 ? -0.6 : 0.6)]));
  }
  stage.drawn(draw);
  const list = (p) => `(${p.map((v) => say(v)).join(', ')})`;
  stage.numbers(() => `[d:P] ${list(P())} | [c:Q] ${list(Q())} | ${gap() ? `Gap ${is(gap())}` : '**They meet**'}`);
  stage.slider({ label: 'along the first line', letter: 't', color: 'd', min: T[0], max: T[1], step: 0.5, get: () => t, set: (v) => { t = v; } });
  stage.slider({ label: 'along the second line', letter: 's', color: 'c', min: S[0], max: S[1], step: 0.5, get: () => s, set: (v) => { s = v; } });
  stage.stepper({ label: 'Height of the second line', color: 'c', min: 1, max: 5, get: () => high, set: (v) => { high = v; } });
  const go = (...v) => () => { [t, s, high] = v; stage.update(); };
  return {
    checks: { reach: () => t === 3, above: () => over() && gap() > 0, meet: () => gap() === 0 },
    solve: { reach: go(3, 1, 5), above: go(2, 3, 5), meet: go(2, 3, 3) },
  };
});
