// The section formula, used twice: D divides the side BC, and P divides the line from A to D. Below, three equal weights
// lie on a beam right under the corners, and the beam rests on a support right under P.
visual('math-coord-balance-point', (stage) => {
  const W = 360, H = 328, S = 22, LEFT = 50, BOTTOM = 230, BEAM = 290, PARTS = 12, OUT = 30; // OUT: the grip of D is this far outside of the triangle
  const A = [9, 10], B = [0, 7], C = [12, 1];
  let d = 9, p = 4; // BD and AP, in twelfths of the whole
  const X = (x) => LEFT + x * S, Y = (y) => BOTTOM - y * S;
  /** The point that divides the way from [from] to [to] as m : n. */
  const divide = (from, to, m, n) => from.map((v, i) => (n * v + m * to[i]) / (m + n));
  const D = () => divide(B, C, d, PARTS - d), P = () => divide(A, D(), p, PARTS - p);
  const mean = (A[0] + B[0] + C[0]) / 3, lean = () => limit((mean - P()[0]) * 3, -7, 7); // degrees; not a real angle, only which side sinks
  const ratio = (m) => { let [a, b] = [m, PARTS - m]; while (b) [a, b] = [b, a % b]; return [m / a, (PARTS - m) / a]; };

  const svg = stage.svg(W, H, 'A triangle with a point D on one side and a point P between A and D, and below it a beam with three weights');
  for (let x = 0; x <= 12; x++) svg.add('line', { x1: X(x), x2: X(x), y1: Y(10), y2: Y(0), class: 'grid' });
  for (let y = 0; y <= 10; y++) svg.add('line', { x1: X(0), x2: X(12), y1: Y(y), y2: Y(y), class: 'grid' });
  svg.add('path', { d: `M${X(0)} ${Y(10)}V${Y(0)}H${X(12)}`, class: 'axis' });
  for (let x = 0; x <= 12; x += 2) svg.add('text', { x: X(x), y: BOTTOM + 16, class: 'middle' }, x);
  for (let y = 2; y <= 10; y += 2) svg.add('text', { x: LEFT - 20, y: Y(y) + 4, class: 'end' }, y);
  svg.add('polygon', { points: [A, B, C].map(([x, y]) => `${X(x)},${Y(y)}`).join(' '), class: 'f area' });
  [['A', A, 14, 0], ['B', B, -12, -4], ['C', C, 14, 8]].forEach(([k, [x, y], dx, dy]) => svg.add('text', { x: X(x) + dx, y: Y(y) + dy + 5, class: 'strong middle' }, k));
  const plumb = svg.add('line', { class: 'e dashed' });
  const sides = ['a', 'b', 'a', 'b'].map((c) => ({ line: svg.add('line', { class: `${c} heavy` }), text: svg.add('text', { class: `${c} strong middle` }) }));
  const stem = svg.add('line', { class: 'd' }), dDot = svg.add('circle', { r: 5, class: 'd dot' }), dHalo = svg.add('circle', { r: 14, class: 'd halo' }), dGrip = svg.add('circle', { r: 8, class: 'd grip' });
  const dName = svg.add('text', { class: 'd strong middle' }, 'D'), pHalo = svg.add('circle', { r: 14, class: 'e halo' }), pGrip = svg.add('circle', { r: 8, class: 'e grip' }), pName = svg.add('text', { class: 'e strong' }, 'P');
  const beam = svg.group();
  beam.add('line', { x1: X(-0.7), x2: X(12.7), y1: BEAM, y2: BEAM, class: 'f heavy' });
  for (const [k, [x]] of [['A', A], ['B', B], ['C', C]]) {
    beam.add('circle', { cx: X(x), cy: BEAM - 13, r: 11, class: 'f dot' });
    beam.add('text', { x: X(x), y: BEAM - 8, class: 'middle on' }, k);
  }
  const support = svg.add('polygon', { class: 'e solid' });

  const grip = () => { const [x, y] = D(); return [X(x) - OUT * 0.447, Y(y) + OUT * 0.894]; };
  function draw() {
    const [dx, dy] = D(), [px, py] = P(), parts = [...ratio(d), ...ratio(p)], [gx, gy] = grip();
    [[B, [dx, dy]], [[dx, dy], C], [A, [px, py]], [[px, py], [dx, dy]]].forEach(([from, to], k) => {
      const [x1, y1, x2, y2] = [X(from[0]), Y(from[1]), X(to[0]), Y(to[1])], l = Math.hypot(x2 - x1, y2 - y1);
      svg.set(sides[k].line, { x1, y1, x2, y2 });
      // Beside its line: below BC, and left of AD.
      const out = k < 2 ? 14 : 13;
      svg.set(sides[k].text, { x: (x1 + x2) / 2 - Math.abs(y2 - y1) / l * out, y: (y1 + y2) / 2 + (k < 2 ? 1 : -1) * Math.abs(x2 - x1) / l * out + 5 }, parts[k]);
    });
    svg.set(stem, { x1: X(dx), y1: Y(dy), x2: gx, y2: gy });
    svg.set(dDot, { cx: X(dx), cy: Y(dy) });
    for (const e of [dHalo, dGrip]) svg.set(e, { cx: gx, cy: gy });
    svg.set(dName, { x: gx + 22, y: gy + 7 });
    for (const e of [pHalo, pGrip]) svg.set(e, { cx: X(px), cy: Y(py) });
    svg.set(pName, { x: X(px) + 18, y: Y(py) + 5 });
    svg.set(plumb, { x1: X(px), x2: X(px), y1: Y(py), y2: BEAM });
    svg.set(beam.root, { transform: `rotate(${lean().toFixed(2)} ${X(px).toFixed(1)} ${BEAM})` });
    svg.set(support, { points: `${X(px)},${BEAM + 2} ${X(px) - 12},${BEAM + 24} ${X(px) + 12},${BEAM + 24}` });
  }
  stage.drawn(draw);
  const point = (p) => `(${p.map((v) => (exact(v) ? '' : '≈ ') + say(v)).join(', ')})`;
  stage.numbers(() => `BD : DC = [a:${ratio(d)[0]}] : [b:${ratio(d)[1]}], [d:D] ${point(D())} | AP : PD = [a:${ratio(p)[0]}] : [b:${ratio(p)[1]}], [e:P] ${point(P())}`);
  const setD = (v) => { d = limit(Math.round(v), 2, 10); }, setP = (v) => { p = limit(Math.round(v), 2, 10); };
  /** How far along the line from a to b the place is, in twelfths. */
  const along = (a, b, x, y) => ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) * PARTS;
  const place = (x, y) => [(x - LEFT) / S, (BOTTOM - y) / S];
  stage.handle({ at: grip, to: (x, y) => setD(along(B, C, ...place(x + OUT * 0.447, y - OUT * 0.894))), axes: [{ label: 'D along the side from B to C, in twelfths', min: 2, max: 10, step: 1, get: () => d, set: setD }] });
  stage.handle({ at: () => { const [x, y] = P(); return [X(x), Y(y)]; }, to: (x, y) => setP(along(A, D(), ...place(x, y))), axes: [{ label: 'P along the line from A to D, in twelfths', min: 2, max: 10, step: 1, get: () => p, set: setP }] });
  const go = (...v) => () => { [d, p] = v; stage.update(); };
  return {
    checks: { third: () => d === 4, half: () => d === 6, balance: () => d === 6 && p === 8 },
    solve: { third: go(4, 4), half: go(6, 4), balance: go(6, 8) },
  };
});
