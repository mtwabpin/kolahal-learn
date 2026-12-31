// Two waves in one place: they add. Pull one along the other, or let them run against each other and look for the places that stay at rest.
visual('physics-waves-meet', (stage) => {
  const LONG = 120, CENTER = 184, PACE = 0.55;
  // against: whether the waves run against each other. by is how far B is pulled aside, at the place that is looked at.
  let against = false, by = 40, at = 125, t = 0.13;
  const turn = (x) => (x - CENTER) / LONG * TAU;
  const A = (x) => Math.cos(turn(x) - (against ? t * PACE * TAU : 0)), B = (x) => Math.cos(against ? turn(x) + t * PACE * TAU : turn(x - by));
  const sum = (x) => A(x) + B(x);
  /** The most that the two make at x together, at any time. */
  const swing = (x) => (against ? Math.abs(2 * Math.cos(turn(x))) : null);

  const W = 360, H = 306, ROWS = [40, 112, 220], TALL = 22, FROM = 32, TO = W - 6, FOOT = 288;
  const svg = stage.svg(W, H, 'Two waves, A and B, one under the other, and below them what they make together');
  svg.add('text', { x: 6, y: ROWS[0] + 5, class: 'a strong' }, 'A');
  svg.add('text', { x: 6, y: ROWS[1] + 5, class: 'b strong' }, 'B');
  svg.add('text', { x: 0, y: ROWS[2] + 5, class: 'e strong' }, 'A+B');
  for (const y of ROWS) svg.add('line', { x1: FROM, x2: TO, y1: y, y2: y, class: 'axis', style: 'stroke-width:1' });
  const edge = [1, -1].map(() => svg.add('path', { class: 'e dashed' }));
  const probe = svg.add('line', { y1: 12, y2: FOOT, class: 'c dashed' });
  const lines = 'abe'.split('').map((c) => svg.add('path', { class: `${c} ${c === 'e' ? 'heavy' : 'bold'}` }));
  const range = svg.add('line', { class: 'c heavy', style: 'stroke-opacity:.55;stroke-width:8' });
  const points = 'abe'.split('').map((c) => svg.add('circle', { r: 6, class: `${c} dot` }));
  const ways = svg.group();
  ways.add('path', { d: `M${W - 40} 8h28M${W - 18} 3l6 5l-6 5`, class: 'a bold' });
  ways.add('path', { d: `M${W - 40} 80h28M${W - 34} 75l-6 5l6 5`, class: 'b bold' });
  const pullB = svg.group(), grips = [pullB.add('circle', { r: 8, class: 'b grip' }), pullB.add('circle', { r: 14, class: 'b halo' })];
  const ear = [svg.add('circle', { cy: FOOT, r: 8, class: 'c grip' }), svg.add('circle', { cy: FOOT, r: 14, class: 'c halo' })];
  let shift, motion;

  /** A curve in a few smooth pieces: many short lines take far longer to paint. */
  function path(f, mid) {
    const step = (TO - FROM) / 32, y = (x) => mid - TALL * f(x), lean = (x) => (y(x + 0.5) - y(x - 0.5)) * step / 3;
    let d = `M${FROM} ${y(FROM).toFixed(1)}`;
    for (let k = 0; k < 32; k++) {
      const x = FROM + k * step, to = x + step;
      d += `C${(x + step / 3).toFixed(1)} ${(y(x) + lean(x)).toFixed(1)} ${(to - step / 3).toFixed(1)} ${(y(to) - lean(to)).toFixed(1)} ${to.toFixed(1)} ${y(to).toFixed(1)}`;
    }
    return d;
  }
  function draw() {
    [A, B, sum].forEach((f, i) => {
      svg.set(lines[i], { d: path(f, ROWS[i]) });
      svg.set(points[i], { cx: at, cy: ROWS[i] - TALL * f(at) });
    });
    edge.forEach((e, i) => { svg.show(e, against); svg.set(e, { d: path((x) => (i ? -1 : 1) * 2 * Math.cos(turn(x)), ROWS[2]) }); });
    svg.set(probe, { x1: at, x2: at });
    svg.show(range, against && swing(at) > 0.02);
    svg.set(range, { x1: at, x2: at, y1: ROWS[2] - TALL * (swing(at) ?? 0), y2: ROWS[2] + TALL * (swing(at) ?? 0) });
    svg.show(ways, against);
    svg.show(pullB, !against);
    for (const e of grips) svg.set(e, { cx: CENTER + by, cy: ROWS[1] - TALL });
    for (const e of ear) svg.set(e, { cx: at });
    shift?.show(!against);
  }
  motion = stage.motion((s) => { t += s; stage.update(); }, { go: false, held: false });
  stage.drawn(draw);
  stage.numbers(() => {
    if (against) { const s = swing(at); return `At the red line: ${s < 0.02 ? '**always at rest**' : `swings up to ${say(s, 1)}`}`; }
    const [a, b] = [A(at), B(at)].map((v) => round(v, 1));
    return `At the red line: [a:${say(a)}] ${b < 0 ? '−' : '+'} [b:${say(Math.abs(b))}] = **${say(a + b, 1)}**`;
  });
  // The last bit goes by itself: to crest on crest, to half a wavelength, and to a place that stays at rest.
  const near = (n, places, reach) => places.find((p) => Math.abs(n - p) <= reach) ?? Math.round(n);
  const pulled = (n) => { by = near(limit(n, -70, 70), [0, -LONG / 2, LONG / 2], 6); };
  const looked = (x) => { x = limit(x, 44, W - 20) - CENTER; at = CENTER + (against ? near(x, [-90, -30, 30, 90, 150], 6) : Math.round(x)); };
  shift = stage.handle({
    at: () => [CENTER + by, ROWS[1] - TALL], way: 'sideways', to: (x) => pulled(x - CENTER),
    axes: [{ label: 'How far wave B is shifted', min: -70, max: 70, step: 5, get: () => by, set: pulled, say: (n) => `${say(n / LONG)} of a wavelength` }],
  });
  stage.handle({
    at: () => [at, FOOT], way: 'sideways', to: looked,
    axes: [{ label: 'The place that is looked at', min: 44, max: W - 21, step: 5, get: () => at, set: looked, say: (n) => `${say(n - CENTER)}` }],
  });
  const mode = (on) => { against = on; if (on && !stage.calm) motion.go(); else motion.rest(); };
  stage.choice({ label: 'How the waves run', options: ['Side by side', 'Against each other'], get: () => Number(against), set: (i) => mode(i === 1) });
  shift.show(true);
  return {
    checks: { double: () => !against && by === 0, nothing: () => !against && Math.abs(by) === LONG / 2, still: () => against && swing(at) < 0.02 },
    solve: {
      double: () => { mode(false); by = 0; stage.update(); },
      nothing: () => { mode(false); by = 60; stage.update(); },
      still: () => { mode(true); at = CENTER - 90; stage.update(); },
    },
  };
});
