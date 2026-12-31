// y'' = −k · y: a weight on a spring is pulled and let go. The arrow, its acceleration, always points back to the place of rest, and
// the height over time is a cosine. With damping the swings die out, and with a lot of it there is none.
visual('math-spring-swing', (stage) => {
  const DAMPING = [0, 0.4, 4], END = 12.6, S = 38, MID = 150, AT = 48, MOST = 2.2;
  let from = 1, stiff = 1, damp = 0, time = 0, pulled = false;
  /** The height at t for a start at rest at 1: the solution of y'' = −k·y − c·y'. */
  function shape(t) {
    const g = DAMPING[damp] / 2, d = stiff - g * g;
    if (Math.abs(d) < 1e-9) return (1 + g * t) * Math.exp(-g * t);
    const w = Math.sqrt(Math.abs(d));
    if (d > 0) return Math.exp(-g * t) * (Math.cos(w * t) + g / w * Math.sin(w * t));
    return ((g + w) * Math.exp((w - g) * t) - (g - w) * Math.exp(-(g + w) * t)) / (2 * w);
  }
  const height = (t) => from * shape(t), speed = (t) => (t < 1e-3 ? 0 : (height(t + 1e-4) - height(t - 1e-4)) / 2e-4);
  const pull = (t) => -stiff * height(t) - DAMPING[damp] * speed(t);
  /** How long one swing takes, or 0 when there is none. */
  const swing = () => { const d = stiff - DAMPING[damp] ** 2 / 4; return d > 1e-9 ? TAU / Math.sqrt(d) : 0; };
  const Y = (v) => MID - v * S;

  const svg = stage.svg(360, 290, 'A weight on a spring, and its height over time as a curve');
  const plot = stage.plot({ svg, x: [0, END], y: [-2.5, 2.5], box: [120, MID - 2.5 * S, 350, MID + 2.5 * S], xStep: 2, yStep: 1, ySay: (v) => (v === 1 || v === -1 ? say(v) : '') , xName: 's' });
  svg.add('path', { d: `M14 10H${AT + 34}`, class: 'f heavy' });
  svg.add('path', { d: `M8 ${MID}H112`, class: 'f dashed' });
  const spring = svg.add('path', { class: 'f bold' }), block = svg.add('rect', { width: 48, height: 36, rx: 8, class: 'a area' });
  const all = plot.curve(() => 0, 'a'), done = plot.curve(() => 0, 'a bold'), dot = svg.add('circle', { r: 6, class: 'a dot' }), link = svg.add('line', { class: 'a dashed' });
  const arrow = svg.arrow('c heavy');
  const halo = svg.add('circle', { cx: AT, r: 14, class: 'a halo' }), grip = svg.add('circle', { cx: AT, r: 8, class: 'a grip' });
  const span = svg.add('path', { class: 'e bold' }), words = svg.add('text', { y: 283, class: 'e strong' });

  function draw() {
    const y = Y(height(time)), x = plot.X(time), top = y - 18;
    let d = `M${AT} 10V14`;
    for (let k = 1; k < 14; k++) d += `L${AT + (k % 2 ? 13 : -13)} ${round(14 + (top - 18) * k / 14)}`;
    svg.set(spring, { d: `${d}L${AT} ${round(top - 4)}V${round(top)}` });
    svg.set(block, { x: AT - 24, y: top });
    for (const c of [halo, grip]) svg.set(c, { cy: y });
    all.redo(height);
    svg.set(all.e, { 'stroke-opacity': 0.5 });
    // Where nothing moves, the whole curve is there at once.
    done.redo(height, 0, stage.calm ? END : Math.max(time, 0.001));
    svg.set(dot, { cx: x, cy: y });
    svg.set(link, { x1: AT + 26, x2: x, y1: y, y2: y });
    const a = pull(time);
    arrow.to(AT + 38, y, AT + 38, y - limit(a * 11, -96, 96));
    const T = swing();
    svg.set(span, { d: T ? `M${plot.X(0)} 258v8M${plot.X(0)} 262H${plot.X(T)}M${plot.X(T)} 258v8` : '' });
    svg.set(words, { x: plot.X(0) }, T ? `one swing ≈ ${say(T)} s` : 'no swing at all');
  }
  const run = stage.motion((s) => {
    time = Math.min(time + s, END);
    if (time >= END) run.rest();
    stage.update();
  });
  const again = () => { time = 0; if (!stage.calm) run.go(); };
  stage.drawn(() => {
    if (pulled && !stage.held) { pulled = false; again(); }
    draw();
  });
  stage.numbers(() => `[a:height y] ${is(height(time), 1)} | [c:acceleration y″] ${is(pull(time), 1)}`);
  const set = (v) => {
    const h = limit(snap(v, 0.1), -MOST, MOST);
    from = Math.abs(h) < 0.3 ? (h < 0 ? -0.3 : 0.3) : h; // at rest there would be nothing to see
    time = 0;
    pulled = true;
  };
  stage.handle({ at: () => [AT, Y(height(time))], to: (x, y) => set((MID - y) / S), way: 'upright', axes: [{ label: 'Where the weight is let go', min: -MOST, max: MOST, step: 0.1, get: () => from, set }] });
  stage.slider({ label: 'Stiffness of the spring, k', color: 'c', min: 0.5, max: 4, step: 0.5, get: () => stiff, set: (v) => { stiff = v; again(); } });
  stage.choice({ label: 'Damping', options: ['No damping', 'Some', 'A lot'], get: () => damp, set: (v) => { damp = v; again(); } });
  stage.buttons([['Let go again', again]]);
  const go = (f, k, d) => () => { [from, stiff, damp] = [f, k, d]; again(); stage.update(); };
  return {
    checks: { wider: () => damp === 0 && Math.abs(from) >= 2 && !stage.held, faster: () => damp === 0 && stiff === 4, still: () => damp === 2 },
    solve: { wider: go(2, 1, 0), faster: go(2, 4, 0), still: go(2, 4, 2) },
  };
});
