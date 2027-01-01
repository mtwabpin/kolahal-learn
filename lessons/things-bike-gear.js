// Somebody rides with the same power on a flat road and up a hill. Below, the gears from above: the finger moves the chain from one to the next.
visual('things-bike-gear', (stage) => {
  const FRONT = [30, 46], BACK = [34, 28, 24, 21, 18, 15, 13, 11]; // teeth, from the inside of the bicycle out
  const POWER = 150, MASS = 85, G = 9.81, ROLL = 0.006, AIR = 0.3, AROUND = 2.1, CRANK = 0.17; // watts, kg, ..., half of air density times area, meters around the wheel, meters
  const LOW = 70, HIGH = 90; // turns a minute in which legs work well
  let front = 1, back = 3, slope = 0, turn = 0.1, way = 0;
  /** How fast 150 W bring bicycle and rider up this slope: the speed at which the power is used up. */
  function speed() {
    const a = Math.atan(slope / 100), still = MASS * G * (Math.sin(a) + ROLL * Math.cos(a));
    let [v, w] = [0, 20];
    for (let i = 0; i < 40; i++) { const c = (v + w) / 2; if ((still + AIR * c * c) * c > POWER) w = c; else v = c; }
    return v;
  }
  const ratio = () => FRONT[front] / BACK[back], legs = () => speed() / AROUND / ratio() * 60, push = () => POWER / (legs() / 60 * TAU * CRANK);

  const W = 360, H = 330, CX = 150, CY = 170, S = 1.06, TILT = 2; // the slope is drawn twice as steep
  const svg = stage.svg(W, H, 'Somebody on a bicycle on a road. Below, the chain and the gears of the bicycle seen from above');
  const scene = svg.group(), road = scene.add('path', { class: 'f heavy' }), marks = scene.add('path', { class: 'f' });
  const bike = scene.group({ transform: `translate(${-50 * S} ${-35 * S}) scale(${S})` });
  const wheels = [0, 100].map((x) => { const g = bike.group(); g.add('circle', { r: 33, class: 'f', style: 'stroke-width:4' }); for (let k = 0; k < 6; k++) g.add('path', { d: `M0 0L${round(31 * Math.cos(k * TAU / 6))} ${round(31 * Math.sin(k * TAU / 6))}`, class: 'f', style: 'stroke-width:1;stroke-opacity:.6' }); return { g, x }; });
  const limb = (c, w) => bike.add('path', { class: c, style: `stroke-width:${w}` });
  const far = limb('f', 7), farCrank = limb('f', 3.5);
  bike.add('path', { d: 'M0 0L44 6L31 -50L0 0M44 6L86 -46L32 -44M100 0L84 -58', class: 'd', style: 'stroke-width:4' });
  bike.add('path', { d: 'M32 -48L29 -62M19 -64H38M84 -58L82 -68L96 -70', class: 'f', style: 'stroke-width:4.5' });
  bike.add('circle', { cx: 44, cy: 6, r: 9, class: 'b area' });
  bike.add('path', { d: 'M44 -3L0 -5M44 15L0 5', class: 'b' });
  const crank = limb('f', 3.5), leg = limb('a', 8);
  bike.add('path', { d: 'M28 -72L60 -112', class: 'a', style: 'stroke-width:13' });
  bike.add('path', { d: 'M61 -109L74 -84L94 -72', class: 'a', style: 'stroke-width:6' });
  bike.add('circle', { cx: 74, cy: -127, r: 11, class: 'a dot' });
  const haloS = scene.add('circle', { cx: 176, r: 15, class: 'e halo' }), gripS = scene.add('circle', { cx: 176, r: 9, class: 'e grip' });
  const steep = svg.add('text', { x: 352, class: 'e end strong' });
  // How fast the legs turn, with the part where they work well.
  const DX = (n) => 216 + (limit(n, 20, 140) - 20) * 1.1;
  svg.add('text', { x: 348, y: 15, class: 'end' }, 'turns of the legs a minute');
  svg.add('path', { d: `M${DX(20)} 38H${DX(140)}`, class: 'grid', style: 'stroke-width:12' });
  svg.add('path', { d: `M${DX(LOW)} 38H${DX(HIGH)}`, class: 'd', style: 'stroke-width:12;stroke-linecap:butt' });
  const needle = svg.add('path', { class: 'e solid' }), count = svg.add('text', { y: 68, class: 'strong middle' });
  // The gears from above: each is seen as a line, as long as the gear is wide.
  const BX = 92, FX = 276, rows = BACK.map((_, i) => 244 + i * 8.5), rings = [262, 284], LONG = 1.5;
  svg.add('path', { d: `M${BX} 236V312M${FX} 252V300`, class: 'f', style: 'stroke-width:5;stroke-opacity:.35' });
  BACK.forEach((n, i) => svg.add('path', { d: `M${BX - n * LONG / 2} ${rows[i]}h${n * LONG}`, class: 'f', style: 'stroke-width:3' }));
  FRONT.forEach((n, i) => svg.add('path', { d: `M${FX - n * LONG / 2} ${rings[i]}h${n * LONG}`, class: 'f', style: 'stroke-width:3' }));
  const chain = svg.add('path', { class: 'b', style: 'stroke-width:5' });
  const grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })]);
  const teeth = [svg.add('text', { x: 24, y: 325, class: 'b strong' }), svg.add('text', { x: 340, y: 325, class: 'b strong end' })];

  /** The knee between hip and foot, in front of the line from one to the other. */
  function knee([hx, hy], [fx, fy]) {
    const A = 46, B = 49, dx = fx - hx, dy = fy - hy, l = Math.min(Math.hypot(dx, dy), A + B - 0.1), a = (A * A - B * B + l * l) / (2 * l), h = Math.sqrt(A * A - a * a);
    return [hx + dx / l * a + dy / l * h, hy + dy / l * a - dx / l * h];
  }
  function draw() {
    const deg = Math.atan(slope / 100) * 360 / TAU * TILT;
    svg.set(scene.root, { transform: `translate(${CX} ${CY + 26}) rotate(${round(-deg, 2)})` });
    svg.set(road, { d: 'M-118 0H196' });
    const shift = way * 95 * S % 46;
    svg.set(marks, { d: Array.from({ length: 9 }, (_, k) => k * 46 - 118 - shift).filter((x) => x > -114 && x < 190).map((x) => `M${round(x, 1)} 1l-5 8`).join('') });
    for (const { g, x } of wheels) svg.set(g.root, { transform: `translate(${x} 0) rotate(${round(way / AROUND * 360 % 360, 1)})` });
    [[crank, leg, 0], [farCrank, far, Math.PI]].forEach(([c, l, o]) => {
      const a = turn * TAU + o, p = [44 + 17 * Math.cos(a), 6 + 17 * Math.sin(a)], ankle = [p[0] - 4, p[1] - 5], k = knee([28, -70], ankle);
      svg.set(c, { d: `M44 6L${round(p[0], 1)} ${round(p[1], 1)}` });
      svg.set(l, { d: `M28 -70L${round(k[0], 1)} ${round(k[1], 1)}L${round(ankle[0], 1)} ${round(ankle[1], 1)}L${round(p[0] + 7, 1)} ${round(p[1] - 1, 1)}` });
    });
    for (const e of [haloS, gripS]) svg.set(e, { cy: 0 });
    svg.set(steep, { y: round(CY + 26 - 176 * Math.sin(deg * TAU / 360) - 22) }, slope ? `${say(slope)}% up` : 'flat');
    const n = legs(), x = DX(n);
    svg.set(needle, { d: `M${round(x, 1)} 30l-6 -7h12ZM${round(x - 1.5, 1)} 30h3v15h-3Z` });
    svg.set(count, { x: limit(x, 232, 332), class: `strong middle ${n >= LOW && n <= HIGH ? 'd' : 'c'}` }, say(n, 0));
    svg.set(chain, { d: `M${BX} ${rows[back]}L${FX} ${rings[front]}` });
    [[BX, rows[back]], [FX, rings[front]]].forEach(([gx, gy], i) => grips[i].forEach((e) => svg.set(e, { cx: gx, cy: gy })));
    svg.set(teeth[0], {}, `wheel: ${BACK[back]} teeth`);
    svg.set(teeth[1], {}, `pedals: ${FRONT[front]} teeth`);
  }
  stage.drawn(draw);
  stage.numbers(() => `${say(speed() * 3.6, 0)} km/h | One turn: ${say(ratio() * AROUND, 1)} m | The foot presses with **${say(push(), 0)} N**`);
  const setSlope = (v) => { slope = limit(Math.round(v), 0, 12); }, setBack = (v) => { back = limit(Math.round(v), 0, BACK.length - 1); }, setFront = (v) => { front = limit(Math.round(v), 0, 1); };
  const end = () => { const a = Math.atan(slope / 100) * TILT; return [CX + 176 * Math.cos(a), CY + 26 - 176 * Math.sin(a)]; };
  stage.handle({ at: end, way: 'upright', to: (_, y) => setSlope(Math.tan(Math.asin(limit((CY + 26 - y) / 176, 0, 0.9)) / TILT) * 100), axes: [{ label: 'How steep the road is', min: 0, max: 12, step: 1, get: () => slope, set: setSlope, say: (v) => `${v}%` }] });
  stage.handle({ at: () => [BX, rows[back]], way: 'upright', to: (_, y) => setBack((y - rows[0]) / 8.5), axes: [{ label: 'The gear at the wheel', min: 0, max: BACK.length - 1, step: 1, get: () => back, set: setBack, say: (i) => `${BACK[i]} teeth` }] });
  stage.handle({ at: () => [FX, rings[front]], way: 'upright', to: (_, y) => setFront((y - rings[0]) / 22), axes: [{ label: 'The gear at the pedals', min: 0, max: 1, step: 1, get: () => front, set: setFront, say: (i) => `${FRONT[i]} teeth` }] });
  // In slow motion, half as fast as life.
  stage.motion((s) => { const v = speed() * s / 2; way += v; turn += v / AROUND / ratio(); draw(); }, { held: false });
  const well = () => legs() >= LOW && legs() <= HIGH, go = (s, f, b) => () => { [slope, front, back] = [s, f, b]; stage.update(); };
  return {
    checks: { flat: () => !stage.held && slope === 0 && well(), hill: () => !stage.held && slope === 5 && well(), steep: () => !stage.held && slope === 10 && front === 0 && back === 0 },
    solve: { flat: go(0, 1, 4), hill: go(5, 0, 1), steep: go(10, 0, 0) },
    film: { hill: async (m) => { await m.set(0, 5); await m.wait(0.8); await m.set(2, 0); await m.set(1, 1); await m.wait(0.8); } },
  };
});
