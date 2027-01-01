// What opens a valve: a cam on a shaft that a belt turns. A finger turns the crank, chooses the cam's wheel, and sets the belt some teeth early. The curve below is drawn as the crank turns.
visual('things-engine-valves', (stage) => {
  // Degrees of the crank. 0 is the piston at the top when the intake begins; the run starts half a turn before. One tooth of the crank's wheel is 18°.
  const TEETH = 20, WHEELS = [20, 30, 40], FROM = -180, TO = 1260, TOOTH = 360 / TEETH, LIFT = 12, GAP = 10, STEP = 5;
  let wheel = 0, early = 0, turned = FROM, hit = false, wrong = false;
  const cos = (deg) => Math.cos(deg / 360 * TAU), sin = (deg) => Math.sin(deg / 360 * TAU), many = () => WHEELS[wheel], stroke = (v = turned) => (Math.floor(v / 180) % 4 + 4) % 4;
  /** The cam's angle from the place where it has the valve fully open: it turns as much slower as its wheel has more teeth. */
  const cam = (v = turned) => { const a = (v - 90 + early * TOOTH) * TEETH / many(); return ((a % 360) + 540) % 360 - 180; };
  const lift = (v = turned) => (Math.abs(cam(v)) < 45 ? LIFT * cos(2 * cam(v)) ** 2 : 0);
  const down = (v = turned) => GAP + 27 * (1 - cos(v) + 0.15 * sin(v) ** 2); // from the shut valve to the piston
  function turn(to) {
    to = limit(snap(to, STEP), FROM, TO);
    const way = Math.sign(to - turned);
    while (turned !== to) {
      const next = turned + way * STEP;
      hit = lift(next) > down(next);
      if (hit) return;
      turned = next;
      if (lift() > 4 && stroke() !== 0) wrong = true;
    }
  }
  const anew = () => { turned = FROM; hit = wrong = false; };

  const W = 360, H = 322, AX = 62, TOP = 56, LOW = 158, X = 210, CAM = 32, BASE = 12, HEAD = 104, HALF = 36, M = 0.98;
  const svg = stage.svg(W, H, 'A belt from the crank to the wheel of a cam, the cam over a valve, and a curve that shows when the valve is open');
  const teeth = (n) => { let d = ''; for (let k = 0; k < n; k++) for (const [o, h] of [[-0.3, -2], [-0.15, 2], [0.15, 2], [0.3, -2]]) { const a = (k + o) / n * 360, r = n * M + h; d += `${d ? 'L' : 'M'}${round(r * sin(a), 1)} ${round(-r * cos(a), 1)}`; } return `${d}Z`; };
  const belt = svg.add('path', { class: 'f', style: 'stroke-width:5;stroke-dasharray:3 3.16;stroke-linecap:butt' }), band = svg.add('path', { class: 'f' });
  const big = svg.add('path', { class: 'd area' }), small = svg.add('path', { d: teeth(TEETH), class: 'e area' });
  svg.add('path', { d: `M${AX} ${TOP}L${X} ${CAM}`, class: 'd dashed' });
  const marks = [svg.add('path', { d: `M0 -6V-15`, class: 'd heavy' }), svg.add('path', { d: 'M0 0V-32', class: 'e heavy' })];
  svg.add('circle', { cx: AX, cy: TOP, r: 4, class: 'd dot' });
  svg.add('circle', { cx: AX, cy: LOW, r: 4, class: 'e dot' });
  const count = svg.add('text', { x: 112, class: 'd strong', y: 70 });
  svg.add('text', { x: 102, y: LOW + 30, class: 'e strong' }, `${TEETH} teeth`);
  // The cam on the same shaft, the valve under it, and the top of the cylinder.
  svg.add('path', { d: `M${X - HALF - 12} 76H${X - 16}L${X - 16} ${HEAD}H${X - HALF - 12}ZM${X + 16} 76H${X + HALF + 12}V${HEAD}H${X + 16}Z`, class: 'f area plain' });
  svg.add('path', { d: `M${X - HALF} ${HEAD}V186M${X + HALF} ${HEAD}V186`, class: 'f heavy' });
  const gas = svg.add('rect', { x: X - HALF + 2, y: HEAD, width: 2 * HALF - 4 }), piston = svg.add('rect', { x: X - HALF + 3, width: 2 * HALF - 6, class: 'f solid', style: 'stroke:var(--card)' });
  const spring = svg.add('path', { class: 'f' }), valve = svg.add('path', { class: 'd solid' });
  const shape = `M${Array.from({ length: 73 }, (_, k) => { const a = k * 5 - 180, r = BASE + (Math.abs(a) < 45 ? LIFT * cos(2 * a) ** 2 : 0); return `${round(-r * sin(a), 1)} ${round(r * cos(a), 1)}`; }).join('L')}Z`;
  const nose = svg.add('path', { d: shape, class: 'd area bold' });
  svg.add('circle', { cx: X, cy: CAM, r: 3, class: 'd solid' });
  const NAMES = ['intake', 'compression', 'power', 'exhaust'], now = svg.add('text', { x: 264, y: 130, class: 'strong' }), what = svg.add('text', { x: 264, y: 152, class: 'strong' });
  // The curve: a stripe for each stroke, those for the intake in color.
  const L = 8, Q = 352, Y = 300, UP = 64, PX = (v) => L + (v - FROM) / (TO - FROM) * (Q - L);
  for (let v = FROM; v < TO; v += 180) {
    const s = stroke(v);
    svg.add('rect', { x: PX(v), y: Y - UP - 6, width: PX(v + 180) - PX(v), height: UP + 6, class: s ? 'f' : 'a area', style: s ? 'stroke-width:.5' : 'stroke-width:.5' });
    svg.add('text', { x: PX(v + 90), y: Y + 16, class: `middle ${s ? '' : 'a strong'}` }, s + 1);
  }
  svg.add('text', { x: L, y: Y - UP - 12, class: 'd' }, 'how far the valve is open');
  const good = svg.add('path', { class: 'd heavy' }), bad = svg.add('path', { class: 'c heavy' }), dot = svg.add('circle', { r: 5 });
  const grip = [svg.add('circle', { r: 9, class: 'e grip' }), svg.add('circle', { r: 15, class: 'e halo' })];

  function draw() {
    const r1 = many() * M + 3, r2 = TEETH * M + 3, d = LOW - TOP, lean = Math.asin((r1 - r2) / d), c = Math.cos(lean), s = Math.sin(lean);
    const loop = `M${round(AX + r1 * c, 1)} ${round(TOP + r1 * s, 1)}L${round(AX + r2 * c, 1)} ${round(LOW + r2 * s, 1)}A${r2} ${r2} 0 0 1 ${round(AX - r2 * c, 1)} ${round(LOW + r2 * s, 1)}L${round(AX - r1 * c, 1)} ${round(TOP + r1 * s, 1)}A${r1} ${r1} 0 1 1 ${round(AX + r1 * c, 1)} ${round(TOP + r1 * s, 1)}`;
    svg.set(band, { d: loop });
    svg.set(belt, { d: loop, 'stroke-dashoffset': round(-(turned - FROM) / 360 * TAU * r2 % 6.16, 2) });
    const a = turned * TEETH / many();
    svg.set(big, { d: teeth(many()), transform: `translate(${AX} ${TOP}) rotate(${round(a % 360, 1)})` });
    svg.set(small, { transform: `translate(${AX} ${LOW}) rotate(${turned % 360})` });
    svg.set(marks[0], { transform: `translate(${AX} ${TOP}) rotate(${round(cam() + 180, 1)})` });
    svg.set(marks[1], { transform: `translate(${AX} ${LOW}) rotate(${turned % 360})` });
    svg.set(count, {}, `${many()} teeth`);
    svg.set(nose, { transform: `translate(${X} ${CAM}) rotate(${round(cam(), 1)})` });
    const y = lift(), top = HEAD + down();
    svg.set(valve, { d: `M${X - 2} ${CAM + BASE + y}H${X + 2}V${round(HEAD - 9 + y, 1)}L${X + 19} ${round(HEAD + y, 1)}H${X - 19}L${X - 2} ${round(HEAD - 9 + y, 1)}ZM${X - 9} ${round(CAM + BASE + 4 + y, 1)}H${X + 9}`, class: hit ? 'c solid' : 'd solid' });
    const from = CAM + BASE + 5 + y, step = (78 - from) / 5;
    svg.set(spring, { d: `M${X - 9} ${round(from, 1)}${Array.from({ length: 5 }, (_, k) => `L${X + (k % 2 ? -9 : 9)} ${round(from + (k + 1) * step, 1)}`).join('')}` });
    svg.set(piston, { y: top, height: Math.max(192 - top, 8) });
    const n = stroke();
    svg.set(gas, { height: top - HEAD, class: `${['a', 'a', 'c', 'f'][n]} plain`, style: `fill:var(--c);fill-opacity:${n === 2 ? 0.5 : 0.25}` });
    svg.set(now, { class: `${n ? (n === 2 ? 'c' : '') : 'a'} strong` }, `${n + 1} ${NAMES[n]}`);
    svg.set(what, { class: `${hit || (y > 1 && n) ? 'c' : 'd'} strong` }, hit ? 'they meet' : y > 1 ? 'valve open' : 'valve shut');
    const d2 = { good: '', bad: '' };
    let pen = null;
    for (let v = FROM; v <= turned; v += STEP) { const on = lift(v) > 1 && stroke(v) ? 'bad' : 'good', p = `${round(PX(v), 1)} ${round(Y - lift(v) / LIFT * (UP - 4), 1)}`; d2[on] += pen === on ? `L${p}` : `M${p}`; if (pen && pen !== on) d2[pen] += `L${p}`; pen = on; }
    svg.set(good, { d: d2.good });
    svg.set(bad, { d: d2.bad });
    svg.set(dot, { cx: PX(turned), cy: Y - y / LIFT * (UP - 4), class: `${y > 1 && n ? 'c' : 'd'} dot` });
    for (const g of grip) svg.set(g, { cx: AX + 32 * sin(turned), cy: LOW - 32 * cos(turned) });
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [AX + 32 * sin(turned), LOW - 32 * cos(turned)],
    to: (x, y) => { const a = Math.atan2(x - AX, LOW - y) / TAU * 360; turn(turned + ((a - turned) % 360 + 540) % 360 - 180); },
    axes: [{ label: 'Turn the crank', min: FROM, max: TO, step: STEP, get: () => turned, set: turn, say: () => `stroke ${stroke() + 1}, ${NAMES[stroke()]}` }],
  });
  stage.choice({ label: 'The wheel of the cam', options: WHEELS.map((n) => `${n} teeth`), get: () => wheel, set: (i) => { wheel = i; anew(); } });
  stage.stepper({ label: 'Teeth early', min: 0, max: 5, get: () => early, set: (v) => { early = v; anew(); } });
  const set = (w, e, v) => { wheel = w; early = e; anew(); turn(v); stage.update(); };
  return {
    checks: { wrong: () => many() === 20 && wrong, right: () => many() === 40 && !early && !wrong && turned >= 1000, meet: () => hit && many() === 40 },
    solve: { wrong: () => set(0, 0, 450), right: () => set(2, 0, 1080), meet: () => set(2, 4, 90) },
    film: { meet: async (film) => { await film.set(2, 4); await film.set(0, 0); } },
  };
});
