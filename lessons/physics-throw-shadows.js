// A throw: a barrel is turned, and the ball's shadows on the wall and on the ground show its two motions apart.
visual('physics-throw-shadows', (stage) => {
  const SPEED = 20, G = 10, BUCKET = 40 * Math.sin(TAU / 6), BEAT = 0.5;
  let angle = 25, time = null, pace = 1; // pace: the film throws faster
  const found = new Set(); // from which side of 45° the bucket was hit
  const rad = () => angle / 360 * TAU, up = () => SPEED * Math.sin(rad()), along = () => SPEED * Math.cos(rad());
  const height = (t) => up() * t - G / 2 * t * t, far = (t) => along() * t, lands = () => 2 * up() / G;

  const W = 360, H = 218, GROUND = 158, X0 = 62, M = 6.7, WALL = 18, X = (m) => X0 + m * M, Y = (m) => GROUND - m * M;
  const svg = stage.svg(W, H, 'A ball shot from a barrel in a curve, with its shadows on a wall at the left and on the ground');
  svg.add('rect', { x: WALL - 9, y: 12, width: 18, height: GROUND - 4, class: 'f area plain', style: 'fill-opacity:.16' });
  svg.add('rect', { x: WALL + 9, y: GROUND + 1, width: W - WALL - 13, height: 17, class: 'f area plain', style: 'fill-opacity:.16' });
  svg.add('line', { x1: WALL + 9, x2: W - 4, y1: GROUND, y2: GROUND, class: 'axis' });
  for (const m of [0, 10, 20, 30, 40]) svg.add('text', { x: X(m), y: GROUND + 38, class: 'middle' }, m ? `${m} m` : 0);
  svg.add('path', { d: `M${X(BUCKET) - 11} ${GROUND - 17}l4 16h14l4 -16`, class: 'd heavy' });
  const path = svg.add('path', { class: 'e dashed' }), dots = svg.group();
  const links = [svg.add('line', { class: 'b dashed' }), svg.add('line', { class: 'a dashed' })];
  const barrel = svg.add('line', { x1: X0, y1: GROUND, style: 'stroke:var(--muted);stroke-width:15' });
  svg.add('circle', { cx: X0, cy: GROUND, r: 11, class: 'f dot' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const ball = svg.add('circle', { r: 7, class: 'e dot' }), shade = [svg.add('ellipse', { cx: WALL, rx: 5, ry: 7, class: 'b dot' }), svg.add('ellipse', { cy: GROUND + 9, rx: 7, ry: 5, class: 'a dot' })];
  const REACH = 50, end = () => [X0 + Math.cos(rad()) * REACH, GROUND - Math.sin(rad()) * REACH];

  function draw() {
    const all = lands();
    if (!stage.held && angle === 30) found.add('flat');
    if (!stage.held && angle === 60) found.add('steep');
    // Hit by chance in the tasks before: the shot that goes farthest is between them.
    if (!stage.held && angle === 45 && found.size === 2) found.clear();
    svg.set(path, { d: Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${round(X(far(all * i / 40)), 1)} ${round(Y(height(all * i / 40)), 1)}`).join('') });
    dots.clear();
    for (let t = BEAT; t < all; t += BEAT) {
      dots.add('circle', { cx: X(far(t)), cy: Y(height(t)), r: 3.5, class: 'e solid plain' });
      dots.add('circle', { cx: WALL, cy: Y(height(t)), r: 3.5, class: 'b solid plain' });
    }
    for (let t = 0; t < all; t += BEAT) dots.add('circle', { cx: X(far(t)), cy: GROUND + 9, r: 3.5, class: 'a solid plain' });
    const t = time ?? all * 0.6, x = X(far(t)), y = Y(height(t)), [gx, gy] = end();
    svg.set(links[0], { x1: WALL + 7, x2: x - 8, y1: y, y2: y });
    svg.set(links[1], { x1: x, x2: x, y1: y + 8, y2: GROUND + 3 });
    svg.set(ball, { cx: x, cy: y });
    svg.set(shade[0], { cy: y });
    svg.set(shade[1], { cx: x });
    svg.set(barrel, { x2: gx - Math.cos(rad()) * 8, y2: gy + Math.sin(rad()) * 8 });
    for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
  }
  const fly = stage.motion((s) => { time += s * pace; if (time >= lands()) { time = lands(); fly.rest(); } draw(); }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => `Angle ${angle}° | In the air [b:${say(lands(), 1)} s] | Lands at [a:${say(far(lands()), 1)} m]`);
  const set = (a) => { angle = limit(snap(a, 5), 15, 85); time = null; fly.rest(); };
  stage.handle({
    at: end, to: (x, y) => set(Math.atan2(Math.max(GROUND - y, 0), x - X0) / TAU * 360),
    axes: [{ label: 'Angle of the barrel', min: 15, max: 85, step: 5, get: () => angle, set, say: (a) => `${a}°` }],
  });
  stage.buttons([['Throw', () => { time = stage.calm ? lands() : 0; if (!stage.calm) fly.go(); }]]);
  const put = (...list) => () => { for (const a of list) { set(a); stage.update(); } };
  return {
    checks: { long: () => !stage.held && lands() > 3.5, far: () => !stage.held && angle === 45, twice: () => found.size === 2 },
    solve: { long: put(70), far: put(45), twice: put(30, 60) },
    film: { twice: async (film) => { await film.set(0, 30); await film.set(0, 60); pace = 2.5; await film.press('Throw', 1.6); pace = 1; } },
  };
});
