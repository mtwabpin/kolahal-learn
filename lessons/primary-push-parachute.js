// A small figure falls 4 m, once without and once with a parachute that a finger pulls wider. The marks show where it is after each second.
// The air's push grows with the area of the cloth and with the speed squared: F = 1/2 * density * 1.4 * area * v^2. So the speed comes near a limit.
visual('primary-push-parachute', (stage) => {
  const W = 360, H = 330, TOP = 34, SCALE = 52, HIGH = 4, GROUND = 306, FEET = GROUND - HIGH * SCALE, LANE = 236, BARE = 58, G = 9.8, FIGURE = 0.05;
  let wide = 20, figures = 1, time = 0, falls = false;
  /** The square of the speed it can't pass, with a cloth of `cm` centimeters. */
  const most = (cm) => 2 * FIGURE * figures * G / (1.2 * 1.4 * Math.PI * (cm / 200) ** 2);
  const fallen = (t, cm) => { if (!cm) return G * t * t / 2; const v2 = most(cm), v = Math.sqrt(v2); return v2 / G * Math.log(Math.cosh(G * t / v)); };
  const lasts = (cm) => { if (!cm) return Math.sqrt(2 * HIGH / G); const v2 = most(cm); return Math.sqrt(v2) / G * Math.acosh(Math.exp(G * HIGH / v2)); };
  const near = () => round(lasts(wide), 1), about = (cm) => `≈ ${say(lasts(cm), 1)}`;

  const svg = stage.svg(W, H, 'Two small figures at the same height, one without and one with a parachute, and marks for where they are after each second');
  svg.add('path', { d: `M6 ${GROUND}H${W - 6}`, class: 'f heavy' });
  svg.add('path', { d: `M20 ${FEET}V${GROUND}M15 ${FEET}h10M15 ${GROUND}h10`, class: 'f' });
  svg.add('text', { x: 9, y: (FEET + GROUND) / 2 + 30, class: 'middle', transform: `rotate(-90 9 ${(FEET + GROUND) / 2 + 30})`, style: 'text-anchor:start' }, '4 m');
  const marks = svg.group();
  const person = (g, x, y) => {
    g.add('circle', { cx: x, cy: y - 31, r: 7, class: 'c solid' });
    g.add('path', { d: `M${x} ${y - 24}V${y - 11}M${x - 9} ${y - 27}l9 7l9 -7M${x - 6} ${y - 1}l6 -10l6 10`, class: 'c heavy' });
  };
  const bare = svg.group(), flyer = svg.group(), sail = flyer.add('path', { class: 'e area bold' }), cords = flyer.add('path', { class: 'f' });
  const air = Array.from({ length: 5 }, () => flyer.arrow('a bold')), one = flyer.group(), two = flyer.group();
  person(bare, BARE, FEET);
  person(one, LANE, FEET);
  person(two, LANE, FEET);
  const grips = [flyer.add('circle', { cy: TOP, r: 20, class: 'e halo' }), flyer.add('circle', { cy: TOP, r: 12, class: 'e grip' })];
  svg.add('text', { x: BARE, y: GROUND + 18, class: 'middle' }, 'no parachute');
  const size = svg.add('text', { x: LANE, y: GROUND + 18, class: 'middle' });

  const drop = (cm) => Math.min(HIGH, fallen(time, cm)) * SCALE;
  function draw() {
    const half = wide, left = LANE - half, right = LANE + half;
    svg.set(bare.root, { transform: `translate(0 ${round(drop(0), 1)})` });
    svg.set(flyer.root, { transform: `translate(0 ${round(drop(wide), 1)})` });
    svg.set(sail, { d: `M${left} ${TOP}C${left + half * 0.2} ${TOP - 32} ${right - half * 0.2} ${TOP - 32} ${right} ${TOP}Q${LANE + half / 2} ${TOP - 9} ${LANE} ${TOP}Q${LANE - half / 2} ${TOP - 9} ${left} ${TOP}Z` });
    const hang = FEET - 26;
    svg.set(cords, { d: `M${left} ${TOP}L${LANE} ${hang}L${right} ${TOP}M${LANE} ${TOP}V${hang - 12}` });
    // The arrows stand for the air that pushes against the cloth: one for each piece of it.
    const n = wide >= 70 ? 5 : wide >= 45 ? 3 : 1;
    air.forEach((a, i) => { const x = LANE + (i - (n - 1) / 2) * (2 * half / (n + 0.6)) + (n === 1 ? 7 : 0); if (i < n) a.to(x, TOP + 24, x, TOP + 1, 8); else a.show(false); });
    svg.set(one.root, { transform: figures > 1 ? 'translate(-12 0)' : '' });
    svg.set(two.root, { transform: 'translate(12 0)' });
    svg.show(two, figures > 1);
    for (const g of grips) svg.set(g, { cx: right });
    svg.set(size, {}, `cloth ${wide} cm wide`);
    marks.clear();
    for (const [x, cm, long] of [[BARE, 0, 22], [LANE, wide, 30]]) {
      const all = lasts(cm);
      for (let t = 1; t < all - 0.12; t++) {
        const y = FEET + fallen(t, cm) * SCALE;
        marks.add('path', { d: `M${x - long} ${y}H${x + long}`, class: 'b bold' });
        marks.add('text', { x: x + long + 7, y: y + 5, class: 'b strong' }, `${t} s`);
      }
    }
  }
  const landed = () => time >= lasts(wide);
  const motion = stage.motion((s) => {
    time += s;
    if (landed()) { time = lasts(wide); falls = false; motion.rest(); }
    stage.update();
  }, { go: false });
  const back = () => { time = 0; falls = false; motion.rest(); };
  const pull = (cm) => { const n = limit(snap(cm, 5), 20, 80); if (n !== wide || time) { back(); wide = n; } };
  const fall = () => { time = 0; falls = true; if (stage.calm) { time = lasts(wide); falls = false; } else motion.go(); };
  stage.drawn(draw);
  stage.numbers(() => `Without cloth: ${about(0)} s | With cloth: ${about(wide)} s`);
  stage.handle({
    at: () => [LANE + wide, TOP + drop(wide)], way: 'sideways', to: (x) => pull(x - LANE),
    axes: [{ label: 'Width of the cloth', min: 20, max: 80, step: 5, get: () => wide, set: pull, say: (v) => `${v} cm` }],
  });
  stage.buttons([[() => (time && !falls ? 'Up again' : 'Let them fall'), () => { if (time && !falls) back(); else fall(); }]]);
  stage.stepper({ label: 'Figures on it', color: 'c', min: 1, max: 2, get: () => figures, set: (n) => { back(); figures = n; } });
  const two2 = () => near() >= 1.9 && near() <= 2.2;
  const set = (cm, n, go) => () => { figures = n; pull(cm); if (go) { time = lasts(wide); falls = false; } stage.update(); };
  return {
    checks: { fall: () => time > 0 && landed(), two: () => figures === 1 && two2(), heavy: () => figures === 2 && two2() },
    solve: { fall: set(20, 1, true), two: set(40, 1), heavy: set(55, 2) },
    film: { fall: async (film) => { await film.press('Let them fall', 1.8); } },
  };
});
