// The exact values of 30°, 45° and 60°: a square and a triangle with equal sides are folded in half.
visual('math-circle-exact-values', (stage) => {
  const LEFT = 56, FOOT = 250, UNIT = [180, 110], MOST = [1.05, 1.1];
  let shape = 0; // 0 the square with the side 1, 1 the triangle with the side 2
  const fold = [0, 0], sizes = [1, 1]; // how far each is folded, 0 to 1, and its size
  const size = () => { const v = sizes[shape]; return [0.5, Math.SQRT1_2, 1].find((t) => Math.abs(v - t) < 0.02) ?? v; };
  const done = () => fold[shape] === 1, u = () => UNIT[shape] * size();
  /** The corners: P stays, R is the other end of the fold, Q is folded onto its mirror image S. F is where the right angle is afterwards. */
  function corners() {
    const s = u(), P = [LEFT, FOOT];
    if (!shape) return { P, R: [LEFT + s, FOOT - s], Q: [LEFT, FOOT - s], S: [LEFT + s, FOOT], F: [LEFT + s, FOOT], axis: [P, [LEFT + s, FOOT - s]] };
    const R = [LEFT + s, FOOT - s * Math.sqrt(3)], F = [LEFT + s, FOOT];
    return { P, R, Q: [LEFT + 2 * s, FOOT], S: P, F, axis: [F, R] };
  }
  const flap = () => { const { Q, S } = corners(), t = fold[shape]; return [Q[0] + (S[0] - Q[0]) * t, Q[1] + (S[1] - Q[1]) * t]; };
  /** A length: with its root where the size has one, or rounded. */
  const ROOTS = [{ 1: ['1', '1', '√2'], [Math.SQRT1_2]: ['½√2', '½√2', '1'] }, { 1: ['1', '√3', '2'], 0.5: ['½', '½√3', '1'] }];
  const lengths = () => ROOTS[shape][size()] ?? (shape ? [1, Math.sqrt(3), 2] : [1, 1, Math.SQRT2]).map((v) => say(v * size()));

  const svg = stage.svg(360, 290, 'A square or a triangle with equal sides, with a corner that can be folded over');
  const left = svg.add('path', { class: 'f dashed' }), body = svg.add('path', { class: 'a area plain' }), over = svg.add('path', { class: 'b area' });
  const sides = ['a', 'd', 'c'].map((c) => svg.add('line', { class: `${c} bold` })), crease = svg.add('line', { class: 'f dashed bold' });
  const right = svg.add('path', { class: 'f' }), wedges = [0, 1].map(() => svg.add('path', { class: 'e area' }));
  const grips = ['b', 'e'].map((c) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g.root; });
  const words = ['a', 'd', 'c'].map((c) => svg.add('text', { class: `${c} strong middle` })), turns = [0, 1].map(() => svg.add('text', { class: 'e strong middle' }));
  const n = ([x, y]) => `${round(x, 1)} ${round(y, 1)}`;
  const wedge = (q, r, from, to) => { const e = (d) => [q[0] + r * Math.cos(d * Math.PI / 180), q[1] - r * Math.sin(d * Math.PI / 180)]; return `M${n(q)}L${n(e(from))}A${r} ${r} 0 0 0 ${n(e(to))}Z`; };
  const beside = (q, r, d) => ({ x: q[0] + r * Math.cos(d * Math.PI / 180), y: q[1] - r * Math.sin(d * Math.PI / 180) + 5 });
  stage.drawn(() => {
    const { P, R, Q, F, axis } = corners(), T = flap(), ready = done(), l = lengths();
    svg.set(left, { d: `M${n(axis[0])}L${n(Q)}L${n(axis[1])}` });
    svg.set(body, { d: `M${n(P)}L${n(F)}L${n(R)}Z` });
    svg.set(over, { d: `M${n(axis[0])}L${n(T)}L${n(axis[1])}Z` });
    svg.set(crease, { x1: axis[0][0], y1: axis[0][1], x2: axis[1][0], y2: axis[1][1] });
    [[P, F], [F, R], [P, R]].forEach(([a, b], i) => svg.set(sides[i], { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }));
    svg.set(right, { d: `M${F[0] - 15} ${F[1]}v-15h15` });
    // What the fold makes is shown when it is done: the crease, and the angles it cuts in half.
    svg.show(shape ? sides[1] : sides[2], ready);
    svg.show(right, ready || !shape);
    svg.set(words[0], { x: (P[0] + F[0]) / 2, y: FOOT + 21 }, l[0]);
    svg.set(words[1], { x: F[0] + 26, y: (F[1] + R[1]) / 2 + 5 }, l[1]);
    svg.set(words[2], { x: (P[0] + R[0]) / 2 - 20, y: (P[1] + R[1]) / 2 - 8 }, l[2]);
    svg.show(words[shape ? 1 : 2], ready);
    const a = shape ? 60 : 45;
    svg.set(wedges[0], { d: wedge(P, 32, 0, a) });
    svg.set(wedges[1], { d: wedge(R, 32, 180 + a, 270) });
    const small = shape && size() < 0.8; // then the angles have room only outside
    svg.set(turns[0], small ? { x: P[0] - 31, y: P[1] + 5 } : beside(P, 54, a / 2), `${a}°`);
    svg.set(turns[1], small ? { x: R[0] + 32, y: R[1] + 5 } : beside(R, shape ? 74 : 56, 225 + a / 2), `${90 - a}°`);
    svg.show(wedges[1], ready);
    svg.show(turns[1], ready);
    for (const e of [wedges[0], turns[0]]) svg.show(e, ready || shape === 1);
    svg.set(grips[0], { transform: `translate(${n(T)})` });
    svg.set(grips[1], { transform: `translate(${n(R)})` });
  });
  stage.numbers(() => {
    if (!done()) return shape ? 'three equal sides | three angles of 60°' : 'four equal sides | four right angles';
    return shape ? '[a:short] ÷ [c:long] = ½ = 0.5 | [d:middle] ÷ [c:long] = ½√3 ≈ 0.87' : '[a:short] ÷ [c:long] = ½√2 ≈ 0.71';
  });
  stage.choice({ label: 'The shape', options: ['Square', 'Triangle'], get: () => shape, set: (i) => { shape = i; } });
  const setFold = (v) => { fold[shape] = v > 0.9 ? 1 : v < 0.04 ? 0 : v; }, setSize = (v) => { sizes[shape] = limit(v, 0.48, MOST[shape]); };
  stage.handle({
    at: flap, to: (x, y) => { const { Q, S } = corners(), [dx, dy] = [S[0] - Q[0], S[1] - Q[1]]; setFold(limit(((x - Q[0]) * dx + (y - Q[1]) * dy) / (dx * dx + dy * dy), 0, 1)); },
    axes: [{ label: 'The corner, folded over', min: 0, max: 1, step: 0.1, get: () => fold[shape], set: setFold, say: () => (done() ? 'folded in half' : `${say(fold[shape] * 100, 0)}% of the way`) }],
  });
  stage.handle({
    at: () => corners().R, to: (x, y) => { const s = shape ? Math.sqrt(3) : 1; setSize((x - LEFT + (FOOT - y) * s) / (1 + s * s) / UNIT[shape]); },
    axes: [{ label: 'The size', min: 0.48, max: 1.1, step: 0.01, get: () => sizes[shape], set: setSize, say: () => `the long side is ${say(size() * (shape ? 2 : Math.SQRT2))}` }],
  });
  const set = (i, s) => () => { shape = i; fold[i] = 1; sizes[i] = s; stage.update(); };
  return {
    checks: { square: () => shape === 0 && done(), triangle: () => shape === 1 && done(), one: () => shape === 1 && done() && size() === 0.5 },
    solve: { square: set(0, 1), triangle: set(1, 1), one: set(1, 0.5) },
  };
});
