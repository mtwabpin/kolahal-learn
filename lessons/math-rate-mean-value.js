// Somewhere the speed is the average speed: a trip of a bus, and a line as steep as its average, moved until it only touches the trip.
visual('math-rate-mean-value', (stage) => {
  const W = 360, H = 300, TIME = 12, FAR = 6, MEAN = FAR / TIME, KNOTS = [0, 4, 8, 12];
  const was = [3, 3.25];
  // How far the two points go: the line can be moved to the farthest place of each trip then.
  const LEAST = [0.5, 2.5], LAST = [3.5, 5.5];
  let lift = -0.4;
  const way = () => [0, was[0], was[1], FAR];
  /** The slopes at the four points, so that the curve is smooth and never goes back (Fritsch and Carlson). */
  function knees() {
    const y = way(), d = [0, 1, 2].map((i) => (y[i + 1] - y[i]) / 4), mid = (a, b) => (a * b > 0 ? 2 * a * b / (a + b) : 0);
    const end = (a, b) => { const m = 1.5 * a - 0.5 * b; return m < 0 ? 0 : Math.min(m, 3 * a); };
    return [end(d[0], d[1]), mid(d[0], d[1]), mid(d[1], d[2]), end(d[2], d[1])];
  }
  function trip(t) {
    const i = limit(Math.floor(t / 4), 0, 2), u = (t - KNOTS[i]) / 4, y = way(), m = knees();
    return (1 + 2 * u) * (1 - u) ** 2 * y[i] + u * (1 - u) ** 2 * 4 * m[i] + u * u * (3 - 2 * u) * y[i + 1] + u * u * (u - 1) * 4 * m[i + 1];
  }
  /** Where the trip is farthest over and under the straight line: { over: [t, by], under: [t, by] }. */
  function most() {
    let over = [0, 0], under = [0, 0];
    for (let k = 0; k <= 480; k++) { const t = k / 40, by = trip(t) - MEAN * t; if (by > over[1] + 1e-9) over = [t, by]; if (by < under[1] - 1e-9) under = [t, by]; }
    return { over, under };
  }
  const touches = (end) => Math.abs(end[1]) > 0.05 && Math.abs(lift - end[1]) < 1e-6;

  const svg = stage.svg(W, H, 'The distance of a bus over the time, a dashed straight line from start to end, and a line beside it that can be moved');
  const plot = stage.plot({ svg, x: [0, TIME], y: [0, 8], box: [34, 10, 340, 274], xStep: 2, yStep: 2, xName: 'min', yName: 'km' });
  plot.inside.add('line', { x1: plot.X(0), y1: plot.Y(0), x2: plot.X(TIME), y2: plot.Y(FAR), class: 'f dashed bold' });
  const curve = plot.curve(trip, 'a heavy'), line = plot.inside.add('line', { class: 'b bold' });
  for (const [t, s] of [[0, 0], [TIME, FAR]]) svg.add('circle', { cx: plot.X(t), cy: plot.Y(s), r: 5, class: 'a dot' });
  const touch = svg.add('circle', { r: 7, class: 'd dot' });
  const dots = ['a', 'a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  const places = [() => [plot.X(4), plot.Y(was[0])], () => [plot.X(8), plot.Y(was[1])], () => [plot.X(TIME), plot.Y(FAR + lift)]];
  const touching = () => { const { over, under } = most(); return touches(over) ? over : touches(under) ? under : null; };
  function draw() {
    curve.redo(trip);
    svg.set(line, { x1: plot.X(0), y1: plot.Y(lift), x2: plot.X(TIME), y2: plot.Y(FAR + lift) });
    const t = touching();
    svg.show(touch, !!t);
    if (t) svg.set(touch, { cx: plot.X(t[0]), cy: plot.Y(trip(t[0])) });
    places.forEach((at, i) => { const [cx, cy] = at(); for (const g of dots[i]) svg.set(g, { cx, cy }); });
  }
  stage.drawn(draw);
  const straight = () => Object.values(most()).every((end) => Math.abs(end[1]) < 0.05);
  stage.numbers(() => { const t = touching(); return `average 30 km/h | ${straight() ? 'speed **30 km/h** all the way' : t ? `[d:touches] at ${say(t[0], 1)} min: speed **30 km/h**` : "the [b:line] isn't a tangent yet"}`; });
  const setWay = (i, v) => { was[i] = limit(snap(v, 0.25), i ? Math.max(was[0], LEAST[1]) : LEAST[0], i ? LAST[1] : Math.min(was[1], LAST[0])); };
  const setLift = (v) => {
    lift = limit(snap(v, 0.05), -1.9, 1.9);
    // Held fast where it only touches: a finger isn't that exact.
    for (const end of Object.values(most())) if (Math.abs(end[1]) > 0.05 && Math.abs(lift - end[1]) < 0.126) lift = end[1];
  };
  [0, 1].forEach((i) => stage.handle({
    at: places[i], to: (_, y) => setWay(i, plot.yAt(y)), way: 'upright',
    axes: [{ label: `Kilometers after ${KNOTS[i + 1]} minutes`, min: LEAST[i], max: LAST[i], step: 0.25, get: () => was[i], set: (v) => setWay(i, v) }],
  }));
  stage.handle({
    at: places[2], to: (_, y) => setLift(plot.yAt(y) - FAR), way: 'upright',
    axes: [{ label: 'The line, over or under the dashed one', min: -2, max: 2, step: 0.25, get: () => lift, set: setLift, say: (v) => `${say(v)} km` }],
  });
  const ahead = () => was[0] > MEAN * KNOTS[1] && was[1] > MEAN * KNOTS[2];
  const go = (a, b, end) => () => { Object.assign(was, [a ?? was[0], b ?? was[1]]); lift = most()[end][1]; stage.update(); };
  return {
    checks: { over: () => touches(most().over), under: () => touches(most().under), ahead: () => ahead() && touches(most().over) },
    solve: { over: go(null, null, 'over'), under: go(null, null, 'under'), ahead: go(3, 5, 'over') },
  };
});
