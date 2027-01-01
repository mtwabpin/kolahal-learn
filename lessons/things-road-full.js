// How many cars a lane carries: a finger pulls the next car closer, all keep that distance, and a counter says how many come by in an hour.
visual('things-road-full', (stage) => {
  const TOP = 100, TIME = 1.6, STAND = 7, NEAR = 7, FAR = 120; // km/h; s behind the car before; m from nose to nose when they stand; the distances to choose from
  let space = FAR, gone = 0;
  /** The speed that leaves every driver the same time to the car before, and the cars by the roadside in an hour. */
  const speed = (s = space) => Math.min(TOP, (s - STAND) / TIME * 3.6), count = (s = space) => speed(s) * 1000 / s, perKm = (s = space) => 1000 / s;

  const W = 360, H = 318, NOSE = 342, M = 2.5, ROAD = 58, LONG = 4.5;
  const svg = stage.svg(W, H, 'Cars on one lane from above, and below it how many come by in an hour for each number of cars on the road');
  svg.add('rect', { x: 2, y: ROAD - 15, width: W - 4, height: 30, rx: 4, class: 'f area plain', style: 'fill-opacity:.2' });
  const cut = svg.add('clipPath', { id: 'full-road' });
  cut.append(svg.add('rect', { x: 2, y: ROAD - 30, width: W - 4, height: 60 }));
  const road = svg.group({ 'clip-path': 'url(#full-road)' }), posts = road.add('path', { class: 'f bold', style: 'stroke-opacity:.7' }), cars = road.group();
  const span = svg.add('path', { class: 'b bold' }), spanText = svg.add('text', { y: ROAD + 48, class: 'b strong middle' });
  const halo = svg.add('circle', { cy: ROAD, r: 17, class: 'b halo' });
  const fast = svg.add('text', { x: 6, y: 20, class: 'a strong' }), many = svg.add('text', { x: W - 6, y: 20, class: 'd strong end' });
  const plot = stage.plot({ svg, x: [0, 145], y: [0, 2200], box: [46, 138, 348, 286], xStep: 50, yStep: 1000, xName: '', yName: '' });
  svg.add('text', { x: 348, y: 314, class: 'end' }, 'cars on each km');
  svg.add('text', { x: 54, y: 134, class: 'd' }, 'cars per hour');
  const full = 1000 / (TOP / 3.6 * TIME + STAND), line = (k) => (k ? count(Math.max(STAND, 1000 / k)) : 0);
  plot.curve(line, 'c bold', full, 1000 / STAND);
  plot.curve(line, 'd bold', 0, full);
  const drop = plot.inside.add('path', { class: 'd dashed' }), point = svg.add('circle', { r: 8, class: 'd dot' });
  svg.add('text', { x: plot.X(98), y: plot.Y(1240), class: 'c strong middle' }, 'jam');

  function draw() {
    // The picture goes along with the first car, so the cars stay and the posts at the roadside go by.
    const px = space * M, second = NOSE - px;
    cars.clear();
    for (let i = 0; i * px < W + 20; i++) {
      const g = cars.group({ transform: `translate(${round(NOSE - i * px, 1)} ${ROAD})` }), l = LONG * M;
      g.add('rect', { x: -l, y: -5.5, width: l, height: 11, rx: 3, class: `${i === 1 ? 'b' : 'a'} solid plain` });
      g.add('rect', { x: -l * 0.5, y: -3.5, width: 2.5, height: 7, rx: 1, style: 'fill:var(--card);stroke:none' });
    }
    svg.set(posts, { d: Array.from({ length: 6 }, (_, i) => ((i * 75 - gone * M) % 450 + 450) % 450 - 20).map((x) => `M${round(x, 1)} ${ROAD - 22}v6`).join('') });
    svg.set(halo, { cx: second - 6 });
    svg.set(span, { d: `M${second} ${ROAD + 24}v8M${NOSE} ${ROAD + 24}v8M${second} ${ROAD + 28}H${NOSE}` });
    svg.set(spanText, { x: limit((second + NOSE) / 2, 30, 300) }, `${space} m`);
    svg.set(fast, {}, `${say(speed(), 0)} km/h`);
    svg.set(many, {}, `${say(Math.round(count() / 10) * 10, 0)} cars per hour`);
    const [x, y] = [plot.X(perKm()), plot.Y(count())];
    svg.set(drop, { d: `M${plot.X(0)} ${y}H${x}V${plot.Y(0)}` });
    svg.set(point, { cx: x, cy: y });
  }
  stage.motion((s) => { gone += s * speed() / 3.6; draw(); });
  stage.drawn(draw);
  const set = (s) => { space = limit(Math.round(s), NEAR, FAR); };
  stage.handle({
    at: () => [NOSE - space * M - 6, ROAD], way: 'sideways', to: (x) => set((NOSE - 6 - x) / M),
    axes: [{ label: 'From one car to the next', min: NEAR, max: FAR, step: 1, get: () => space, set, say: (s) => `${s} m` }],
  });
  const put = (s) => () => { space = s; stage.update(); };
  return {
    checks: { most: () => count() >= 1880, jam: () => space < 30 && count() <= 1000 },
    solve: { most: put(51), jam: put(12) },
  };
});
