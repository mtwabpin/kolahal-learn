// The temperature of a day, read five times, and the straight lines between the readings. A recorder's curve says how far off they are.
visual('math-graph-readings', (stage) => {
  // An invented day: cold at 4, warm in the afternoon.
  const warm = (h) => 11 - 5 * Math.cos(TAU * (h - 4) / 24) + 2.5 * Math.exp(-(((h - 15) / 2.5) ** 2)), APART = 4.5, LAST = 24;
  let read = [6, 12, 18.5];
  const all = () => [0, ...read, LAST];
  const between = (h) => { const q = all(), i = Math.max(1, q.findIndex((x) => x >= h)), [a, b] = [q[i - 1], q[i]]; return warm(a) + (warm(b) - warm(a)) * (h - a) / (b - a); };
  const HOURS = Array.from({ length: 241 }, (_, i) => i / 10);
  const worst = () => HOURS.reduce((best, h) => (Math.abs(warm(h) - between(h)) > Math.abs(warm(best) - between(best)) ? h : best), 0);
  const off = () => { const h = worst(); return Math.abs(warm(h) - between(h)); };
  const top = HOURS.reduce((best, h) => (warm(h) > warm(best) ? h : best), 0);

  const svg = stage.svg(360, 286, 'The temperature of a day as a curve, with five readings joined by straight lines');
  const plot = stage.plot({ svg, x: [0, LAST], y: [0, 20], box: [34, 12, 346, 246], xStep: 6, yStep: 5, yName: 'temperature in °C' });
  svg.add('text', { x: 346, y: 280, class: 'end' }, 'time of day in h');
  plot.curve(warm, 'f bold', 0, LAST);
  const line = plot.points([[0, 0]], 'a heavy'), gap = svg.add('path', { class: 'c heavy' }), posts = svg.add('path', { class: 'e dashed' });
  for (const h of [0, LAST]) svg.add('circle', { cx: plot.X(h), cy: plot.Y(warm(h)), r: 5, class: 'a dot' });
  const grips = read.map(() => { const g = svg.group({ class: 'e' }); g.add('circle', { r: 14, class: 'halo' }); g.add('circle', { r: 8, class: 'grip' }); return g; });

  function draw() {
    line.redo(all().map((h) => [h, warm(h)]));
    const h = worst();
    svg.set(gap, { d: `M${plot.X(h)} ${plot.Y(warm(h))}V${plot.Y(between(h))}` });
    svg.set(posts, { d: read.map((r) => `M${plot.X(r)} ${plot.Y(warm(r)) + 14}V${plot.Y(0)}`).join('') });
    grips.forEach((g, i) => svg.set(g.root, { transform: `translate(${plot.X(read[i])} ${plot.Y(warm(read[i]))})` }));
  }
  stage.drawn(draw);
  /** A reading pushes its neighbors along, so that each can be taken by a finger. */
  function set(i, v) {
    read[i] = limit(snap(v, 0.5), 1 + i * APART, 23 - (2 - i) * APART);
    for (let k = i + 1; k < 3; k++) read[k] = Math.max(read[k], read[k - 1] + APART);
    for (let k = i - 1; k >= 0; k--) read[k] = Math.min(read[k], read[k + 1] - APART);
  }
  read.forEach((_, i) => stage.handle({
    at: () => [plot.X(read[i]), plot.Y(warm(read[i]))], way: 'sideways', to: (x) => set(i, plot.xAt(x)),
    axes: [{ label: `Time of reading ${i + 2}`, min: 1, max: 23, step: 0.5, get: () => read[i], set: (v) => set(i, v), say: (v) => `${say(v)} h, ${say(warm(v), 1)} °C` }],
  }));
  stage.numbers(() => `highest reading [e:${say(Math.max(...all().map(warm)), 1)} °C] | largest gap [c:${say(off(), 1)} °C]`);
  const to = (...list) => () => { read = list; stage.update(); };
  return {
    checks: {
      peak: () => !stage.held && read.some((h) => Math.abs(h - top) <= 0.5),
      close: () => !stage.held && off() < 1.25,
    },
    solve: { peak: to(6, 11, 15.5), close: to(2, 6.5, 15.5) },
  };
});
