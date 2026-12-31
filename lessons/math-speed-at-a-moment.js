// Speed at one moment: the distance of a rolling ball, and a line through two points of its curve, one of which comes closer.
// A lens on the first point shows why it works: from near, a curve is as good as straight.
visual('math-speed-at-a-moment', (stage) => {
  const W = 360, H = 316, END = 4, R = 50, LX = 104, LY = 92;
  /** Metres after t seconds: a ball that starts from rest and gets faster. */
  const way = (t) => t * t;
  const average = (from, to) => (way(to) - way(from)) / (to - from);
  let p = 1, gap = 2; // the moment of P, and how much later Q is, in seconds
  const near = () => Math.abs(gap) <= 0.1 && gap !== 0;

  const svg = stage.svg(W, H, 'Distance against time for a rolling ball, with a line through the points P and Q');
  const plot = stage.plot({ svg, x: [0, END], y: [0, 16], box: [34, 12, 322, 284], xName: 'time (s)', yName: 'distance (m)', xStep: 1, yStep: 4 });
  plot.curve(way, 'f bold');
  const line = plot.points([[0, 0]], 'e bold');
  const across = svg.add('line', { class: 'a bold' }), up = svg.add('line', { class: 'b bold' });
  const acrossName = svg.add('text', { class: 'a strong middle' }, 'Δt'), upName = svg.add('text', { class: 'b strong' }, 'Δs');
  // The lens: the same picture, larger, with P in the middle.
  const clip = svg.add('clipPath', { id: 'moment-lens' });
  clip.append(svg.add('circle', { cx: LX, cy: LY, r: R }));
  const link = svg.add('line', { class: 'grid' });
  svg.add('circle', { cx: LX, cy: LY, r: R, style: 'fill:var(--card)' });
  const lens = svg.group({ 'clip-path': 'url(#moment-lens)' });
  const lensCurve = lens.add('path', { class: 'f heavy' }), lensLine = lens.add('line', { class: 'e bold' });
  const lensQ = lens.add('circle', { r: 6, class: 'e dot' });
  lens.add('circle', { cx: LX, cy: LY, r: 6, class: 'f dot' });
  svg.add('circle', { cx: LX, cy: LY, r: R, class: 'f' });
  const larger = svg.add('text', { x: LX, y: LY + R + 17, class: 'middle' });
  const P = svg.add('circle', { r: 6, class: 'f dot' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), Q = svg.add('circle', { r: 8, class: 'e grip' });
  const pName = svg.add('text', { class: 'strong' }, 'P'), qName = svg.add('text', { class: 'e strong end' }, 'Q');

  function draw() {
    const q = p + gap, { X, Y } = plot, [px, py, qx, qy] = [X(p), Y(way(p)), X(q), Y(way(q))];
    svg.set(P, { cx: px, cy: py });
    for (const e of [Q, halo]) svg.set(e, { cx: qx, cy: qy });
    // Under the curve, but not on the axis, and clear of Q when that is near. Over it when Δs is on the other side.
    const over = gap <= -0.4;
    svg.set(pName, { x: px + (over ? -9 : gap < 0.4 ? 22 : 9), y: over ? py - 9 : Math.min(py + 19, Y(0) - 3), class: `strong ${over ? 'end' : ''}` });
    svg.set(qName, { x: qx - 14, y: Math.max(qy - 10, 14) });
    // Two points at the same place have no line.
    svg.show(line.e, gap !== 0);
    svg.show(lensLine, gap !== 0);
    const slope = gap ? average(p, q) : 0;
    line.redo([[0, way(p) - slope * p], [END, way(p) + slope * (END - p)]]);
    const [low, high] = gap > 0 ? [[px, py], [qx, qy]] : [[qx, qy], [px, py]];
    svg.set(across, { x1: low[0], y1: low[1], x2: high[0], y2: low[1] });
    svg.set(up, { x1: high[0], y1: low[1], x2: high[0], y2: high[1] });
    const room = high[0] - low[0] > 56;
    svg.show(acrossName, room);
    svg.show(upName, room && low[1] - high[1] > 30);
    svg.set(acrossName, { x: (low[0] + high[0]) / 2, y: low[1] + (low[1] > 262 ? -6 : 17) });
    svg.set(upName, { x: high[0] + 7, y: (low[1] + high[1]) / 2 + 5 });
    // So large that Q is still inside the lens.
    const zoom = limit(0.7 * R / Math.max(Math.hypot(qx - px, qy - py), 0.1), 1, 40);
    const seen = (t) => [LX + (X(t) - px) * zoom, LY + (Y(way(t)) - py) * zoom], half = R / zoom / (X(1) - X(0));
    svg.set(lensCurve, { d: Array.from({ length: 41 }, (_, i) => p - half + i / 20 * half).filter((t) => t >= 0).map((t, i) => `${i ? 'L' : 'M'}${seen(t).map((v) => v.toFixed(1)).join(' ')}`).join('') });
    const tilt = Math.atan2(slope * (Y(0) - Y(1)), X(1) - X(0)), [dx, dy] = [60 * Math.cos(tilt), 60 * Math.sin(tilt)];
    svg.set(lensLine, { x1: LX - dx, y1: LY + dy, x2: LX + dx, y2: LY - dy });
    svg.set(lensQ, { cx: seen(q)[0], cy: seen(q)[1] });
    svg.set(larger, {}, zoom < 1.5 ? 'P from near' : `${say(zoom, 0)} times larger`);
    const far = Math.hypot(px - LX, py - LY);
    svg.set(link, { x1: LX + (px - LX) * R / far, y1: LY + (py - LY) * R / far, x2: px, y2: py });
  }
  stage.drawn(draw);
  stage.numbers(() => (gap
    ? `[b:Δs] = ${say(way(p + gap) - way(p), 4)} m | [a:Δt] = ${say(gap)} s | average **${say(average(p, p + gap))} m/s**`
    : '[b:Δs] = 0 | [a:Δt] = 0 | 0 divided by 0 has no value'));
  // Fine steps near P, where they matter.
  const setGap = (g) => { gap = limit(snap(g, Math.abs(g) < 0.15 ? 0.01 : 0.1), -p, END - p); };
  stage.handle({
    at: () => [plot.X(p + gap), plot.Y(way(p + gap))],
    // Along the curve, whichever way the finger goes more.
    to: (x, y) => {
      const byX = plot.xAt(x), byY = Math.sqrt(Math.max(0, plot.yAt(y)));
      setGap((byX + byY) / 2 - p);
    },
    axes: [{ label: 'Seconds from P to Q', min: -3, max: 3, step: 0.01, get: () => gap, set: setGap, say: (v) => `${say(v)} seconds` }],
  });
  stage.slider({ label: 'Moment of P', min: 1, max: 3, step: 0.5, get: () => p, set: (v) => { p = v; setGap(gap); }, say: (v) => `${say(v)} s` });
  const put = (moment, g) => () => { p = moment; gap = g; stage.update(); };
  return {
    checks: { closer: () => p === 1 && near() && gap > 0, before: () => p === 1 && near() && gap < 0, five: () => p === 2.5 && near() },
    solve: { closer: put(1, 0.1), before: put(1, -0.1), five: put(2.5, 0.01) },
  };
});
