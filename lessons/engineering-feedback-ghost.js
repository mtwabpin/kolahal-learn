// A car with a cruise control, and a ghost car that always drives at the wanted speed. The sum of all speed errors is the distance between them, and it pulls like a spring.
visual('engineering-feedback-ghost', (stage) => {
  // kg, N for each m/s that is missing (with the drag of the air in it), m/s², m/s, s
  const MASS = 1000, NOW = 300, G = 10, WANTED = 25, STEP = 0.05, SPAN = 50, PACE = 6;
  let slope = 3, spring = 50, v = WANTED, gap = 6, t = 0, past = [[0, WANTED]], fast = false, sure = 0, sliding = false, rest = 0;
  /** One step: the gap grows by the missing speed. Spring and present error push, the hill pulls back. */
  function step() {
    const e = WANTED - v;
    v += (NOW * e + spring * gap - MASS * G * slope / 100) / MASS * STEP;
    gap += (WANTED - v) * STEP;
    t += STEP;
    if (v > WANTED + 0.3) fast = true;
    if (t - past.at(-1)[0] > 0.19) { past.push([t, v]); while (past.length > 2 && past[1][0] < t - SPAN) past.shift(); }
  }
  const steady = () => Math.abs(v - WANTED) < 0.02 && Math.abs(spring * gap - MASS * G * slope / 100) < 6;
  const settle = () => { for (let k = 0; k < 4000 && !steady(); k++) step(); };

  const W = 360, H = 326, MID = [180, 104], STEEP = 4, PX = 8, GHOST = 272, svg = stage.svg(W, H, 'A car and a ghost car on a hill with a spring between them, and below it the speed of the car over time');
  const road = svg.group();
  road.add('path', { d: `M-30 ${MID[1]}H390`, class: 'f heavy' });
  for (let k = 0; k < 9; k++) road.add('path', { d: `M${-8 + k * 46} ${MID[1] + 9}h20`, class: 'grid' });
  /** A car seen from the side, with the middle of its floor at 0, 0. */
  const car = (group, shape, wheel) => { group.add('path', { d: 'M-20 -6V-14Q-20 -17 -15 -18L-8 -27H7L13 -18Q20 -17 20 -12V-6Z', class: shape }); for (const x of [-11, 11]) group.add('circle', { cx: x, cy: -5, r: 5, class: wheel }); };
  const real = road.group(), ghost = road.group({ transform: `translate(${GHOST} ${MID[1]})` });
  car(real, 'a solid', 'f dot');
  car(ghost, 'e bold dashed', 'e');
  const coil = road.add('path', { class: 'd bold' }), far = road.add('text', { class: 'd middle strong' });
  const halo = svg.add('circle', { cx: 338, r: 14, class: 'f halo' }), grip = svg.add('circle', { cx: 338, r: 8, class: 'f grip' });
  const hill = svg.add('text', { x: 346, y: 16, class: 'end strong' });
  svg.add('text', { x: 12, y: 16, class: 'e' }, 'dashed: always at 25 m/s');
  const plot = stage.plot({ svg, x: [0, SPAN], y: [22.5, 27.5], box: [34, 202, 350, 312], xStep: 10, yStep: 1, numbers: false });
  for (const s of [23, 25, 27]) svg.add('text', { x: 29, y: plot.Y(s) + 4, class: 'end' }, s);
  svg.add('text', { x: 350, y: 196, class: 'a end' }, 'speed in m/s. One box is 10 m');
  const areas = ['d', 'c'].map((c) => plot.inside.add('path', { class: `${c} area plain` }));
  plot.inside.add('path', { d: `M34 ${plot.Y(WANTED)}H350`, class: 'e bold dashed' });
  const curve = plot.points(past, 'a bold'), dot = plot.inside.add('circle', { r: 5, class: 'a dot' });

  const lift = () => MID[1] - (338 - MID[0]) * Math.tan(Math.atan(slope / 100 * STEEP));
  function draw() {
    const tilt = Math.atan(slope / 100 * STEEP) * 360 / TAU, x = GHOST - gap * PX;
    svg.set(road.root, { transform: `rotate(${round(-tilt, 2)} ${MID[0]} ${MID[1]})` });
    svg.set(real.root, { transform: `translate(${round(x, 1)} ${MID[1]})` });
    const y = MID[1] - 38, turns = 8, w = GHOST - x;
    svg.show(coil, Math.abs(w) > 6);
    svg.set(coil, { d: `M${round(x, 1)} ${y + 10}V${y}${Array.from({ length: turns }, (_, k) => `L${round(x + w * (k + 0.5) / turns, 1)} ${y + (k % 2 ? 5 : -5)}`).join('')}L${GHOST} ${y}V${y + 10}` });
    svg.show(far, Math.abs(gap) > 0.45);
    svg.set(far, { x: limit((x + GHOST) / 2, 40, 300), y: y - 11 }, `${say(Math.abs(gap), 1)} m ${gap > 0 ? 'behind' : 'ahead'}`);
    for (const e of [halo, grip]) svg.set(e, { cy: lift() });
    svg.set(hill, {}, slope ? `hill ${say(slope)}%` : 'level road');
    const from = Math.max(0, t - SPAN), list = past.concat([[t, v]]).map(([a, b]) => [a - from, b]), base = plot.Y(WANTED);
    curve.redo(list);
    areas.forEach((e, i) => svg.set(e, { d: `M${plot.X(list[0][0])} ${base}${list.map(([a, b]) => `L${round(plot.X(a), 1)} ${round(plot.Y(i ? Math.max(b, WANTED) : Math.min(b, WANTED)), 1)}`).join('')}V${base}Z` }));
    svg.set(dot, { cx: plot.X(t - from), cy: plot.Y(v) });
  }
  const time = stage.motion((s) => {
    rest += s * PACE;
    while (rest >= STEP) { step(); rest -= STEP; }
    sure = steady() && !stage.held ? sure + s : 0;
    if (sure > 0.6) time.rest();
    stage.update();
  }, { go: false, held: false });
  const change = () => { sure = 0; if (stage.calm) settle(); else time.go(); };
  stage.drawn(draw);
  stage.numbers(() => `[a:speed] ${say(v, 1)} m/s | [d:spring] pulls with ${say(Math.round(spring * gap / 10) * 10, 0)} N`);
  const tilt = (s) => { const next = limit(snap(s, 0.5), 0, 8); if (next > slope) fast = false; if (next !== slope) { slope = next; change(); } };
  stage.handle({ at: () => [338, lift()], way: 'upright', to: (x, y) => tilt((MID[1] - y) / (338 - MID[0]) * 100 / STEEP), axes: [{ label: 'How steep the road is', min: 0, max: 8, step: 0.5, get: () => slope, set: tilt, say: (s) => `${say(s)} percent` }] });
  stage.slider({ label: 'Stiffness of the spring', color: 'd', min: 50, max: 200, step: 25, get: () => spring, set: (n) => { if (n !== spring) { spring = n; change(); } }, say: (n) => `${n} N/m` });
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  const still = () => !stage.held && !sliding && steady();
  const solve = (s, n) => () => { time.rest(); if (s > slope) fast = false; [slope, spring] = [s, n]; settle(); stage.update(); };
  return {
    checks: { climb: () => still() && slope === 6 && spring === 50, half: () => still() && slope === 6 && spring === 100, level: () => still() && slope === 0 && fast },
    solve: { climb: solve(6, 50), half: solve(6, 100), level: solve(0, 100) },
  };
});
