// Why Mars goes backward: the finger carries the Earth along its inner, faster way past Mars, and above is where Mars is seen among the stars.
// Both go round in circles at their real speeds (365.25 and 687 days). Day 0 is when the Earth passes between the Sun and Mars.
visual('earth-mars-overtake', (stage) => {
  const YEAR = 365.25, MARS = 686.98, FAR = 1.524, TILT = 1.85, MOST = 95, DEG = 360 / TAU;
  let day = -MOST;
  const spot = (t, r, year) => { const a = TAU * t / year; return [-r * Math.sin(a), r * Math.cos(a)]; }; // up is where the Sun, the Earth and Mars stand in line; against the clock, as seen from the north
  /** Where Mars is seen on day [t]: degrees to the east of its place on day 0, and degrees above the Earth's own plane. */
  function seen(t) {
    const [ex, ey] = spot(t, 1, YEAR), [mx, my] = spot(t, FAR, MARS), z = FAR * Math.sin(TILT / DEG) * Math.sin(TAU * t / MARS + 1.15);
    return [Math.atan2(-(mx - ex), my - ey) * DEG, Math.atan2(z, Math.hypot(mx - ex, my - ey)) * DEG];
  }
  const STILL = 0.03; // degrees a day: less can't be seen
  const speed = (t) => seen(t + 0.5)[0] - seen(t - 0.5)[0];

  const W = 360, SKY = 112, SX = 180, SY = 302, AU = 108, svg = stage.svg(W, 330, 'Above, Mars among the stars. Below, the Sun and the ways of the Earth and of Mars, seen from above');
  const cut = svg.add('clipPath', { id: 'mars-sky' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: SKY, rx: 12 }));
  const sky = svg.group({ 'clip-path': 'url(#mars-sky)' });
  sky.add('rect', { x: 0, y: 0, width: W, height: SKY, style: 'fill:#10132a;stroke:none' });
  for (let k = 0; k < 42; k++) sky.add('circle', { cx: (k * 0.618034 + 0.1) % 1 * W, cy: (k * 0.754878 + 0.05) % 1 * SKY, r: 0.6 + (k * 0.41) % 1 * 1.1, style: 'fill:#fff;fill-opacity:.75;stroke:none' });
  const trail = sky.add('path', { style: 'stroke:#ff9a6b;stroke-width:1.6;stroke-opacity:.8' }), dots = sky.add('path', { style: 'stroke:#ff9a6b;stroke-width:4.5;stroke-linecap:round' });
  const now = sky.add('circle', { r: 6.5, style: 'fill:#ff7b4a;stroke:#fff;stroke-width:1.5' }), go = sky.arrow('way');
  for (const e of [go.line, go.head]) e.setAttribute('style', `stroke:#fff;stroke-width:2;${e === go.head ? 'fill:#fff' : ''}`);
  sky.add('text', { x: 10, y: SKY - 10, style: 'stroke:none;fill:#dfe4f7' }, 'east');
  sky.add('text', { x: W - 10, y: SKY - 10, class: 'end', style: 'stroke:none;fill:#dfe4f7' }, 'west');
  const word = sky.add('text', { x: W / 2, y: SKY - 10, class: 'strong middle', style: 'stroke:none;fill:#fff' });
  const sx = (lon) => 180 - lon * 14, sy = (lat) => 104 - lat * 14;

  const ring = (r) => `M${SX - r} ${SY}A${r} ${r} 0 0 1 ${SX + r} ${SY}`;
  svg.add('path', { d: `${ring(AU)}`, class: 'a dashed' });
  svg.add('path', { d: `${ring(AU * FAR)}`, class: 'c dashed' });
  svg.add('circle', { cx: SX, cy: SY, r: 11, class: 'b solid plain' });
  svg.add('text', { x: SX + 17, y: SY + 5, class: 'b' }, 'Sun');
  const sight = svg.arrow('f bold'), mars = svg.add('circle', { r: 7, class: 'c dot' }), marsName = svg.add('text', { class: 'c strong' }, 'Mars');
  const earth = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })], earthName = svg.add('text', { class: 'a strong' }, 'Earth');
  const put = ([x, y]) => [SX + x * AU, SY - y * AU];
  function draw() {
    const [ex, ey] = put(spot(day, 1, YEAR)), [mx, my] = put(spot(day, FAR, MARS)), l = Math.hypot(mx - ex, my - ey), [ux, uy] = [(mx - ex) / l, (my - ey) / l];
    for (const e of earth) svg.set(e, { cx: ex, cy: ey });
    svg.set(mars, { cx: mx, cy: my });
    // The names lie toward the Sun, where no line goes.
    svg.set(earthName, { x: limit(SX + (ex - SX) * 0.72, 92, 268), y: SY + (ey - SY) * 0.72 + 5, class: 'a strong middle' });
    svg.set(marsName, { x: mx + (day < 0 ? 14 : -14), y: my - 8, class: `c strong${day < 0 ? '' : ' end'}` });
    const on = Math.max(9, Math.min(30, uy ? (my - SKY - 4) / -uy : 30));
    sight.to(ex + ux * 15, ey + uy * 15, mx + ux * on, my + uy * on);
    const list = [], marks = [];
    for (let t = -MOST; t <= day; t += 1) { const [a, b] = seen(t), p = `${sx(a).toFixed(1)} ${sy(b).toFixed(1)}`; list.push(p); if ((t + MOST) % 10 === 0) marks.push(`M${p}h.01`); }
    svg.set(trail, { d: list.length > 1 ? `M${list.join('L')}` : '' });
    svg.set(dots, { d: marks.join('') });
    const [a, b] = seen(day), v = speed(day), x = sx(a), y = sy(b), still = Math.abs(v) < STILL;
    svg.set(now, { cx: x, cy: y });
    go.to(x - Math.sign(v) * 10, y, x - Math.sign(v) * 10 - v * 52, y, 9);
    if (still) go.show(false);
    svg.set(word, {}, still ? 'stands still' : v > 0 ? 'goes forward' : 'goes backward');
  }
  stage.drawn(draw);
  const when = () => (day === 0 ? 'The Earth passes Mars' : `${Math.abs(day)} days ${day < 0 ? 'before' : 'after'} the Earth passes Mars`);
  stage.numbers(() => `${when()} | [c:Mars] moves ${say(Math.abs(speed(day)), 2)}° a day`);
  const set = (t) => { day = Math.round(limit(t, -MOST, MOST)); };
  stage.handle({
    at: () => put(spot(day, 1, YEAR)), to: (x, y) => set(Math.atan2(SX - x, SY - y) / TAU * YEAR),
    axes: [{ label: 'The Earth on its way', min: -MOST, max: MOST, step: 1, get: () => day, set, say: when }],
  });
  const solve = (t) => () => { set(t); stage.update(); };
  return {
    checks: { still: () => day < 0 && Math.abs(speed(day)) < STILL && !stage.held, back: () => Math.abs(day) <= 4 && !stage.held, forward: () => day >= 50 && !stage.held },
    solve: { still: solve(-36), back: solve(0), forward: solve(85) },
  };
});
