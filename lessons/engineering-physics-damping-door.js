// A swing door with a closer, from above. It is pulled open and let go: with little damping it swings through its frame, with much it creeps.
visual('engineering-physics-damping-door', (stage) => {
  // The door's own frequency without damping, in 1/s, how long a run is shown, and what counts as shut, in degrees.
  const W0 = 2, END = 8, SHUT = 1;
  let damping = 0.3, angle = 40, t = 0, run = null, last = { from: 40, g: 0.3 }, pulled = false;

  /** The angle at a time after it was let go at rest from 1: the solution of x'' + 2g·x' + W0²·x = 0. */
  function swing(g, s) {
    const d = g * g - W0 * W0, k = Math.sqrt(Math.abs(d)), fade = Math.exp(-g * s);
    if (k < 1e-4) return fade * (1 + g * s);
    return d < 0 ? fade * (Math.cos(k * s) + g / k * Math.sin(k * s)) : ((g + k) * Math.exp((k - g) * s) - (g - k) * Math.exp((-k - g) * s)) / (2 * k);
  }
  /** How far it goes past the frame, in degrees: at the end of its first half swing. */
  const past = ({ from, g }) => (g < W0 - 1e-6 ? from * Math.exp(-g * Math.PI / Math.sqrt(W0 * W0 - g * g)) : 0);
  /** From when on it stays shut, in seconds. */
  const shut = ({ from, g }) => { let s = 40; while (s > 0 && Math.abs(from * swing(g, s)) <= SHUT) s -= 0.02; return s; };

  const W = 360, H = 322, X = 112, Y = 104, LONG = 92, svg = stage.svg(W, H, 'A door from above, in a gap of a wall, and below it its angle over time');
  const spot = (deg, r = LONG) => [X + r * Math.cos(deg * Math.PI / 180), Y - r * Math.sin(deg * Math.PI / 180)];
  svg.add('path', { d: `M${spot(85).join(' ')}A${LONG} ${LONG} 0 0 1 ${spot(-70).join(' ')}`, class: 'f dashed' });
  svg.add('path', { d: `M8 ${Y}H${X - 8}M${X + LONG + 8} ${Y}H352`, class: 'f', style: 'stroke-width:12;stroke-linecap:butt' });
  for (const deg of [30, 60]) { const [x, y] = spot(deg, LONG + (deg > 45 ? 15 : 30)); svg.add('text', { x, y: y + 4, class: 'middle' }, `${deg}°`); }
  svg.add('text', { x: 226, y: Y - 16 }, 'wall, from above');
  const door = svg.add('path', { class: 'e', style: 'stroke-width:8' });
  svg.add('circle', { cx: X, cy: Y, r: 7, class: 'f dot' });
  const grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];
  const plot = stage.plot({ svg, x: [0, END], y: [-60, 90], box: [38, 210, 350, 300], xStep: 1, yStep: 30, xSay: (v) => (v === END ? '8 s' : v), ySay: (v) => (v % 60 ? '' : `${say(v)}°`) });
  const before = plot.curve(() => 0, 'f'), now = plot.curve(() => 0, 'e bold');
  const dot = plot.inside.add('circle', { r: 5, class: 'e dot' });

  function release() {
    if (angle < 3) { angle = 0; return; }
    if (run) last = run;
    run = { from: angle, g: damping };
    t = stage.calm ? END : 0;
    if (!stage.calm) time.go();
  }
  function draw() {
    if (pulled && !stage.held) { pulled = false; release(); }
    const at = run ? run.from * swing(run.g, t) : angle, tip = spot(at);
    svg.set(door, { d: `M${X} ${Y}L${tip.map((v) => round(v, 1)).join(' ')}` });
    for (const e of grip) svg.set(e, { cx: tip[0], cy: tip[1] });
    before.redo((s) => last.from * swing(last.g, s));
    svg.show(now.e, run);
    svg.show(dot, run && t < END);
    if (run) {
      now.redo((s) => run.from * swing(run.g, s), 0, Math.max(t, 0.01));
      svg.set(dot, { cx: plot.X(t), cy: plot.Y(at) });
    }
  }
  const time = stage.motion((s) => { t = Math.min(t + s, END); if (t >= END) time.rest(); stage.update(); }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => {
    const r = run ?? last;
    return `Let go at ${say(r.from, 0)}° | past the frame: ${say(past(r), 1)}° | shut after ≈ ${say(shut(r), 1)} s`;
  });
  const open = (deg) => { if (run) last = run; run = null; time.rest(); angle = Math.round(limit(deg, 0, 85)); };
  stage.handle({
    at: () => spot(run ? run.from * swing(run.g, t) : angle),
    to: (x, y) => { open(Math.atan2(Y - y, x - X) * 180 / Math.PI); pulled = true; },
    axes: [{ label: 'How far the door is open', min: 0, max: 85, step: 1, get: () => (run ? run.from : angle), set: open, say: (n) => `${n}°` }],
  });
  stage.slider({ label: 'Damping', letter: 'γ', color: 'b', min: 0.2, max: 5, step: 0.1, get: () => damping, set: (v) => { damping = v; }, say: (v) => `${say(v, 1)} per second` });
  stage.buttons([[() => `Let go from ${run ? run.from : angle}°`, () => { if (run) angle = run.from; release(); }]]);
  // A task is done when enough of the run was seen.
  const far = (s) => run && run.from >= 60 && t >= s;
  const solve = (g) => () => { damping = g; angle = 65; if (run) last = run; run = { from: 65, g }; t = END; time.rest(); stage.update(); };
  const show = (g, wait) => async (film) => {
    if (!run) await film.set(0, 65);
    if (Math.abs(damping - g) > 0.01) await film.set(1, g);
    await film.press(`Let go from ${run ? run.from : angle}°`, wait);
  };
  return {
    checks: { swings: () => far(3) && past(run) >= 10, creeps: () => far(3) && run.g >= 4, best: () => far(3) && run.g > 1.85 && run.g < 2.15 },
    solve: { swings: solve(0.3), creeps: solve(4.5), best: solve(2) },
    film: { swings: show(0.3, 3.2), creeps: show(4.5, 3.1), best: show(2, 3.1) },
  };
});
