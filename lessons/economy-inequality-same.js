// Twenty people in two groups, with a Gini that is held at 0.3. The finger moves the edge between the groups: who is poor, and how poor, changes all the time, and the number doesn't.
// With a share p of the people who have a share q of the income, the Gini coefficient is p − q.
visual('economy-inequality-same', (stage) => {
  const N = 20, GINI = 0.3, MEAN = 10, LEAST = N * GINI, BASE = 282, U = 2.9, LEFT = 14, W = 16.6;
  let poor = 9;
  const low = () => MEAN * (1 - GINI * N / poor), high = () => (N * MEAN - poor * low()) / (N - poor);
  const half = () => (poor >= 10 ? 10 * low() : poor * low() + (10 - poor) * high()) / (N * MEAN) * 100, top = () => high() / (N * MEAN) * 100;
  const X = (i) => LEFT + i * W, Y = (v) => BASE - v * U;

  const svg = stage.svg(360, 316, 'Twenty people in two groups, each as tall as the income, and a small curve of who has how much');
  // The small curve: a square with the corner of the curve, which slides along a line parallel to the diagonal.
  const S = [34, 26, 112], sx = (p) => S[0] + p * S[2], sy = (q) => S[1] + S[2] - q * S[2];
  svg.add('path', { d: `M${sx(0)} ${sy(1)}V${sy(0)}H${sx(1)}`, class: 'axis' });
  const gap = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.45' });
  svg.add('path', { d: `M${sx(0)} ${sy(0)}L${sx(1)} ${sy(1)}`, class: 'f dashed' });
  svg.add('path', { d: `M${sx(GINI)} ${sy(0)}L${sx(1)} ${sy(1 - GINI)}`, class: 'b dashed' });
  const curve = svg.add('path', { class: 'e bold' }), corner = svg.add('circle', { r: 5, class: 'e dot' });
  svg.add('text', { x: sx(0) + 6, y: sy(1) + 8, class: 'strong b' }, 'Gini 0.3');
  const people = svg.group(), level = svg.add('line', { x1: LEFT - 6, x2: LEFT + N * W + 4, y1: Y(MEAN), y2: Y(MEAN), class: 'f dashed' });
  svg.add('text', { x: LEFT - 4, y: Y(MEAN) - 7 }, 'mean 10');
  svg.add('line', { x1: LEFT - 6, x2: LEFT + N * W + 4, y1: BASE, y2: BASE, class: 'axis' });
  const names = ['c', 'a'].map((c) => svg.add('text', { y: BASE + 20, class: `middle strong ${c}` }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), edge = svg.add('line', { class: 'e bold' });
  svg.root.insertBefore(edge, halo);

  stage.drawn(() => {
    const [l, h, p] = [low(), high(), poor / N], q = p - GINI;
    people.clear();
    for (let i = 0; i < N; i++) {
      const v = i < poor ? l : h, c = i < poor ? 'c' : 'a', x = X(i) + W / 2, tall = Math.max(v * U, 1.5);
      people.add('rect', { x: x - 6, y: BASE - tall, width: 12, height: tall, rx: Math.min(tall / 2, 5), class: `${c} solid plain`, style: 'fill-opacity:.8' });
    }
    svg.set(gap, { d: `M${sx(0)} ${sy(0)}L${sx(p)} ${sy(q)}L${sx(1)} ${sy(1)}Z` });
    svg.set(curve, { d: `M${sx(0)} ${sy(0)}L${sx(p)} ${sy(q)}L${sx(1)} ${sy(1)}` });
    svg.set(corner, { cx: sx(p), cy: sy(q) });
    const x = X(poor), y = Y(Math.max(MEAN, 10)) - 22;
    svg.set(edge, { x1: x, x2: x, y1: y, y2: BASE });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(names[0], { x: X(poor / 2) }, `${poor} have ${say(l, 1)}`);
    svg.set(names[1], { x: poor > 16 ? LEFT + N * W : X((poor + N) / 2), class: `strong a ${poor > 16 ? 'end' : 'middle'}` }, `${N - poor} ${N - poor > 1 ? 'have' : 'has'} ${say(h, 1)}`);
  });
  stage.numbers(() => `Of 100 coins: [c:the poorer half has ${say(half(), 0)}] | [a:the richest one has ${say(top(), 0)}]`);
  const set = (v) => { poor = limit(Math.round(v), LEAST, N - 1); };
  stage.handle({ at: () => [X(poor), Y(MEAN) - 22], way: 'sideways', to: (x) => set((x - LEFT) / W), axes: [{ label: 'People in the poorer group', min: LEAST, max: N - 1, step: 1, get: () => poor, set }] });
  const go = (n) => () => { poor = n; stage.update(); }, free = () => !stage.held;
  return {
    checks: { rich: () => free() && poor === N - 1, none: () => free() && poor === LEAST, half: () => free() && poor === 10 },
    solve: { rich: go(N - 1), none: go(LEAST), half: go(10) },
  };
});
