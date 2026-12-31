// Moment of inertia: two weights on a rod, seen from above. The same pull for one second turns the rod less, the farther out the weights are.
visual('physics-pull-rod', (stage) => {
  const TORQUE = 0.5; // N·m, for one second. The rod itself weighs next to nothing.
  let mass = 1, r = 0.5, played = 1, touched = false;
  const inertia = () => 2 * mass * r * r, angle = (i = inertia()) => TORQUE / i / 2; // in radians, after one second from rest
  const FIRST = angle();

  const W = 360, H = 216, X = 180, Y = 106, M = 250;
  const svg = stage.svg(W, H, 'A rod with a weight on each side, seen from above. A colored wedge shows how far one pull turns it');
  const sweep = svg.add('path', { class: 'a area plain' }), arc = svg.add('path', { class: 'a bold' });
  const at = (a, far, side = 1) => [X + side * Math.cos(a) * far, Y + side * Math.sin(a) * far].map((v) => round(v, 1)).join(' ');
  svg.add('path', { d: `M${at(FIRST, 40)}L${at(FIRST, 0.5 * M + 12)}`, class: 'f dashed' });
  svg.add('text', { x: 312, y: Y + 81 }, 'at first');
  const turned = svg.add('path', { class: 'a bold' }), ends = [1, -1].map(() => svg.add('circle', { class: 'a area' }));
  const rod = svg.add('path', { class: 'f heavy' }), weights = [1, -1].map(() => svg.add('circle', { cy: Y, class: 'b dot' }));
  svg.add('circle', { cx: X, cy: Y, r: 15, class: 'f solid' });
  const string = svg.arrow('c heavy');
  string.to(X - 15, Y, X - 15, Y - 64);
  svg.add('text', { x: X - 24, y: Y - 58, class: 'c strong end' }, 'same pull');
  const degrees = svg.add('text', { x: X - 74, y: Y + 50, class: 'a strong middle' }), halo = svg.add('circle', { cy: Y, class: 'b halo' });
  function draw() {
    if (touched && !stage.held) { touched = false; again(); }
    const far = r * M, size = 7 + 6 * Math.sqrt(mass), a = angle() * played ** 2, big = a > Math.PI ? 1 : 0;
    const side = (s) => `M${at(0, far, s)}A${far} ${far} 0 ${big} 1 ${at(a, far, s)}`;
    svg.set(arc, { d: side(1) + side(-1) });
    svg.set(sweep, { d: [1, -1].map((s) => `${side(s)}L${X} ${Y}Z`).join('') });
    svg.set(turned, { d: `M${at(a, far)}L${at(a, far, -1)}` });
    ends.forEach((e, i) => { const [x, y] = at(a, far, i ? -1 : 1).split(' '); svg.set(e, { cx: x, cy: y, r: size }); });
    svg.set(rod, { d: `M${X - far} ${Y}H${X + far}` });
    weights.forEach((e, i) => svg.set(e, { cx: X + (i ? -far : far), r: size }));
    svg.set(halo, { cx: X + far, r: size + 6 });
    svg.set(degrees, {}, `turns ${say(angle() * 360 / TAU, 0)}°`);
  }
  const play = stage.motion((s) => { played = Math.min(1, played + s); if (played === 1) play.rest(); stage.update(); }, { go: false });
  function again() { if (!stage.calm) { played = 0; play.go(); } }
  stage.drawn(draw);
  stage.numbers(() => `[b:m] = ${mass} kg each | [d:r] = ${say(r)} m | [e:I] ${is(inertia(), 2)} kg·m²`);
  const slide = (v) => { play.rest(); [r, played] = [limit(snap(v, 0.01), 0.2, 0.5), 1]; };
  stage.handle({
    at: () => [X + r * M, Y], way: 'sideways', to: (x) => { slide((x - X) / M); touched = true; },
    axes: [{ label: 'Distance of the weights from the middle', min: 0.2, max: 0.5, step: 0.01, get: () => r, set: slide, say: (v) => `${say(v)} m` }],
  });
  stage.stepper({ label: 'Each weight', color: 'b', min: 1, max: 4, get: () => mass, set: (v) => { mass = v; again(); }, say: (v) => `${v} kg` });
  stage.buttons([['Pull again', again]]);
  const set = (m, d) => () => { play.rest(); [mass, r, played] = [m, d, 1]; stage.update(); };
  return {
    checks: {
      four: () => mass === 1 && Math.abs(angle() / FIRST - 4) < 0.45,
      same: () => mass === 4 && Math.abs(angle() / FIRST - 1) < 0.14,
      hard: () => mass === 4 && r >= 0.49,
    },
    solve: { four: set(1, 0.25), same: set(4, 0.25), hard: set(4, 0.5) },
  };
});
