// A drive of 10 s: its velocity is drawn with six points, and a car on a road goes where the area says.
visual('math-distance-from-speed', (stage) => {
  const STEP = 2, END = 10, LOW = -5, HIGH = 10;
  const v = [0, 2, 4, 4, 2, 0];
  /** The velocity at a time: straight from point to point. */
  const at = (t) => { const i = Math.min(Math.floor(t / STEP), v.length - 2), k = t / STEP - i; return v[i] + (v[i + 1] - v[i]) * k; };
  /** The way so far: the area from 0 to t, piece by piece. Below the axis it counts as negative. */
  function way(t) {
    let s = 0;
    for (let i = 0; i * STEP < t && i < v.length - 1; i++) { const to = Math.min((i + 1) * STEP, t); s += (v[i] + at(to)) / 2 * (to - i * STEP); }
    return s;
  }
  let now = END;
  const svg = stage.svg(360, 310, 'A car on a road, and under it its velocity over time');
  const road = (m) => 124 + m * 2.08, ROAD = 44;
  svg.add('line', { x1: road(-50), x2: road(100), y1: ROAD, y2: ROAD, class: 'axis' });
  for (const m of [-50, 0, 50, 100]) {
    svg.add('line', { x1: road(m), x2: road(m), y1: ROAD, y2: ROAD + 6, class: 'axis' });
    svg.add('text', { x: road(m), y: ROAD + 21, class: 'middle' }, m ? `${say(m)} m` : 'Start');
  }
  const trail = svg.add('line', { y1: ROAD, y2: ROAD, class: 'd heavy' });
  const car = svg.group();
  car.add('path', { d: 'M-18 -5v-9h8l5 -9h11l5 9h7v9z', class: 'd dot' });
  for (const x of [-10, 10]) car.add('circle', { cx: x, cy: -5, r: 5, class: 'dot' });

  const plot = stage.plot({ svg, x: [0, END], y: [LOW, HIGH], box: [36, 92, 340, 298], yName: 'v in m/s', xStep: STEP, yStep: 5 });
  svg.add('text', { x: 340, y: 294, class: 'end' }, 't in s');
  const ahead = plot.area((t) => Math.max(at(t), 0), 0, END, 'd area plain'), back = plot.area((t) => Math.min(at(t), 0), 0, END, 'c area plain');
  const line = plot.points([], 'a bold'), clock = plot.inside.add('line', { y1: plot.top, y2: plot.bottom, class: 'dashed' });
  const grips = v.map(() => [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })]);
  const place = (i) => [plot.X(i * STEP), plot.Y(v[i])];

  function draw() {
    const s = way(now);
    svg.set(car.root, { transform: `translate(${road(s)} ${ROAD})` });
    svg.set(trail, { x1: road(0), x2: road(s) });
    ahead.redo(undefined, 0, now);
    back.redo(undefined, 0, now);
    line.redo(v.map((w, i) => [i * STEP, w]));
    svg.set(clock, { x1: plot.X(now), x2: plot.X(now) });
    svg.show(clock, now < END);
    grips.forEach((two, i) => { const [cx, cy] = place(i); for (const c of two) svg.set(c, { cx, cy }); });
  }
  stage.drawn(draw);
  stage.numbers(() => (now < END ? `After ${say(now, 1)} s: ${say(way(now), 0)} m` : `After 10 s: [d:${say(way(END))} m] from the start`));
  const drive = stage.motion((s) => {
    now = Math.min(now + s * 2.5, END);
    if (now === END) drive.rest();
    stage.update();
  }, { go: false });
  const whole = () => { drive.rest(); now = END; };
  v.forEach((_, i) => {
    const set = (w) => { v[i] = limit(Math.round(w), LOW, HIGH); whole(); };
    stage.handle({
      at: () => place(i), way: 'upright', to: (x, y) => set(plot.yAt(y)),
      axes: [{ label: `Velocity at ${i * STEP} s`, min: LOW, max: HIGH, step: 1, get: () => v[i], set, say: (w) => `${say(w)} m/s` }],
    });
  });
  stage.buttons([['Watch the drive', () => { now = 0; drive.go(); }]]);
  const farthest = () => Math.max(...v.map((_, i) => Math.abs(way(i * STEP))));
  const set = (...list) => () => { list.forEach((w, i) => { v[i] = w; }); whole(); stage.update(); };
  return {
    checks: {
      sixty: () => way(END) === 60,
      stop: () => way(END) === 60 && v[2] === 0,
      home: () => way(END) === 0 && farthest() >= 5,
    },
    solve: { sixty: set(2, 6, 8, 8, 6, 2), stop: set(4, 8, 0, 10, 8, 4), home: set(0, 5, 3, -3, -5, 0) },
  };
});
