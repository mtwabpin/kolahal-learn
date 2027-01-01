// The way before the brakes: a ball rolls out on the street, and the person brakes with a finger. Then the time to react can be pulled longer.
visual('things-brake-reaction', (stage) => {
  const BRAKE = 8, BALL = 30, LATEST = 3, WAITS = [1.6, 2.7, 2.1, 3.3]; // m/s less each second on a dry road; where the ball is, in m; s; how long nothing happens before it
  let kmh = 50, react = 2, phase = 'ready', time = 0, turn = -1, own = false; // phase: ready, drive (no ball yet), ball, stop (the brakes work), done
  const speed = () => kmh / 3.6, before = () => speed() * react, braking = () => speed() ** 2 / (2 * BRAKE);
  /** Where the car is, [t] seconds after the ball came. */
  function place(t) {
    const u = limit(t - react, 0, speed() / BRAKE);
    return speed() * Math.min(t, react) + speed() * u - BRAKE * u * u / 2;
  }

  const W = 360, H = 236, X0 = 50, M = 3.06, ROAD = 92, BAR = 132, AXIS = 190, X = (m) => X0 + m * M;
  const svg = stage.svg(W, H, 'A car on a street, a ball in front of it, and below the way until it stands, in two parts');
  const cut = svg.add('clipPath', { id: 'react-street' });
  cut.append(svg.add('rect', { x: 2, y: 0, width: W - 4, height: 112 }));
  svg.add('rect', { x: 2, y: ROAD, width: W - 4, height: 16, rx: 3, class: 'f area plain', style: 'fill-opacity:.22' });
  const street = svg.group({ 'clip-path': 'url(#react-street)' });
  const trees = Array.from({ length: 7 }, () => { const g = street.group(); g.add('path', { d: 'M0 0V-22', class: 'f bold', style: 'stroke-opacity:.5' }); g.add('circle', { cx: 0, cy: -34, r: 15, class: 'd area plain', style: 'fill-opacity:.28' }); return g; });
  const dashes = street.add('path', { class: 'f', style: 'stroke-opacity:.6' });
  // A van stands at the side, and the ball comes from behind it.
  const van = street.group();
  van.add('path', { d: 'M4 -7V-38Q4 -43 9 -43H50Q57 -43 60 -35L64 -22Q66 -20 66 -16V-7Z', class: 'f area', style: 'fill-opacity:.45' });
  van.add('path', { d: 'M46 -37H52L57 -23H46Z', class: 'f area plain' });
  for (const x of [17, 53]) van.add('circle', { cx: x, cy: -6, r: 6, class: 'f dot' });
  const ball = street.add('circle', { r: 6, class: 'c dot' });
  const car = street.group();
  car.add('path', { d: 'M-46 -6V-14Q-46 -18 -41 -18L-37 -19L-30 -29H-15L-7 -19L-3 -17Q0 -16 0 -12V-6Z', class: 'a dot' });
  car.add('path', { d: 'M-32 -19L-27 -26H-23V-19ZM-20 -19V-26H-16L-11 -19Z', style: 'fill:var(--card);stroke:none' });
  const light = car.add('path', { d: 'M-46 -15v5', class: 'c', style: 'stroke-width:5' });
  for (const x of [-36, -9]) car.add('circle', { cx: x, cy: -6, r: 6, class: 'f dot' });
  const sign = svg.add('text', { x: 6, y: 16, class: 'a strong' }), words = svg.add('text', { x: W - 6, y: 16, class: 'end' });

  for (let m = 0; m <= 100; m += 10) svg.add('path', { d: `M${X(m)} ${AXIS}v${m % 50 ? 5 : 8}`, class: 'axis' });
  svg.add('path', { d: `M${X(0)} ${AXIS}H${X(100)}`, class: 'axis' });
  for (const m of [0, 50, 100]) svg.add('text', { x: X(m), y: AXIS + 24, class: m === 100 ? 'end' : 'middle' }, m ? `${m} m` : 'sees it');
  svg.add('path', { d: `M${X(BALL)} ${ROAD + 20}V${BAR + 20}M${X(BALL)} ${BAR + 44}V${AXIS}`, class: 'c dashed' });
  svg.add('text', { x: X(BALL), y: AXIS + 24, class: 'c middle' }, 'ball');
  const first = svg.add('rect', { x: X(0), y: BAR - 11, height: 22, class: 'b solid plain' }), second = svg.add('rect', { y: BAR - 11, height: 22, class: 'c solid plain' });
  const firstText = svg.add('text', { y: BAR + 36, class: 'b strong' }), secondText = svg.add('text', { y: BAR + 36, class: 'c strong' });
  const halo = svg.add('circle', { cy: BAR, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: BAR, r: 8, class: 'b grip' });

  function draw() {
    const rolls = phase === 'drive', after = phase === 'ball' || phase === 'stop' || phase === 'done';
    const end = before() + braking(), at = phase === 'done' ? end : after ? place(time) : 0;
    // Until the ball comes the street goes by, and the car stays where it is in the picture.
    const ahead = rolls ? (WAITS[turn] - time) * speed() : 0, by = -ahead;
    trees.forEach((t, i) => svg.set(t.root, { transform: `translate(${round(X(((i * 21 - by + 20) % 147 + 147) % 147 - 20))} ${ROAD})` }));
    svg.set(dashes, { d: Array.from({ length: 14 }, (_, i) => X(((i * 10 - by + 10) % 140 + 140) % 140 - 18)).map((x) => `M${round(x)} ${ROAD + 8}h14`).join('') });
    svg.set(van.root, { transform: `translate(${round(X(BALL + ahead))} ${ROAD})` });
    svg.show(ball, !rolls);
    const roll = phase === 'ball' || phase === 'stop' ? limit(time / 0.35, 0, 1) : 1;
    svg.set(ball, { cx: X(BALL) + 2 + (1 - roll) * 14, cy: ROAD + 2 + roll * 4 });
    svg.set(car.root, { transform: `translate(${round(X(at))} ${ROAD + 6})` });
    svg.show(light, phase === 'stop' || phase === 'done');
    svg.set(sign, {}, `${kmh} km/h`);
    svg.set(words, {}, { ready: '', drive: 'watch the street', ball: 'a ball: brake', stop: 'the brakes work', done: own ? `your finger took ${say(react, 2)} s` : `brakes after ${say(react, 1)} s` }[phase]);
    // While it drives, the bars grow with the car.
    const a = phase === 'ball' ? at : phase === 'drive' ? 0 : before(), b = phase === 'stop' ? Math.max(0, at - before()) : phase === 'ball' || phase === 'drive' ? 0 : braking();
    svg.set(first, { width: a * M });
    svg.set(second, { x: X(a), width: b * M });
    const still = phase === 'ready' || phase === 'done', near = a * M < 96;
    for (const e of [halo, grip]) { svg.set(e, { cx: X(a) }); svg.show(e, still); }
    svg.set(firstText, { x: near ? 6 : X(0) }, a ? `react ${say(a, 0)} m` : '');
    svg.set(secondText, { x: limit(Math.max(X(a), near ? 104 : 0) + (near ? 0 : 6), 0, 262) }, b ? `brake ${say(b, 0)} m` : '');
  }
  const drive = stage.motion((s) => {
    if (phase === 'ready' || phase === 'done') return;
    time += s;
    if (phase === 'drive' && time >= WAITS[turn]) { phase = 'ball'; time = 0; react = LATEST; }
    else if (phase === 'ball' && time >= LATEST) { react = LATEST; phase = 'stop'; }
    else if (phase === 'stop' && time >= react + speed() / BRAKE) { phase = 'done'; drive.rest(); }
    stage.update();
  }, { go: false });
  const halt = (to) => { drive.rest(); phase = to; time = 0; };
  stage.drawn(draw);
  const setReact = (t) => { react = limit(round(t, 1), 0.1, LATEST); own = false; halt('done'); };
  stage.handle({
    at: () => [X(phase === 'ball' || phase === 'drive' ? 0 : before()), BAR], way: 'sideways', to: (x) => { if (phase === 'ready' || phase === 'done') setReact((x - X0) / M / speed()); },
    axes: [{ label: 'Time until the brakes are pressed', min: 0.1, max: LATEST, step: 0.1, get: () => react, set: setReact, say: (t) => `${say(t, 1)} seconds` }],
  });
  stage.buttons([[() => (phase === 'drive' || phase === 'ball' ? 'Brake' : 'Drive'), () => {
    if (phase === 'ball') { react = Math.max(0.05, time); own = true; phase = 'stop'; if (stage.calm) halt('done'); return; }
    if (phase === 'drive') { halt('ready'); react = 2; return; } // too early: there was no ball
    turn = (turn + 1) % WAITS.length;
    own = false; phase = 'drive'; time = 0; drive.go();
  }]]);
  stage.slider({ label: 'Speed', color: 'a', min: 30, max: 80, step: 10, get: () => kmh, set: (v) => { kmh = v; if (phase !== 'ready') halt('done'); own = false; }, say: (v) => `${v} km/h` });
  const at = (t) => () => phase === 'done' && !stage.held && kmh === 50 && Math.abs(react - t) < 0.051 && !own;
  const put = (t) => () => { kmh = 50; setReact(t); stage.update(); };
  return {
    checks: { own: () => phase === 'done' && own && react < LATEST, second: at(1), phone: at(3) },
    solve: { own: () => { react = 0.5; own = true; halt('done'); stage.update(); }, second: put(1), phone: put(3) },
    film: { own: async (film) => { await film.press('Drive', 1.35); await film.press('Brake', 2.2); } },
  };
});
