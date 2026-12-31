// Braking: three cars come at 10, 20 and 30 m/s. A finger puts the mark where each begins to brake, and then they drive.
visual('physics-brake-marks', (stage) => {
  const BRAKE = 5, FAR = 100, NEAR = 3; // m/s less each second; how far the road is seen; how close to the line is good
  const cars = [10, 20, 30].map((v) => ({ v, mark: 25, end: null }));
  /** The way from full speed to a stop. */
  const needs = (v) => v * v / (2 * BRAKE);
  /** The speed that is left at the line, when the way is too short. */
  const left = ({ v, mark }) => Math.sqrt(Math.max(0, v * v - 2 * BRAKE * mark));
  /** How far before the line a car is, [t] seconds into the drive: a second at full speed, then the brakes. */
  function before({ v, mark }, t) {
    const u = limit(t - 1, 0, v / BRAKE);
    return mark + v * Math.max(0, 1 - t) - (v * u - BRAKE * u * u / 2);
  }
  let time = null; // of the drive, or null when there is none

  const W = 360, H = 296, LANE = 92, M = 3, X = (d) => 316 - d * M, Y = (i) => 42 + i * LANE;
  const svg = stage.svg(W, H, 'Three lanes of a road that end at a line, with a car and a brake mark in each');
  const cut = svg.add('clipPath', { id: 'brake-road' });
  cut.append(svg.add('rect', { x: 4, y: 0, width: W - 8, height: H }));
  for (const [i] of cars.entries()) svg.add('rect', { x: 4, y: Y(i) - 13, width: W - 8, height: 26, rx: 4, class: 'f area plain', style: 'fill-opacity:.16' });
  for (let d = 0; d <= FAR; d += 10) for (const i of cars.keys()) svg.add('line', { x1: X(d), x2: X(d), y1: Y(i) + 13, y2: Y(i) + 18, class: 'axis' });
  for (const d of [0, 50, 100]) svg.add('text', { x: X(d), y: H - 6, class: 'middle' }, d ? `${d} m` : 'line');
  const inside = svg.group({ 'clip-path': 'url(#brake-road)' });
  const shapes = cars.map((c, i) => {
    const y = Y(i), skid = inside.add('path', { class: 'c heavy' }), body = inside.group();
    svg.add('line', { x1: X(0), x2: X(0), y1: y - 15, y2: y + 15, class: 'd heavy' });
    // From above: the car's front is at its place.
    body.add('rect', { x: -19, y: -7, width: 19, height: 14, rx: 4, class: 'a dot' });
    body.add('rect', { x: -9, y: -4.5, width: 4, height: 9, rx: 2, style: 'fill:var(--card);stroke:none' });
    svg.add('text', { x: 6, y: y - 20, class: 'a strong' }, `${c.v} m/s`);
    return {
      skid, body, words: svg.add('text', { x: 354, y: y - 20, class: 'end' }),
      post: svg.add('line', { y1: y - 13, y2: y + 30, class: 'b bold' }), halo: svg.add('circle', { cy: y + 34, r: 14, class: 'b halo' }), grip: svg.add('circle', { cy: y + 34, r: 8, class: 'b grip' }),
      far: svg.add('text', { y: y + 39, class: 'b strong' }),
    };
  });

  function draw() {
    cars.forEach((c, i) => {
      const s = shapes[i], y = Y(i), mark = X(c.mark), at = time !== null ? before(c, time) : c.end ?? c.mark, x = X(at);
      svg.set(s.skid, { d: at < c.mark ? `M${mark} ${y - 6}H${x - 5}M${mark} ${y + 6}H${x - 5}` : '' });
      svg.set(s.body.root, { transform: `translate(${x} ${y})` });
      svg.set(s.post, { x1: mark, x2: mark });
      for (const e of [s.halo, s.grip]) svg.set(e, { cx: mark });
      const right = c.mark > 45;
      svg.set(s.far, { x: mark + (right ? 20 : -20), class: `b strong ${right ? '' : 'end'}` }, `brakes ${c.mark} m before`);
      svg.set(s.words, {}, c.end === null ? '' : c.end >= 0 ? (c.end ? `stops ${c.end} m too early` : 'stops at the line') : `over the line, still at ${say(left(c), 0)} m/s`);
    });
  }
  function finish() {
    time = null;
    for (const c of cars) c.end = round(c.mark - needs(c.v));
    drive.rest();
  }
  // Half as fast again as in life, so that the slow car isn't waited for.
  const drive = stage.motion((s) => { time += s * 1.5; if (time >= 1 + 30 / BRAKE) finish(); stage.update(); }, { go: false });
  stage.drawn(draw);
  cars.forEach((c, i) => {
    const set = (d) => { d = limit(Math.round(d), 0, FAR); if (d !== c.mark || time !== null) { c.mark = d; c.end = null; time = null; drive.rest(); } };
    stage.handle({
      at: () => [X(c.mark), Y(i) + 34], way: 'sideways', to: (x) => set((X(0) - x) / M),
      axes: [{ label: `Where the car at ${c.v} m/s brakes`, min: 0, max: FAR, step: 1, get: () => c.mark, set, say: (d) => `${d} m before the line` }],
    });
  });
  stage.buttons([['Drive', () => { time = 0; for (const c of cars) c.end = null; if (stage.calm) finish(); else drive.go(); }]]);
  const good = (i) => () => cars[i].end !== null && cars[i].end >= 0 && cars[i].end <= NEAR;
  const put = (...marks) => () => { marks.forEach((m, i) => { cars[i].mark = m; }); finish(); stage.update(); };
  return { checks: { ten: good(0), twenty: good(1), thirty: good(2) }, solve: { ten: put(10), twenty: put(10, 40), thirty: put(10, 40, 90) } };
});
