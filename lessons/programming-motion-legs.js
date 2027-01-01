// A small creature on uneven ground. A finger pulls its body, and the knees are calculated from where the hip and the foot are: two bones, one triangle.
visual('programming-motion-legs', (stage) => {
  const W = 360, H = 304, BONE = 50, APART = 27, SIDE = 31, UP = 22, GROUND = [[0, 276], [128, 276], [128, 252], [176, 252], [176, 228], [262, 228], [360, 262]];
  let x = 74, y = 184, way = 0;

  const ground = (v) => { for (let i = 1; i < GROUND.length; i++) { const [a, b] = [GROUND[i - 1], GROUND[i]]; if (v <= b[0] && b[0] > a[0]) return a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0]); } return GROUND.at(-1)[1]; };
  /** The leg from the hip: its foot, its knee, the distance d, and the angle of the knee in degrees. Too far away, it hangs straight toward its place. */
  function leg(i) {
    const hip = [x + (i ? 7 : -7), y], goal = [x + (i ? APART : -APART), 0];
    goal[1] = ground(goal[0]);
    const far = Math.hypot(goal[0] - hip[0], goal[1] - hip[1]), d = Math.min(far, 2 * BONE), u = [(goal[0] - hip[0]) / far, (goal[1] - hip[1]) / far];
    const half = Math.sqrt(Math.max(0, BONE * BONE - d * d / 4)), side = way ? -1 : 1;
    return { hip, goal, far, d, foot: [hip[0] + u[0] * d, hip[1] + u[1] * d], knee: [hip[0] + u[0] * d / 2 + side * u[1] * half, hip[1] + u[1] * d / 2 - side * u[0] * half],
      angle: Math.acos(limit((2 * BONE * BONE - d * d) / (2 * BONE * BONE), -1, 1)) * 180 / Math.PI, stands: far <= 2 * BONE + 1e-6 };
  }
  const svg = stage.svg(W, H, 'A creature with two legs on stairs. Each leg has two bones and a knee');
  svg.add('path', { d: `M${GROUND.map((q) => q.join(' ')).join('L')}V${H}H0Z`, class: 'f area plain' });
  svg.add('path', { d: `M${GROUND.map((q) => q.join(' ')).join('L')}`, class: 'bold', style: 'fill:none;stroke:var(--text)' });
  const legs = ['a', 'b'].map((c) => ({ place: svg.add('circle', { r: 5, class: 'c bold', style: 'fill:none' }), direct: svg.add('line', { class: 'dashed', style: 'stroke:var(--text);stroke-opacity:.8' }), bones: svg.add('path', { class: c, style: 'fill:none;stroke-width:8;stroke-linecap:round;stroke-linejoin:round' }), foot: svg.add('path', { class: c, style: 'fill:none;stroke-width:8;stroke-linecap:round' }), knee: svg.add('circle', { r: 4, style: 'fill:var(--card);stroke:none' }) }));
  const body = svg.group();
  body.add('path', { d: 'M-4 -52Q-12 -66 -20 -66M2 -53Q4 -68 12 -72', class: 'e bold', style: 'fill:none;stroke-linecap:round' });
  body.add('ellipse', { cx: 0, cy: -22, rx: 30, ry: 32, class: 'e solid plain' });
  body.add('circle', { cx: 15, cy: -32, r: 8, style: 'fill:var(--card);stroke:none' });
  body.add('circle', { cx: 18, cy: -32, r: 3.5, style: 'fill:var(--text);stroke:none' });
  const grip = [svg.add('circle', { r: 14, class: 'e halo', style: 'fill:var(--card);fill-opacity:.5' }), svg.add('circle', { r: 8, class: 'e grip' })];
  function draw() {
    svg.set(body.root, { transform: `translate(${x} ${y})` });
    for (const e of grip) svg.set(e, { cx: x - SIDE, cy: y - UP }); // on its back: in its face it looks like a mouth or an eye
    legs.forEach((g, i) => {
      const l = leg(i), p = (q) => q.map((v) => round(v, 1)).join(' ');
      svg.set(g.bones, { d: `M${p(l.hip)}L${p(l.knee)}L${p(l.foot)}` });
      svg.set(g.foot, { d: `M${p(l.foot)}h9` });
      svg.set(g.knee, { cx: l.knee[0], cy: l.knee[1] });
      svg.set(g.direct, { x1: l.hip[0], y1: l.hip[1], x2: l.foot[0], y2: l.foot[1] });
      svg.set(g.place, { cx: l.goal[0], cy: l.goal[1] });
      svg.show(g.place, !l.stands);
    });
  }
  const move = (a, b) => { x = limit(snap(a, 2), 48, 320); y = limit(snap(b, 1), 84, Math.min(ground(x - APART), ground(x + APART), ground(x)) - 36); };
  stage.drawn(draw);
  stage.handle({
    at: () => [x - SIDE, y - UP], to: (a, b) => move(a + SIDE, b + UP),
    axes: [{ label: 'Body, sideways', min: 48, max: 320, step: 2, get: () => x, set: (v) => move(v, y) }, { label: 'Body, height', min: -240, max: -84, step: 1, get: () => -y, set: (v) => move(x, -v), say: (v) => say(v + 276) }],
  });
  const words = (i) => { const l = leg(i); return l.stands ? `d = ${say(l.d, 0)}, knee ${say(l.angle, 0)}°` : 'can\'t reach'; };
  stage.numbers(() => `[a:back leg] ${words(0)} | [b:front leg] ${words(1)}`);
  stage.choice({ label: 'Which way the knees bend', options: ['Knees forward', 'Knees back'], get: () => way, set: (i) => { way = i; } });
  const go = (a, b) => () => { move(a, b); stage.update(); };
  return {
    checks: {
      square: () => !stage.held && [0, 1].every((i) => Math.abs(leg(i).angle - 90) <= 8),
      stairs: () => !stage.held && [0, 1].every((i) => leg(i).stands) && Math.abs(leg(0).foot[1] - leg(1).foot[1]) > 20 && Math.abs(leg(0).angle - leg(1).angle) > 10,
      reach: () => !stage.held && [0, 1].some((i) => !leg(i).stands),
    },
    solve: { square: go(74, 208), stairs: go(128, 190), reach: go(128, 166) },
    test: { leg, ground, move },
  };
});
