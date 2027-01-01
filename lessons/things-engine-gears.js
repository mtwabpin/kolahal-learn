// A gearbox cut open from the side: a shaft from the engine, one below it, and one to the wheels. A finger moves the lever, and a sleeve locks one of the gears to the shaft of the wheels.
visual('things-engine-gears', (stage) => {
  // Turns of the engine for one turn of the shaft to the wheels. In 4th gear the car does 33 km/h for every 1000 turns a minute.
  const RATIO = [0, 3.6, 2.1, 1.4, 1], FIRST = 1.5, KMH = 33, IDLE = 900, LIMIT = 6000, MOST = 160;
  let lever = [0.5, 0], speed = 0, phase = [0, 0];
  const gear = () => (Math.abs(lever[1]) < 0.75 ? 0 : 1 + (lever[0] > 0.5 ? 2 : 0) + (lever[1] > 0 ? 1 : 0));
  const top = (g) => (g ? LIMIT / 1000 * KMH / RATIO[g] : MOST), wanted = () => (gear() ? speed * RATIO[gear()] / KMH * 1000 : IDLE), turns = () => Math.max(IDLE, wanted()), slips = () => gear() > 0 && wanted() < IDLE;
  const drive = (v) => { speed = limit(v, 0, Math.min(MOST, Math.floor(top(gear())))); };

  const W = 360, H = 324, AX = 68, LAY = 142, D = LAY - AX, svg = stage.svg(W, H, 'A gearbox cut open from the side, with a lever, and a meter for how fast the engine turns');
  // Each pair of gears: where it is, and the radius of the one above. The two touch, so the other has the rest of the distance.
  const PAIRS = [{ x: 70, r: D / (1 + FIRST) }, { x: 292, r: D * 2.4 / 3.4 }, { x: 222, r: D * 1.4 / 2.4 }, { x: 138, r: D * (1.4 / 1.5) / (1 + 1.4 / 1.5) }], WIDE = 22, SLEEVE = [257, 104], GO = 13;
  const bar = (x1, x2, y, r = 5) => svg.add('rect', { x: x1, y: y - r, width: x2 - x1, height: 2 * r, rx: 2, style: 'stroke:none' });
  const shaftIn = bar(4, 84, AX), shaftOut = bar(90, 356, AX), shaftLay = bar(40, 322, LAY);
  const box = () => ({ body: svg.add('rect', { width: WIDE, rx: 3 }), teeth: svg.add('path', { style: 'stroke-width:1.6' }) });
  const upper = PAIRS.map(box), lower = PAIRS.map(box), sleeves = SLEEVE.map(() => ({ body: svg.add('rect', { width: 20, height: 34, y: AX - 17, rx: 4 }), fork: svg.add('path', { style: 'stroke-width:5' }) }));
  PAIRS.slice(1).forEach((p, i) => svg.add('text', { x: p.x, y: 206, class: 'middle' }, ['1st', '2nd', '3rd'][i]));
  svg.add('text', { x: 4, y: 22, class: 'b strong' }, 'engine');
  svg.add('text', { x: 356, y: 118, class: 'a strong end' }, 'wheels');
  // The lever's gate.
  const GX = [286, 344], GY = [250, 308], MIDDLE = 279, gx = () => GX[0] + lever[0] * 58, gy = () => MIDDLE + lever[1] * 29;
  svg.add('path', { d: `M${GX[0]} ${GY[0]}V${GY[1]}M${GX[1]} ${GY[0]}V${GY[1]}M${GX[0]} ${MIDDLE}H${GX[1]}`, class: 'f', style: 'stroke-width:16;stroke-opacity:.35' });
  const marks = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([c, r], i) => svg.add('text', { x: GX[c] - 22, y: GY[r] + 5, class: 'end strong' }, i + 1));
  const grip = [svg.add('circle', { r: 10, class: 'e grip' }), svg.add('circle', { r: 16, class: 'e halo' })];
  // The engine's turns a minute.
  const M0 = 8, M1 = 236, MX = (v) => M0 + limit(v, 0, 7000) / 7000 * (M1 - M0), MY = 276;
  svg.add('text', { x: M0, y: 258, class: 'b' }, 'engine, turns a minute');
  for (const [a, b, c] of [[0, 7000, 'f'], [1200, 4000, 'd'], [LIMIT, 7000, 'c']]) svg.add('rect', { x: MX(a), y: MY - 6, width: MX(b) - MX(a), height: 12, class: `${c} area plain`, style: `fill-opacity:${c === 'f' ? 0.25 : 0.65}` });
  for (const v of [0, 2000, 4000, 6000]) svg.add('text', { x: MX(v), y: MY + 26, class: v ? 'middle' : '' }, v);
  const needle = svg.add('path', { class: 'b heavy' });

  /** The teeth that are seen of a gear from the side: lines that come nearer to each other toward its edges, and run as it turns. */
  function paint({ body, teeth }, x, y, r, angle, color) {
    const n = Math.round(r * 0.7);
    svg.set(body, { x: x - WIDE / 2, y: y - r - 2, height: 2 * r + 4, class: `${color} area` });
    svg.set(teeth, { class: color, d: Array.from({ length: n }, (_, k) => angle + k * TAU / n).filter((a) => Math.cos(a) > 0.15).map((a) => `M${x - WIDE / 2 + 3} ${round(y + r * Math.sin(a), 1)}h${WIDE - 6}`).join('') });
  }
  function draw() {
    const g = gear(), runs = g !== 0, [a, l] = phase;
    svg.set(shaftIn, { class: 'b solid' });
    svg.set(shaftLay, { class: 'b solid' });
    svg.set(shaftOut, { class: 'a solid' });
    PAIRS.forEach((p, i) => {
      const r2 = D - p.r, on = i === g && i > 0;
      paint(upper[i], p.x, AX, p.r, i ? -l * r2 / p.r : a, i === 0 ? 'b' : on ? 'a' : 'f');
      paint(lower[i], p.x, LAY, r2, l, 'b');
      svg.set(lower[i].body, { style: `fill-opacity:${on || (i === 0 && g !== 4) ? 0.45 : 0.1};stroke-opacity:${on || i === 0 ? 1 : 0.5}` });
    });
    // A sleeve turns with the shaft of the wheels, and slides along it until it grips a gear. In 4th it grips the engine's shaft itself.
    [lever[0] < 0.5 ? -lever[1] : 0, lever[0] > 0.5 ? -lever[1] : 0].forEach((s, i) => {
      const x = SLEEVE[i] + s * GO, mine = runs && (g > 2) === (i === 1);
      svg.set(sleeves[i].body, { x: x - 10, class: 'a solid', style: 'stroke:var(--card)' });
      svg.set(sleeves[i].fork, { d: `M${x} ${AX - 18}V28H${x}`, class: mine ? 'e' : 'f' });
    });
    marks.forEach((m, i) => svg.set(m, { class: `end strong ${i + 1 === g ? 'e' : ''}` }));
    for (const q of grip) svg.set(q, { cx: gx(), cy: gy() });
    svg.set(needle, { d: `M${MX(turns())} ${MY - 11}V${MY + 11}` });
  }
  stage.drawn(draw);
  /** The lever goes across only in the middle, and up and down only at the sides. Near an end it slips in. */
  function shift(x, y) {
    const inGate = Math.abs(lever[1]) > 0.3 && lever[1] * y > 0; // a quick finger may cross the middle between two frames
    const c = limit(x, 0, 1), r = limit(y, -1, 1);
    if (inGate) lever = [Math.round(lever[0]), Math.abs(r) > 0.6 ? Math.sign(r) : r];
    else if (Math.abs(r) > 0.35) lever = [Math.round(c), Math.abs(r) > 0.6 ? Math.sign(r) : r];
    else lever = [c, 0];
    drive(speed);
  }
  const put = (g) => { lever = g ? [g > 2 ? 1 : 0, g % 2 ? -1 : 1] : [0.5, 0]; drive(speed); };
  stage.handle({
    at: () => [gx(), gy()], to: (x, y) => shift((x - GX[0]) / 58, (y - MIDDLE) / 29),
    axes: [{ label: 'Gear', min: 0, max: 4, step: 1, get: gear, set: (v) => put(Math.round(v)), say: (v) => (v ? `gear ${v}` : 'no gear') }],
  });
  stage.numbers(() => `${gear() ? `gear **${gear()}**` : 'no gear'} | [b:engine] ${Math.round(turns() / 50) * 50} a minute | ${gear() ? (slips() ? '[c:too slow for this gear]' : `force at the [a:wheels] × ${say(RATIO[gear()], 1)}`) : 'the wheels roll free'}`);
  stage.slider({ label: 'Speed of the car', color: 'a', min: 0, max: MOST, step: 1, get: () => speed, set: drive, say: (v) => `${v} km/h` });
  stage.motion((s) => {
    const w = turns() / 1000 * 1.1 * s;
    phase = [(phase[0] + w) % TAU, phase[1] - w / FIRST];
    if (Math.abs(phase[1]) > 1e4) phase[1] = 0;
    draw();
  }, { held: false });
  const go = (g, v) => () => { put(g); drive(v); stage.update(); };
  return {
    checks: { start: () => gear() === 1 && speed >= 15, limit: () => gear() === 1 && speed >= 54, travel: () => gear() === 4 && speed >= 98 && speed <= 102 },
    solve: { start: go(1, 20), limit: go(1, 55), travel: go(4, 100) },
    film: Object.fromEntries([['start', 1, 20], ['limit', 1, 55], ['travel', 4, 100]].map(([n, g, v]) => [n, async (film) => { if (gear() !== g) await film.set(0, g); await film.set(1, v); }])),
  };
});
