// Glare on water and on glass: a part of the light is thrown back, and at one angle all of that swings level. A filter before the eye then takes it away.
visual('engineering-physics-glare', (stage) => {
  const W = 360, H = 306, X = 124, Y = 156, FAR = 116, DEG = Math.PI / 180, LOW = 10, HIGH = 80, THINGS = [['Water', 1.33], ['Glass', 1.5]];
  // The sun's angle from the normal; the filter: none, upright or level.
  let sun = 30, filter = 0, thing = 0;
  const index = () => THINGS[thing][1], inside = (a = sun) => Math.asin(Math.sin(a * DEG) / index()) / DEG, best = () => Math.atan(index()) / DEG;
  /** Fresnel: the part of the amplitude that is thrown back, for the level swing and for the upright one. */
  function back(a = sun) {
    const [c, t, n] = [Math.cos(a * DEG), Math.cos(inside(a) * DEG), index()];
    return { level: Math.abs((c - n * t) / (c + n * t)), upright: Math.abs((n * c - t) / (n * c + t)) };
  }
  /** What of the glare gets to the eye, as a part of the light that fell on the surface. */
  const glare = () => { const { level, upright } = back(); return (filter === 2 ? 0 : upright ** 2 / 2) + (filter === 1 ? 0 : level ** 2 / 2); };

  const svg = stage.svg(W, H, 'A ray of sunlight falls on water. One part goes up to the eye and one into the water. A picture shows a fish in the water with the glare over it');
  svg.add('rect', { x: 0, y: Y, width: W, height: H - Y, rx: 12, class: 'a area plain', style: 'fill-opacity:.14' });
  svg.add('line', { x1: 0, x2: W, y1: Y, y2: Y, class: 'a bold' });
  svg.add('line', { x1: X, x2: X, y1: 46, y2: 268, class: 'f dashed' });
  const right = svg.add('path', { class: 'f bold' });
  const rays = ['b heavy', 'b', 'b bold'].map((c) => svg.add('line', { class: c })), swings = [0, 1, 2].map(() => svg.group());
  const pane = svg.add('line', { class: 'e', style: 'stroke-width:7' }), eye = svg.group();
  eye.add('path', { d: 'M-13 0Q0 -13 13 0Q0 13 -13 0Z', class: 'f bold', style: 'fill:var(--card)' });
  eye.add('circle', { cx: 0, cy: 0, r: 4.5, class: 'f solid' });
  const grip = [svg.add('circle', { r: 9, class: 'b grip' }), svg.add('circle', { r: 15, class: 'b halo' })];
  // What the eye sees: the fish, and the bright sky over it.
  const BOX = [242, 184, 108, 84];
  const frame = { x: BOX[0], y: BOX[1], width: BOX[2], height: BOX[3], rx: 14 };
  svg.add('rect', { ...frame, style: 'fill:#123a4a;stroke:none' });
  const fish = svg.group({ transform: `translate(${BOX[0] + 56} ${BOX[1] + 44})` });
  fish.add('path', { d: 'M-34 0C-20 -22 12 -22 24 -2L40 -14V14L24 2C12 22 -20 22 -34 0Z', style: 'fill:#ff9a4d;stroke:none' });
  fish.add('circle', { cx: -20, cy: -4, r: 3, style: 'fill:#123a4a;stroke:none' });
  fish.add('path', { d: 'M-8 -11Q-2 0 -8 11', style: 'stroke:#123a4a;stroke-width:2' });
  const shine = svg.add('rect', { ...frame, style: 'fill:#fff;stroke:none' });
  svg.add('rect', { ...frame, class: 'f bold' });
  svg.add('text', { x: BOX[0] + BOX[2] / 2, y: BOX[1] + BOX[3] + 20, class: 'middle' }, 'What the eye sees');

  /** The two swings on a ray that goes in direction a: bars across it in the plane of the picture, dots for the swing at a right angle to it. */
  function swing(g, x, y, a, bar, dot) {
    g.clear();
    for (let k = -1; k <= 1; k++) {
      const [p, q] = [x + k * 22 * Math.sin(a * DEG), y - k * 22 * Math.cos(a * DEG)], h = 12 * bar;
      if (h > 0.6) g.add('line', { x1: p - h * Math.cos(a * DEG), y1: q - h * Math.sin(a * DEG), x2: p + h * Math.cos(a * DEG), y2: q + h * Math.sin(a * DEG), class: 'd bold' });
      const [s, t] = [p + 11 * Math.sin(a * DEG), q - 11 * Math.cos(a * DEG)];
      if (k < 1 && dot > 0.05) g.add('circle', { cx: s, cy: t, r: 5 * dot, class: 'c solid plain' });
    }
  }
  const at = (r, a) => [X + r * Math.sin(a * DEG), Y - r * Math.cos(a * DEG)];
  stage.drawn(() => {
    const { level, upright } = back(), t = inside(), [sx, sy] = at(FAR, -sun), [ex, ey] = at(FAR, sun), [dx, dy] = at(FAR, 180 - t);
    [[sx, sy], [ex, ey], [dx, dy]].forEach(([x, y], i) => svg.set(rays[i], { x1: X, y1: Y, x2: x, y2: y }));
    // What is thrown back is drawn larger than it is, or one wouldn't see it.
    const more = (v) => Math.min(1, v * 2.4);
    swing(swings[0], ...at(64, -sun), -sun, 1, 1);
    swing(swings[1], ...at(54, sun), sun, more(upright), more(level));
    swing(swings[2], ...at(70, 180 - t), 180 - t, 1, Math.sqrt(1 - level ** 2));
    const [px, py] = at(94, sun), [c, s] = [Math.cos(sun * DEG), Math.sin(sun * DEG)];
    svg.show(pane, filter > 0);
    svg.set(pane, { x1: px - 15 * c, y1: py - 15 * s, x2: px + 15 * c, y2: py + 15 * s });
    eye.root.setAttribute('transform', `translate(${ex} ${ey}) rotate(${sun - 90})`);
    for (const e of grip) svg.set(e, { cx: sx, cy: sy });
    const corner = Math.abs(sun - best()) <= 1, [a, b] = [at(16, sun), at(16, 180 - t)];
    svg.show(right, corner);
    svg.set(right, { d: `M${round(a[0], 1)} ${round(a[1], 1)}L${round(a[0] + b[0] - X, 1)} ${round(a[1] + b[1] - Y, 1)}L${round(b[0], 1)} ${round(b[1], 1)}` });
    // The sky is about twenty times as bright as the fish.
    const sky = glare() * 20, deep = filter ? 0.5 : 1;
    svg.set(shine, { style: `fill:#fff;stroke:none;fill-opacity:${round(sky / (sky + deep), 3)}` });
  });
  stage.numbers(() => { const g = 100 * glare(); return `Sun at **${say(sun, 1)}°** from the normal | Glare: **${g < 0.05 ? '< 0.1' : say(g, 1)}%** of its light`; });
  const turn = (a) => { sun = limit(snap(a, 0.5), LOW, HIGH); };
  stage.handle({
    at: () => at(FAR, -sun), to: (x, y) => turn(Math.atan2(X - x, Math.max(1, Y - y)) / DEG),
    axes: [{ label: 'The angle of the sunlight from the normal, in degrees', min: LOW, max: HIGH, step: 0.5, get: () => sun, set: turn }],
  });
  stage.choice({ label: 'The filter before the eye', options: ['No filter', 'Upright', 'Level'], get: () => filter, set: (i) => { filter = i; } });
  stage.choice({ label: 'What the light falls on', options: THINGS.map(([n]) => n), get: () => thing, set: (i) => { thing = i; } });
  const there = (f, t) => () => !stage.held && filter === f && (t === null || thing === t) && Math.abs(sun - best()) <= 1;
  const go = (f, t) => () => { filter = f; thing = t ?? thing; turn(best()); stage.update(); };
  return { checks: { water: there(1, 0), level: there(2, 0), glass: there(1, 1) }, solve: { water: go(1, 0), level: go(2, 0), glass: go(1, 1) } };
});
