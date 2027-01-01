// A laser beam on its way to a wall. A finger pulls it wider or narrower where it leaves, and the narrower it starts, the wider it gets.
visual('engineering-physics-laser-beam', (stage) => {
  const WAVE = 633e-6, FAR = [10e3, 100e3]; // in millimeters
  let far = 0, start = 6; // start: half of the beam's width at the laser, in mm

  /** Half of the width of a Gaussian beam, [z] behind its narrowest place. */
  const wide = (z, w = start) => w * Math.sqrt(1 + (WAVE * z / (Math.PI * w * w)) ** 2);
  const spot = () => 2 * wide(FAR[far]), least = () => 2 * Math.sqrt(2 * WAVE * FAR[far] / Math.PI);

  const W = 360, H = 308, Y = 140, UNIT = 7, LEFT = 42, WALL = 284, TOP = 4, LOW = 276;
  const svg = stage.svg(W, H, 'A beam leaves a laser at the left and falls on a wall at the right');
  const cut = svg.add('clipPath', { id: 'laser-beam-cut' });
  cut.append(svg.add('rect', { x: 0, y: TOP, width: WALL, height: LOW - TOP }));
  const within = svg.group({ 'clip-path': 'url(#laser-beam-cut)' });
  within.add('line', { x1: LEFT, x2: WALL, y1: Y, y2: Y, class: 'f dashed' });
  const beam = within.add('path', { class: 'b area' });
  const crests = Array.from({ length: 13 }, () => within.add('path', { class: 'b', style: 'stroke-width:2' }));
  svg.add('rect', { x: 2, y: Y - 92, width: LEFT - 6, height: 184, rx: 8, class: 'f area' });
  svg.add('line', { x1: WALL + 3, x2: WALL + 3, y1: TOP, y2: LOW, class: 'f heavy' });
  const hit = svg.add('line', { x1: WALL + 1, x2: WALL + 1, class: 'b', style: 'stroke-width:8' });
  const size = svg.add('text', { x: WALL + 14, y: Y - 2, class: 'b strong' });
  svg.add('text', { x: WALL + 14, y: Y + 16 }, 'across');
  svg.add('text', { x: 2, y: H - 8 }, 'laser');
  const place = svg.add('text', { x: W - 4, y: H - 8, class: 'end' });
  const grip = svg.add('circle', { cx: LEFT, r: 9, class: 'e grip' }), halo = svg.add('circle', { cx: LEFT, r: 15, class: 'e halo' });
  const half = (x) => UNIT * wide((x - LEFT) / (WALL - LEFT) * FAR[far]);
  stage.drawn(() => {
    const xs = Array.from({ length: 25 }, (_, i) => LEFT + (WALL - LEFT) * i / 24), side = (s) => xs.map((x) => `${x.toFixed(1)} ${(Y + s * half(x)).toFixed(1)}`);
    svg.set(beam, { d: `M${side(-1).join('L')}L${side(1).reverse().join('L')}Z` });
    // The crests stand upright on the way the light goes, so their bend follows from how the beam opens.
    crests.forEach((e, i) => {
      const x = LEFT + 12 + i * 18.5, back = half(x) * (half(x + 1) - half(x - 1)) / 4, h = half(Math.max(LEFT, x - back));
      svg.set(e, { d: `M${(x - back).toFixed(1)} ${(Y - h).toFixed(1)}Q${(x + back).toFixed(1)} ${Y} ${(x - back).toFixed(1)} ${(Y + h).toFixed(1)}` });
    });
    const r = Math.min(half(WALL), Y - TOP);
    svg.set(hit, { y1: Y - r, y2: Y + r });
    svg.set(size, {}, `≈ ${Math.round(spot())} mm`);
    svg.set(place, {}, `wall, ${FAR[far] / 1000} m away`);
    for (const e of [grip, halo]) svg.set(e, { cy: Y - start * UNIT });
  });
  stage.numbers(() => `[e:at the laser] ${say(2 * start, 1)} mm | [b:at the wall] ≈ ${say(spot(), 1)} mm`);
  stage.handle({
    at: () => [LEFT, Y - start * UNIT], to: (x, y) => { start = limit(snap((Y - y) / UNIT, 0.1), 0.5, 12); }, way: 'upright',
    axes: [{ label: 'Width of the beam at the laser', min: 0.5, max: 12, step: 0.1, get: () => start, set: (v) => { start = snap(v, 0.1); }, say: (v) => `${say(2 * v, 1)} mm` }],
  });
  stage.choice({ label: 'How far the wall is', options: ['10 m', '100 m'], get: () => far, set: (i) => { far = i; } });
  const solve = (f, w) => () => { [far, start] = [f, w]; stage.update(); }, smallest = (f) => () => !stage.held && far === f && spot() <= 1.02 * least();
  return {
    checks: { wide: () => far === 1 && spot() >= 40, small: smallest(1), near: smallest(0) },
    solve: { wide: solve(1, 0.9), small: solve(1, 4.5), near: solve(0, 1.4) },
  };
});
