// The sine wave: the height of a point on a turning circle, drawn over time. The wave is pulled into shape, and the circle follows.
visual('math-trig-sine-wave', (stage) => {
  const W = 360, H = 192, CX = 68, CY = 92, UNIT = 20, END = 12;
  let high = 2, period = 8, shift = 0, now = 2.5;
  const angle = (t) => TAU * (t - shift) / period, wave = (t) => high * Math.sin(angle(t));
  const low = () => shift + period * 0.75; // when it is at its lowest for the first time
  const setHigh = (v) => { high = limit(snap(v, 0.5), 1, 3); };
  const setPeriod = (v) => { period = limit(snap(v, 0.5), 4, 8); };
  const setShift = (v) => { shift = limit(snap(v, 0.25), 0, 4); };

  const svg = stage.svg(W, H, 'A point on a turning circle, and the wave that its height makes over time');
  const plot = stage.plot({ svg, x: [0, END], y: [-3, 3], box: [150, CY - 3 * UNIT, 350, CY + 3 * UNIT], xStep: 2, yStep: 1, numbers: false });
  for (const t of [0, 2, 4, 6, 8, 10]) svg.add('text', { x: plot.X(t), y: H - 8, class: 'middle' }, t);
  svg.add('text', { x: plot.X(12) + 4, y: H - 8, class: 'end' }, '12 s');
  svg.add('line', { x1: 4, x2: 132, y1: CY, y2: CY, class: 'grid' });
  const circle = svg.add('circle', { cx: CX, cy: CY, class: 'f bold' }), wedge = svg.add('path', { class: 'e area plain' });
  const arm = svg.add('line', { x1: CX, y1: CY, class: 'e bold' }), over = svg.add('line', { class: 'e dashed' });
  const line = plot.curve(wave, 'e bold');
  const tall = svg.add('line', { class: 'c bold' }), tallText = svg.add('text', { class: 'c strong' }, 'A');
  const wide = svg.add('path', { class: 'a bold' }), wideText = svg.add('text', { y: 14, class: 'a strong middle' }, 'T');
  const late = svg.add('line', { y1: CY, y2: CY, x1: plot.X(0), class: 'd heavy' });
  const point = svg.add('circle', { r: 6, class: 'e dot' }), twin = svg.add('circle', { r: 6, class: 'e dot' });
  const dots = ['d', 'c'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  function draw() {
    const r = high * UNIT, a = angle(now), x = CX + r * Math.cos(a), y = CY - r * Math.sin(a), inside = ((a % TAU) + TAU) % TAU;
    svg.set(circle, { r });
    svg.set(wedge, { d: `M${CX} ${CY}h${r}A${r} ${r} 0 ${inside > Math.PI ? 1 : 0} 0 ${x} ${y}Z` });
    svg.set(arm, { x2: x, y2: y });
    svg.set(over, { x1: x, y1: y, x2: plot.X(now), y2: y });
    for (const [e, px] of [[point, x], [twin, plot.X(now)]]) svg.set(e, { cx: px, cy: y });
    line.redo();
    const lx = plot.X(low());
    svg.set(tall, { x1: lx, x2: lx, y1: CY, y2: CY + r });
    svg.set(tallText, { x: lx + 7, y: CY + r / 2 - 2 });
    svg.set(wide, { d: `M${plot.X(shift)} 24v-6H${plot.X(shift + period)}v6` });
    svg.set(wideText, { x: plot.X(shift + period / 2), y: 12 });
    svg.set(late, { x2: plot.X(shift) });
    [[plot.X(shift), CY], [lx, CY + r]].forEach(([px, py], i) => dots[i].forEach((c) => svg.set(c, { cx: px, cy: py })));
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:amplitude A = ${say(high)}] | [a:period T = ${say(period)} s] | [d:shift t₀ = ${say(shift)} s]`);
  // One sweep over the twelve seconds, and then it rests.
  let turning;
  turning = stage.motion((s) => {
    now += s * 2;
    if (now >= END) { now = END; turning.rest(); }
    draw();
  }, { go: false });
  stage.buttons([['Turn the circle', () => { now = 0; turning.go(); }]]);
  stage.handle({
    at: () => [plot.X(shift), CY], to: (x) => setShift(plot.xAt(x)), way: 'sideways',
    axes: [{ label: 'Shift in seconds', min: 0, max: 4, step: 0.25, get: () => shift, set: setShift }],
  });
  stage.handle({
    at: () => [plot.X(low()), CY + high * UNIT], to: (x, y) => { setHigh((y - CY) / UNIT); setPeriod((plot.xAt(x) - shift) / 0.75); },
    axes: [{ label: 'Amplitude', min: 1, max: 3, step: 0.5, get: () => high, set: setHigh }, { label: 'Period in seconds', min: 4, max: 8, step: 0.5, get: () => period, set: setPeriod }],
  });
  const set = (h, p, s) => () => { [high, period, shift] = [h, p, s]; stage.update(); };
  return {
    checks: { higher: () => high === 3, faster: () => period === 4, top: () => wave(0) > high * 0.99 },
    solve: { higher: set(3, 8, 0), faster: set(3, 4, 0), top: set(3, 4, 3) },
  };
});
