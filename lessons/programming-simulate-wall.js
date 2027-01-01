// A quick ball and a wall, seen as a game sees them: one place for each picture. Asked only at these places, the ball can be on one side and then on the other.
visual('programming-simulate-wall', (stage) => {
  const W = 360, H = 208, BALL = 9, X0 = 26, WALL = 196, LANE = 96, MIN = 20, MAX = 112; // a unit is a centimeter, so the ball is 18 cm wide
  let step = 34, thick = 8, whole = 0;
  /** The throw: the places at each picture, and where it was stopped, or null. whole: the way between two pictures is asked about as well. */
  function fly(s = step, w = thick, way = whole, from = X0) {
    const places = [from];
    for (let k = 1; k < 60; k++) {
      const a = places.at(-1), b = a + s, over = (p) => p + BALL > WALL && p - BALL < WALL + w;
      if (over(b) || (way && a + BALL <= WALL && b - BALL >= WALL + w)) return { places, hit: b, stop: WALL - BALL };
      places.push(b);
      if (b > W + 20) break;
    }
    return { places, hit: null, stop: null };
  }
  const svg = stage.svg(W, H, 'A ball thrown at a wall, drawn once for each picture of the game');
  const FLOOR = 178;
  svg.add('path', { d: `M4 ${FLOOR}H356`, class: 'axis' });
  const band = svg.add('rect', { y: LANE - BALL, height: 2 * BALL, rx: BALL, class: 'd area plain' });
  const wall = svg.group(), balls = svg.group();
  const jump = svg.arrow('e bold');
  const verdict = svg.add('text', { x: W / 2, y: 24, class: 'strong middle' });
  const grip = svg.add('circle', { cy: LANE, r: 14, class: 'e halo', style: 'fill:none' });
  const edge = [svg.add('circle', { cy: 152, r: 14, class: 'b halo', style: 'fill:none' }), svg.add('circle', { cy: 152, r: 8, class: 'b grip' })];
  const words = svg.add('text', { y: FLOOR + 20, class: 'b middle' }, 'wall'), ask = svg.group();
  function draw() {
    const { places, hit, stop } = fly();
    wall.clear(); balls.clear(); ask.clear();
    wall.add('rect', { x: WALL, y: 42, width: thick, height: FLOOR - 42, rx: Math.min(3, thick / 3), class: `b ${hit === null ? 'area' : 'solid'}`, style: hit === null ? 'fill-opacity:.5' : '' });
    for (let y = 62, k = 0; y < FLOOR - 4; y += 20, k++) { wall.add('path', { d: `M${WALL + 1} ${y}H${WALL + thick - 1}`, style: 'stroke:var(--card);stroke-width:1.5' }); for (let x = WALL + (k % 2 ? 14 : 28); x < WALL + thick - 3; x += 28) wall.add('path', { d: `M${x} ${y}v20`, style: 'stroke:var(--card);stroke-width:1.5' }); }
    places.forEach((x, k) => {
      if (x > W - 4) return;
      balls.add('circle', { cx: x, cy: LANE, r: BALL, class: k === 1 ? 'e grip' : x > WALL ? 'c solid plain' : 'a solid plain' });
      ask.add('path', { d: `M${x} ${FLOOR - 8}V${FLOOR + 2}`, class: x > WALL ? 'c bold' : 'a bold' });
    });
    // Where it is found out: the place inside the wall, or behind it, and where it is put instead.
    if (hit !== null) {
      if (hit < W - 8) { balls.add('circle', { cx: hit, cy: LANE, r: BALL, style: 'fill:none;stroke:var(--card);stroke-width:5' }); balls.add('circle', { cx: hit, cy: LANE, r: BALL, class: 'dashed bold', style: 'stroke:var(--text)' }); }
      balls.add('circle', { cx: stop, cy: LANE, r: BALL, class: 'd solid', style: 'stroke:var(--card);stroke-width:2' });
      if (hit < W - 8) ask.add('path', { d: `M${hit} ${FLOOR - 8}V${FLOOR + 2}`, class: 'd heavy' });
    }
    svg.show(band, whole === 1);
    const last = hit === null ? Math.min(W - 4, places.at(-1)) : stop;
    svg.set(band, { x: X0 - BALL, width: last - X0 + 2 * BALL });
    jump.to(X0, LANE - 24, X0 + step, LANE - 24, 9);
    svg.set(grip, { cx: X0 + step });
    for (const e of edge) svg.set(e, { cx: WALL + thick });
    svg.set(words, { x: WALL + thick / 2 });
    svg.set(verdict, { class: `strong middle ${hit === null ? 'c' : 'd'}` }, hit === null ? 'Through the wall' : 'Stopped');
  }
  stage.drawn(draw);
  const setStep = (v) => { step = limit(snap(v, 2), MIN, MAX); }, setThick = (v) => { thick = limit(snap(v, 2), 4, 130); };
  stage.handle({ at: () => [X0 + step, LANE], way: 'sideways', to: (x) => setStep(x - X0), axes: [{ label: 'Way from one picture to the next', min: MIN, max: MAX, step: 2, get: () => step, set: setStep, say: (v) => `${v} centimeters` }] });
  stage.handle({ at: () => [WALL + thick, 152], way: 'sideways', to: (x) => setThick(x - WALL), axes: [{ label: 'Thickness of the wall', min: 4, max: 130, step: 2, get: () => thick, set: setThick, say: (v) => `${v} centimeters` }] });
  stage.numbers(() => `[e:${step} cm] in a picture | [b:wall] ${thick} cm | ball ${2 * BALL} cm`);
  stage.choice({ label: 'What the game asks', options: ['Each picture', 'The whole way'], get: () => whole, set: (v) => { whole = v; } });
  const go = (s, t, w) => () => { step = s; thick = t; whole = w; stage.update(); };
  return {
    checks: {
      through: () => !stage.held && !whole && fly().hit === null,
      thick: () => !stage.held && !whole && step >= 80 && thick + 2 * BALL >= step,
      whole: () => !stage.held && whole === 1 && step >= 80 && thick <= 12,
    },
    solve: { through: go(100, 8, 0), thick: go(100, 86, 0), whole: go(100, 8, 1) },
    test: { fly },
  };
});
