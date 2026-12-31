// a sin x + b cos x: two arrows at a right angle turn together, so their heights are the two waves. The arrow from the start of the
// first to the end of the second turns with them, and its height is the sum: again one wave.
visual('math-ident-two-waves-one', (stage) => {
  const W = 360, H = 232, X = 102, Y = 112, U = 17, LEFT = 214, WIDE = 138, MOST = 4;
  let a = 2, b = 2.5, turn = 25;
  const rad = (d) => d * Math.PI / 180, long = () => Math.hypot(a, b), phi = () => Math.atan2(b, a) * 180 / Math.PI;
  const height = (x) => a * Math.sin(rad(x)) + b * Math.cos(rad(x));
  const XX = (deg) => LEFT + deg / 360 * WIDE, tip = () => [X + U * long() * Math.cos(rad(turn + phi())), Y - U * long() * Math.sin(rad(turn + phi()))];
  const elbow = () => [X + U * a * Math.cos(rad(turn)), Y - U * a * Math.sin(rad(turn))];
  const set = (na, nb) => { [a, b] = [limit(snap(na, 0.5), 0.5, MOST), limit(snap(nb, 0.5), 0.5, MOST)]; };

  const svg = stage.svg(W, H, 'Two arrows at a right angle that turn together, the arrow of both, and the three waves of their heights');
  const ring = svg.add('circle', { cx: X, cy: Y, class: 'c dashed' });
  svg.add('line', { x1: 4, x2: 200, y1: Y, y2: Y, class: 'axis' });
  const base = svg.add('line', { x1: X, y1: Y, y2: Y, class: 'f' });
  svg.add('line', { x1: LEFT, x2: LEFT, y1: 10, y2: 214, class: 'axis' });
  svg.add('line', { x1: LEFT, x2: LEFT + WIDE, y1: Y, y2: Y, class: 'axis' });
  for (const v of [90, 180, 270, 360]) {
    svg.add('line', { x1: XX(v), x2: XX(v), y1: 10, y2: 214, class: 'grid' });
    if (v % 180 === 0) svg.add('text', { x: XX(v) - (v === 360 ? 8 : 0), y: H - 2, class: 'middle' }, `${v}°`);
  }
  svg.add('text', { x: LEFT, y: H - 2, class: 'middle' }, '0°');
  const waves = ['a', 'd', 'c heavy'].map((c) => svg.add('path', { class: c }));
  const link = svg.add('line', { class: 'c dashed' }), now = svg.add('line', { y1: 10, y2: 214, class: 'f dashed' }), dot = svg.add('circle', { r: 6, class: 'c dot' });
  const arrows = ['a bold', 'd bold', 'c heavy'].map((c) => svg.arrow(c));
  const names = [['a', 'a'], ['d', 'b']].map(([c, t]) => svg.add('text', { class: `${c} strong middle` }, t));
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  const line = (f) => { let d = ''; for (let v = 0; v <= 360; v += 5) d += `${d ? 'L' : 'M'}${round(XX(v), 1)} ${round(Y - U * f(v), 1)}`; return d; };

  function draw() {
    const p = tip(), e = elbow(), y = Y - U * height(turn), out = [Math.cos(rad(turn)), -Math.sin(rad(turn))];
    svg.set(ring, { r: U * long() });
    svg.set(base, { x2: X + U * a });
    arrows[0].to(X, Y, ...e);
    arrows[1].to(...e, ...p);
    arrows[2].to(X, Y, ...p);
    // Outside of the triangle: below the first arrow, and beyond the second.
    svg.set(names[0], { x: (X + e[0]) / 2 - out[1] * 13, y: (Y + e[1]) / 2 + out[0] * 13 + 5 });
    svg.set(names[1], { x: (e[0] + p[0]) / 2 + out[0] * 13, y: (e[1] + p[1]) / 2 + out[1] * 13 + 5 });
    [(v) => a * Math.sin(rad(v)), (v) => b * Math.cos(rad(v)), height].forEach((f, i) => svg.set(waves[i], { d: line(f) }));
    svg.set(link, { x1: p[0], x2: XX(turn), y1: y, y2: y });
    svg.set(now, { x1: XX(turn), x2: XX(turn) });
    svg.set(dot, { cx: XX(turn), cy: y });
    for (const c of [halo, grip]) svg.set(c, { cx: p[0], cy: p[1] });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:${say(a)} · sin x] + [d:${say(b)} · cos x] ${is(height(turn))} | [c:long arrow ${is(long())}]`);
  stage.handle({
    at: tip,
    // The finger's place, turned back by x: how far along the first arrow, and how far beside it.
    to: (x, y) => { const [dx, dy] = [(x - X) / U, (Y - y) / U], c = Math.cos(rad(turn)), s = Math.sin(rad(turn)); set(dx * c + dy * s, dy * c - dx * s); },
    axes: [{ label: 'Length a', min: 0.5, max: MOST, step: 0.5, get: () => a, set: (v) => set(v, b) }, { label: 'Length b', min: 0.5, max: MOST, step: 0.5, get: () => b, set: (v) => set(a, v) }],
  });
  stage.slider({ label: 'Turn both arrows', letter: 'x', color: 'f', min: 0, max: 360, get: () => turn, set: (v) => { turn = v; }, say: (v) => `${v}°` });
  const go = (x, y, t) => () => { [a, b, turn] = [x, y, t]; stage.update(); };
  return {
    checks: { five: () => a === 3 && b === 4, top: () => a === 3 && b === 4 && Math.abs(turn + phi() - 90) < 3, half: () => a === b && Math.abs(turn - 45) <= 2 },
    solve: { five: go(3, 4, 0), top: go(3, 4, 37), half: go(3, 3, 45) },
  };
});
