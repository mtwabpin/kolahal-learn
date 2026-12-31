// Height and speed: a roller coaster whose track is pulled into shape. Yellow is the height left, blue what became speed.
visual('physics-coaster-track', (stage) => {
  const G = 10, TOP = 30, h = [20, 8, 14, 5, 10];
  const W = 360, H = 290, M = 7, GROUND = 262, X0 = 34, STEP = 73, END = X0 + 4 * STEP, X = (i) => X0 + i * STEP, Y = (m) => GROUND - m * M;
  let x = X0, way = 1, turned = false;
  /** The slope of the track at each point: level at the start, on every hill and in every valley, so that none is higher than its point. */
  function slopes() {
    const d = [0, 1, 2, 3].map((i) => h[i + 1] - h[i]);
    return h.map((_, i) => (i === 0 ? 0 : i === 4 ? d[3] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])));
  }
  function height(px) {
    const i = limit(Math.floor((px - X0) / STEP), 0, 3), u = (px - X(i)) / STEP, m = slopes(), v = 1 - u;
    return h[i] * (1 + 2 * u) * v * v + m[i] * u * v * v + h[i + 1] * u * u * (3 - 2 * u) - m[i + 1] * u * u * v;
  }
  /** What fell becomes speed: v² = 2 · g · (the height lost). */
  const speed = (lost) => Math.sqrt(2 * G * Math.max(0, lost));
  /** The first point as high as the start or higher: the cart doesn't get there. 5 when there is none. */
  const wall = () => { const i = h.findIndex((v, k) => k > 0 && v >= h[0]); return i < 0 ? 5 : i; };

  const svg = stage.svg(W, H, 'The track of a roller coaster with five points to move, and a cart on it');
  svg.add('line', { x1: 4, x2: W - 4, y1: GROUND, y2: GROUND, class: 'axis' });
  const low = svg.add('path', { class: 'b area plain' }), high = svg.add('path', { class: 'a area plain' });
  const level = svg.add('line', { x1: X0, x2: END, class: 'e bold dashed' });
  const track = svg.add('path', { class: 'f heavy' });
  for (const i of h.keys()) svg.add('line', { x1: X(i), x2: X(i), y1: GROUND, y2: GROUND + 6, class: 'axis' });
  const meters = h.map((_, i) => svg.add('text', { x: X(i), y: GROUND + 22, class: 'b middle' }));
  const points = h.map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const fast = h.map((_, i) => svg.add('text', { x: X(i), class: 'a strong middle' }));
  const cart = svg.group();
  cart.add('rect', { x: -12, y: -18, width: 24, height: 13, rx: 4, class: 'c dot' });
  for (const wx of [-7, 7]) cart.add('circle', { cx: wx, cy: -5, r: 4.5, class: 'dot' });

  function draw() {
    const list = Array.from({ length: 74 }, (_, i) => X0 + i * 4), top = Y(h[0]), stop = wall();
    const line = list.map((px) => `${round(px, 1)} ${round(Y(height(px)), 1)}`);
    svg.set(track, { d: `M${line.join('L')}` });
    svg.set(low, { d: `M${X0} ${GROUND}L${line.join('L')}L${END} ${GROUND}Z` });
    // Only as far as the cart gets.
    const been = list.findIndex((px) => px > X0 && height(px) > h[0]), seen = list.slice(0, been < 0 ? list.length : been);
    svg.set(high, { d: seen.length > 1 ? `M${X0} ${top}L${seen.map((px) => `${round(px, 1)} ${round(Y(height(px)), 1)}`).join('L')}L${seen.at(-1)} ${top}Z` : '' });
    svg.set(level, { y1: top, y2: top });
    points.forEach((two, i) => { for (const e of two) svg.set(e, { cx: X(i), cy: Y(h[i]) }); });
    meters.forEach((t, i) => svg.set(t, {}, `${h[i]} m`));
    fast.forEach((t, i) => {
      const words = i === 0 ? '' : i < stop ? `${is(speed(h[0] - h[i]), 0).replace('= ', '')} m/s` : i === stop ? 'too high' : '';
      svg.set(t, { y: Y(h[i]) + (h[i] > 26 ? (i === stop ? 52 : 32) : -21), class: `${i === stop ? 'c' : 'a'} strong middle` }, words);
    });
    const lean = Math.atan2(Y(height(Math.min(x + 1, END))) - Y(height(Math.max(x - 1, X0))), Math.min(x + 1, END) - Math.max(x - 1, X0)) / TAU * 360;
    svg.set(cart.root, { transform: `translate(${round(x)} ${round(Y(height(x)))}) rotate(${round(lean)})` });
  }
  const ride = stage.motion((s) => {
    for (let k = 0; k < 8; k++) {
      const slope = (height(Math.min(x + 0.5, END)) - height(Math.max(x - 0.5, X0))) * M, v = Math.max(1, speed(h[0] - height(x)));
      const next = x + way * v * M / Math.hypot(1, slope) * s / 8;
      if (way > 0 && height(Math.min(next, END)) >= h[0] && next > X0 + 2) { way = -1; turned = true; } else x = limit(next, X0, END);
    }
    if (x >= END || (way < 0 && x <= X0)) ride.rest();
    stage.update();
  }, { go: false });
  const reset = () => { ride.rest(); [x, way, turned] = [X0, 1, false]; };
  stage.drawn(draw);
  stage.numbers(() => `Cart: height [b:${say(height(x), 0)} m] | speed [a:${say(speed(h[0] - height(x)), 0)} m/s]`);
  h.forEach((_, i) => {
    const set = (v) => { v = limit(Math.round(v), 0, TOP); if (v !== h[i]) { h[i] = v; reset(); } };
    stage.handle({
      at: () => [X(i), Y(h[i])], way: 'upright', to: (px, py) => set((GROUND - py) / M),
      axes: [{ label: i ? `Height of point ${i + 1}` : 'Height of the start', min: 0, max: TOP, step: 1, get: () => h[i], set, say: (v) => `${v} m` }],
    });
  });
  stage.buttons([['Let the cart go', () => {
    reset();
    if (!stage.calm) ride.go(); else if (wall() < 5) turned = true; else x = END;
  }]]);
  const lost = (i, by) => i > 0 && i < wall() && h[0] - h[i] === by, put = (list, back) => () => { list.forEach((v, i) => { h[i] = v; }); reset(); turned = back; stage.update(); };
  return {
    checks: {
      twenty: () => h.some((_, i) => lost(i, 20)),
      half: () => h.some((_, i) => lost(i, 20) && h.some((__, k) => k > i && lost(k, 5))),
      back: () => turned,
    },
    solve: { twenty: put([24, 4, 14, 5, 10], false), half: put([24, 4, 19, 5, 10], false), back: put([24, 4, 27, 5, 10], true) },
  };
});
