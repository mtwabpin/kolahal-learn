// A ball is let go in a tram. The finger pulls the tram on, and so time goes on. Above is what somebody on the platform sees, below what
// somebody on a seat sees: the same fall, as a curve and as a straight line down. If the tram brakes meanwhile, the ball lands ahead.
visual('physics-moving-drop', (stage) => {
  const G = 10, HIGH = 1.8, FALL = Math.sqrt(2 * HIGH / G), M = 42, LONG = 164, ROOM = 98, TOP = 22, LOW = 176, INSIDE = 98, HOLD = 56; // units for a meter; the tram's length and height, where the two pictures are
  let v = 3, a = 0, t = 0; // m/s, m/s², s

  // ---- The numbers ----
  const way = (s) => v * s + a * s * s / 2, ball = (s) => [v * s, HIGH - G * s * s / 2]; // where the tram is, and the ball, seen from the platform
  const ahead = () => round(-a * FALL * FALL / 2 * 100, 0);
  /** The time at which the tram has gone so far. */
  const when = (d) => limit(a ? (-v + Math.sqrt(Math.max(0, v * v + 2 * a * limit(d, 0, way(FALL))))) / a : d / v, 0, FALL);

  const svg = stage.svg(360, 306, 'A ball falls in a tram, seen from the platform and seen from a seat');
  const START = 12;
  svg.add('text', { x: 2, y: 13 }, 'Seen from the platform');
  svg.add('text', { x: 2, y: LOW - 9 }, 'Seen from a seat');
  /** The inside of the tram, with its floor at y + ROOM. */
  function tram(y) {
    const g = svg.group();
    g.add('rect', { x: 0, y, width: LONG, height: ROOM, rx: 9, class: 'f area', style: 'fill-opacity:.13;stroke-width:2' });
    g.add('path', { d: `M0 ${y + ROOM}H${LONG}`, class: 'f heavy' });
    g.add('path', { d: `M${HOLD} ${y}v6M${HOLD - 6} ${y + 6}h12`, class: 'f bold' });
    // A seat with somebody on it, who looks at the ball.
    g.add('path', { d: `M${LONG - 14} ${y + ROOM - 52}V${y + ROOM - 22}H${LONG - 40}V${y + ROOM}`, class: 'f bold' });
    g.add('circle', { cx: LONG - 27, cy: y + ROOM - 64, r: 8, class: 'e area' });
    g.add('path', { d: `M${LONG - 26} ${y + ROOM - 55}V${y + ROOM - 27}H${LONG - 46}V${y + ROOM - 3}`, class: 'e', style: 'stroke-width:5;stroke-linecap:round;stroke-linejoin:round' });
    g.add('path', { d: `M${HOLD - 7} ${y + ROOM - 7}l14 7m0 -7l-14 7`, class: 'd bold' });
    return g;
  }
  // The platform.
  svg.add('line', { x1: 0, x2: 360, y1: TOP + ROOM + 11, y2: TOP + ROOM + 11, class: 'axis' });
  for (let i = 0; i <= 8; i++) svg.add('line', { x1: START + HOLD + (i - 2) * M, x2: START + HOLD + (i - 2) * M, y1: TOP + ROOM + 11, y2: TOP + ROOM + 17, class: 'axis' });
  const upper = tram(TOP);
  for (const x of [30, LONG - 30]) upper.add('circle', { cx: x, cy: TOP + ROOM + 5, r: 6, class: 'f solid' });
  // The world goes backward past the windows of the one who sits.
  const clip = `cut${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: clip }).append(svg.add('rect', { x: 0, y: LOW, width: 360, height: ROOM + 26 }));
  const world = svg.group({ 'clip-path': `url(#${clip})` }), posts = world.group();
  for (let i = -3; i < 12; i++) posts.add('path', { d: `M${INSIDE + HOLD + (i - 2) * M} ${LOW + ROOM + 11}v6`, class: 'axis' });
  for (const i of [-2, 2, 6, 10]) posts.add('path', { d: `M${i * M + 20} ${LOW + ROOM + 11}V${LOW + 24}h12`, class: 'f bold', style: 'stroke-opacity:.6' });
  world.add('line', { x1: 0, x2: 360, y1: LOW + ROOM + 11, y2: LOW + ROOM + 11, class: 'axis' });
  const lower = tram(LOW);
  for (const x of [30, LONG - 30]) lower.add('circle', { cx: x, cy: LOW + ROOM + 5, r: 6, class: 'f solid' });
  svg.set(lower.root, { transform: `translate(${INSIDE} 0)` });

  const R = 6, whole = [0, 1].map(() => svg.add('path', { class: 'c dashed', style: 'stroke-width:1.8' })), paths = [0, 1].map(() => svg.add('path', { class: 'c bold' }));
  const ghosts = [0, 1].map(() => Array.from({ length: 6 }, () => svg.add('circle', { r: R - 1.5, class: 'c area', style: 'stroke-opacity:.6' }))), balls = [0, 1].map(() => svg.add('circle', { r: R, class: 'c dot' }));
  const halo = svg.add('circle', { cy: TOP + 60, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: TOP + 60, r: 8, class: 'a grip' });

  /** The place of the ball in picture i at a time: 0 from the platform, 1 from the seat. */
  function at(i, s) {
    const [x, h] = ball(s), y = (i ? LOW : TOP) + ROOM - R - h * M;
    return [i ? INSIDE + HOLD + (x - way(s)) * M : START + HOLD + x * M, y];
  }
  const curve = (i, to) => `M${Array.from({ length: 21 }, (_, k) => at(i, to * k / 20).map((n) => round(n, 1)).join(' ')).join('L')}`;
  function draw() {
    const x = START + way(t) * M;
    svg.set(upper.root, { transform: `translate(${round(x, 1)} 0)` });
    svg.set(posts.root, { transform: `translate(${round(-way(t) * M, 1)} 0)` });
    for (const i of [0, 1]) {
      svg.set(whole[i], { d: curve(i, FALL) });
      svg.set(paths[i], { d: curve(i, t) });
      ghosts[i].forEach((e, k) => { const s = k * FALL / 6, [gx, gy] = at(i, s); svg.show(e, s < t - 0.03); svg.set(e, { cx: gx, cy: gy }); });
      const [bx, by] = at(i, t);
      svg.set(balls[i], { cx: bx, cy: by });
    }
    for (const e of [halo, grip]) svg.set(e, { cx: x + LONG });
  }
  stage.drawn(draw);
  const fell = () => t >= FALL - 1e-6;
  stage.numbers(() => `After ${t.toFixed(2)} s: ${fell() ? `it lands ${ahead() ? `**${Math.abs(ahead())} cm ${ahead() > 0 ? 'ahead of' : 'behind'}** the [d:mark]` : '**on** the [d:mark]'}` : `the [c:ball] is ${say(ball(t)[1], 1)} m above the floor`}`);
  stage.handle({ at: () => [START + way(t) * M + LONG, TOP + 60], to: (x) => { t = when((x - LONG - START) / M); }, way: 'sideways', axes: [{ label: 'The tram, and the time', min: 0, max: FALL, step: 0.02, get: () => t, set: (s) => { t = s > FALL - 0.011 ? FALL : s; }, say: (s) => `after ${s.toFixed(2)} seconds` }] });
  stage.slider({ label: 'Speed of the tram', color: 'a', min: 2, max: 5, get: () => v, set: (n) => { if (n !== v) { v = n; t = 0; } }, say: (n) => `${n} m/s` });
  stage.choice({ label: 'The tram', options: ['Brakes', 'Steady', 'Speeds up'], get: () => a / 2 + 1, set: (n) => { const next = (n - 1) * 2; if (next !== a) { a = next; t = 0; } } });
  const landed = (speed, change) => () => fell() && !stage.held && a === change && (!speed || v === speed), go = (speed, change) => () => { [v, a, t] = [speed, change, FALL]; stage.update(); };
  return {
    checks: { steady: landed(0, 0), fast: landed(5, 0), brake: landed(0, -2) },
    solve: { steady: go(3, 0), fast: go(5, 0), brake: go(5, -2) },
  };
});
