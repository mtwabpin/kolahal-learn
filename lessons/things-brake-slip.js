// A brake with and without the part that lets go: one wheel close up, and the road from above, with a box that the driver steers around.
visual('things-brake-slip', (stage) => {
  // Grip of a tire on a wet road for each slip, 0 to 1 (Burckhardt's formula). Slip is how much slower the rubber goes by than the road.
  const G = 9.81, START = 20, BOX = [23, 26], ROOM = 1.9, END = 45, TURNED = 0.09, LIGHT = 0.028, STRONG = 1.5, DT = 0.0005;
  const grip = (s) => 0.857 * (1 - Math.exp(-33.822 * s)) - 0.347 * s;
  const fresh = () => ({ v: START, w: START, x: 0, y: 0, vy: 0, t: 0, p: 0, free: false, times: 0, stood: 0, hit: null, over: false, off: false, track: [[0, 0, 0]], marks: [] });
  let pedal = 30, abs = 0, run = null, last = null, angle = -72;
  /** A moment of braking: v is the speed of the car, w that of the rim, p how hard the brake holds the wheel. */
  function step(c) {
    const slip = Math.max(0, (c.v - c.w) / c.v), want = pedal / 100 * STRONG;
    if (abs && c.v > 1.5) {
      if (!c.free && slip > 0.2) { c.free = true; c.times++; } else if (c.free && slip < 0.12) c.free = false;
      c.p = limit(c.p + (c.free ? -10 : 6) * DT, 0, want);
    } else c.p = c.p > want ? want : Math.min(want, c.p + 8 * DT);
    // The driver turns the front wheels to the left until the car is beside the box, and then back.
    const turned = c.y < 1.35 ? TURNED : c.vy > 0.05 ? -TURNED : 0, both = Math.hypot(slip, turned) || 1e-9, holds = grip(Math.min(both, 1));
    const along = holds * slip / both, aside = holds * turned / both;
    c.w = limit(c.w + (along * G - c.p * G) / LIGHT * DT, 0, c.v);
    c.v -= along * G * DT;
    c.vy += aside * G * DT;
    if (turned < 0 && c.vy < 0) c.vy = 0;
    c.y += c.vy * DT; c.x += c.v * DT; c.t += DT;
    if (slip > 0.95) c.stood += DT;
    if (c.x - c.track.at(-1)[0] > 0.25) { c.track.push([c.x, c.y, slip]); }
    if (c.x >= BOX[0] && c.x < BOX[1] && c.y < ROOM) { c.hit = c.v; c.over = true; }
    if (c.y > 4) c.off = c.over = true; // the wheels began to slide while it was on its way to the side
    if (c.v < 0.3 || c.x > END) c.over = true;
  }
  const whole = (c) => { while (!c.over) step(c); return c; };

  const W = 360, H = 320, WX = 104, WY = 96, R = 72, ROAD = WY + R, M = 6.9, X = (x) => 38 + x * M, Y = (y) => 272 - y * 13;
  const svg = stage.svg(W, H, 'A wheel with its brake and a pedal, and below it the road from above with a box in the way');
  const cut = svg.add('clipPath', { id: 'slip-road' });
  cut.append(svg.add('rect', { x: 4, y: 206, width: W - 8, height: 92, rx: 8 }));
  const ground = svg.add('path', { class: 'f bold' });
  svg.add('path', { d: `M4 ${ROAD}H222`, class: 'axis' });
  const wheel = svg.group({});
  wheel.add('circle', { r: R - 7, style: 'stroke:var(--text);stroke-width:13;stroke-opacity:.55' });
  wheel.add('circle', { r: 46, class: 'f' });
  for (let k = 0; k < 5; k++) wheel.add('path', { d: `M0 0L${round(52 * Math.cos(k * TAU / 5))} ${round(52 * Math.sin(k * TAU / 5))}`, class: k ? 'f heavy' : 'b', style: k ? 'stroke-opacity:.6' : 'stroke-width:7' });
  wheel.add('circle', { cx: R - 7, cy: 0, r: 4.5, class: 'b solid plain' });
  svg.add('circle', { cx: WX, cy: WY, r: 33, class: 'f area' });
  svg.add('circle', { cx: WX, cy: WY, r: 7, class: 'f dot' });
  const pads = ['', ''].map(() => svg.add('rect', { width: 9, height: 30, rx: 3, class: 'c solid plain' })), clamp = svg.add('path', { class: 'c bold' });
  const roadGoes = svg.arrow('a heavy'), rimGoes = svg.arrow('b heavy');
  const roadText = svg.add('text', { x: 6, y: ROAD + 33, class: 'a strong' }), rimText = svg.add('text', { x: 222, y: ROAD + 33, class: 'b strong end' });
  // The pedal hangs from above and turns around its upper end.
  const PX = 262, PY = 36, LONG = 96, lean = () => (64 - pedal * 0.5) / 360 * TAU, foot = () => [PX + LONG * Math.sin(lean()), PY + LONG * Math.cos(lean())];
  svg.add('circle', { cx: PX, cy: PY, r: 6, class: 'f dot' });
  const lever = svg.add('path', { class: 'd', style: 'stroke-width:7' }), plate = svg.add('path', { class: 'd', style: 'stroke-width:11' }), halo = svg.add('circle', { r: 14, class: 'd halo' }), knob = svg.add('circle', { r: 8, class: 'd grip' });
  const pedalText = svg.add('text', { x: 352, y: 18, class: 'd strong end' });
  const view = svg.group({ 'clip-path': 'url(#slip-road)' });
  view.add('rect', { x: 4, y: 206, width: W - 8, height: 92, class: 'f area plain', style: 'fill-opacity:.18' });
  view.add('path', { d: `M4 ${Y(1.6)}H${W - 4}`, class: 'f', style: 'stroke-dasharray:12 12;stroke-opacity:.7;stroke-linecap:butt' });
  const rolled = view.add('path', { class: 'a bold' }), slid = view.add('path', { class: 'c', style: 'stroke-width:7;stroke-linecap:butt' });
  view.add('rect', { x: X(BOX[0]), y: Y(0) - 12, width: 20, height: 24, rx: 3, class: 'b area bold' });
  view.add('path', { d: `M${X(BOX[0])} ${Y(0) - 12}l20 24m0 -24l-20 24`, class: 'b' });
  const car = view.group();
  car.add('rect', { x: -32, y: -9, width: 32, height: 18, rx: 5, class: 'a dot' });
  car.add('rect', { x: -15, y: -6, width: 6, height: 12, rx: 2, style: 'fill:var(--card);stroke:none' });
  for (const m of [0, 20, 30, 40]) svg.add('text', { x: m ? X(m) : 6, y: 314, class: m ? 'middle' : '' }, m === 40 ? '40 m' : m ? m : 'brakes here');

  function draw() {
    const c = run ?? last ?? { v: START, w: START * (1 - 0.03), x: 0, y: 0, p: pedal / 100 * STRONG, track: [[0, 0, 0]] };
    svg.set(wheel.root, { transform: `translate(${WX} ${WY}) rotate(${round(angle, 1)})` });
    // The pads come nearer as they press harder.
    const open = 6 * (1 - limit(c.p / 0.8, 0, 1));
    svg.set(pads[0], { x: WX + 20 - open, y: WY - 15 });
    svg.set(pads[1], { x: WX + 31 + open, y: WY - 15 });
    svg.set(clamp, { d: `M${WX + 20 - open} ${WY - 11}V${WY - 22}H${WX + 40 + open}V${WY - 11}` });
    const shift = (c.x * 22) % 24;
    svg.set(ground, { d: Array.from({ length: 11 }, (_, i) => 8 + i * 24 - shift).filter((x) => x > 4 && x < 214).map((x) => `M${round(x)} ${ROAD + 2}l-6 7`).join('') });
    // After a crash or a stop the speeds are those of the last moment that matters.
    const shown = last ? last.seen : c;
    roadGoes.to(WX, ROAD + 17, WX - shown.v * 4, ROAD + 17);
    rimGoes.to(WX, ROAD - 7, WX - shown.w * 4, ROAD - 7);
    svg.set(roadText, {}, `road ${say(shown.v * 3.6, 0)} km/h`);
    svg.set(rimText, {}, `tire ${say(shown.w * 3.6, 0)} km/h`);
    const [fx, fy] = foot(), a = lean();
    svg.set(lever, { d: `M${PX} ${PY}L${round(fx)} ${round(fy)}` });
    svg.set(plate, { d: `M${round(fx - 14 * Math.cos(a))} ${round(fy + 14 * Math.sin(a))}L${round(fx + 14 * Math.cos(a))} ${round(fy - 14 * Math.sin(a))}` });
    for (const e of [halo, knob]) svg.set(e, { cx: fx, cy: fy });
    svg.set(pedalText, {}, `pedal ${pedal}%`);
    const line = (list) => (list.length > 1 ? `M${list.map(([x, y]) => `${round(X(x), 1)} ${round(Y(y), 1)}`).join('L')}` : '');
    svg.set(rolled, { d: line(c.track) });
    let d = '', on = false;
    for (const [x, y, s] of c.track) { const slides = s > 0.3; if (slides) d += `${on ? 'L' : 'M'}${round(X(x), 1)} ${round(Y(y), 1)}`; on = slides; }
    svg.set(slid, { d });
    svg.set(car.root, { transform: `translate(${round(X(c.x), 1)} ${round(Y(c.y), 1)})` });
  }
  function finish(c) { run = null; last = c; drive.rest(); }
  // A little slower than in life.
  const drive = stage.motion((s) => {
    if (!run) return;
    for (let k = 0; k < s * 0.8 / DT && !run.over; k++) { step(run); angle += run.w / 0.3 * DT * 57.3 * 0.3; if (run.x < 12) run.seen = { v: run.v, w: run.w }; }
    if (run.over) finish(run);
    stage.update();
  }, { go: false, held: false });
  stage.drawn(draw);
  stage.numbers(() => {
    if (run) return 'braking';
    if (!last) return 'The driver will steer left around the box.';
    return last.hit !== null ? `[c:hits the box at ${say(last.hit * 3.6, 0)} km/h]` : last.off ? '[c:slides off the road]' : last.x > END ? 'still rolling after 45 m' : `stands after **${say(last.x, 0)} m**${abs && last.times > 1 ? `, let go ${last.times} times` : ''}`;
  });
  const set = (p) => { pedal = limit(Math.round(p / 5) * 5, 10, 100); if (!run) last = null; };
  stage.handle({
    at: foot, to: (x, y) => set((64 - Math.atan2(x - PX, Math.max(1, y - PY)) * 360 / TAU) / 0.5),
    axes: [{ label: 'How far the pedal is pressed', min: 10, max: 100, step: 5, get: () => pedal, set, say: (p) => `${p}%` }],
  });
  const go = () => { last = null; run = fresh(); run.seen = { v: START, w: START }; if (stage.calm) now(); else drive.go(); };
  const now = () => { const c = fresh(); while (!c.over) { step(c); if (c.x < 12) c.seen = { v: c.v, w: c.w }; } finish(c); };
  stage.buttons([['Brake', go]]);
  stage.choice({ label: 'The part that lets go', options: ['Without ABS', 'With ABS'], get: () => abs, set: (i) => { abs = i; run = last = null; drive.rest(); } });
  const put = (p, k) => () => { pedal = p; abs = k; now(); stage.update(); };
  return {
    checks: {
      lock: () => !!last && !abs && last.stood > 0.5 && last.hit !== null,
      feel: () => !!last && !abs && last.stood < 0.05 && last.hit === null && !last.off && last.x <= END,
      abs: () => !!last && abs === 1 && pedal === 100 && last.hit === null,
    },
    solve: { lock: put(100, 0), feel: put(45, 0), abs: put(100, 1) },
    film: {
      lock: async (film) => { await film.set(0, 100); await film.press('Brake', 4.2); },
      feel: async (film) => { await film.set(0, 45); await film.press('Brake', 4); },
      abs: async (film) => { await film.press('With ABS', 0.1); await film.set(0, 100); await film.press('Brake', 3.4); },
    },
  };
});
