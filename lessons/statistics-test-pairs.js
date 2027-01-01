// The same people twice: a line for each person from before to after, and at the right only what changed. Pulling the people apart makes two separate
// groups useless to compare, and leaves the changes as they are. Both t-tests are worked out from the same 16 numbers. Invented people.
visual('statistics-test-pairs', (stage) => {
  const W = 360, H = 264, N = 8, MEAN = 40, GAIN = 3, X = [62, 196], ZERO = 178, FIRST = 258, STEP = 12;
  /** Numbers moved and stretched so that their mean is 0 and their standard deviation 1, after what goes along with [other] is taken out. */
  function plain(list, other) {
    let l = list.map((v) => v - list.reduce((s, w) => s + w, 0) / N);
    if (other) { const k = l.reduce((s, v, i) => s + v * other[i], 0) / (N - 1); l = l.map((v, i) => v - k * other[i]); }
    const sd = Math.sqrt(l.reduce((s, v) => s + v * v, 0) / (N - 1));
    return l.map((v) => v / sd);
  }
  const level = plain([1.5, 1, 0.55, 0.15, -0.2, -0.6, -1, -1.4]), luck = plain([-0.4, 0.5, -1.2, 0.5, -0.4, 1.7, 0.2, -0.9], level), TOP = luck.indexOf(Math.max(...luck));
  let apart = 9, uneven = 2.5; // standard deviations: of the people, and of their changes, in kg
  const change = (i) => GAIN + uneven * luck[i], before = (i) => MEAN + apart * level[i] - change(i) / 2, after = (i) => before(i) + change(i);
  /** The errors: of the mean change, and of the gap between two groups of eight that don't belong together. */
  const pairs = () => uneven / Math.sqrt(N), groups = () => Math.sqrt((2 * apart ** 2 + uneven ** 2 / 2) / N);
  function tails(v, f) { // both tails of Student's t with f degrees of freedom, by Simpson's rule
    const part = (to) => { let s = 0; for (let k = 0; k <= 400; k++) s += Math.cos(to * k / 400) ** (f - 1) * (k % 400 ? (k % 2 ? 4 : 2) : 1); return s * to / 1200; };
    return Math.max(0, 1 - part(Math.atan(Math.abs(v) / Math.sqrt(f))) / part(Math.PI / 2));
  }
  const pPairs = () => tails(GAIN / pairs(), N - 1), pGroups = () => tails(GAIN / groups(), 2 * N - 2);

  const svg = stage.svg(W, H, 'Eight lines from before to after, one for each person, and beside them the change of each person over a line at zero');
  const Y = (v) => 138 - (v - MEAN) * 5, Z = (v) => ZERO - v * 9;
  for (const v of [20, 30, 40, 50, 60]) {
    svg.add('line', { x1: 40, x2: 214, y1: Y(v), y2: Y(v), class: 'grid' });
    svg.add('text', { x: 24, y: Y(v) + 4, class: 'end' }, v);
  }
  svg.add('text', { x: 4, y: 14, }, 'kg');
  svg.add('text', { x: X[0], y: 14, class: 'middle strong' }, 'before');
  svg.add('text', { x: X[1], y: 14, class: 'middle strong' }, 'after');
  svg.add('text', { x: 300, y: 14, class: 'middle strong' }, 'change');
  const mean = svg.add('rect', { x: 246, width: 106, class: 'e area plain' }), middle = svg.add('line', { x1: 246, x2: 352, y1: Z(GAIN), y2: Z(GAIN), class: 'e bold' });
  svg.add('line', { x1: 246, x2: 352, y1: ZERO, y2: ZERO, class: 'axis' });
  svg.add('text', { x: 240, y: ZERO + 4, class: 'end' }, '0');
  const bars = X.map(() => svg.add('path', { class: 'f', style: 'stroke-width:3' }));
  const lines = level.map(() => svg.add('line', { class: 'bold' })), dots = level.map(() => X.map(() => svg.add('circle', { r: 4.5, class: 'a dot', style: 'stroke-width:1.2' })));
  const stems = level.map(() => svg.add('line', { class: 'bold' })), tops = level.map(() => svg.add('circle', { r: 4.5, class: 'e dot', style: 'stroke-width:1.2' }));
  const grips = ['a', 'e'].map((c) => [14, 8].map((r, i) => svg.add('circle', { r, class: `${c} ${i ? 'grip' : 'halo'}` })));

  function draw() {
    level.forEach((_, i) => {
      const up = change(i) >= 0 ? 'd' : 'c', x = FIRST + i * STEP;
      svg.set(lines[i], { x1: X[0], y1: Y(before(i)), x2: X[1], y2: Y(after(i)), class: `${up} bold` });
      [before(i), after(i)].forEach((v, k) => svg.set(dots[i][k], { cx: X[k], cy: Y(v) }));
      svg.set(stems[i], { x1: x, x2: x, y1: ZERO, y2: Z(change(i)), class: `${up} bold` });
      svg.set(tops[i], { cx: x, cy: Z(change(i)) });
    });
    svg.set(mean, { y: Z(GAIN + pairs()), height: 2 * pairs() * 9 });
    // Beside the dots: the mean of each group, and the error it has as a group of its own.
    const se = Math.sqrt((apart ** 2 + uneven ** 2 / 4) / N);
    bars.forEach((e, k) => { const x = X[k] + (k ? 16 : -16), m = MEAN + (k - 0.5) * GAIN; svg.set(e, { d: `M${x} ${round(Y(m - se), 1)}V${round(Y(m + se), 1)}M${x - 5} ${round(Y(m), 1)}h10` }); });
    for (const e of grips[0]) svg.set(e, { cx: X[0], cy: Y(before(0)) });
    for (const e of grips[1]) svg.set(e, { cx: FIRST + TOP * STEP, cy: Z(change(TOP)) });
  }
  stage.drawn(draw);
  // Close to 0.05 with one digit more, so that it can be seen on which side it is.
  const p = (v) => (v < 0.001 ? '< 0.001' : is(v, Math.abs(v - 0.05) < 0.0005 ? 4 : 3));
  stage.numbers(() => `[e:same people]: $p$ ${p(pPairs())} | as two groups: $p$ ${p(pGroups())}`);
  const setApart = (v) => { apart = limit(snap(v, 0.5), 2, 12); }, setUneven = (v) => { uneven = limit(snap(v, 0.5), 1, 6); };
  stage.handle({ at: () => [X[0], Y(before(0))], way: 'upright', to: (x, y) => setApart(((138 - y) / 5 + change(0) / 2) / level[0]),
    axes: [{ label: 'How much the people differ', min: 2, max: 12, step: 0.5, get: () => apart, set: setApart, say: (v) => `standard deviation ${say(v)} kg` }] });
  stage.handle({ at: () => [FIRST + TOP * STEP, Z(change(TOP))], way: 'upright', to: (x, y) => setUneven(((ZERO - y) / 9 - GAIN) / luck[TOP]),
    axes: [{ label: 'How much the changes differ', min: 1, max: 6, step: 0.5, get: () => uneven, set: setUneven, say: (v) => `standard deviation ${say(v)} kg` }] });
  return {
    checks: { alike: () => !stage.held && pGroups() < 0.05, differ: () => !stage.held && apart === 12, uneven: () => !stage.held && pPairs() > 0.05 },
    solve: { alike: () => { apart = 2; stage.update(); }, differ: () => { apart = 12; stage.update(); }, uneven: () => { uneven = 4.5; stage.update(); } },
  };
});
