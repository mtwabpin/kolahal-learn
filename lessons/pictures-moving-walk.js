// A creature that walks. A finger pulls it along, and its legs go through the four poses of a step. The slider says how far its picture is moved for each step: when that doesn't fit the legs, the foot slides.
visual('pictures-moving-walk', (stage) => {
  const W = 360, H = 280, GROUND = 126, STRIDE = 60, FROM = 62, STEPS = 3, BONE = 25, HIP = 41, BOB = 5, BACK = 27, NAMES = ['contact', 'down', 'passing', 'up'], POSE = [0, 0.25, 0.5, 0.75];
  let way = 80, n = 0.1;
  const part = () => n - Math.floor(n + 1e-9), x = (v = n) => FROM + v * way;
  /** The step at v: which foot stands, where both feet are from the body's middle, how high the other one is, and how high the body is. */
  function step(v) {
    const k = Math.floor(v + 1e-9), u = v - k, stand = STRIDE / 2 - STRIDE * u;
    return { near: k % 2 === 0, stand, swing: -STRIDE / 2 + STRIDE * u, lift: 13 * Math.sin(Math.PI * u), up: -BOB * Math.sin(TAU * u) };
  }
  const pose = () => Math.round(part() * 4) % 4;

  const svg = stage.svg(W, H, 'A creature walks over the ground, and below it stand the four poses of a step');
  svg.add('line', { x1: 0, x2: W, y1: GROUND, y2: GROUND, class: 'bold', style: 'stroke:var(--text)' });
  for (let v = 12; v < W; v += 24) svg.add('path', { d: `M${v} ${GROUND + 5}l-5 7`, class: 'f' });
  // Where the standing foot is during each step: a track when it slides, a dot when it stays.
  const slide = svg.add('path');
  function creature(g) {
    const draw1 = (c) => g.add('path', { class: c, style: 'fill:none;stroke-width:6;stroke-linecap:round;stroke-linejoin:round' });
    const far = draw1('b'), body = g.group(), near = draw1('a');
    body.add('path', { d: 'M-3 -58Q-10 -71 -18 -71M3 -58Q5 -73 13 -76', class: 'e bold', style: 'fill:none;stroke-linecap:round' });
    body.add('ellipse', { cy: -32, rx: 27, ry: 29, class: 'e solid plain' });
    body.add('circle', { cx: 13, cy: -41, r: 7.5, style: 'fill:var(--card);stroke:none' });
    body.add('circle', { cx: 16, cy: -41, r: 3.2, style: 'fill:var(--text);stroke:none' });
    return { far, body, near };
  }
  /** Draws it at x on the ground, at the step v. The knees are bent as far as the feet ask for. */
  function put(c, at, ground, v, scale = 1) {
    const s = step(v), hip = -HIP - s.up;
    svg.set(c.body.root, { transform: `translate(${at} ${round(ground + hip * scale, 1)}) scale(${scale})` });
    const leg = (foot, lift) => {
      const dy = -4 - lift - hip, d = Math.min(Math.hypot(foot, dy), 2 * BONE), h = Math.sqrt(BONE * BONE - d * d / 4), q = Math.hypot(foot, dy), p = (a, b) => `${round(at + a * scale, 1)} ${round(ground + b * scale, 1)}`;
      return `M${p(0, hip)}L${p(foot / 2 + dy / q * h, hip + dy / 2 - foot / q * h)}L${p(foot, -4 - lift)}L${p(foot + 9, -4 - lift)}`;
    };
    const d = [leg(s.stand, 0), leg(s.swing, s.lift)];
    svg.set(c.near, { d: d[s.near ? 0 : 1] });
    svg.set(c.far, { d: d[s.near ? 1 : 0] });
  }
  const me = creature(svg.group());
  const grip = [svg.add('circle', { r: 14, class: 'e halo', style: 'fill:var(--card);fill-opacity:.5' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const cards = NAMES.map((name, i) => {
    const mid = 46 + i * 89.3, box = svg.add('rect', { x: mid - 42, y: 156, width: 84, height: 100, rx: 8 });
    svg.add('line', { x1: mid - 36, x2: mid + 36, y1: 249, y2: 249, class: 'axis' });
    svg.add('line', { x1: mid - 36, x2: mid + 36, y1: 249 - HIP * 0.78, y2: 249 - HIP * 0.78, class: 'dashed', style: 'stroke:var(--text);stroke-opacity:.5' });
    put(creature(svg.group()), mid, 249, POSE[i], 0.78);
    return [box, svg.add('text', { x: mid, y: 273, class: 'middle' }, name)];
  });

  const run = stage.motion((s) => { n += s * 1.4; if (n >= STEPS) n = 0; stage.update(); }, { go: false });
  function draw() {
    put(me, x(), GROUND, n);
    const s = step(n), slip = way - STRIDE;
    svg.set(slide, { class: slip ? 'c' : 'd', style: 'stroke-width:8;stroke-linecap:round;stroke-opacity:.7', d: Array.from({ length: STEPS }, (_, k) => `M${round(x(k) + STRIDE / 2 + 4, 1)} ${GROUND + 1}h${slip || 0.01}`).join('') });
    for (const e of grip) { svg.set(e, { cx: x() - BACK, cy: GROUND - HIP - s.up - 32 }); svg.show(e, !run.on); }
    cards.forEach(([box, name], i) => {
      const on = i === pose();
      svg.set(box, { class: on ? 'e area bold' : 'f area plain', style: on ? '' : 'fill-opacity:.12' });
      svg.set(name, { class: on ? 'e strong middle' : 'middle' });
    });
  }
  const set = (v) => { run.rest(); n = limit(snap(v, 0.05), 0, STEPS - 0.05); };
  stage.drawn(draw);
  stage.handle({ at: () => [x() - BACK, GROUND - HIP - step(n).up - 32], way: 'sideways', to: (a) => set((a + BACK - FROM) / way), axes: [{ label: 'How far it has walked', min: 0, max: STEPS - 0.05, step: 0.05, get: () => n, set, say: (v) => `step ${Math.floor(v + 1e-9) + 1}, ${NAMES[pose()]}` }] });
  const off = () => way - STRIDE;
  stage.numbers(() => `the legs reach ${STRIDE} | the foot ${off() ? `slides ${say(Math.abs(off()))} ${off() > 0 ? 'forward' : 'back'}` : '**stays**'}`);
  stage.slider({ label: 'The picture moves, for each step', color: 'e', min: 30, max: 90, step: 5, get: () => way, set: (v) => { way = v; }, say: (v) => say(v) });
  stage.buttons([[() => (run.on ? 'Stop' : 'Play'), () => { if (run.on) run.rest(); else { if (n > STEPS - 0.1) n = 0; run.go(); } }]]);
  const resting = () => !stage.held && !run.on, near = (v) => Math.abs(part() - v) < 0.11;
  const go = (v, w = way) => () => { run.rest(); [n, way] = [v, w]; stage.update(); };
  return {
    checks: { passing: () => resting() && near(0.5), low: () => resting() && near(0.25), stays: () => !stage.held && way === STRIDE },
    solve: { passing: go(1.5), low: go(1.25), stays: () => { way = STRIDE; stage.update(); } },
    film: { stays: async (f) => { await f.set(1, STRIDE); await f.press('Play', 2.1); } },
    test: { step, put },
  };
});
