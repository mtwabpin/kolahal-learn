// Acceleration: the speed of a car over 4 seconds as a line whose two ends are pulled. The area under it is the way.
visual('physics-speed-line', (stage) => {
  const T = 4, MOST = 8, v = [2, 4];
  let now = T;
  const gain = () => (v[1] - v[0]) / T; // m/s more, each second
  const speed = (t) => v[0] + gain() * t;
  const way = (t) => v[0] * t + gain() * t * t / 2;

  const W = 360, H = 306, ROAD = 264;
  const svg = stage.svg(W, H, 'A line of speed over time with the area under it, and a car on a road with a mark for each second');
  const plot = stage.plot({ svg, x: [0, T], y: [0, MOST], box: [40, 22, 330, 198], xStep: 1, yStep: 1, numbers: false });
  // The numbers a little farther out than usual: the points at the ends would cover them.
  for (const n of [2, 4, 6, 8]) svg.add('text', { x: 21, y: plot.Y(n) + 4, class: 'end' }, n);
  for (let n = 0; n <= T; n++) svg.add('text', { x: plot.X(n), y: plot.bottom + 28, class: 'middle' }, n);
  svg.add('text', { x: 62, y: 14 }, 'speed in m/s');
  svg.add('text', { x: 316, y: 192, class: 'end' }, 'time in s');
  const area = plot.area(speed, 0, T, 'd area plain'), line = plot.points([], 'a heavy');
  // One second of it: how much the speed changes.
  const flat = plot.points([], 'b bold dashed'), rise = plot.points([], 'b heavy'), more = svg.add('text', { class: 'b strong' });
  const grips = v.map(() => [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })]);
  const along = (m) => 26 + m * 9.8;
  svg.add('line', { x1: along(0), x2: along(32), y1: ROAD, y2: ROAD, class: 'axis' });
  for (let m = 0; m <= 32; m += 8) svg.add('text', { x: along(m), y: ROAD + 32, class: 'middle' }, `${m}${m ? ' m' : ''}`);
  for (let m = 0; m <= 32; m += 2) svg.add('line', { x1: along(m), x2: along(m), y1: ROAD, y2: ROAD + (m % 8 ? 4 : 8), class: 'axis' });
  const marks = [0, 1, 2, 3, 4].map(() => svg.add('circle', { cy: ROAD + 13, r: 4.5, class: 'd dot' }));
  const car = svg.group();
  car.add('path', { d: 'M-24 -4v-8h6l5 -8h9l5 8h4v8z', class: 'd dot' });
  for (const x of [-18, -5]) car.add('circle', { cx: x, cy: -4, r: 4, class: 'dot' });

  function draw() {
    area.redo(speed, 0, now);
    line.redo([[0, v[0]], [T, v[1]]]);
    const a = gain(), seen = Math.abs(a) >= 0.5;
    for (const e of [flat.e, rise.e, more]) svg.show(e, seen);
    flat.redo([[2, speed(2)], [3, speed(2)]]);
    rise.redo([[3, speed(2)], [3, speed(3)]]);
    svg.set(more, { x: plot.X(3) + 7, y: plot.Y((speed(2) + speed(3)) / 2) + (a > 0 ? 9 : -1) }, `${a > 0 ? '+' : ''}${say(a)} m/s`);
    grips.forEach((two, i) => { for (const c of two) svg.set(c, { cx: plot.X(i * T), cy: plot.Y(v[i]) }); });
    marks.forEach((m, i) => { svg.set(m, { cx: along(way(i)) }); svg.show(m, i <= now + 1e-9); });
    svg.set(car.root, { transform: `translate(${along(way(now))} ${ROAD - 1})` });
  }
  stage.drawn(draw);
  const drive = stage.motion((s) => { now = Math.min(now + s, T); if (now === T) drive.rest(); stage.update(); }, { go: false });
  stage.numbers(() => `Each second [b:${gain() > 0 ? '+' : ''}${say(gain())} m/s] | Distance in 4 s: [d:${say(way(T))} m]`);
  v.forEach((_, i) => {
    const set = (n) => { v[i] = limit(Math.round(n), 0, MOST); drive.rest(); now = T; };
    stage.handle({
      at: () => [plot.X(i * T), plot.Y(v[i])], way: 'upright', to: (x, y) => set(plot.yAt(y)),
      axes: [{ label: i ? 'Speed after 4 s' : 'Speed at the start', min: 0, max: MOST, step: 1, get: () => v[i], set, say: (n) => `${say(n)} m/s` }],
    });
  });
  stage.buttons([['Watch the car', () => { now = 0; drive.go(); }]]);
  const put = (a, b) => () => { [v[0], v[1], now] = [a, b, T]; drive.rest(); stage.update(); };
  return {
    checks: { rest: () => v[0] === 0 && gain() === 2, steady: () => gain() === 0 && way(T) === 16, brake: () => gain() === -1 && way(T) === 16 },
    solve: { rest: put(0, 8), steady: put(4, 4), brake: put(6, 2) },
  };
});
