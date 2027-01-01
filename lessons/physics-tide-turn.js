// Why the sea rises twice a day: the Earth from above with its water and the Moon beside it. The finger turns a lighthouse with the
// Earth through the high and the low water, and pulls the Moon nearer. Arrows show the pull, or what is left of it against the middle.
visual('physics-tide-turn', (stage) => {
  const W = 360, H = 318, X = 104, Y = 98, R = 48, FAR = 205, ROUND = 24 + 50 / 60; // ROUND: hours until the same place faces the Moon again
  let turn = 62, near = 1, against = false, first = null; // turn: degrees from the Moon. near: the Moon's distance, 1 is the real one

  // ---- The numbers ----
  const RAD = TAU / 360;
  /** The height of the water over its mean, in m, for a sea that covers the whole Earth. */
  const height = (a) => 0.36 * (3 * Math.cos(a * RAD) ** 2 - 1) / 2 / near ** 3;
  const times = () => 1 / near ** 3;
  const off = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  const side = () => (off(turn, 0) <= 8 ? 'near' : off(turn, 180) <= 8 ? 'far' : null);

  const svg = stage.svg(W, H, 'The Earth seen from above the North Pole, with water around it and the Moon on the right. Below is the height of the water during a day');
  const water = svg.add('path', { class: 'a area' });
  svg.add('circle', { cx: X, cy: Y, r: R, style: 'fill:var(--card);stroke:none' });
  svg.add('circle', { cx: X, cy: Y, r: R, class: 'd area' });
  const way = svg.add('path', { class: 'f dashed' });
  const tower = svg.add('path', { class: 'b area', style: 'fill-opacity:.9' }), halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  const arrows = [0, 1, 2, 3, 4].map(() => svg.arrow('c bold')), dot = svg.add('circle', { cx: X, cy: Y, r: 3, class: 'c solid' });
  const moon = svg.add('circle', { cy: Y, r: 12, style: 'fill:#d9d5c8;stroke:var(--muted)' }), ring = svg.add('circle', { cy: Y, r: 18, class: 'halo' });
  const name = svg.add('text', { y: Y - 26, class: 'middle' }, 'Moon');

  const plot = stage.plot({ svg, x: [0, ROUND], y: [-0.45, 0.95], box: [34, 206, 352, 296], xStep: 6, yStep: 0.5, xSay: (v) => (v ? `${v} h` : ''), yName: 'm' });
  const curve = plot.curve((t) => height(t / ROUND * 360), 'a bold');
  const now = plot.over.add('circle', { r: 7, class: 'b grip' });
  const hold = () => [X + (R + 32) * Math.cos(turn * RAD), Y - (R + 32) * Math.sin(turn * RAD)];

  function draw() {
    // The water, drawn much higher than it is.
    const edge = Array.from({ length: 48 }, (_, k) => { const a = k * 7.5, r = R + 12 + 21 * height(a); return `${(X + r * Math.cos(a * RAD)).toFixed(1)} ${(Y - r * Math.sin(a * RAD)).toFixed(1)}`; });
    svg.set(water, { d: `M${edge.join('L')}Z` });
    const [hx, hy] = hold();
    svg.set(tower, { d: `M-5 ${-R}L-3 ${-R - 26}H3L5 ${-R}Z`, transform: `translate(${X} ${Y}) rotate(${90 - turn})` });
    for (const e of [halo, grip]) svg.set(e, { cx: hx, cy: hy });
    const mx = X + FAR * near;
    for (const e of [moon, ring]) svg.set(e, { cx: mx });
    svg.set(name, { x: mx });
    svg.set(way, { d: `M${X + R + 46} ${Y}H${mx - 20}` });
    // The pull on both sides and in the middle. Its differences are drawn much larger than they are.
    const more = 11 * times(), middle = 26 / near ** 2;
    [[-30, -22], [-30, 22], [0, 0], [30, -22], [30, 22]].forEach(([dx, dy], i) => {
      const long = (against ? 0 : middle) + Math.sign(dx) * more * (against ? 1.4 : 1);
      arrows[i].to(X + dx, Y + dy, X + dx + long, Y + dy, 9);
    });
    svg.show(dot, against);
    curve.redo();
    svg.set(now, { cx: plot.X(turn / 360 * ROUND), cy: plot.Y(height(turn)) });
    if (!first && side()) first = side();
  }
  const clock = (h) => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h ${m % 60} min`; };
  stage.drawn(draw);
  stage.numbers(() => `[a:Water] ${height(turn) < 0 ? '−' : '+'}${Math.abs(height(turn)).toFixed(2)} m | ${clock(turn / 360 * ROUND)} later | ${Math.abs(times() - 1) < 0.005 ? 'usual tide' : `tide ≈ ${say(times(), 1)} times as high`}`);
  stage.handle({
    at: hold, to: (x, y) => { turn = (Math.round(Math.atan2(Y - y, x - X) / RAD / 2) * 2 + 360) % 360; },
    axes: [{ label: 'The lighthouse on the turning Earth, in degrees from the Moon', min: 0, max: 358, step: 2, get: () => turn, set: (v) => { turn = Math.round(v); }, say: (v) => `${say(v, 0)} degrees, water at ${say(height(v), 2)} m` }],
  });
  const pull = (v) => { near = limit(round(v, 2), 0.76, 1.15); };
  stage.handle({
    at: () => [X + FAR * near, Y], to: (x) => pull((x - X) / FAR), way: 'sideways',
    axes: [{ label: 'The distance of the Moon, 1 is the real one', min: 0.76, max: 1.15, step: 0.01, get: () => near, set: pull, say: (v) => `${say(v, 2)} times as far as it is` }],
  });
  stage.choice({ label: 'What the arrows show', options: ['Pull', 'Against the middle'], get: () => (against ? 1 : 0), set: (i) => { against = !!i; } });
  return {
    checks: {
      high: () => !!side(),
      other: () => !!side() && !!first && side() !== first,
      low: () => off(turn, 90) <= 8 || off(turn, 270) <= 8,
      twice: () => against && times() >= 1.9 && times() <= 2.1,
    },
    solve: {
      high: () => { turn = 0; stage.update(); },
      other: () => { turn = first === 'far' ? 0 : 180; stage.update(); },
      low: () => { turn = 270; stage.update(); },
      twice: () => { [near, against] = [0.79, true]; stage.update(); },
    },
  };
});
