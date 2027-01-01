// An arch of two stiff halves with three hinges over a gorge. A load hangs from it, and the forces on the two feet are found from lines that have to meet.
visual('engineering-arches-hinges', (stage) => {
  // Meters and kilonewtons. The feet are 24 m apart, the middle hinge is r above them, and the load of 60 kN hangs x from the left foot.
  const L = 24, LOAD = 60, UNIT = 272 / L, LEFT = 44, FOOT = 186, CRATE = 262, K = 0.42;
  let x = 16, r = 5;
  /** Up at the left and right foot, and to the side at both: moments about the other foot, and about the middle hinge for the half without load. */
  const right = () => LOAD * x / L, left = () => LOAD - right(), side = () => (x <= L / 2 ? right() : left()) * (L / 2) / r;
  /** How high the two lines meet: the line from the foot of the free half through the middle hinge, carried on to the load. */
  const meet = () => r * (x <= L / 2 ? L - x : x) / (L / 2), bow = (v) => r * (1 - ((v - L / 2) / (L / 2)) ** 2);
  const X = (v) => LEFT + v * UNIT, Y = (v) => FOOT - v * UNIT, p = (a, b) => `${round(X(a), 1)} ${round(Y(b), 1)}`;

  const svg = stage.svg(360, 292, 'An arch with three hinges over a gorge, a hanging load, and the lines of the forces at its feet');
  svg.add('path', { d: `M0 ${FOOT + 8}H58L74 292H0ZM360 ${FOOT + 8}H302L286 292H360Z`, class: 'f area plain' });
  const lines = svg.add('path', { class: 'f dashed' }), halves = [0, 1].map(() => svg.add('path', { style: 'stroke-width:9;stroke-linecap:round' }));
  const rope = svg.add('path', { class: 'c bold' }), crate = svg.group();
  crate.add('rect', { x: -24, y: -22, width: 48, height: 40, rx: 4, class: 'c area' });
  crate.add('circle', { r: 14, cy: -2, class: 'c halo' });
  crate.add('circle', { r: 8, cy: -2, class: 'c grip' });
  const arrows = ['a', 'd'].map((c) => svg.arrow(`${c} heavy`)), hinges = [0, 1].map((i) => svg.add('circle', { cx: X(i * L), cy: FOOT, r: 5, class: 'f dot' }));
  const cross = svg.add('circle', { r: 5, class: 'b dot' }), top = [svg.add('circle', { cx: X(L / 2), r: 14, class: 'e halo' }), svg.add('circle', { cx: X(L / 2), r: 8, class: 'e grip' })];

  function draw() {
    const points = (a, b) => Array.from({ length: 21 }, (_, i) => { const v = a + (b - a) * i / 20; return `${i ? 'L' : 'M'}${p(v, bow(v))}`; }).join('');
    halves.forEach((h, i) => svg.set(h, { d: points(i * L / 2, (i + 1) * L / 2), class: x === L / 2 || (x < L / 2) !== (i === 0) ? 'e' : 'f' }));
    svg.set(lines, { d: `M${p(0, 0)}L${p(x, meet())}L${p(L, 0)}M${p(x, meet())}L${p(x, bow(x))}` });
    svg.set(rope, { d: `M${p(x, bow(x))}V${CRATE - 22}` });
    svg.set(crate.root, { transform: `translate(${round(X(x), 1)} ${CRATE})` });
    svg.set(cross, { cx: X(x), cy: Y(meet()) });
    for (const g of top) svg.set(g, { cy: Y(r) });
    [[0, left(), 1], [L, right(), -1]].forEach(([at, up, way], i) => arrows[i].to(X(at) - way * side() * K, FOOT + up * K, X(at) - way * 4, FOOT + 3, 10));
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Left foot] ${is(left(), 1)} kN up | [d:Right foot] ${is(right(), 1)} kN up | Both pushed out with ${is(side(), 1)} kN`);
  const move = (v) => { x = limit(snap(v, 0.5), 4, 20); }, lift = (v) => { r = limit(snap(v, 0.5), 4, 8); };
  stage.handle({ at: () => [X(x), CRATE - 2], way: 'sideways', to: (v) => move((v - LEFT) / UNIT), axes: [{ label: 'Place of the load', min: 4, max: 20, step: 0.5, get: () => x, set: move, say: (v) => `${say(v, 1)} m from the left foot` }] });
  stage.handle({ at: () => [X(L / 2), Y(r)], way: 'upright', to: (_, y) => lift((FOOT - y) / UNIT), axes: [{ label: 'Height of the middle hinge', min: 4, max: 8, step: 0.5, get: () => r, set: lift, say: (v) => `${say(v, 1)} m` }] });
  const put = (a, b) => () => { x = a; r = b ?? r; stage.update(); };
  return {
    checks: { quarter: () => !stage.held && x === 6, hinge: () => !stage.held && x === 12, high: () => !stage.held && x === 12 && side() <= 48 },
    solve: { quarter: put(6), hinge: put(12), high: put(12, 7.5) },
  };
});
